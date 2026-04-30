import { create } from 'zustand';

export const useMediaStore = create((set) => ({
  media: [],
  query: '',
  sortBy: 'recent',
  addMedia: (items) => set((s) => ({ media: [...items, ...s.media] })),
  removeMedia: (id) => set((s) => ({ media: s.media.filter((m) => m.id !== id) })),
  toggleStar: (id) => set((s) => ({ media: s.media.map((m) => m.id === id ? { ...m, starred: !m.starred } : m) })),
  setQuery: (query) => set({ query }),
  setSortBy: (sortBy) => set({ sortBy }),
  reorder: (next) => set({ media: next })
}));
