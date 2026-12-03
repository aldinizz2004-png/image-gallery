import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ImageFields } from '../components/ImageFields';
import { ImageMeta } from '../components/ImageMeta';
import { useAlbums } from '../hooks/useAlbums';
import { useToast } from '../hooks/useToast';
import { validateImageMeta } from '../lib/validation';
import type { ImageField } from '../lib/validation';
import { ApiError, describeError, isAbort } from '../services/http';
import { imageService } from '../services/imageService';
import type { FieldErrors, GalleryImage, ImageMetaInput, LoadStatus } from '../types';

const toMeta = (image: GalleryImage): ImageMetaInput => ({
  title: image.title,
  description: image.description ?? '',
  albumId: image.albumId,
});

export function ImageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { albums } = useAlbums();
  const [image, setImage] = useState<GalleryImage | null>(null);
  const [meta, setMeta] = useState<ImageMetaInput>({ title: '', description: '', albumId: null });
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState('');
  const [missing, setMissing] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<ImageField>>({});
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const numericId = id !== undefined && /^\d+$/.test(id) ? Number(id) : null;
    if (numericId === null) {
      setMissing(true);
      setStatus('ready');
      return undefined;
    }
    const controller = new AbortController();
    setStatus('loading');
    setMissing(false);
    imageService
      .get(numericId, controller.signal)
      .then((loaded) => {
        setImage(loaded);
        setMeta(toMeta(loaded));
        setStatus('ready');
      })
      .catch((reason: unknown) => {
        if (isAbort(reason)) return;
        if (reason instanceof ApiError && reason.status === 404) {
          setMissing(true);
          setStatus('ready');
          return;
        }
        setError(describeError(reason));
        setStatus('error');
      });
    return () => controller.abort();
  }, [id]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (image === null) return;
    const found = validateImageMeta(meta, true);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      const updated = await imageService.update(image.id, meta);
      setImage(updated);
      setMeta(toMeta(updated));
      toast.success('Changes saved.');
    } catch (reason) {
      toast.error(describeError(reason));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (image === null) return;
    setSaving(true);
    try {
      await imageService.remove(image.id);
      toast.success(`"${image.title}" was deleted.`);
      navigate('/');
    } catch (reason) {
      toast.error(describeError(reason));
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="card glass state-box" role="status">
        <div className="card-body d-flex align-items-center justify-content-center gap-3 py-5 text-body-secondary">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          Loading image
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="alert alert-danger glass d-flex flex-column align-items-center gap-3 py-5 state-box state-error" role="alert">
        <p className="mb-0 state-text">{error}</p>
        <Link to="/" className="btn btn-outline-light rounded-pill px-3">
          Back to photos
        </Link>
      </div>
    );
  }

  if (missing || image === null) {
    return (
      <EmptyState
        title="Image not found"
        text="This image does not exist or was deleted."
        action={
          <Link to="/" className="btn btn-light rounded-pill px-4">
            Back to photos
          </Link>
        }
      />
    );
  }

  return (
    <>
      <Link to="/" className="d-inline-block mb-3 text-body-secondary back-link">
        Back to photos
      </Link>
      <div className="row g-3 align-items-start">
        <div className="col-lg-7">
          <section className="card glass">
            <div className="card-body p-3">
              <img className="details-image" src={image.url} alt={image.title} />
            </div>
          </section>
        </div>
        <div className="col-lg-5 d-grid gap-3">
          <section className="card glass">
            <div className="card-body p-4">
              <form onSubmit={save} noValidate>
                <ImageFields idPrefix="details" value={meta} errors={errors} albums={albums} disabled={saving} onChange={setMeta} />
                <div className="d-flex gap-2 mt-2">
                  <button type="submit" className="btn btn-light rounded-pill px-4" disabled={saving}>
                    Save changes
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger rounded-pill px-4 ms-auto"
                    disabled={saving}
                    onClick={() => setConfirming(true)}
                  >
                    Delete
                  </button>
                </div>
              </form>
            </div>
          </section>
          <section className="card glass">
            <div className="card-body p-4">
              <ImageMeta image={image} />
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this image?"
        message={`"${image.title}" will be removed from the gallery and from storage.`}
        confirmLabel="Delete"
        busy={saving}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
