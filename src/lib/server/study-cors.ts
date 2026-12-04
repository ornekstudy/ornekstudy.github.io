import { studySiteOrigin } from "../published-site";
import { appOrigin } from "./account-mail";

const hostedAuthPaths = new Set([
  "/api/auth/sign-in/username",
  "/api/auth/register-username",
  "/api/auth/recover-username",
  "/api/auth/renew-recovery-codes",
  "/api/auth/sign-out",
]);

export function isHostedAuthPath(request: Request) {
  return hostedAuthPaths.has(new URL(request.url).pathname);
}

export function isHostedAuthRequest(request: Request) {
  return request.method === "POST"
    && Boolean(studySiteOrigin && request.headers.get("origin") === studySiteOrigin)
    && isHostedAuthPath(request)
    && request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() === "application/json";
}

export function trustedWrite(request: Request) {
  const origin = request.headers.get("origin");
  return origin === appOrigin || Boolean(studySiteOrigin && origin === studySiteOrigin);
}

export function studyCorsHeaders(request: Request) {
  const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin" });
  if (studySiteOrigin && request.headers.get("origin") === studySiteOrigin) {
    headers.set("Access-Control-Allow-Origin", studySiteOrigin);
    headers.set("Access-Control-Allow-Credentials", "true");
  }
  return headers;
}

export function studyPreflight(request: Request, methods: string) {
  const headers = studyCorsHeaders(request);
  if (!headers.has("Access-Control-Allow-Origin")) return new Response(null, { status: 403, headers });
  headers.set("Access-Control-Allow-Methods", methods);
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  return new Response(null, { status: 204, headers });
}
