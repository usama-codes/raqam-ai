// lib/marketing/routing.ts — Which requests can be served without Clerk.

/** Request header that carries `?lang=` to the root layout, which can't read the URL. */
export const MARKETING_LANG_HEADER = "x-marketing-lang";

/** The landing page and the public feature pages. */
export function isMarketingPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/features" ||
    pathname.startsWith("/features/")
  );
}

/**
 * Clerk keeps the last sign-in time in `__client_uat` (sometimes with a suffix)
 * and sets it to 0 on sign-out. This is only a hint for choosing whether to ask
 * Clerk; it never grants access.
 */
export function mayBeSignedIn(
  cookies: readonly { name: string; value: string }[],
): boolean {
  return cookies.some(
    ({ name, value }) =>
      (name === "__client_uat" || name.startsWith("__client_uat_")) &&
      value !== "" &&
      value !== "0",
  );
}
