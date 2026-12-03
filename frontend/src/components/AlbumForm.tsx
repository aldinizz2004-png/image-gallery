import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { LIMITS, validateAlbum } from '../lib/validation';
import type { AlbumField } from '../lib/validation';
import type { AlbumInput, FieldErrors } from '../types';
import { Field } from './Field';

interface AlbumFormProps {
  idPrefix: string;
  initial: AlbumInput;
  submitLabel: string;
  busy: boolean;
  serverErrors?: FieldErrors<AlbumField>;
  onSubmit: (input: AlbumInput) => void;
  onCancel?: () => void;
}

export function AlbumForm({ idPrefix, initial, submitLabel, busy, serverErrors, onSubmit, onCancel }: AlbumFormProps) {
  const [draft, setDraft] = useState<AlbumInput>(initial);
  const [errors, setErrors] = useState<FieldErrors<AlbumField>>({});
  const shown = { ...serverErrors, ...errors };

  const change = (field: AlbumField, value: string) => {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateAlbum(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(draft);
    if (onCancel === undefined) setDraft(initial);
  };

  const nameId = `${idPrefix}-name`;
  const descriptionId = `${idPrefix}-description`;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field id={nameId} label="Name" error={shown.name}>
        <input
          id={nameId}
          className={`form-control${shown.name ? ' is-invalid' : ''}`}
          autoComplete="off"
          value={draft.name}
          maxLength={LIMITS.albumName.max + 20}
          aria-invalid={shown.name ? true : undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => change('name', event.target.value)}
        />
      </Field>
      <Field
        id={descriptionId}
        label="Description"
        hint={`${draft.description.length} / ${LIMITS.albumDescription}`}
        error={shown.description}
      >
        <textarea
          id={descriptionId}
          className={`form-control${shown.description ? ' is-invalid' : ''}`}
          rows={2}
          value={draft.description}
          aria-invalid={shown.description ? true : undefined}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => change('description', event.target.value)}
        />
      </Field>
      <div className="d-flex justify-content-end gap-2 mt-2">
        {onCancel !== undefined && (
          <button type="button" className="btn btn-outline-light rounded-pill px-4" disabled={busy} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-light rounded-pill px-4" disabled={busy}>
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
