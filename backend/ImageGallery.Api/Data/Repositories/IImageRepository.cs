using ImageGallery.Api.Data.Entities;

namespace ImageGallery.Api.Data.Repositories;

public interface IImageRepository
{
    Task<List<GalleryImage>> SearchAsync(int? albumId, string? search, CancellationToken cancellationToken);

    Task<GalleryImage?> GetByIdAsync(int id, CancellationToken cancellationToken);

    Task AddAsync(GalleryImage image, CancellationToken cancellationToken);

    Task SaveAsync(CancellationToken cancellationToken);

    Task RemoveAsync(GalleryImage image, CancellationToken cancellationToken);
}
