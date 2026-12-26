import { useEffect, useState } from "react";

/** Holds the id of a coach who has just signed up, until the first steps are done or closed. */
export const WELCOME_KEY = "pf-welcome";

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

/** After the first sign-up: the page the coach came from, else the coach's workspace, which then shows where to start. */
export function welcomePath(userId?: number): string {
  try {
    if (userId) localStorage.setItem(WELCOME_KEY, String(userId));
  } catch {
    /* storage unavailable: the workspace opens without the steps */
  }
  const n = nextPath();
  return n === "/" ? "/murabbiy" : n;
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
