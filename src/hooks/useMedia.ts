import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storageService } from '../services/storage';
import { MediaItem } from '../types/media';
import { useState, useEffect } from 'react';

// For temporary items that don't survive refresh
let sessionItems: MediaItem[] = [];

export const useMedia = () => {
  const queryClient = useQueryClient();

  const { data: persistentItems = [], isLoading } = useQuery({
    queryKey: ['media', 'persistent'],
    queryFn: () => storageService.getAllMetadata(),
  });

  const [allMedia, setAllMedia] = useState<MediaItem[]>([]);

  useEffect(() => {
    setAllMedia([...sessionItems, ...persistentItems]);
  }, [persistentItems]);

  const addMediaMutation = useMutation({
    mutationFn: async (item: MediaItem) => {
      if (item.status === 'persistent') {
        const blob = item.data instanceof Blob ? item.data : await (await fetch(item.data)).blob();
        await storageService.saveFile(item.id, blob);
        // Remove data from metadata for persistence to save space in IDB
        const metadata = { ...item, data: '' };
        await storageService.saveMetadata(metadata);
      } else {
        sessionItems.push(item);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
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
        sessionItems.splice(itemIndex, 1);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (id: string) => {
      const sessionIndex = sessionItems.findIndex(i => i.id === id);
      if (sessionIndex > -1) {
        sessionItems.splice(sessionIndex, 1);
      } else {
        await storageService.deleteMetadata(id);
        await storageService.deleteFile(id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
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
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });

  return {
    media: allMedia,
    isLoading,
    addMedia: addMediaMutation.mutate,
    makePersistent: makePersistentMutation.mutate,
    deleteMedia: deleteMediaMutation.mutate,
    toggleStar: toggleStarMutation.mutate,
  };
};
