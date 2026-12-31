// Rules about the source itself. Adjust the paths and patterns to the project; delete what a lint rule already covers.

import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");

// Cases that existed when the rule arrived. Fix one, then lower its number
const LEGACY_INTERNAL_MOCKS = 0;

const UNWRAPPED_HANDLER =
  /export\s+(?:async\s+function\s+(?:GET|POST|PUT|PATCH|DELETE)\b|const\s+(?:GET|POST|PUT|PATCH|DELETE)\s*=(?!\s*\w*[rR]oute\b))/g;
const INTERNAL_MOCK = /\bvi\.mock\(\s*["'](?:@\/|\.)/g;
const FEATURE_IMPORT = /from\s+["']@\/features\//g;

// This file holds samples of what it bans
const SELF = basename(import.meta.filename);
const files = readdirSync(SRC, { recursive: true, encoding: "utf-8" }).filter(
  (file) => /\.tsx?$/.test(file) && basename(file) !== SELF,
);

function matches(pattern: RegExp, include: (file: string) => boolean): string[] {
  return files
    .filter(include)
    .flatMap((file) => [...readFileSync(join(SRC, file), "utf-8").matchAll(pattern)].map(([text]) => `${file}: ${text}`));
}

describe("conventions", () => {
  it("wraps every route handler", () => {
    expect(matches(UNWRAPPED_HANDLER, (file) => file.endsWith("route.ts"))).toEqual([]);
  });

  it("keeps features out of lib", () => {
    expect(matches(FEATURE_IMPORT, (file) => file.startsWith("lib"))).toEqual([]);
  });

  it("adds no mock of our own modules", () => {
    expect(matches(INTERNAL_MOCK, (file) => file.includes(".test."))).toHaveLength(LEGACY_INTERNAL_MOCKS);
  });

  it("still recognises what it bans", () => {
    expect("export async function GET() {}").toMatch(UNWRAPPED_HANDLER);
    expect("export const POST = async () => {}").toMatch(UNWRAPPED_HANDLER);
    expect("export const GET = userRoute({})").not.toMatch(UNWRAPPED_HANDLER);
    expect('vi.mock("@/features/orders/data")').toMatch(INTERNAL_MOCK);
    expect('import { x } from "@/features/orders/data"').toMatch(FEATURE_IMPORT);
  });
});
