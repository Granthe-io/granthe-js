/** Base error for all Vylth Flow SDK errors. */
export class FlowError extends Error {
  code: string | null;
  status: number | null;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "FlowError";
    this.code = code ?? null;
    this.status = status ?? null;
  }
}

export class AuthenticationError extends FlowError {
  constructor(message = "Invalid or missing API key") {
    super(message, "authentication_error", 401);
    this.name = "AuthenticationError";
  }
}

export class NotFoundError extends FlowError {
  constructor(message = "Resource not found") {
    super(message, "not_found", 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends FlowError {
  errors: Record<string, string>[];

  constructor(message = "Validation error", errors: Record<string, string>[] = []) {
    super(message, "validation_error", 422);
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export class RateLimitError extends FlowError {
  retryAfter: number | null;

  constructor(message = "Rate limit exceeded", retryAfter?: number) {
    super(message, "rate_limit", 429);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter ?? null;
  }
}

export class ServerError extends FlowError {
  constructor(message = "Internal server error") {
    super(message, "server_error", 500);
    this.name = "ServerError";
  }
}

export class InvalidSignatureError extends FlowError {
  constructor(message = "Invalid webhook signature") {
    super(message, "invalid_signature");
    this.name = "InvalidSignatureError";
  }
}
