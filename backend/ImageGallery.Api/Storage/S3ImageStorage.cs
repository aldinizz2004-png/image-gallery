using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using ImageGallery.Api.Exceptions;
using ImageGallery.Api.Options;
using Microsoft.Extensions.Options;

namespace ImageGallery.Api.Storage;

public class S3ImageStorage : IImageStorage
{
    private readonly IAmazonS3 _client;
    private readonly S3Options _options;

    public S3ImageStorage(IAmazonS3 client, IOptions<S3Options> options)
    {
        _client = client;
        _options = options.Value;
    }

    public async Task<StoredFile> SaveAsync(
        Stream content,
        string extension,
        string contentType,
        CancellationToken cancellationToken)
    {
        var prefix = string.IsNullOrWhiteSpace(_options.KeyPrefix) ? string.Empty : _options.KeyPrefix.Trim('/') + "/";
        var key = $"{prefix}{Guid.NewGuid():N}{extension}";

        var request = new PutObjectRequest
        {
            BucketName = _options.BucketName,
            Key = key,
            InputStream = content,
            ContentType = contentType,
            AutoCloseStream = false,
        };

        if (_options.PublicRead)
        {
            request.CannedACL = S3CannedACL.PublicRead;
        }

        try
        {
            await _client.PutObjectAsync(request, cancellationToken);
        }
        catch (Exception ex) when (ex is AmazonServiceException || ex is AmazonClientException)
        {
            throw new StorageException("The image could not be uploaded to cloud storage.", ex);
        }

        return new StoredFile(key, BuildUrl(key));
    }

    public async Task DeleteAsync(string key, CancellationToken cancellationToken)
    {
        try
        {
            await _client.DeleteObjectAsync(_options.BucketName, key, cancellationToken);
        }
        catch (Exception ex) when (ex is AmazonServiceException || ex is AmazonClientException)
        {
            throw new StorageException("The image could not be removed from cloud storage.", ex);
        }
    }

    private string BuildUrl(string key)
    {
        if (!string.IsNullOrWhiteSpace(_options.PublicBaseUrl))
        {
            return $"{_options.PublicBaseUrl.TrimEnd('/')}/{key}";
        }

        if (!string.IsNullOrWhiteSpace(_options.ServiceUrl))
        {
            var service = new Uri(_options.ServiceUrl);
            return $"{service.Scheme}://{_options.BucketName}.{service.Host}/{key}";
        }

        return $"https://{_options.BucketName}.s3.{_options.Region}.amazonaws.com/{key}";
    }
}
