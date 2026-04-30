import React, { useState } from 'react';
import { useMedia } from '../../hooks/useMedia';
import MediaItem from './MediaItem';
import { Input } from '../ui/input';
import { Search, SlidersHorizontal, Star } from 'lucide-react';
import { Button } from '../ui/button';

const MediaGallery = () => {
  const { media, isLoading } = useMedia();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  const filteredMedia = media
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

  if (isLoading) return <div className="text-center py-10">Loading your media...</div>;

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between">
        <div className="flex flex-1 gap-4 w-full">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search media..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant={showStarredOnly ? "default" : "outline"}
            onClick={() => setShowStarredOnly(!showStarredOnly)}
            className="flex gap-2"
          >
            <Star className={`h-4 w-4 ${showStarredOnly ? 'fill-current' : ''}`} />
            Starred
          </Button>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <select
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:w-[180px]"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="size-large">Largest First</option>
            <option value="size-small">Smallest First</option>
          </select>
        </div>
      </div>

      {filteredMedia.length === 0 ? (
        <div className="text-center py-20 bg-muted/50 rounded-xl border-2 border-dashed">
          <p className="text-muted-foreground">No media found. Try uploading some!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMedia.map((item) => (
            <MediaItem key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
