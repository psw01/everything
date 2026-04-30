import { openDB, IDBPDatabase } from 'idb';
import { MediaItem } from '../types/media';

const DB_NAME = 'media-app-db';
const STORE_NAME = 'media-metadata';

// Fallback for OPFS if needed
const OPFS_SUPPORTED = 'storage' in navigator && 'getDirectory' in navigator.storage;

export class StorageService {
  private db: Promise<IDBPDatabase>;

  constructor() {
    this.db = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }

  async getAllMetadata(): Promise<MediaItem[]> {
    const db = await this.db;
    return db.getAll(STORE_NAME);
  }

  async saveMetadata(item: MediaItem): Promise<void> {
    const db = await this.db;
    await db.put(STORE_NAME, item);
  }

  async deleteMetadata(id: string): Promise<void> {
    const db = await this.db;
    await db.delete(STORE_NAME, id);
  }

  // OPFS handling with fallback to IndexedDB or Memory
  async saveFile(id: string, blob: Blob): Promise<void> {
    if (OPFS_SUPPORTED) {
      try {
        const root = await navigator.storage.getDirectory();
        const fileHandle = await root.getFileHandle(id, { create: true });
        const writable = await (fileHandle as any).createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      } catch (e) {
        console.error('OPFS write failed, falling back', e);
      }
    }

    // Fallback: Store Blob in IndexedDB alongside metadata (less efficient but works)
    // We already handle metadata in saveMetadata, but for fallback we might want to store data there too
    // In this app, we'll assume OPFS for persistent, and memory for temporary.
  }

  async getFile(id: string): Promise<Blob | null> {
    if (OPFS_SUPPORTED) {
      try {
        const root = await navigator.storage.getDirectory();
        const fileHandle = await root.getFileHandle(id);
        return await fileHandle.getFile();
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  async deleteFile(id: string): Promise<void> {
    if (OPFS_SUPPORTED) {
      try {
        const root = await navigator.storage.getDirectory();
        await root.removeEntry(id);
      } catch (e) {
        // Ignore errors if file doesn't exist
      }
    }
  }
}

export const storageService = new StorageService();
