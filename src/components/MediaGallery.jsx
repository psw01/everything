import { DndContext, PointerSensor, useSensor, useSensors, closestCenter } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { persistMedia } from '../lib/persistence';
import { useMediaStore } from '../lib/store';

function MediaCard({ item }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const removeMedia = useMediaStore((s) => s.removeMedia);
  const toggleStar = useMediaStore((s) => s.toggleStar);

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <article ref={setNodeRef} style={style} className="card" {...attributes} {...listeners}>
      {item.type.startsWith('image') ? <img src={item.contentUrl} alt={item.name} /> : <a href={item.contentUrl}>{item.name}</a>}
      <div className="card-actions">
        <button onClick={() => toggleStar(item.id)}>{item.starred ? '★' : '☆'}</button>
        <button onClick={() => removeMedia(item.id)}>Delete</button>
        <button onClick={() => persistMedia(item)}>Make Persistence</button>
        <a download={item.name} href={item.contentUrl}>Download</a>
      </div>
    </article>
  );
}

export function MediaGallery() {
  const sensors = useSensors(useSensor(PointerSensor));
  const { media, query, sortBy, setQuery, setSortBy, reorder } = useMediaStore();

  const visible = [...media]
    .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sortBy === 'starred' ? Number(b.starred) - Number(a.starred) : b.createdAt - a.createdAt);

  return (
    <section>
      <div className="row">
        <input placeholder="Search media" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="recent">Most recent</option>
          <option value="starred">Starred first</option>
        </select>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          const oldIndex = media.findIndex((m) => m.id === active.id);
          const newIndex = media.findIndex((m) => m.id === over.id);
          reorder(arrayMove(media, oldIndex, newIndex));
        }}
      >
        <SortableContext items={visible.map((x) => x.id)} strategy={rectSortingStrategy}>
          <div className="grid">{visible.map((item) => <MediaCard key={item.id} item={item} />)}</div>
        </SortableContext>
      </DndContext>
    </section>
  );
}
