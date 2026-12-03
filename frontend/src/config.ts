export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5090').replace(/\/+$/, '');

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const;

export const SEARCH_DELAY_MS = 300;
