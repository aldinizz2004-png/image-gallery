namespace ImageGallery.Api.Storage;

public sealed record StoredFile(string Key, string Url);

public interface IImageStorage
{
    Task<StoredFile> SaveAsync(Stream content, string extension, string contentType, CancellationToken cancellationToken);

    Task DeleteAsync(string key, CancellationToken cancellationToken);
}
