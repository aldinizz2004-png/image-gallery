using ImageGallery.Api.Dtos;

namespace ImageGallery.Api.Services;

public interface IAlbumService
{
    Task<IReadOnlyList<AlbumResponse>> GetAllAsync(CancellationToken cancellationToken);

    Task<AlbumResponse> GetAsync(int id, CancellationToken cancellationToken);

    Task<AlbumResponse> CreateAsync(AlbumRequest request, CancellationToken cancellationToken);

    Task<AlbumResponse> UpdateAsync(int id, AlbumRequest request, CancellationToken cancellationToken);

    Task DeleteAsync(int id, CancellationToken cancellationToken);
}
