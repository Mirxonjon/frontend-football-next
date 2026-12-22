import { useEffect, useState } from "react";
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

/** The login page that brings the coach back to the page they are on now. */
export function loginPath(): string {
  if (typeof window === "undefined") return "/login";
  const { pathname, search } = window.location;
  if (/^\/(login|register)?\/?$/.test(pathname)) return "/login" + (pathname === "/" ? "" : search);
  return "/login?next=" + encodeURIComponent(pathname + search);
}

/** `?next=…` of this page, for the links between login and register. */
export function useNextQuery(): string {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const n = nextPath();
    if (n !== "/") setQuery("?next=" + encodeURIComponent(n));
  }, []);
  return query;
}
