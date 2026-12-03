using ImageGallery.Api.Exceptions;
using ImageGallery.Api.Options;
using Microsoft.Extensions.Options;

namespace ImageGallery.Api.Validation;

public class ImageFileValidator
{
    private const string FieldName = "file";

    private static readonly Dictionary<string, string[]> ExtensionsByType = new()
    {
        ["image/jpeg"] = new[] { ".jpg", ".jpeg" },
        ["image/png"] = new[] { ".png" },
        ["image/gif"] = new[] { ".gif" },
        ["image/webp"] = new[] { ".webp" },
    };

    private readonly StorageOptions _options;

    public ImageFileValidator(IOptions<StorageOptions> options)
    {
        _options = options.Value;
    }

    public async Task ValidateAsync(IFormFile file, CancellationToken cancellationToken)
    {
        if (file.Length == 0)
        {
            throw new RequestValidationException(FieldName, "The file is empty.");
        }

        if (file.Length > _options.MaxFileSizeBytes)
        {
            var limitMb = _options.MaxFileSizeBytes / (1024.0 * 1024.0);
            throw new RequestValidationException(FieldName, $"The file is larger than {limitMb:0.#} MB.");
        }

        var contentType = file.ContentType.ToLowerInvariant();
        var allowed = _options.AllowedContentTypes.Select(t => t.ToLowerInvariant()).ToArray();
        if (!allowed.Contains(contentType) || !ExtensionsByType.TryGetValue(contentType, out var extensions))
        {
            throw new RequestValidationException(FieldName, "Only JPEG, PNG, GIF and WebP images are allowed.");
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!extensions.Contains(extension))
        {
            throw new RequestValidationException(FieldName, "The file extension does not match its type.");
        }

        var header = new byte[12];
        await using (var stream = file.OpenReadStream())
        {
            var read = 0;
            while (read < header.Length)
            {
                var count = await stream.ReadAsync(header.AsMemory(read, header.Length - read), cancellationToken);
                if (count == 0)
                {
                    break;
                }

                read += count;
            }
        }

        if (!MatchesSignature(contentType, header))
        {
            throw new RequestValidationException(FieldName, "The file content is not a valid image.");
        }
    }

    private static bool MatchesSignature(string contentType, byte[] h)
    {
        return contentType switch
        {
            "image/jpeg" => h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF,
            "image/png" => h[0] == 0x89 && h[1] == 0x50 && h[2] == 0x4E && h[3] == 0x47,
            "image/gif" => h[0] == 0x47 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x38,
            "image/webp" => h[0] == 0x52 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x46
                            && h[8] == 0x57 && h[9] == 0x45 && h[10] == 0x42 && h[11] == 0x50,
            _ => false,
        };
    }
}
