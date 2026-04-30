import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storageService } from '../services/storage';
import { MediaItem } from '../types/media';
import { useMemo, useState } from 'react';

// Use a global variable outside the hook to avoid re-renders caused by state changes in the hook itself
let sessionItems: MediaItem[] = [];

export const useMedia = () => {
  const queryClient = useQueryClient();

  const { data: persistentItems = [], isLoading } = useQuery({
    queryKey: ['media', 'persistent'],
    queryFn: () => storageService.getAllMetadata(),
  });

  // Combine items using useMemo to avoid infinite update loops
  const media = useMemo(() => {
    return [...sessionItems, ...persistentItems];
  }, [persistentItems]);

  const addMediaMutation = useMutation({
    mutationFn: async (item: MediaItem) => {
      if (item.status === 'persistent') {
        const blob = item.data instanceof Blob ? item.data : await (await fetch(item.data)).blob();
        await storageService.saveFile(item.id, blob);
        const metadata = { ...item, data: '' };
        await storageService.saveMetadata(metadata);
      } else {
        sessionItems = [item, ...sessionItems];
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media', 'persistent'] });
    },
  });

  const makePersistentMutation = useMutation({
    mutationFn: async (id: string) => {
      const itemIndex = sessionItems.findIndex(i => i.id === id);
      if (itemIndex > -1) {
        const item = sessionItems[itemIndex];
        const blob = item.data instanceof Blob ? item.data : await (await fetch(item.data)).blob();
        await storageService.saveFile(item.id, blob);
        const persistentItem: MediaItem = { ...item, status: 'persistent', data: '' };
        await storageService.saveMetadata(persistentItem);
        sessionItems = sessionItems.filter(i => i.id !== id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media', 'persistent'] });
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (id: string) => {
      sessionItems = sessionItems.filter(i => i.id !== id);
      await storageService.deleteMetadata(id);
      await storageService.deleteFile(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media', 'persistent'] });
    },
  });

  const toggleStarMutation = useMutation({
    mutationFn: async (id: string) => {
      const sessionItem = sessionItems.find(i => i.id === id);
      if (sessionItem) {
        sessionItem.isStarred = !sessionItem.isStarred;
      } else {
        const items = await storageService.getAllMetadata();
        const item = items.find(i => i.id === id);
        if (item) {
          item.isStarred = !item.isStarred;
          await storageService.saveMetadata(item);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media', 'persistent'] });
    },
  });

  return {
    media,
    isLoading,
    addMedia: addMediaMutation.mutateAsync,
    makePersistent: makePersistentMutation.mutate,
    deleteMedia: deleteMediaMutation.mutate,
    toggleStar: toggleStarMutation.mutate,
  };
};
