import type { Album } from '../types';

interface AlbumFilterProps {
  albums: Album[];
  value: number | null;
  onChange: (albumId: number | null) => void;
}

export function AlbumFilter({ albums, value, onChange }: AlbumFilterProps) {
  const chipClass = (active: boolean): string =>
    active
      ? 'btn btn-sm btn-light rounded-pill px-3 chip-btn chip-btn-on'
      : 'btn btn-sm btn-link text-body-secondary text-decoration-none rounded-pill px-3 chip-btn';

  return (
    <div className="d-flex flex-wrap gap-1" role="group" aria-label="Filter by album">
      <button type="button" className={chipClass(value === null)} aria-pressed={value === null} onClick={() => onChange(null)}>
        All photos
      </button>
      {albums.map((album) => (
        <button
          key={album.id}
          type="button"
          className={chipClass(value === album.id)}
          aria-pressed={value === album.id}
          onClick={() => onChange(album.id)}
        >
          {album.name}
        </button>
      ))}
    </div>
  );
}
