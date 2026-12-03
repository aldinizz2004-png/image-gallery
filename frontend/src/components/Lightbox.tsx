import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { GalleryImage } from '../types';
import { ImageMeta } from './ImageMeta';

interface LightboxProps {
  image: GalleryImage | null;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
  onDelete: (image: GalleryImage) => void;
}

export function Lightbox({ image, hasPrevious, hasNext, onPrevious, onNext, onClose, onDelete }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = image !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && hasPrevious) onPrevious();
      if (event.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, hasPrevious, hasNext, onPrevious, onNext]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox glass rounded-4 border-0 p-0 text-body"
      aria-label="Image viewer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {image !== null && (
        <div className="row g-0 lightbox-body">
          <div className="col-lg-8 lightbox-stage">
            <img className="lightbox-image" src={image.url} alt={image.title} />
            <button
              type="button"
              className="btn btn-dark rounded-circle lightbox-nav lightbox-prev"
              aria-label="Previous image"
              disabled={!hasPrevious}
              onClick={onPrevious}
            >
              ‹
            </button>
            <button
              type="button"
              className="btn btn-dark rounded-circle lightbox-nav lightbox-next"
              aria-label="Next image"
              disabled={!hasNext}
              onClick={onNext}
            >
              ›
            </button>
          </div>
          <div className="col-lg-4 p-4 d-flex flex-column gap-3">
            <div className="d-flex align-items-start justify-content-between gap-2">
              <h2 className="h5 mb-0 lightbox-title">{image.title}</h2>
              <button type="button" className="btn-close" aria-label="Close viewer" onClick={onClose} />
            </div>
            <p className="text-body-secondary mb-0">{image.description ?? 'No description.'}</p>
            <ImageMeta image={image} />
            <div className="d-flex gap-2 mt-auto">
              <Link to={`/images/${image.id}`} className="btn btn-light rounded-pill px-3">
                Details
              </Link>
              <button type="button" className="btn btn-outline-danger rounded-pill px-3 ms-auto" onClick={() => onDelete(image)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
