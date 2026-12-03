using ImageGallery.Api.Data.Entities;
using ImageGallery.Api.Data.Repositories;
using ImageGallery.Api.Dtos;
using ImageGallery.Api.Exceptions;

namespace ImageGallery.Api.Services;

public class AlbumService : IAlbumService
{
    private readonly IAlbumRepository _albums;

    public AlbumService(IAlbumRepository albums)
    {
        _albums = albums;
    }

    public async Task<IReadOnlyList<AlbumResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var summaries = await _albums.GetAllAsync(cancellationToken);
        return summaries.Select(s => s.ToResponse()).ToList();
    }

    public async Task<AlbumResponse> GetAsync(int id, CancellationToken cancellationToken)
    {
        var summary = await _albums.GetSummaryAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Album {id} was not found.");
        return summary.ToResponse();
    }

    public async Task<AlbumResponse> CreateAsync(AlbumRequest request, CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();
        await EnsureNameIsFreeAsync(name, null, cancellationToken);

        var album = new Album
        {
            Name = name,
            Description = Clean(request.Description),
            CreatedAtUtc = DateTime.UtcNow,
        };
        await _albums.AddAsync(album, cancellationToken);

        return await GetAsync(album.Id, cancellationToken);
    }

    public async Task<AlbumResponse> UpdateAsync(int id, AlbumRequest request, CancellationToken cancellationToken)
    {
        var album = await _albums.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Album {id} was not found.");

        var name = request.Name.Trim();
        await EnsureNameIsFreeAsync(name, id, cancellationToken);

        album.Name = name;
        album.Description = Clean(request.Description);
        await _albums.SaveAsync(cancellationToken);

        return await GetAsync(id, cancellationToken);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var album = await _albums.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Album {id} was not found.");
        await _albums.RemoveAsync(album, cancellationToken);
    }

    private async Task EnsureNameIsFreeAsync(string name, int? excludeId, CancellationToken cancellationToken)
    {
        if (await _albums.NameExistsAsync(name, excludeId, cancellationToken))
        {
            throw new ConflictException($"An album named \"{name}\" already exists.");
        }
    }

    private static string? Clean(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
