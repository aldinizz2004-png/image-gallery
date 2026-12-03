using System.ComponentModel.DataAnnotations;

namespace ImageGallery.Api.Dtos;

public class UploadImageRequest
{
    [Required]
    public IFormFile? File { get; set; }

    [StringLength(150)]
    public string? Title { get; set; }

    [StringLength(500)]
    public string? Description { get; set; }

    public int? AlbumId { get; set; }
}

public class UpdateImageRequest
{
    [Required]
    [StringLength(150, MinimumLength = 2)]
    public string Title { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    public int? AlbumId { get; set; }
}

public sealed record ImageResponse(
    int Id,
    string Title,
    string? Description,
    string Url,
    string OriginalFileName,
    string ContentType,
    long SizeBytes,
    int? AlbumId,
    string? AlbumName,
    DateTime UploadedAtUtc);
