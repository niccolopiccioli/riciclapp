import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const requests = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = requests.get(key);
  if (!entry || now > entry.resetAt) {
    requests.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

const RATE_LIMITED = ["/api/auth/callback/credentials", "/api/auth/register", "/api/auth/signin"];

export function middleware(request: NextRequest) {
  if (RATE_LIMITED.some((p) => request.nextUrl.pathname.startsWith(p))) {
    const ip = request.headers.get("x-forwarded-for")
      || request.headers.get("x-real-ip")
      || "unknown";

    if (!rateLimit(`auth:${ip}`, 10, 60000)) {
      return NextResponse.json(
        { error: "Troppi tentativi. Riprova tra un minuto." },
        { status: 429 },
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/auth/:path*"],
};
