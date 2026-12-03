using ImageGallery.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace ImageGallery.Api.Data.Repositories;

public class AlbumRepository : IAlbumRepository
{
    private readonly GalleryDbContext _db;

    public AlbumRepository(GalleryDbContext db)
    {
        _db = db;
    }

    public Task<List<AlbumSummary>> GetAllAsync(CancellationToken cancellationToken)
    {
        return _db.Albums
            .AsNoTracking()
            .OrderBy(a => a.Name)
            .Select(a => new AlbumSummary(a.Id, a.Name, a.Description, a.CreatedAtUtc, a.Images.Count))
            .ToListAsync(cancellationToken);
    }

    public Task<AlbumSummary?> GetSummaryAsync(int id, CancellationToken cancellationToken)
    {
        return _db.Albums
            .AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new AlbumSummary(a.Id, a.Name, a.Description, a.CreatedAtUtc, a.Images.Count))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public Task<Album?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        return _db.Albums.FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken cancellationToken)
    {
        return _db.Albums.AnyAsync(
            a => a.Name == name && (excludeId == null || a.Id != excludeId),
            cancellationToken);
    }

    public async Task AddAsync(Album album, CancellationToken cancellationToken)
    {
        _db.Albums.Add(album);
        await _db.SaveChangesAsync(cancellationToken);
    }

    public Task SaveAsync(CancellationToken cancellationToken)
    {
        return _db.SaveChangesAsync(cancellationToken);
    }

    public async Task RemoveAsync(Album album, CancellationToken cancellationToken)
    {
        _db.Albums.Remove(album);
        await _db.SaveChangesAsync(cancellationToken);
    }
}
