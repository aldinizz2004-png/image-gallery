using System.ComponentModel.DataAnnotations;

namespace ImageGallery.Api.Dtos;

public class AlbumRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(300)]
    public string? Description { get; set; }
}

public sealed record AlbumResponse(int Id, string Name, string? Description, int ImageCount, DateTime CreatedAtUtc);
