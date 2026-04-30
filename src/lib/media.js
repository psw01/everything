export const isDataUri = (v) => /^data:[^;]+;base64,/.test(v.trim());

export async function createMediaFromFile(file) {
  const url = URL.createObjectURL(file);
  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type || 'application/octet-stream',
    source: 'file',
    size: file.size,
    createdAt: Date.now(),
    contentUrl: url,
    starred: false
  };
}

export async function createMediaFromUrl(rawUrl) {
  const url = new URL(rawUrl);
  return {
    id: crypto.randomUUID(),
    name: url.pathname.split('/').pop() || url.hostname,
    type: 'remote',
    source: 'url',
    size: 0,
    createdAt: Date.now(),
    contentUrl: url.toString(),
    starred: false
  };
}

export async function createMediaFromPaste(text) {
  if (isDataUri(text)) {
    return {
      id: crypto.randomUUID(),
      name: 'pasted-data-uri',
      type: text.slice(5, text.indexOf(';')),
      source: 'paste',
      size: text.length,
      createdAt: Date.now(),
      contentUrl: text,
      starred: false
    };
  }
  return createMediaFromUrl(text);
}
