using ImageGallery.Api.Dtos;

namespace ImageGallery.Api.Services;

public interface IImageService
{
    Task<IReadOnlyList<ImageResponse>> ListAsync(int? albumId, string? search, CancellationToken cancellationToken);

    Task<ImageResponse> GetAsync(int id, CancellationToken cancellationToken);

    Task<ImageResponse> UploadAsync(UploadImageRequest request, CancellationToken cancellationToken);

    Task<ImageResponse> UpdateAsync(int id, UpdateImageRequest request, CancellationToken cancellationToken);

    Task DeleteAsync(int id, CancellationToken cancellationToken);
}
