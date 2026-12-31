// Every handler goes through `route`. Build named wrappers on it (userRoute, adminRoute, publicRoute, cronRoute), each
// with its own `authenticate`, and add the rate limit here: per IP before authenticating, per user after.

import { DomainError, fail, STATUS_BY_CODE } from "./domain-error.ts";

type Params = Record<string, string>;

interface RouteOptions<P extends Params, A> {
  /** Throws `unauthorized`, or `not_found` for a resource the caller may not see */
  authenticate: (request: Request, params: P) => Promise<A>;
  handler: (request: Request, context: { params: P; auth: A }) => Promise<unknown>;
  log: (level: "warn" | "error", error: unknown, context: Record<string, unknown>) => void;
}

interface Parser<T> {
  safeParse(value: unknown): { success: true; data: T } | { success: false; error: unknown };
}

export function route<P extends Params, A>({ authenticate, handler, log }: RouteOptions<P, A>) {
  return async (request: Request, { params }: { params: Promise<P> }): Promise<Response> => {
    try {
      const resolved = await params;
      const auth = await authenticate(request, resolved);
      return Response.json({ data: (await handler(request, { params: resolved, auth })) ?? null });
    } catch (error) {
      return errorResponse(error, log);
    }
  };
}

export async function parseJson<T>(request: Request, schema: Parser<T>): Promise<T> {
  const body: unknown = await request.json().catch((cause) => {
    throw fail("bad_request", "Invalid JSON", { cause });
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw fail("validation_error", "Check the highlighted fields", { cause: parsed.error });
  }
  return parsed.data;
}

function errorResponse(error: unknown, log: RouteOptions<Params, unknown>["log"]): Response {
  if (error instanceof DomainError && error.code !== "internal_error") {
    log("warn", error, { reason: error.reason, ...error.context });
    const { code, reason, message } = error;
    return Response.json({ error: { code, reason, message } }, { status: STATUS_BY_CODE[code] });
  }
  log("error", error, error instanceof DomainError ? error.context : {});
  return Response.json({ error: { code: "internal_error", message: "Something went wrong" } }, { status: 500 });
}
