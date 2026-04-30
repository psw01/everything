import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMedia } from '../../hooks/useMedia';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Upload, Link as LinkIcon, Clipboard } from 'lucide-react';
import { MediaItem } from '../../types/media';

const MediaUploader = () => {
  const { addMedia } = useMedia();
  const [url, setUrl] = useState('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const item: MediaItem = {
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type,
          size: file.size,
          data: reader.result as string,
          createdAt: Date.now(),
          status: 'temporary',
          isStarred: false,
        };
        addMedia(item);
      };
      reader.readAsDataURL(file);
    });
  }, [addMedia]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleUrlImport = async () => {
    if (!url) return;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const item: MediaItem = {
        id: crypto.randomUUID(),
        name: url.split('/').pop() || 'imported-media',
        type: blob.type,
        size: blob.size,
        data: url,
        createdAt: Date.now(),
        status: 'temporary',
        isStarred: false,
        url: url,
      };
      addMedia(item);
      setUrl('');
    } catch (e) {
      console.error('Failed to import URL', e);
    }
  };

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1 || items[i].type.indexOf('video') !== -1 || items[i].type.indexOf('text') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            const item: MediaItem = {
              id: crypto.randomUUID(),
              name: `pasted-${Date.now()}`,
              type: file.type,
              size: file.size,
              data: reader.result as string,
              createdAt: Date.now(),
              status: 'temporary',
              isStarred: false,
            };
            addMedia(item);
          };
          reader.readAsDataURL(file);
        }
      }
      // Handle base64 strings in paste
      if (items[i].kind === 'string') {
        items[i].getAsString((str) => {
            if (str.startsWith('data:')) {
                // simple base64 check
                const item: MediaItem = {
                    id: crypto.randomUUID(),
                    name: `pasted-base64-${Date.now()}`,
                    type: str.split(';')[0].split(':')[1] || 'application/octet-stream',
                    size: str.length,
                    data: str,
                    createdAt: Date.now(),
                    status: 'temporary',
                    isStarred: false,
                  };
                  addMedia(item);
            }
        });
      }
    }
  }, [addMedia]);

  return (
    <Card className="p-6 mb-8" onPaste={handlePaste}>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-primary bg-primary/10' : 'border-gray-300 hover:border-primary'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-lg">Drag & drop media here, or click to select</p>
        <p className="text-sm text-gray-500 mt-2">Supports images, videos, PDFs, and more. You can also paste directly!</p>
      </div>

      <div className="mt-6 flex gap-4">
        <div className="flex-1 flex gap-2">
          <Input
            placeholder="Paste URL to import..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button onClick={handleUrlImport}>
            <LinkIcon className="h-4 w-4 mr-2" />
            Import URL
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default MediaUploader;
