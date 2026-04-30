export type MediaStatus = 'temporary' | 'persistent';

export interface MediaItem {
  id: string;
  name: string;
  type: string;
  size: number;
  data: string | Blob; // base64 or blob
  thumbnail?: string;
  createdAt: number;
  status: MediaStatus;
  isStarred: boolean;
  url?: string; // Original URL if imported
}
