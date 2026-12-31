// The one error services throw. The route wrapper turns it into a response.

export const STATUS_BY_CODE = {
  bad_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  validation_error: 422,
  rate_limited: 429,
  internal_error: 500,
  service_unavailable: 503,
} as const;

export type ErrorCode = keyof typeof STATUS_BY_CODE;

interface FailOptions {
  /** Names the case in snake_case. Clients and tests match on it, never on the message */
  reason?: string;
  /** For logs only: IDs and counts, no personal data */
  context?: Record<string, unknown>;
  cause?: unknown;
}

export class DomainError extends Error {
  readonly code: ErrorCode;
  readonly reason: string | undefined;
  readonly context: Record<string, unknown>;

  /** `message` is shown to the user */
  constructor(code: ErrorCode, message: string, { reason, context = {}, cause }: FailOptions = {}) {
    super(message, { cause });
    this.name = "DomainError";
    this.code = code;
    this.reason = reason;
    this.context = context;
  }
}

export function fail(code: ErrorCode, message: string, options?: FailOptions): DomainError {
  return new DomainError(code, message, options);
}

export function orNotFound<T>(value: T | null | undefined, name: string): T {
  if (value === null || value === undefined) {
    throw fail("not_found", `${name} not found`);
  }
  return value;
}
