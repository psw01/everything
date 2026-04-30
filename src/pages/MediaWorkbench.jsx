import { MediaLoader } from '../components/MediaLoader';
import { MediaGallery } from '../components/MediaGallery';

export function MediaWorkbench() {
  return (
    <main className="shell">
      <h1>Everything · Media Ingestion</h1>
      <MediaLoader />
      <MediaGallery />
    </main>
  );
}
