using Amazon;
using Amazon.Runtime;
using Amazon.S3;
using ImageGallery.Api.Options;
using Microsoft.Extensions.Options;

namespace ImageGallery.Api.Storage;

public static class StorageServiceExtensions
{
    public static IServiceCollection AddGalleryStorage(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<StorageOptions>(configuration.GetSection(StorageOptions.SectionName));
        services.Configure<LocalStorageOptions>(configuration.GetSection(LocalStorageOptions.SectionName));
        services.Configure<S3Options>(configuration.GetSection(S3Options.SectionName));

        var provider = configuration[$"{StorageOptions.SectionName}:Provider"] ?? "Local";

        if (provider.Equals("S3", StringComparison.OrdinalIgnoreCase))
        {
            services.AddSingleton<IAmazonS3>(CreateS3Client);
            services.AddScoped<IImageStorage, S3ImageStorage>();
        }
        else if (provider.Equals("Local", StringComparison.OrdinalIgnoreCase))
        {
            services.AddScoped<IImageStorage, LocalImageStorage>();
        }
        else
        {
            throw new InvalidOperationException($"Unknown storage provider '{provider}'. Use 'Local' or 'S3'.");
        }

        return services;
    }

    private static IAmazonS3 CreateS3Client(IServiceProvider provider)
    {
        var options = provider.GetRequiredService<IOptions<S3Options>>().Value;

        if (string.IsNullOrWhiteSpace(options.BucketName)
            || string.IsNullOrWhiteSpace(options.AccessKey)
            || string.IsNullOrWhiteSpace(options.SecretKey))
        {
            throw new InvalidOperationException(
                "S3 storage needs S3:BucketName, S3:AccessKey and S3:SecretKey. Set them with user-secrets or environment variables.");
        }

        if (string.IsNullOrWhiteSpace(options.ServiceUrl) && string.IsNullOrWhiteSpace(options.Region))
        {
            throw new InvalidOperationException("S3 storage needs S3:Region, or S3:ServiceUrl for DigitalOcean Spaces.");
        }

        var config = new AmazonS3Config();
        if (!string.IsNullOrWhiteSpace(options.ServiceUrl))
        {
            config.ServiceURL = options.ServiceUrl;
            if (!string.IsNullOrWhiteSpace(options.Region))
            {
                config.AuthenticationRegion = options.Region;
            }
        }
        else
        {
            config.RegionEndpoint = RegionEndpoint.GetBySystemName(options.Region);
        }

        return new AmazonS3Client(new BasicAWSCredentials(options.AccessKey, options.SecretKey), config);
    }
}
