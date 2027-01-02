/*
 * Inside Telegram the site is the Murabbiy module: its home page has no Telegram sign-in and no way back, so
 * whoever lands on it (the bot's own button may open it) goes on to /murabbiy, with Telegram's signed data
 * from the address. Telegram's script keeps that data in sessionStorage, which tells later visits apart.
 */
export const TG_TO_MURABBIY = `(function(){try{if(location.pathname==='/'&&/tgWebAppData/.test(location.hash+(sessionStorage.getItem('__telegram__initParams')||'')))location.replace('/murabbiy'+location.search+location.hash)}catch(e){}})()`
