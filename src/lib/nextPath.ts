/**
 * Where to go after login/register: `?next=` when it is a path on this site, else "/".
 * Only same-site paths are accepted ("/x", not "//evil.com" or "https://…") — no open redirect.
 */
export function nextPath(): string {
  if (typeof window === "undefined") return "/";
  const n = new URLSearchParams(window.location.search).get("next");
  return n && /^\/(?![/\\])/.test(n) ? n : "/";
}
