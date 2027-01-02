/*
 * A visitor's content is asked for by the page itself (a plain script, see the (murabbiy) layout), at the same
 * time as the app's files: the app used to ask only after all of them had arrived, about 2.5 s later on a phone.
 * Visitors only: a signed-in coach's access is checked first (content.ts), and inside Telegram the app may sign
 * the coach in, or show the parent's page, before any content is needed.
 */
export const CONTENT_URLS = {
  drills: 'drills?all=true&withAnimation=true',
  bilim: 'bilim',
  plans: 'plan-templates',
  seasons: 'season-programs',
} as const
type Early = Record<keyof typeof CONTENT_URLS, Promise<unknown>>

export const earlyScript = (api: string) => `(function(){
try{if(localStorage.getItem('token')||location.hash.indexOf('tgWebApp')>=0)return}catch(e){return}
var b=${JSON.stringify(api.replace(/\/+$/, '') + '/')},u=${JSON.stringify(CONTENT_URLS)},o={};
Object.keys(u).forEach(function(k){o[k]=fetch(b+u[k]).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()});o[k].catch(function(){})});
window.__pfEarly=o})()`

/** The answers asked for by the page: given once, and never to someone who has signed in meanwhile. */
export function takeEarly(signedIn: boolean): Early | null {
  const w = window as { __pfEarly?: Early }
  const early = w.__pfEarly ?? null
  delete w.__pfEarly
  return signedIn ? null : early
}
