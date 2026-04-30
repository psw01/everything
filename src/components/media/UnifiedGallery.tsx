import React, { useCallback, useState, useEffect, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMedia } from '../../hooks/useMedia';
import MediaItem from './MediaItem';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, SlidersHorizontal, Star, UploadCloud, Link as LinkIcon, Plus, X, Moon, Sun, Monitor, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { MediaItem as MediaItemType, ThemeType } from '../../types/media';
import { useToast } from '../../hooks/useToast';

const UnifiedGallery = () => {
  const { media, isLoading, addMedia } = useMedia();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const [pendingUrl, setPendingUrl] = useState('');
  const [isUrlMedia, setIsUrlMedia] = useState(true);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
        const reader = new FileReader();
        reader.onload = async () => {
          const item: MediaItemType = {
            id: crypto.randomUUID(),
            name: file.name,
            type: file.type,
            size: file.size,
            data: reader.result as string,
            createdAt: Date.now(),
            status: 'temporary',
            isStarred: false,
          };
          await addMedia(item);
          toast(`Uploaded ${file.name}`, 'success');
        };
        reader.readAsDataURL(file);
    }
  }, [addMedia, toast]);

  const { getRootProps, getInputProps, isDragActive, open: openFileSelect } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true
  });

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === 'file') {
            const file = item.getAsFile();
            if (file) onDrop([file]);
          } else if (item.kind === 'string') {
            item.getAsString(async (str) => {
              if (str.startsWith('http')) {
                setPendingUrl(str);
                setUrlModalOpen(true);
              } else if (str.startsWith('data:')) {
                 const newItem: MediaItemType = {
                    id: crypto.randomUUID(),
                    name: `pasted-base64-${Date.now()}`,
                    type: str.split(';')[0].split(':')[1] || 'application/octet-stream',
                    size: str.length,
                    data: str,
                    createdAt: Date.now(),
                    status: 'temporary',
                    isStarred: false,
                  };
                  await addMedia(newItem);
                  toast('Pasted media from clipboard', 'success');
              }
            });
          }
        }
    };
    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [onDrop, addMedia, toast]);

  const handleUrlConfirm = async () => {
    try {
      if (isUrlMedia) {
        const response = await fetch(pendingUrl);
        const blob = await response.blob();
        const item: MediaItemType = {
          id: crypto.randomUUID(),
          name: pendingUrl.split('/').pop() || 'imported-media',
          type: blob.type,
          size: blob.size,
          data: pendingUrl,
          createdAt: Date.now(),
          status: 'temporary',
          isStarred: false,
          url: pendingUrl,
        };
        await addMedia(item);
        toast('Fetched remote media', 'success');
      } else {
        const item: MediaItemType = {
          id: crypto.randomUUID(),
          name: `Link: ${pendingUrl.substring(0, 20)}...`,
          type: 'text/plain',
          size: pendingUrl.length,
          data: `data:text/plain;base64,${btoa(pendingUrl)}`,
          createdAt: Date.now(),
          status: 'temporary',
          isStarred: false,
          url: pendingUrl,
        };
        await addMedia(item);
        toast('Saved link as text', 'success');
      }
      setUrlModalOpen(false);
      setPendingUrl('');
    } catch (e) {
      toast('Failed to process URL', 'error');
      console.error('URL import failed', e);
    }
  };

  const filteredMedia = useMemo(() => {
    return media
      .filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
        const matchesStar = showStarredOnly ? item.isStarred : true;
        return matchesSearch && matchesStar;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.createdAt - a.createdAt;
        if (sortBy === 'oldest') return a.createdAt - b.createdAt;
        if (sortBy === 'size-large') return b.size - a.size;
        if (sortBy === 'size-small') return a.size - b.size;
        return 0;
      });
  }, [media, search, sortBy, showStarredOnly]);

  return (
    <div {...getRootProps()} className="min-h-screen relative pb-20">
      <input {...getInputProps()} />

      <AnimatePresence>
        {isDragActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-primary/20 backdrop-blur-md border-4 border-dashed border-primary flex items-center justify-center pointer-events-none"
          >
            <div className="bg-background p-8 rounded-full shadow-2xl">
              <UploadCloud className="h-20 w-20 text-primary animate-bounce" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="sticky top-0 z-40 w-full bg-background/60 backdrop-blur-xl border-b border-border/50 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl">
             <Monitor className="text-primary-foreground h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Media<span className="text-primary">Hub</span></h1>
        </div>

        <div className="flex-1 max-w-xl w-full flex gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-40" />
                <Input
                    placeholder="Search anything..."
                    className="pl-10 bg-muted/40 border-none h-11 focus-visible:ring-1 focus-visible:ring-primary rounded-xl"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl" onClick={() => setShowStarredOnly(!showStarredOnly)}>
                <Star className={`h-5 w-5 ${showStarredOnly ? 'fill-yellow-400 text-yellow-400' : 'opacity-40'}`} />
            </Button>
        </div>

        <div className="flex items-center gap-2">
            <select
                className="bg-muted/40 text-xs font-medium rounded-xl h-11 px-4 border-none outline-none focus:ring-1 focus:ring-primary"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
            >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="size-large">Largest</option>
                <option value="size-small">Smallest</option>
            </select>

            <div className="flex bg-muted/40 rounded-xl p-1">
                {(['light-day', 'light-night', 'dark-day', 'dark-night'] as ThemeType[]).map((t) => (
                    <Button
                        key={t}
                        variant={theme === t ? "secondary" : "ghost"}
                        size="icon"
                        className="h-9 w-9 rounded-lg"
                        onClick={() => setTheme(t)}
                    >
                        {t.includes('light') ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                ))}
            </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-10">
        {isLoading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
                <p className="text-sm opacity-50">Initializing Local Vault...</p>
            </div>
        ) : filteredMedia.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-40 text-center">
                <div className="bg-muted/30 p-10 rounded-full mb-6">
                    <UploadCloud className="h-16 w-16 opacity-10" />
                </div>
                <h3 className="text-2xl font-semibold opacity-80 mb-2">The vault is empty</h3>
                <p className="max-w-md opacity-40 mb-8">Drop files anywhere, paste a URL, or click the plus button to start managing your local media.</p>
                <Button size="lg" className="rounded-2xl h-14 px-8 shadow-xl hover:shadow-primary/20 transition-all gap-2" onClick={openFileSelect}>
                    <Plus className="h-5 w-5" />
                    Upload Media
                </Button>
            </div>
        ) : (
            <motion.div
                layout
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6"
            >
                <AnimatePresence mode='popLayout'>
                    {filteredMedia.map((item) => (
                        <MediaItem key={item.id} item={item} />
                    ))}
                </AnimatePresence>
            </motion.div>
        )}
      </main>

      <Button
        onClick={openFileSelect}
        className="fixed bottom-8 right-8 h-16 w-16 rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all z-50 p-0"
      >
        <Plus className="h-8 w-8" />
      </Button>

      <Dialog open={urlModalOpen} onOpenChange={setUrlModalOpen}>
        <DialogContent className="rounded-3xl border-none">
          <DialogHeader>
            <DialogTitle>Remote Link Detected</DialogTitle>
            <DialogDescription>
              We found a URL in your clipboard. How should we process it?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-xs font-mono bg-muted p-3 rounded-lg break-all opacity-70 mb-6">{pendingUrl}</p>
            <div className="grid grid-cols-2 gap-4">
                <Button
                    variant={isUrlMedia ? "default" : "outline"}
                    className="h-20 flex-col gap-2 rounded-2xl"
                    onClick={() => setIsUrlMedia(true)}
                >
                    <UploadCloud className="h-5 w-5" />
                    Fetch Media
                </Button>
                <Button
                    variant={!isUrlMedia ? "default" : "outline"}
                    className="h-20 flex-col gap-2 rounded-2xl"
                    onClick={() => setIsUrlMedia(false)}
                >
                    <FileText className="h-5 w-5" />
                    Save as Text
                </Button>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setUrlModalOpen(false)}>Cancel</Button>
            <Button onClick={handleUrlConfirm} className="rounded-xl px-8">Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UnifiedGallery;
