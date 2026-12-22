/**
 * Where to go after login/register: `?next=` when it is a path on this site, else "/".
 * Only same-site paths are accepted ("/x", not "//evil.com" or "https://…") — no open redirect.
 */
export function nextPath(): string {
  if (typeof window === "undefined") return "/";
  const n = new URLSearchParams(window.location.search).get("next");
  if (!n || !n.startsWith("/")) return "/";
  // Ask the browser itself where the address leads: it drops tabs and line breaks and reads "\" as "/".
  try {
    const u = new URL(n, window.location.origin);
    // the path may itself start with "//", which would again mean another site
    return u.origin === window.location.origin ? u.pathname.replace(/^\/{2,}/, "/") + u.search + u.hash : "/";
  } catch {
    return "/";
  }
}
