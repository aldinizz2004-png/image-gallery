namespace ImageGallery.Api.Exceptions;

public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message)
    {
    }
}

public class ConflictException : Exception
{
    public ConflictException(string message) : base(message)
    {
    }
}

public class RequestValidationException : Exception
{
    public RequestValidationException(string field, string message) : base(message)
    {
        Errors = new Dictionary<string, string[]> { [field] = new[] { message } };
    }

    public IDictionary<string, string[]> Errors { get; }
}

public class StorageException : Exception
{
    public StorageException(string message, Exception? inner = null) : base(message, inner)
    {
    }
}
