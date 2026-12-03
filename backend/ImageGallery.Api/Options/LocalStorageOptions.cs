namespace ImageGallery.Api.Options;

public sealed class LocalStorageOptions
{
    public const string SectionName = "LocalStorage";

    public string Directory { get; set; } = "uploads";

    public string RequestPath { get; set; } = "/uploads";

    public string PublicBaseUrl { get; set; } = "http://localhost:5090";
}
