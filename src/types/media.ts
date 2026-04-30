export type MediaStatus = 'temporary' | 'persistent';

export interface MediaItem {
  id: string;
  name: string;
  type: string;
  size: number;
  data: string | Blob;
  thumbnail?: string;
  createdAt: number;
  status: MediaStatus;
  isStarred: boolean;
  url?: string;
}

export type ThemeType = 'dark-day' | 'dark-night' | 'light-day' | 'light-night';
