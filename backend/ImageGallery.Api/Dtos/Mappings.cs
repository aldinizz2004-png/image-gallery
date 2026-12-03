using ImageGallery.Api.Data.Entities;
using ImageGallery.Api.Data.Repositories;

namespace ImageGallery.Api.Dtos;

public static class Mappings
{
    public static AlbumResponse ToResponse(this AlbumSummary summary)
    {
        return new AlbumResponse(summary.Id, summary.Name, summary.Description, summary.ImageCount, summary.CreatedAtUtc);
    }

    public static ImageResponse ToResponse(this GalleryImage image)
    {
        return new ImageResponse(
            image.Id,
            image.Title,
            image.Description,
            image.Url,
            image.OriginalFileName,
            image.ContentType,
            image.SizeBytes,
            image.AlbumId,
            image.Album?.Name,
            image.UploadedAtUtc);
    }
}
