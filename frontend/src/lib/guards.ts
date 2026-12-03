import type { Album, GalleryImage } from '../types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isNullableString = (value: unknown): value is string | null => value === null || typeof value === 'string';

const isNullableNumber = (value: unknown): value is number | null => value === null || typeof value === 'number';

export const isAlbum = (value: unknown): value is Album =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.name === 'string' &&
  isNullableString(value.description) &&
  typeof value.imageCount === 'number' &&
  typeof value.createdAtUtc === 'string';

export const isGalleryImage = (value: unknown): value is GalleryImage =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.title === 'string' &&
  isNullableString(value.description) &&
  typeof value.url === 'string' &&
  typeof value.originalFileName === 'string' &&
  typeof value.contentType === 'string' &&
  typeof value.sizeBytes === 'number' &&
  isNullableNumber(value.albumId) &&
  isNullableString(value.albumName) &&
  typeof value.uploadedAtUtc === 'string';

export const isListOf =
  <T>(guard: (value: unknown) => value is T) =>
  (value: unknown): value is T[] =>
    Array.isArray(value) && value.every(guard);

export const isProblem = (value: unknown): value is { title?: string; detail?: string; errors?: Record<string, string[]> } =>
  isRecord(value);
