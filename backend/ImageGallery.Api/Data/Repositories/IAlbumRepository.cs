using ImageGallery.Api.Data.Entities;

namespace ImageGallery.Api.Data.Repositories;

public interface IAlbumRepository
{
    Task<List<AlbumSummary>> GetAllAsync(CancellationToken cancellationToken);

    Task<AlbumSummary?> GetSummaryAsync(int id, CancellationToken cancellationToken);

    Task<Album?> GetByIdAsync(int id, CancellationToken cancellationToken);

    Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken cancellationToken);

    Task AddAsync(Album album, CancellationToken cancellationToken);

    Task SaveAsync(CancellationToken cancellationToken);

    Task RemoveAsync(Album album, CancellationToken cancellationToken);
}
