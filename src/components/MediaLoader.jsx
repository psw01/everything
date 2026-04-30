import { useState } from 'react';
import { createMediaFromFile, createMediaFromPaste, createMediaFromUrl } from '../lib/media';
import { useMediaStore } from '../lib/store';

export function MediaLoader() {
  const addMedia = useMediaStore((s) => s.addMedia);
  const [url, setUrl] = useState('');

  const onFiles = async (files) => {
    const created = await Promise.all([...files].map(createMediaFromFile));
    addMedia(created);
  };

  const onDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  const onPaste = async (e) => {
    const text = e.clipboardData.getData('text');
    if (text) addMedia([await createMediaFromPaste(text)]);
    if (e.clipboardData.files?.length) onFiles(e.clipboardData.files);
  };

  const importUrl = async () => {
    if (!url.trim()) return;
    addMedia([await createMediaFromUrl(url.trim())]);
    setUrl('');
  };

  return (
    <section className="panel" onDragOver={(e) => e.preventDefault()} onDrop={onDrop} onPaste={onPaste}>
      <p>Paste, drag/drop, select file, or import URL</p>
      <div className="row">
        <input type="file" multiple onChange={(e) => onFiles(e.target.files)} />
        <input placeholder="https://... or data:..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <button onClick={importUrl}>Import URL</button>
      </div>
    </section>
  );
}
