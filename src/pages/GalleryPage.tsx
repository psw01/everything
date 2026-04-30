import React from 'react';
import MediaUploader from '../components/media/MediaUploader';
import MediaGallery from '../components/media/MediaGallery';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const GalleryPage = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <header className="mb-10 text-center md:text-left">
        <h1 className="text-4xl font-extrabold tracking-tight">Media Hub</h1>
        <p className="text-muted-foreground mt-2">Manage your images, videos, and documents locally.</p>
      </header>

      <Tabs defaultValue="gallery" className="w-full">
        <div className="flex justify-center md:justify-start mb-6">
          <TabsList>
            <TabsTrigger value="gallery">My Gallery</TabsTrigger>
            <TabsTrigger value="upload">Upload Media</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="upload">
          <MediaUploader />
        </TabsContent>

        <TabsContent value="gallery">
          <MediaGallery />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GalleryPage;
