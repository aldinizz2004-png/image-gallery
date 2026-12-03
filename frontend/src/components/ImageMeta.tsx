import { formatBytes, formatDate } from '../lib/format';
import type { GalleryImage } from '../types';

export function ImageMeta({ image }: { image: GalleryImage }) {
  return (
    <dl className="mb-0 facts">
      <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary-subtle fact">
        <dt>Album</dt>
        <dd>{image.albumName ?? 'None'}</dd>
      </div>
      <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary-subtle fact">
        <dt>Size</dt>
        <dd>{formatBytes(image.sizeBytes)}</dd>
      </div>
      <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary-subtle fact">
        <dt>Type</dt>
        <dd>{image.contentType}</dd>
      </div>
      <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary-subtle fact">
        <dt>File name</dt>
        <dd className="text-truncate ms-3">{image.originalFileName}</dd>
      </div>
      <div className="d-flex align-items-center justify-content-between py-2 fact">
        <dt>Uploaded</dt>
        <dd>{formatDate(image.uploadedAtUtc)}</dd>
      </div>
    </dl>
  );
}
