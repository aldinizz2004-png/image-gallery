using ImageGallery.Api.Dtos;
using ImageGallery.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace ImageGallery.Api.Controllers;

[ApiController]
[Route("api/albums")]
public class AlbumsController : ControllerBase
{
    private readonly IAlbumService _albums;

    public AlbumsController(IAlbumService albums)
    {
        _albums = albums;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<AlbumResponse>>> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await _albums.GetAllAsync(cancellationToken));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<AlbumResponse>> Get(int id, CancellationToken cancellationToken)
    {
        return Ok(await _albums.GetAsync(id, cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<AlbumResponse>> Create(AlbumRequest request, CancellationToken cancellationToken)
    {
        var created = await _albums.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<AlbumResponse>> Update(
        int id,
        AlbumRequest request,
        CancellationToken cancellationToken)
    {
        return Ok(await _albums.UpdateAsync(id, request, cancellationToken));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _albums.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
