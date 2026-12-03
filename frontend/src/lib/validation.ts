import { ACCEPTED_TYPES, MAX_FILE_BYTES } from '../config';
import { formatBytes } from './format';
import type { AlbumInput, FieldErrors, ImageMetaInput } from '../types';

export const LIMITS = {
  albumName: { min: 2, max: 100 },
  albumDescription: 300,
  imageTitle: { min: 2, max: 150 },
  imageDescription: 500,
} as const;

export type AlbumField = 'name' | 'description';
export type ImageField = 'title' | 'description' | 'file';

const isAcceptedType = (type: string): boolean => (ACCEPTED_TYPES as readonly string[]).includes(type);

export const validateAlbum = (input: AlbumInput): FieldErrors<AlbumField> => {
  const errors: FieldErrors<AlbumField> = {};
  const name = input.name.trim();
  if (name.length < LIMITS.albumName.min || name.length > LIMITS.albumName.max) {
    errors.name = `Name must be ${LIMITS.albumName.min} to ${LIMITS.albumName.max} characters.`;
  }
  if (input.description.trim().length > LIMITS.albumDescription) {
    errors.description = `Description can have up to ${LIMITS.albumDescription} characters.`;
  }
  return errors;
};

export const validateImageMeta = (input: ImageMetaInput, titleRequired: boolean): FieldErrors<ImageField> => {
  const errors: FieldErrors<ImageField> = {};
  const title = input.title.trim();
  const titleMissing = titleRequired && title.length < LIMITS.imageTitle.min;
  if (titleMissing || title.length > LIMITS.imageTitle.max) {
    errors.title = `Title must be ${LIMITS.imageTitle.min} to ${LIMITS.imageTitle.max} characters.`;
  }
  if (input.description.trim().length > LIMITS.imageDescription) {
    errors.description = `Description can have up to ${LIMITS.imageDescription} characters.`;
  }
  return errors;
};

export const validateFile = (file: File | null): string | undefined => {
  if (file === null) return 'Choose an image to upload.';
  if (!isAcceptedType(file.type)) return 'Only JPEG, PNG, GIF and WebP images are allowed.';
  if (file.size === 0) return 'The file is empty.';
  if (file.size > MAX_FILE_BYTES) return `The file is larger than ${formatBytes(MAX_FILE_BYTES)}.`;
  return undefined;
};
