import { API_BASE_URL } from '../config';
import { isProblem } from '../lib/guards';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

const readFieldErrors = (errors: Record<string, string[]> | undefined): Record<string, string> => {
  const result: Record<string, string> = {};
  if (errors === undefined) return result;
  for (const [field, messages] of Object.entries(errors)) {
    const first = Array.isArray(messages) ? messages[0] : undefined;
    if (first !== undefined) result[lowerFirst(field)] = first;
  }
  return result;
};

const toApiError = async (response: Response): Promise<ApiError> => {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = undefined;
  }
  if (isProblem(body)) {
    const fieldErrors = readFieldErrors(body.errors);
    const firstField = Object.values(fieldErrors)[0];
    const message = firstField ?? body.detail ?? body.title ?? `Request failed with status ${response.status}.`;
    return new ApiError(message, response.status, fieldErrors);
  }
  return new ApiError(`Request failed with status ${response.status}.`, response.status);
};

export async function request(path: string, init: RequestInit = {}): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check that the API is running.', 0);
  }
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined;
  return response.json();
}

export const jsonInit = (method: 'POST' | 'PUT', body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const isAbort = (error: unknown): boolean => error instanceof DOMException && error.name === 'AbortError';

export const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';
