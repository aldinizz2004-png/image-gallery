import type { ChangeEvent } from 'react';
import type { Album } from '../types';

interface AlbumSelectProps {
  id: string;
  albums: Album[];
  value: number | null;
  onChange: (albumId: number | null) => void;
}

export function AlbumSelect({ id, albums, value, onChange }: AlbumSelectProps) {
  return (
    <select
      id={id}
      className="form-select"
      value={value === null ? '' : String(value)}
      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
        onChange(event.target.value === '' ? null : Number(event.target.value))
      }
    >
      <option value="">No album</option>
      {albums.map((album) => (
        <option key={album.id} value={album.id}>
          {album.name}
        </option>
      ))}
    </select>
  );
}
