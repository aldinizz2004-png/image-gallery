import type { GalleryImage } from '../types';

interface ImageCardProps {
  image: GalleryImage;
  onOpen: (image: GalleryImage) => void;
}

export function ImageCard({ image, onOpen }: ImageCardProps) {
  return (
    <article className="card glass image-card h-100">
      <button type="button" className="thumb-button" aria-label={`Open ${image.title}`} onClick={() => onOpen(image)}>
        <img className="thumb" src={image.url} alt={image.title} loading="lazy" />
      </button>
      <div className="card-body py-3">
        <h3 className="h6 mb-1 text-truncate">{image.title}</h3>
        <p className="small text-body-secondary mb-0 text-truncate">{image.albumName ?? 'No album'}</p>
      </div>
    </article>
  );
}
