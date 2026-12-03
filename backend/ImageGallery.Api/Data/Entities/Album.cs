namespace ImageGallery.Api.Data.Entities;

public class Album
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public List<GalleryImage> Images { get; set; } = new();
}
