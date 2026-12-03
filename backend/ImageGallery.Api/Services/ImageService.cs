using ImageGallery.Api.Data.Entities;
using ImageGallery.Api.Data.Repositories;
using ImageGallery.Api.Dtos;
using ImageGallery.Api.Exceptions;
using ImageGallery.Api.Storage;
using ImageGallery.Api.Validation;

namespace ImageGallery.Api.Services;

public class ImageService : IImageService
{
    private readonly IImageRepository _images;
    private readonly IAlbumRepository _albums;
    private readonly IImageStorage _storage;
    private readonly ImageFileValidator _validator;
    private readonly ILogger<ImageService> _logger;

    public ImageService(
        IImageRepository images,
        IAlbumRepository albums,
        IImageStorage storage,
        ImageFileValidator validator,
        ILogger<ImageService> logger)
    {
        _images = images;
        _albums = albums;
        _storage = storage;
        _validator = validator;
        _logger = logger;
    }

    public async Task<IReadOnlyList<ImageResponse>> ListAsync(
        int? albumId,
        string? search,
        CancellationToken cancellationToken)
    {
        var images = await _images.SearchAsync(albumId, search, cancellationToken);
        return images.Select(i => i.ToResponse()).ToList();
    }

    public async Task<ImageResponse> GetAsync(int id, CancellationToken cancellationToken)
    {
        var image = await _images.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Image {id} was not found.");
        return image.ToResponse();
    }

    public async Task<ImageResponse> UploadAsync(UploadImageRequest request, CancellationToken cancellationToken)
    {
        var file = request.File ?? throw new RequestValidationException("file", "An image file is required.");
        await _validator.ValidateAsync(file, cancellationToken);
        var album = await FindAlbumAsync(request.AlbumId, cancellationToken);

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        StoredFile stored;
        await using (var stream = file.OpenReadStream())
        {
            stored = await _storage.SaveAsync(stream, extension, file.ContentType.ToLowerInvariant(), cancellationToken);
        }

        var image = new GalleryImage
        {
            Title = string.IsNullOrWhiteSpace(request.Title)
                ? Path.GetFileNameWithoutExtension(file.FileName)
                : request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            OriginalFileName = Path.GetFileName(file.FileName),
            StorageKey = stored.Key,
            Url = stored.Url,
            ContentType = file.ContentType.ToLowerInvariant(),
            SizeBytes = file.Length,
            UploadedAtUtc = DateTime.UtcNow,
            AlbumId = album?.Id,
            Album = album,
        };

        try
        {
            await _images.AddAsync(image, cancellationToken);
        }
        catch (Exception)
        {
            await RemoveOrphanAsync(stored.Key);
            throw;
        }

        return image.ToResponse();
    }

    public async Task<ImageResponse> UpdateAsync(int id, UpdateImageRequest request, CancellationToken cancellationToken)
    {
        var image = await _images.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Image {id} was not found.");
        var album = await FindAlbumAsync(request.AlbumId, cancellationToken);

        image.Title = request.Title.Trim();
        image.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        image.AlbumId = album?.Id;
        image.Album = album;
        await _images.SaveAsync(cancellationToken);

        return image.ToResponse();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var image = await _images.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Image {id} was not found.");

        await _storage.DeleteAsync(image.StorageKey, cancellationToken);
        await _images.RemoveAsync(image, cancellationToken);
    }

    private async Task<Album?> FindAlbumAsync(int? albumId, CancellationToken cancellationToken)
    {
        if (albumId is null)
        {
            return null;
        }

        return await _albums.GetByIdAsync(albumId.Value, cancellationToken)
            ?? throw new RequestValidationException("albumId", "The selected album does not exist.");
    }

    private async Task RemoveOrphanAsync(string key)
    {
        try
        {
            await _storage.DeleteAsync(key, CancellationToken.None);
        }
        catch (StorageException ex)
        {
            _logger.LogWarning(ex, "Could not remove orphaned file {Key} after a database failure", key);
        }
    }
}
