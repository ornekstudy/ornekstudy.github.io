import { appOrigin, getServices } from "@/lib/server/auth";
import { isHostedAuthPath, isHostedAuthRequest, studyCorsHeaders, studyPreflight } from "@/lib/server/study-cors";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { auth } = await getServices();
  return auth.handler(request);
}

export function OPTIONS(request: Request) {
  if (!isHostedAuthPath(request)) return new Response(null, { status: 403 });
  return studyPreflight(request, "POST, OPTIONS");
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const hosted = isHostedAuthRequest(request);
  if (origin && origin !== appOrigin && !hosted) {
    return Response.json({ code: "INVALID_ORIGIN" }, { status: 403, headers: studyCorsHeaders(request) });
  }

  const { auth } = await getServices();
  const response = await auth.handler(request);
  if (!hosted) return response;

  const headers = new Headers(response.headers);
  studyCorsHeaders(request).forEach((value, name) => {
    headers.set(name, name === "vary" && headers.has(name) ? `${headers.get(name)}, ${value}` : value);
  });
  if (response.ok && new URL(request.url).pathname === "/api/auth/sign-in/username") {
    // Keep the session in its HttpOnly cookie rather than exposing the token to the page.
    await response.body?.cancel();
    headers.delete("content-type");
    headers.delete("content-length");
    return Response.json({ success: true }, { headers });
  }
  return new Response(response.body, { status: response.status, headers });
}
