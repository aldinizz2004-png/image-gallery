namespace ImageGallery.Api.Data.Repositories;

public sealed record AlbumSummary(int Id, string Name, string? Description, DateTime CreatedAtUtc, int ImageCount);
