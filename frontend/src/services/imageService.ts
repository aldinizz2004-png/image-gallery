import { isGalleryImage, isListOf } from '../lib/guards';
import type { GalleryImage, ImageMetaInput, ImageQuery, UploadInput } from '../types';
import { jsonInit, request } from './http';

const parseImage = (value: unknown): GalleryImage => {
  if (!isGalleryImage(value)) throw new Error('The server sent an unexpected image format.');
  return value;
};

const metaBody = (input: ImageMetaInput) => ({
  title: input.title.trim(),
  description: input.description.trim() === '' ? null : input.description.trim(),
  albumId: input.albumId,
});

export const imageService = {
  async list(query: ImageQuery, signal?: AbortSignal): Promise<GalleryImage[]> {
    const params = new URLSearchParams();
    if (query.albumId !== null) params.set('albumId', String(query.albumId));
    if (query.search.trim() !== '') params.set('search', query.search.trim());
    const suffix = params.toString() === '' ? '' : `?${params.toString()}`;
    const data = await request(`/api/images${suffix}`, { signal });
    if (!isListOf(isGalleryImage)(data)) throw new Error('The server sent an unexpected image list.');
    return data;
  },

  async get(id: number, signal?: AbortSignal): Promise<GalleryImage> {
    return parseImage(await request(`/api/images/${id}`, { signal }));
  },

  async upload(input: UploadInput): Promise<GalleryImage> {
    const form = new FormData();
    form.append('file', input.file);
    if (input.title.trim() !== '') form.append('title', input.title.trim());
    if (input.description.trim() !== '') form.append('description', input.description.trim());
    if (input.albumId !== null) form.append('albumId', String(input.albumId));
    return parseImage(await request('/api/images', { method: 'POST', body: form }));
  },

  async update(id: number, input: ImageMetaInput): Promise<GalleryImage> {
    return parseImage(await request(`/api/images/${id}`, jsonInit('PUT', metaBody(input))));
  },

  async remove(id: number): Promise<void> {
    await request(`/api/images/${id}`, { method: 'DELETE' });
  },
};
