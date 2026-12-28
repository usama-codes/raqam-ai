import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
import { parseMarketingLang } from "@/lib/marketing/features";
import {
  isMarketingPath,
  MARKETING_LANG_HEADER,
  mayBeSignedIn,
} from "@/lib/marketing/routing";

// Clerk routes that do NOT require authentication
const isPublicRoute = createRouteMatcher(["/", "/login(.*)", "/signup(.*)"]);

const withClerk = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
    return;
  }

  // Signed-in visitors skip the product pitch.
  if (req.nextUrl.pathname === "/") {
    const { userId } = await auth();
    if (userId) return NextResponse.redirect(new URL("/dashboard", req.url));
  }
});

/**
 * Public pages must not go through Clerk for signed-out visitors. Clerk answers
 * a first visit with a redirect that sets a cookie, and clients that don't keep
 * cookies (Googlebot and other crawlers) then loop forever and never see a page.
 */
export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;
  if (isMarketingPath(pathname)) {
    const checkSession = pathname === "/" && mayBeSignedIn(req.cookies.getAll());
    if (!checkSession) {
      const headers = new Headers(req.headers);
      headers.set(
        MARKETING_LANG_HEADER,
        parseMarketingLang(req.nextUrl.searchParams.get("lang") ?? undefined),
      );
      return NextResponse.next({ request: { headers } });
    }
  }
  return withClerk(req, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals, static files, robots.txt, sitemap.xml and the share image
    "/((?!_next|opengraph-image|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|xml|mp3)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
