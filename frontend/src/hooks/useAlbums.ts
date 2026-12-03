import { useCallback, useEffect, useState } from 'react';
import { albumService } from '../services/albumService';
import { describeError, isAbort } from '../services/http';
import type { Album, LoadStatus } from '../types';

interface AlbumsState {
  albums: Album[];
  status: LoadStatus;
  error: string;
  reload: () => void;
}

export function useAlbums(): AlbumsState {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    albumService
      .list(controller.signal)
      .then((data) => {
        setAlbums(data);
        setStatus('ready');
      })
      .catch((reason: unknown) => {
        if (isAbort(reason)) return;
        setError(describeError(reason));
        setStatus('error');
      });
    return () => controller.abort();
  }, [version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { albums, status, error, reload };
}
