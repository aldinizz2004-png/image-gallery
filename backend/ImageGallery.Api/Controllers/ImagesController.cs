using ImageGallery.Api.Dtos;
using ImageGallery.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace ImageGallery.Api.Controllers;

[ApiController]
[Route("api/images")]
public class ImagesController : ControllerBase
{
    private readonly IImageService _images;

    public ImagesController(IImageService images)
    {
        _images = images;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ImageResponse>>> List(
        [FromQuery] int? albumId,
        [FromQuery] string? search,
        CancellationToken cancellationToken)
    {
        return Ok(await _images.ListAsync(albumId, search, cancellationToken));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ImageResponse>> Get(int id, CancellationToken cancellationToken)
    {
        return Ok(await _images.GetAsync(id, cancellationToken));
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ImageResponse>> Upload(
        [FromForm] UploadImageRequest request,
        CancellationToken cancellationToken)
    {
        var created = await _images.UploadAsync(request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ImageResponse>> Update(
        int id,
        UpdateImageRequest request,
        CancellationToken cancellationToken)
    {
        return Ok(await _images.UpdateAsync(id, request, cancellationToken));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _images.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
