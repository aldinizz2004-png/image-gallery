import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { ACCEPTED_TYPES, MAX_FILE_BYTES } from '../config';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes } from '../lib/format';

interface ImagePickerProps {
  file: File | null;
  error?: string;
  disabled?: boolean;
  onPick: (file: File | null) => void;
}

export function ImagePicker({ file, error, disabled = false, onPick }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const previewUrl = useObjectUrl(file);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onPick(event.target.files?.[0] ?? null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onPick(event.dataTransfer.files[0] ?? null);
  };

  const clear = () => {
    onPick(null);
    if (inputRef.current !== null) inputRef.current.value = '';
  };

  return (
    <div>
      <div
        className={dragging ? 'dropzone dropzone-on' : 'dropzone'}
        onDragOver={(event: DragEvent<HTMLDivElement>) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {previewUrl !== null && file !== null ? (
          <div className="preview">
            <img className="preview-image" src={previewUrl} alt="Selected file preview" />
            <p className="small text-body-secondary mb-0 mt-2 text-truncate">
              {file.name} · {formatBytes(file.size)}
            </p>
            <button type="button" className="btn btn-outline-light btn-sm rounded-pill px-3 mt-2" disabled={disabled} onClick={clear}>
              Remove
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className="mb-1">Drag an image here</p>
            <p className="small text-body-secondary mb-3">
              JPEG, PNG, GIF or WebP, up to {formatBytes(MAX_FILE_BYTES)}
            </p>
            <button type="button" className="btn btn-outline-light rounded-pill px-4" disabled={disabled} onClick={() => inputRef.current?.click()}>
              Choose file
            </button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          className="visually-hidden"
          aria-label="Image file"
          accept={ACCEPTED_TYPES.join(',')}
          disabled={disabled}
          onChange={handleChange}
        />
      </div>
      <div id="file-error" className="invalid-feedback d-block field-error" role="alert">
        {error}
      </div>
    </div>
  );
}
