/** Base error for all Decane SDK errors. */
export class DecaneError extends Error {
  code: string | null;
  status: number | null;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "DecaneError";
    this.code = code ?? null;
    this.status = status ?? null;
  }
}

export class AuthenticationError extends DecaneError {
  constructor(message = "Invalid or missing API key") {
    super(message, "authentication_error", 401);
    this.name = "AuthenticationError";
  }
}

export class NotFoundError extends DecaneError {
  constructor(message = "Resource not found") {
    super(message, "not_found", 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends DecaneError {
  errors: Record<string, string>[];

  constructor(message = "Validation error", errors: Record<string, string>[] = []) {
    super(message, "validation_error", 422);
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export class RateLimitError extends DecaneError {
  retryAfter: number | null;

  constructor(message = "Rate limit exceeded", retryAfter?: number) {
    super(message, "rate_limit", 429);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter ?? null;
  }
}

export class ServerError extends DecaneError {
  constructor(message = "Internal server error") {
    super(message, "server_error", 500);
    this.name = "ServerError";
  }
}

export class InvalidSignatureError extends DecaneError {
  constructor(message = "Invalid webhook signature") {
    super(message, "invalid_signature");
    this.name = "InvalidSignatureError";
  }
}
