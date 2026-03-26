import type { ReadStream } from 'fs';
import type { ParameterizedContext } from 'koa';

/**
 * Type definition of the error body in case of a non-OK response.
 */
export type ErrorBody = {
  title: string;
  messages?: string[];
  error?: ErrorMeta;
};

export type ErrorMeta = {
  code: string;
  context: Record<string, unknown>;
};

/** Type for the response body */
export type ResponseBody = {
  success: boolean;
  data: object | null;
  message: string;
};

/**
 * Set OK response
 * @param data Response object in case of a successful response
 */
export function OK(ctx: ParameterizedContext, data: object) {
  ctx.status = 200;
  ctx.set('Content-type', 'application/json; charset=UTF-8;');
  ctx.body = data;
}

/**
 * Set Created response
 * @param data Response object for the newly created resource
 */
export function Created(ctx: ParameterizedContext, data: object) {
  ctx.status = 201;
  ctx.set('Content-type', 'application/json; charset=UTF-8;');
  ctx.body = data;
}

/**
 * Set Accepted response (for async operations)
 * @param data Response object acknowledging the request
 */
export function Accepted(ctx: ParameterizedContext, data: object) {
  ctx.status = 202;
  ctx.set('Content-type', 'application/json; charset=UTF-8;');
  ctx.body = data;
}

/**
 * Set No Content response (successful operation with no body)
 */
export function NoContent(ctx: ParameterizedContext) {
  ctx.status = 204;
  ctx.body = null;
}

/**
 * Set Bad Request response
 * @param errorInfo List of error messages
 */
export function BadRequest(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 400, 'Bad request');
}

/**
 * Set Unauthorized access response
 * @param errorInfo List of error messages
 */
export function Unauthorized(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 401, 'Authentication failed');
}

/**
 * Set Forbidden access response
 * @param errorInfo List of error messages
 */
export function Forbidden(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 403, 'Access to resource forbidden');
}

/**
 * Set Not found access response
 * @param errorInfo List of error messages
 */
export function NotFound(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 404, 'Resource not found');
}

/**
 * Set Conflict response
 * @param errorInfo List of error messages
 */
export function Conflict(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 409, 'Resource conflict');
}

/**
 * Set Unavailable access response
 * @param errorInfo List of error messages
 */
export function InternalError(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 500, 'Internal server error');
}

/**
 * Set Unavailable access response
 * @param errorInfo List of error messages
 */
export function Unavailable(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 503, 'Resource not available');
}

/**
 * Limit exceeded error
 */
export function LimitExceeded(ctx: ParameterizedContext, errorInfo: string | string[] | ErrorMeta) {
  GenericError(ctx, errorInfo, 429, 'Limit exceeded');
}

/**
 * Function to set a generic error
 * @param errorInfo list of messages or a single message
 * @param status HTTP response status code
 * @param title Short title for the message
 */
export function GenericError(
  ctx: ParameterizedContext,
  errorInfo: string | string[] | ErrorMeta,
  status = 400,
  title = 'Unknown error',
) {
  const errorBody: ErrorBody = { title };

  if (typeof errorInfo === 'string') {
    errorBody.messages = [errorInfo];
  } else if (Array.isArray(errorInfo)) {
    errorBody.messages = errorInfo;
  } else {
    errorBody.error = errorInfo;
  }

  ctx.status = status;
  ctx.set('Content-type', 'application/json; charset=UTF-8;');
  ctx.body = errorBody;
}

/**
 * Function to set a generic error as object
 * @param messages list of messages or a single message
 * @param status HTTP response status code
 * @param title Short title for the message
 */
export function GenericErrorAsObject(ctx: ParameterizedContext, body: Record<string, unknown>, status = 400): void {
  ctx.status = status;
  ctx.set('Content-type', 'application/json; charset=UTF-8;');
  ctx.body = body;
}

/**
 * Function to set a file stream response
 * @param ctx Koa context object
 * @param stream Readable stream of the file
 * @param filename Name of the file to be sent
 * @param fileSize Size of the file in bytes
 */
export function FileStreamResponse(
  ctx: ParameterizedContext,
  stream: ReadStream,
  filename: string,
  fileSize: number,
): void {
  ctx.status = 200;
  ctx.set('Content-Type', 'application/octet-stream');
  ctx.set('Content-Length', fileSize.toString());
  ctx.attachment(filename); // sets Content-Disposition header to attachment with given filename
  ctx.body = stream;
}

/**
 * Type guard to identify generic HTTP-like error responses.
 *
 * This function checks if the given error object has the minimal shape
 * of an HTTP response — specifically, a numeric `status` field and
 * optionally a `data` object. It is useful for handling errors from
 * non-Axios sources (e.g., mock HTTP clients, fetch wrappers, or internal
 * network utilities) where the thrown object is not an `AxiosError` but
 * still includes `status` and `data`.
 * @param error - The unknown error object to test.
 * @returns True if the object looks like an HTTP response; false otherwise.
 */
export function isHttpResponse(error: unknown): error is {
  status: number;
  data?: { code?: string; status_code?: string } & Record<string, unknown>;
} {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const obj = error as Record<string, unknown>;

  if (typeof obj.status !== 'number') {
    return false;
  }

  const data = obj.data;

  if (data !== undefined && (typeof data !== 'object' || data === null)) {
    return false;
  }

  return true;
}
