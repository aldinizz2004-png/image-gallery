import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlbumFilter } from '../components/AlbumFilter';
import { AsyncView } from '../components/AsyncView';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ImageGrid } from '../components/ImageGrid';
import { Lightbox } from '../components/Lightbox';
import { SearchBar } from '../components/SearchBar';
import { SEARCH_DELAY_MS } from '../config';
import { useAlbums } from '../hooks/useAlbums';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useImages } from '../hooks/useImages';
import { useToast } from '../hooks/useToast';
import { describeError } from '../services/http';
import { imageService } from '../services/imageService';
import type { GalleryImage } from '../types';

const parseAlbumParam = (value: string | null): number | null =>
  value !== null && /^\d+$/.test(value) ? Number(value) : null;

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const albumId = parseAlbumParam(params.get('album'));
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, SEARCH_DELAY_MS);
  const { albums } = useAlbums();
  const { images, status, error, reload } = useImages({ albumId, search });
  const toast = useToast();

  const [openId, setOpenId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<GalleryImage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openIndex = images.findIndex((image) => image.id === openId);
  const openImage = openIndex >= 0 ? (images[openIndex] ?? null) : null;

  const selectAlbum = (id: number | null) => {
    const next = new URLSearchParams(params);
    if (id === null) next.delete('album');
    else next.set('album', String(id));
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchInput('');
    selectAlbum(null);
  };

  const step = (offset: number) => {
    const target = images[openIndex + offset];
    if (target !== undefined) setOpenId(target.id);
  };

  const confirmDelete = async () => {
    if (pendingDelete === null) return;
    setDeleting(true);
    try {
      await imageService.remove(pendingDelete.id);
      toast.success(`"${pendingDelete.title}" was deleted.`);
      setPendingDelete(null);
      setOpenId(null);
      reload();
    } catch (reason) {
      toast.error(describeError(reason));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = albumId !== null || search.trim() !== '';

  return (
    <>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1 page-title">Photos</h1>
          <p className="text-body-secondary mb-0">Browse, search and organize your images.</p>
        </div>
      </div>

      <section className="card glass mb-3" aria-label="Search and filters">
        <div className="card-body p-2 p-md-3 row g-2 align-items-center mx-0">
          <div className="col-12 col-lg-4">
            <SearchBar value={searchInput} onChange={setSearchInput} />
          </div>
          <div className="col-12 col-lg">
            <AlbumFilter albums={albums} value={albumId} onChange={selectAlbum} />
          </div>
        </div>
      </section>

      <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading photos">
        <p className="small text-body-secondary mb-3 px-2 result-count" aria-live="polite">
          {images.length} {images.length === 1 ? 'photo' : 'photos'}
        </p>
        {images.length === 0 ? (
          filtered ? (
            <EmptyState
              title="No matching photos"
              text="Try a different name or album."
              action={
                <button type="button" className="btn btn-outline-light rounded-pill px-4" onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <EmptyState
              title="No photos yet"
              text="Upload your first image to start the gallery."
              action={
                <Link to="/upload" className="btn btn-light rounded-pill px-4">
                  Upload image
                </Link>
              }
            />
          )
        ) : (
          <ImageGrid images={images} onOpen={(image) => setOpenId(image.id)} />
        )}
      </AsyncView>

      <Lightbox
        image={openImage}
        hasPrevious={openIndex > 0}
        hasNext={openIndex >= 0 && openIndex < images.length - 1}
        onPrevious={() => step(-1)}
        onNext={() => step(1)}
        onClose={() => setOpenId(null)}
        onDelete={setPendingDelete}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this image?"
        message={pendingDelete ? `"${pendingDelete.title}" will be removed from the gallery and from storage.` : ''}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
