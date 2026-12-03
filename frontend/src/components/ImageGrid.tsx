import type { GalleryImage } from '../types';
import { ImageCard } from './ImageCard';

interface ImageGridProps {
  images: GalleryImage[];
  onOpen: (image: GalleryImage) => void;
}

export function ImageGrid({ images, onOpen }: ImageGridProps) {
  return (
    <ul className="list-unstyled row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 mb-0 image-grid">
      {images.map((image) => (
        <li key={image.id} className="col">
          <ImageCard image={image} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}
