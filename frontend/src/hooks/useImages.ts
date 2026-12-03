import { useCallback, useEffect, useState } from 'react';
import { describeError, isAbort } from '../services/http';
import { imageService } from '../services/imageService';
import type { GalleryImage, ImageQuery, LoadStatus } from '../types';

interface ImagesState {
  images: GalleryImage[];
  status: LoadStatus;
  error: string;
  reload: () => void;
}

export function useImages(query: ImageQuery): ImagesState {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const { albumId, search } = query;

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    imageService
      .list({ albumId, search }, controller.signal)
      .then((data) => {
        setImages(data);
        setStatus('ready');
      })
      .catch((reason: unknown) => {
        if (isAbort(reason)) return;
        setError(describeError(reason));
        setStatus('error');
      });
    return () => controller.abort();
  }, [albumId, search, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { images, status, error, reload };
}
