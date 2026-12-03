using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace ImageGallery.Api.Exceptions;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        ProblemDetails problem;

        switch (exception)
        {
            case NotFoundException notFound:
                problem = Create(StatusCodes.Status404NotFound, "Not found", notFound.Message);
                break;
            case ConflictException conflict:
                problem = Create(StatusCodes.Status409Conflict, "Conflict", conflict.Message);
                break;
            case RequestValidationException validation:
                problem = new ValidationProblemDetails(validation.Errors)
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Validation failed",
                };
                break;
            case StorageException storage:
                _logger.LogError(storage, "Storage provider failure");
                problem = Create(StatusCodes.Status502BadGateway, "Storage unavailable", storage.Message);
                break;
            case BadHttpRequestException badRequest:
                problem = Create(StatusCodes.Status400BadRequest, "Bad request", badRequest.Message);
                break;
            default:
                _logger.LogError(exception, "Unhandled exception");
                problem = Create(
                    StatusCodes.Status500InternalServerError,
                    "Server error",
                    "Something went wrong. Please try again.");
                break;
        }

        httpContext.Response.StatusCode = problem.Status ?? StatusCodes.Status500InternalServerError;
        await httpContext.Response.WriteAsJsonAsync(problem, problem.GetType(), cancellationToken);
        return true;
    }

    private static ProblemDetails Create(int status, string title, string detail)
    {
        return new ProblemDetails { Status = status, Title = title, Detail = detail };
    }
}
