import type { ChangeEvent } from 'react';
import { LIMITS } from '../lib/validation';
import type { ImageField } from '../lib/validation';
import type { Album, FieldErrors, ImageMetaInput } from '../types';
import { AlbumSelect } from './AlbumSelect';
import { Field } from './Field';

interface ImageFieldsProps {
  idPrefix: string;
  value: ImageMetaInput;
  errors: FieldErrors<ImageField>;
  albums: Album[];
  disabled: boolean;
  onChange: (next: ImageMetaInput) => void;
}

export function ImageFields({ idPrefix, value, errors, albums, disabled, onChange }: ImageFieldsProps) {
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const albumId = `${idPrefix}-album`;

  return (
    <>
      <Field id={titleId} label="Title" error={errors.title}>
        <input
          id={titleId}
          className={`form-control${errors.title ? ' is-invalid' : ''}`}
          autoComplete="off"
          disabled={disabled}
          value={value.title}
          aria-invalid={errors.title ? true : undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      <Field id={albumId} label="Album">
        <AlbumSelect
          id={albumId}
          albums={albums}
          value={value.albumId}
          onChange={(next) => onChange({ ...value, albumId: next })}
        />
      </Field>
      <Field
        id={descriptionId}
        label="Description"
        hint={`${value.description.length} / ${LIMITS.imageDescription}`}
        error={errors.description}
      >
        <textarea
          id={descriptionId}
          className={`form-control${errors.description ? ' is-invalid' : ''}`}
          rows={3}
          disabled={disabled}
          value={value.description}
          aria-invalid={errors.description ? true : undefined}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ ...value, description: event.target.value })}
        />
      </Field>
    </>
  );
}
