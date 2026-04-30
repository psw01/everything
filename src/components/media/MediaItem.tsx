import React, { useState, useEffect } from 'react';
import { MediaItem as MediaItemType } from '../../types/media';
import { Card, CardContent, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Trash2, Download, Save, Star, FileText, Film, Image as ImageIcon, File } from 'lucide-react';
import { useMedia } from '../../hooks/useMedia';
import { storageService } from '../../services/storage';

interface Props {
  item: MediaItemType;
}

const MediaItem = ({ item }: Props) => {
  const { deleteMedia, makePersistent, toggleStar } = useMedia();
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      if (item.status === 'persistent') {
        const blob = await storageService.getFile(item.id);
        if (blob) {
          setDataUrl(URL.createObjectURL(blob));
        }
      } else {
        setDataUrl(item.data as string);
      }
    };
    loadData();
    return () => {
        if (dataUrl && dataUrl.startsWith('blob:')) {
            URL.revokeObjectURL(dataUrl);
        }
    };
  }, [item]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = item.name;
    a.click();
  };

  const renderPreview = () => {
    if (item.type.startsWith('image/')) {
      return <img src={dataUrl || ''} alt={item.name} className="h-full w-full object-cover rounded-t-lg" />;
    }
    if (item.type.startsWith('video/')) {
      return <video src={dataUrl || ''} className="h-full w-full object-cover rounded-t-lg" controls />;
    }
    if (item.type.includes('pdf')) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-500">
                <FileText className="h-12 w-12 mb-2" />
                <span className="text-xs uppercase font-bold">PDF Document</span>
            </div>
        );
    }
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-500">
        <File className="h-12 w-12 mb-2" />
        <span className="text-xs truncate px-2">{item.type}</span>
      </div>
    );
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden group">
      <div className="relative aspect-video bg-muted overflow-hidden">
        {renderPreview()}
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-2 right-2 rounded-full bg-white/80 hover:bg-white ${item.isStarred ? 'text-yellow-500' : 'text-gray-400'}`}
          onClick={() => toggleStar(item.id)}
        >
          <Star className={`h-5 w-5 ${item.isStarred ? 'fill-current' : ''}`} />
        </Button>
        <Badge className="absolute bottom-2 left-2" variant={item.status === 'persistent' ? 'default' : 'secondary'}>
          {item.status}
        </Badge>
      </div>
      <CardContent className="p-3 flex-1">
        <h3 className="font-semibold text-sm truncate" title={item.name}>{item.name}</h3>
        <p className="text-xs text-muted-foreground mt-1">
          {(item.size / 1024 / 1024).toFixed(2)} MB • {new Date(item.createdAt).toLocaleDateString()}
        </p>
      </CardContent>
      <CardFooter className="p-2 pt-0 grid grid-cols-3 gap-1">
        <Button variant="outline" size="sm" onClick={() => deleteMedia(item.id)} className="text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
        {item.status === 'temporary' && (
          <Button variant="outline" size="sm" onClick={() => makePersistent(item.id)}>
            <Save className="h-4 w-4" />
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={handleDownload} className="col-start-3">
          <Download className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MediaItem;
