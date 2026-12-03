using ImageGallery.Api.Data;
using ImageGallery.Api.Data.Repositories;
using ImageGallery.Api.Exceptions;
using ImageGallery.Api.Options;
using ImageGallery.Api.Services;
using ImageGallery.Api.Storage;
using ImageGallery.Api.Validation;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;

const string FrontendPolicy = "Frontend";

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<GalleryDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Gallery")));

builder.Services.AddGalleryStorage(builder.Configuration);
builder.Services.AddScoped<IAlbumRepository, AlbumRepository>();
builder.Services.AddScoped<IImageRepository, ImageRepository>();
builder.Services.AddScoped<IAlbumService, AlbumService>();
builder.Services.AddScoped<IImageService, ImageService>();
builder.Services.AddScoped<ImageFileValidator>();

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

var storageOptions = builder.Configuration.GetSection(StorageOptions.SectionName).Get<StorageOptions>()
    ?? new StorageOptions();
var requestLimit = storageOptions.MaxFileSizeBytes * 4;
builder.Services.Configure<FormOptions>(options => options.MultipartBodyLengthLimit = requestLimit);
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = requestLimit);

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173" };

builder.Services.AddCors(options =>
    options.AddPolicy(FrontendPolicy, policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyMethod()
        .AllowAnyHeader()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<GalleryDbContext>().Database.EnsureCreated();
}

app.UseExceptionHandler();

if (storageOptions.Provider.Equals("Local", StringComparison.OrdinalIgnoreCase))
{
    var local = app.Services.GetRequiredService<IOptions<LocalStorageOptions>>().Value;
    var directory = LocalImageStorage.ResolveDirectory(app.Environment.ContentRootPath, local.Directory);
    Directory.CreateDirectory(directory);
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(directory),
        RequestPath = local.RequestPath,
    });
}

app.UseCors(FrontendPolicy);

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", storage = storageOptions.Provider }));
app.MapControllers();

app.Run();
