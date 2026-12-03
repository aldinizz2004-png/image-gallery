import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageFields } from '../components/ImageFields';
import { ImagePicker } from '../components/ImagePicker';
import { useAlbums } from '../hooks/useAlbums';
import { useToast } from '../hooks/useToast';
import { titleFromFileName } from '../lib/format';
import { validateFile, validateImageMeta } from '../lib/validation';
import type { ImageField } from '../lib/validation';
import { ApiError, describeError } from '../services/http';
import { imageService } from '../services/imageService';
import type { FieldErrors, ImageMetaInput } from '../types';

const EMPTY_META: ImageMetaInput = { title: '', description: '', albumId: null };

export function UploadPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { albums } = useAlbums();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<ImageMetaInput>(EMPTY_META);
  const [errors, setErrors] = useState<FieldErrors<ImageField>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  const pickFile = (picked: File | null) => {
    setFailure('');
    const problem = picked === null ? undefined : validateFile(picked);
    if (picked === null || problem !== undefined) {
      setFile(null);
      setErrors((previous) => ({ ...previous, file: problem }));
      return;
    }
    setFile(picked);
    setErrors((previous) => ({ ...previous, file: undefined }));
    if (meta.title.trim() === '') {
      setMeta((previous) => ({ ...previous, title: titleFromFileName(picked.name) }));
    }
  };

  const changeMeta = (next: ImageMetaInput) => {
    setMeta(next);
    setErrors((previous) => ({ ...previous, title: undefined, description: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: FieldErrors<ImageField> = { ...validateImageMeta(meta, false) };
    const fileProblem = validateFile(file);
    if (fileProblem !== undefined) found.file = fileProblem;
    setErrors(found);
    setFailure('');
    if (Object.keys(found).length > 0 || file === null) return;

    setBusy(true);
    try {
      const created = await imageService.upload({ ...meta, file });
      toast.success(`"${created.title}" was uploaded.`);
      navigate(created.albumId === null ? '/' : `/?album=${created.albumId}`);
    } catch (reason) {
      if (reason instanceof ApiError && Object.keys(reason.fieldErrors).length > 0) {
        setErrors({
          file: reason.fieldErrors.file,
          title: reason.fieldErrors.title,
          description: reason.fieldErrors.description,
        });
      }
      setFailure(describeError(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h1 className="h2 mb-1 page-title">Upload image</h1>
        <p className="text-body-secondary mb-0">Pick a file, check the preview and add a few details.</p>
      </div>

      <form className="row g-3" onSubmit={handleSubmit} noValidate>
        <div className="col-lg-6">
          <section className="card glass h-100">
            <div className="card-body p-4">
              <ImagePicker file={file} error={errors.file} disabled={busy} onPick={pickFile} />
            </div>
          </section>
        </div>
        <div className="col-lg-6">
          <section className="card glass h-100">
            <div className="card-body p-4">
              <ImageFields
                idPrefix="upload"
                value={meta}
                errors={errors}
                albums={albums}
                disabled={busy}
                onChange={changeMeta}
              />
              {failure !== '' && (
                <div className="alert alert-danger py-2 mt-2 mb-0 upload-failure" role="alert">
                  {failure}
                </div>
              )}
              <div className="d-flex justify-content-end gap-2 mt-3">
                <button type="button" className="btn btn-outline-light rounded-pill px-4" disabled={busy} onClick={() => navigate('/')}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-light rounded-pill px-4" disabled={busy}>
                  {busy ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                      Uploading
                    </>
                  ) : (
                    'Upload'
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      </form>
    </>
  );
}
