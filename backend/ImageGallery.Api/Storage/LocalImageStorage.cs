using ImageGallery.Api.Exceptions;
using ImageGallery.Api.Options;
using Microsoft.Extensions.Options;

namespace ImageGallery.Api.Storage;

public class LocalImageStorage : IImageStorage
{
    private readonly LocalStorageOptions _options;
    private readonly string _directory;

    public LocalImageStorage(IOptions<LocalStorageOptions> options, IWebHostEnvironment environment)
    {
        _options = options.Value;
        _directory = ResolveDirectory(environment.ContentRootPath, _options.Directory);
        Directory.CreateDirectory(_directory);
    }

    public static string ResolveDirectory(string contentRoot, string configured)
    {
        return Path.GetFullPath(Path.Combine(contentRoot, configured));
    }

    public async Task<StoredFile> SaveAsync(
        Stream content,
        string extension,
        string contentType,
        CancellationToken cancellationToken)
    {
        var key = $"{Guid.NewGuid():N}{extension}";
        var path = Path.Combine(_directory, key);

        try
        {
            await using var target = File.Create(path);
            await content.CopyToAsync(target, cancellationToken);
        }
        catch (IOException ex)
        {
            throw new StorageException("The image could not be saved to local storage.", ex);
        }

        var url = $"{_options.PublicBaseUrl.TrimEnd('/')}{_options.RequestPath}/{key}";
        return new StoredFile(key, url);
    }

    public Task DeleteAsync(string key, CancellationToken cancellationToken)
    {
        try
        {
            var path = Path.Combine(_directory, Path.GetFileName(key));
            if (File.Exists(path))
            {
                File.Delete(path);
            }

            return Task.CompletedTask;
        }
        catch (IOException ex)
        {
            throw new StorageException("The image could not be removed from local storage.", ex);
        }
    }
}
