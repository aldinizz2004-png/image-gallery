# Image Gallery

Full-stack image gallery. Images are stored in object storage (Amazon S3 or DigitalOcean Spaces). The database only keeps metadata and the storage key and URL.

- **Backend:** ASP.NET Core Web API, EF Core, SQLite
- **Frontend:** React, TypeScript, Vite, Bootstrap 5
- **Storage:** S3-compatible (`S3`) or a local folder (`Local`, for development without a cloud account)

## Features

- Upload images with a preview before sending, plus type and size validation on both client and server
- Gallery grid with lightbox (previous/next, keyboard support), details page, edit and delete
- Albums: create, rename, delete (photos stay in the gallery without an album)
- Filter by album and search by name (the filter lives in the URL)
- Loading, empty and error states; responsive layout

## Project structure

```
backend/ImageGallery.Api
  Controllers/   HTTP endpoints only
  Services/      business rules (upload flow, album rules)
  Data/          DbContext, entities, repositories
  Storage/       IImageStorage, LocalImageStorage, S3ImageStorage
  Validation/    image file validation (type, size, magic bytes)
  Exceptions/    domain exceptions and the global exception handler
  Dtos/ Options/
frontend/src
  pages/ components/ hooks/ services/ types/ lib/
```

## Run it

Requirements: .NET SDK 10, Node.js 20+.

### 1. Backend

```bash
cd backend/ImageGallery.Api
dotnet run --launch-profile http
```

The API starts on `http://localhost:5090`. The SQLite file `gallery.db` is created on first start. With the default `Local` provider, files are saved to `uploads/` and served from `/uploads`.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Use Amazon S3 or DigitalOcean Spaces

Credentials are never committed. Set them with user-secrets (development) or environment variables (deployment).

```bash
cd backend/ImageGallery.Api
dotnet user-secrets set "Storage:Provider" "S3"
dotnet user-secrets set "S3:AccessKey" "<access key>"
dotnet user-secrets set "S3:SecretKey" "<secret key>"
dotnet user-secrets set "S3:BucketName" "<bucket>"
```

Then set the endpoint:

| Service | Settings |
| --- | --- |
| Amazon S3 | `S3:Region` = e.g. `eu-central-1` |
| DigitalOcean Spaces | `S3:ServiceUrl` = `https://<region>.digitaloceanspaces.com` |

Environment variable form: `Storage__Provider`, `S3__AccessKey`, `S3__SecretKey`, `S3__BucketName`, `S3__Region`, `S3__ServiceUrl`.

Optional settings:

- `S3:KeyPrefix` (default `gallery`): folder prefix inside the bucket
- `S3:PublicRead` (default `true`): upload objects with a public-read ACL. New Amazon S3 buckets have ACLs disabled, so set this to `false` and allow public reads with a bucket policy instead (or put a CDN in front)
- `S3:PublicBaseUrl`: custom public URL or CDN base. If empty, the URL is built from the bucket and endpoint

## Other configuration

| Key | Default | Purpose |
| --- | --- | --- |
| `ConnectionStrings:Gallery` | `Data Source=gallery.db` | SQLite file |
| `Cors:AllowedOrigins` | `["http://localhost:5173"]` | Frontend origins |
| `Storage:MaxFileSizeBytes` | `5242880` | Max upload size (5 MB) |
| `Storage:AllowedContentTypes` | jpeg, png, gif, webp | Accepted types |
| `VITE_API_BASE_URL` (frontend `.env`) | `http://localhost:5090` | API address |

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/albums` | List albums with photo counts |
| GET | `/api/albums/{id}` | Get one album |
| POST | `/api/albums` | Create (409 if the name exists) |
| PUT | `/api/albums/{id}` | Rename or edit |
| DELETE | `/api/albums/{id}` | Delete, photos are kept |
| GET | `/api/images?albumId=&search=` | List, filter and search |
| GET | `/api/images/{id}` | Get one image |
| POST | `/api/images` | Upload (`multipart/form-data`: `file`, `title`, `description`, `albumId`) |
| PUT | `/api/images/{id}` | Update title, description, album |
| DELETE | `/api/images/{id}` | Delete from storage, then from the database |

Errors use ProblemDetails: `400` validation, `404` not found, `409` conflict, `502` storage failure, `500` unexpected.

## Design notes

- Upload order: validate, save to storage, save to the database. If the database save fails, the stored file is removed.
- Delete order: storage first, database second. If storage fails, the record stays and the API returns `502`, so no orphan record points to a missing file.
- File validation checks content type, extension and the file signature, not just the name.
