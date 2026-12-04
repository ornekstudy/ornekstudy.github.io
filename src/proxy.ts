import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { studySiteOrigin } from "./lib/published-site";

export function proxy(request: NextRequest) {
  const frameAncestors = `frame-ancestors ${studySiteOrigin || "'none'"}`;
  const hostedAccount = Boolean(studySiteOrigin) && process.env.NODE_ENV === "production";
  const headers = new Headers(request.headers);
  let policy = frameAncestors;

  if (hostedAccount) {
    // Next.js applies the request nonce to its rendered scripts. The host's injected badge has no nonce.
    const nonce = randomBytes(16).toString("base64");
    policy += `; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`;
    headers.set("Content-Security-Policy", policy);
  }

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}

export const config = { matcher: "/account" };
