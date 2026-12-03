import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlbumForm } from '../components/AlbumForm';
import { AsyncView } from '../components/AsyncView';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useAlbums } from '../hooks/useAlbums';
import { useToast } from '../hooks/useToast';
import type { AlbumField } from '../lib/validation';
import { albumService } from '../services/albumService';
import { ApiError, describeError } from '../services/http';
import type { Album, AlbumInput, FieldErrors } from '../types';

const serverFieldErrors = (reason: unknown): FieldErrors<AlbumField> => {
  if (!(reason instanceof ApiError)) return {};
  if (reason.status === 409) return { name: reason.message };
  return { name: reason.fieldErrors.name, description: reason.fieldErrors.description };
};

export function AlbumsPage() {
  const { albums, status, error, reload } = useAlbums();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [createErrors, setCreateErrors] = useState<FieldErrors<AlbumField>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editErrors, setEditErrors] = useState<FieldErrors<AlbumField>>({});
  const [pendingDelete, setPendingDelete] = useState<Album | null>(null);

  const create = async (input: AlbumInput) => {
    setBusy(true);
    setCreateErrors({});
    try {
      const created = await albumService.create(input);
      toast.success(`Album "${created.name}" was created.`);
      reload();
    } catch (reason) {
      setCreateErrors(serverFieldErrors(reason));
      toast.error(describeError(reason));
    } finally {
      setBusy(false);
    }
  };

  const update = async (album: Album, input: AlbumInput) => {
    setBusy(true);
    setEditErrors({});
    try {
      const saved = await albumService.update(album.id, input);
      toast.success(`Album "${saved.name}" was updated.`);
      setEditingId(null);
      reload();
    } catch (reason) {
      setEditErrors(serverFieldErrors(reason));
      toast.error(describeError(reason));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (pendingDelete === null) return;
    setBusy(true);
    try {
      await albumService.remove(pendingDelete.id);
      toast.success(`Album "${pendingDelete.name}" was deleted.`);
      reload();
    } catch (reason) {
      toast.error(describeError(reason));
    } finally {
      setPendingDelete(null);
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h1 className="h2 mb-1 page-title">Albums</h1>
        <p className="text-body-secondary mb-0">Group your photos. Deleting an album keeps its photos.</p>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <section className="card glass">
            <header className="card-header bg-transparent border-0 pt-3 px-4">
              <h2 className="h6 text-body-secondary mb-0">New album</h2>
            </header>
            <div className="card-body p-4 pt-2">
              <AlbumForm
                idPrefix="new-album"
                initial={{ name: '', description: '' }}
                submitLabel="Create album"
                busy={busy}
                serverErrors={createErrors}
                onSubmit={create}
              />
            </div>
          </section>
        </div>

        <div className="col-lg-8">
          <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading albums">
            {albums.length === 0 ? (
              <EmptyState title="No albums yet" text="Create your first album to organize photos." />
            ) : (
              <ul className="list-unstyled d-grid gap-3 mb-0 album-list">
                {albums.map((album) => (
                  <li key={album.id}>
                    <article className="card glass album-card">
                      <div className="card-body p-4">
                        {editingId === album.id ? (
                          <AlbumForm
                            idPrefix={`edit-album-${album.id}`}
                            initial={{ name: album.name, description: album.description ?? '' }}
                            submitLabel="Save changes"
                            busy={busy}
                            serverErrors={editErrors}
                            onSubmit={(input) => update(album, input)}
                            onCancel={() => {
                              setEditingId(null);
                              setEditErrors({});
                            }}
                          />
                        ) : (
                          <>
                            <div className="d-flex align-items-start justify-content-between gap-3">
                              <div className="min-w-0">
                                <h3 className="h5 mb-1">{album.name}</h3>
                                <p className="text-body-secondary mb-0">{album.description ?? 'No description.'}</p>
                              </div>
                              <span className="badge rounded-pill text-bg-secondary fw-normal flex-none">
                                {album.imageCount} {album.imageCount === 1 ? 'photo' : 'photos'}
                              </span>
                            </div>
                            <div className="d-flex flex-wrap gap-2 mt-3">
                              <Link to={`/?album=${album.id}`} className="btn btn-outline-light btn-sm rounded-pill px-3">
                                View photos
                              </Link>
                              <button
                                type="button"
                                className="btn btn-outline-light btn-sm rounded-pill px-3"
                                onClick={() => {
                                  setEditErrors({});
                                  setEditingId(album.id);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm rounded-pill px-3 ms-auto"
                                aria-label={`Delete album ${album.name}`}
                                onClick={() => setPendingDelete(album)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </AsyncView>
        </div>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this album?"
        message={pendingDelete ? `"${pendingDelete.name}" will be removed. Its photos stay in the gallery without an album.` : ''}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
