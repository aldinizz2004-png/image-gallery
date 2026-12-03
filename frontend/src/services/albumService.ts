import { isAlbum, isListOf } from '../lib/guards';
import type { Album, AlbumInput } from '../types';
import { jsonInit, request } from './http';

const parseAlbum = (value: unknown): Album => {
  if (!isAlbum(value)) throw new Error('The server sent an unexpected album format.');
  return value;
};

const toBody = (input: AlbumInput) => ({
  name: input.name.trim(),
  description: input.description.trim() === '' ? null : input.description.trim(),
});

export const albumService = {
  async list(signal?: AbortSignal): Promise<Album[]> {
    const data = await request('/api/albums', { signal });
    if (!isListOf(isAlbum)(data)) throw new Error('The server sent an unexpected album list.');
    return data;
  },

  async create(input: AlbumInput): Promise<Album> {
    return parseAlbum(await request('/api/albums', jsonInit('POST', toBody(input))));
  },

  async update(id: number, input: AlbumInput): Promise<Album> {
    return parseAlbum(await request(`/api/albums/${id}`, jsonInit('PUT', toBody(input))));
  },

  async remove(id: number): Promise<void> {
    await request(`/api/albums/${id}`, { method: 'DELETE' });
  },
};
