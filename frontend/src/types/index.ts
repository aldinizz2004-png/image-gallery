export interface Album {
  id: number;
  name: string;
  description: string | null;
  imageCount: number;
  createdAtUtc: string;
}

export interface GalleryImage {
  id: number;
  title: string;
  description: string | null;
  url: string;
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
  albumId: number | null;
  albumName: string | null;
  uploadedAtUtc: string;
}

export interface AlbumInput {
  name: string;
  description: string;
}

export interface ImageMetaInput {
  title: string;
  description: string;
  albumId: number | null;
}

export interface UploadInput extends ImageMetaInput {
  file: File;
}

export interface ImageQuery {
  albumId: number | null;
  search: string;
}

export type LoadStatus = 'loading' | 'ready' | 'error';

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export interface Notice {
  id: number;
  text: string;
  tone: 'success' | 'error';
}
