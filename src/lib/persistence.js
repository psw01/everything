const DB_NAME = 'everything-media';
const STORE = 'files';

async function opfsAvailable() {
  return !!navigator.storage?.getDirectory;
}

async function saveOpfs(media) {
  const root = await navigator.storage.getDirectory();
  const handle = await root.getFileHandle(`${media.id}.json`, { create: true });
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(media));
  await writable.close();
}

function saveIndexedDb(media) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => {
      const tx = req.result.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(media);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function persistMedia(media) {
  if (await opfsAvailable()) {
    await saveOpfs(media);
    return 'opfs';
  }
  if ('indexedDB' in window) {
    await saveIndexedDb(media);
    return 'indexeddb';
  }
  localStorage.setItem(`media:${media.id}`, JSON.stringify(media));
  return 'localstorage';
}
