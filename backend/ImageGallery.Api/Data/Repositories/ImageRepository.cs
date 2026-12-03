using ImageGallery.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace ImageGallery.Api.Data.Repositories;

public class ImageRepository : IImageRepository
{
    private readonly GalleryDbContext _db;

    public ImageRepository(GalleryDbContext db)
    {
        _db = db;
    }

    public Task<List<GalleryImage>> SearchAsync(int? albumId, string? search, CancellationToken cancellationToken)
    {
        IQueryable<GalleryImage> query = _db.Images.AsNoTracking().Include(i => i.Album);

        if (albumId.HasValue)
        {
            query = query.Where(i => i.AlbumId == albumId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(i => i.Title.ToLower().Contains(term));
        }

        return query
            .OrderByDescending(i => i.UploadedAtUtc)
            .ThenByDescending(i => i.Id)
            .ToListAsync(cancellationToken);
    }

    public Task<GalleryImage?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        return _db.Images.Include(i => i.Album).FirstOrDefaultAsync(i => i.Id == id, cancellationToken);
    }

    public async Task AddAsync(GalleryImage image, CancellationToken cancellationToken)
    {
        _db.Images.Add(image);
        await _db.SaveChangesAsync(cancellationToken);
    }

    public Task SaveAsync(CancellationToken cancellationToken)
    {
        return _db.SaveChangesAsync(cancellationToken);
    }

    public async Task RemoveAsync(GalleryImage image, CancellationToken cancellationToken)
    {
        _db.Images.Remove(image);
        await _db.SaveChangesAsync(cancellationToken);
    }
}
