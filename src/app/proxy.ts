import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { limiters } from "@/lib/rate-limit";
import { ipAddress } from "@vercel/functions";

/**
 * Construit une Content-Security-Policy stricte avec un nonce par requête.
 * - Prod : pas de 'unsafe-inline' ni 'unsafe-eval' dans script-src (→ A+)
 * - Dev  : 'unsafe-eval' + websocket nécessaires pour le hot reload de React/Next
 */
function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Les styles inline (Tailwind, Sonner, attributs style="") ont besoin de 'unsafe-inline'
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    isDev
      ? "connect-src 'self' http://localhost:3000 ws://localhost:3000"
      : "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!isDev) {
    // En dev on est en http://localhost, on ne force pas le https
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ==========================================
  // 0. CSP + NONCE (généré à chaque requête)
  // ==========================================
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce);

  // Next.js lit la CSP de la requête pour appliquer le nonce à ses propres scripts
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  // Petit helper pour poser la CSP sur n'importe quelle réponse (redirect, 429, next)
  const withCsp = <T extends NextResponse>(response: T): T => {
    response.headers.set("Content-Security-Policy", csp);
    return response;
  };

  // On ne rate limite que les routes qui sont protégées
  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/clients") ||
    pathname.startsWith("/quotes") ||
    pathname.startsWith("/invoices") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/expenses");

  if (isProtectedRoute) {
    // 1. On récupère l'IP de manière fiable
    const ip = ipAddress(request) || "127.0.0.1";

    // 2. On appelle le limiteur global
    const { success, limit, remaining, reset } =
      await limiters.global.limit(ip);

    if (!success) {
      return withCsp(
        new NextResponse(
          "Trop de requêtes. Veuillez réessayer dans une minute.",
          {
            status: 429,
            headers: {
              "Retry-After": Math.ceil((reset - Date.now()) / 1000).toString(),
              "X-RateLimit-Limit": limit.toString(),
              "X-RateLimit-Remaining": remaining.toString(),
              "X-RateLimit-Reset": reset.toString(),
            },
          },
        ),
      );
    }
  }

  // 3. Vérification de la session
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const isAuthRoute = pathname === "/";

  if (isAuthRoute && session) {
    return withCsp(NextResponse.redirect(new URL("/dashboard", request.url)));
  }

  if (isProtectedRoute && !session) {
    return withCsp(NextResponse.redirect(new URL("/", request.url)));
  }

  // 4. Sécurité Super Admin
  if (pathname.startsWith("/admin")) {
    if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return withCsp(NextResponse.redirect(new URL("/dashboard", request.url)));
    }
  }

  // 5. On transmet les headers (nonce + CSP) à Next.js et on pose la CSP en réponse
  return withCsp(
    NextResponse.next({
      request: { headers: requestHeaders },
    }),
  );
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      // On ignore les requêtes de prefetch (elles n'ont pas besoin de nonce)
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
