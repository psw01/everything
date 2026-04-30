import React, { useState, useEffect } from 'react';
import { MediaItem as MediaItemType } from '../../types/media';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Trash2, Download, Save, Star, FileText, File, ExternalLink } from 'lucide-react';
import { useMedia } from '../../hooks/useMedia';
import { storageService } from '../../services/storage';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  item: MediaItemType;
}

const MediaItem = ({ item }: Props) => {
  const { deleteMedia, makePersistent, toggleStar } = useMedia();
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      if (item.status === 'persistent') {
        const blob = await storageService.getFile(item.id);
        if (blob && active) {
          setDataUrl(URL.createObjectURL(blob));
        }
      } else {
        if (active) setDataUrl(item.data as string);
      }
    };
    loadData();
    return () => {
        active = false;
        if (dataUrl && dataUrl.startsWith('blob:')) {
            URL.revokeObjectURL(dataUrl);
        }
    };
  }, [item.id, item.status, item.data]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = item.name;
    a.click();
  };

  const renderPreview = () => {
    if (item.type.startsWith('image/')) {
      return <img src={dataUrl || ''} alt={item.name} className="h-full w-full object-cover" />;
    }
    if (item.type.startsWith('video/')) {
      return <video src={dataUrl || ''} className="h-full w-full object-cover" />;
    }
    return (
      <div className="flex flex-col items-center justify-center h-full bg-muted/30">
        {item.type.includes('pdf') ? <FileText className="h-10 w-10 opacity-50" /> : <File className="h-10 w-10 opacity-50" />}
        <span className="text-[10px] mt-2 opacity-50 uppercase font-bold tracking-tighter">{item.type.split('/')[1] || 'FILE'}</span>
      </div>
    );
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="group relative overflow-hidden border-none bg-card/50 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 ring-1 ring-white/10">
        <div className="relative aspect-square overflow-hidden">
          {renderPreview()}

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
            <div className="flex justify-between items-center gap-2">
                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full" onClick={() => toggleStar(item.id)}>
                    <Star className={`h-4 w-4 ${item.isStarred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                </Button>
                <div className="flex gap-1">
                    <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full" onClick={handleDownload}>
                        <Download className="h-4 w-4" />
                    </Button>
                    {item.status === 'temporary' && (
                        <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full text-blue-400" onClick={() => makePersistent(item.id)}>
                            <Save className="h-4 w-4" />
                        </Button>
                    )}
                    <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full" onClick={() => deleteMedia(item.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          </div>

          <Badge className="absolute top-2 left-2 backdrop-blur-md bg-white/20 border-none text-[10px] uppercase font-bold" variant="outline">
            {item.status}
          </Badge>

          {item.url && (
             <Badge className="absolute top-2 right-2 backdrop-blur-md bg-blue-500/20 border-none" variant="outline">
                <ExternalLink className="h-3 w-3" />
             </Badge>
          )}
        </div>

        <CardContent className="p-3">
          <p className="text-xs font-medium truncate" title={item.name}>{item.name}</p>
          <div className="flex justify-between items-center mt-1">
            <span className="text-[10px] opacity-60">{(item.size / 1024 / 1024).toFixed(1)} MB</span>
            <span className="text-[10px] opacity-60">{new Date(item.createdAt).toLocaleDateString()}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default MediaItem;
