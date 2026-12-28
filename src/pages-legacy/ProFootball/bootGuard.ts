/*
 * The module's start-up guard: a plain script in the page itself (see the (murabbiy) layout), so it works
 * even when the app's own files never arrive. Without it a failed start left the empty dark page for good:
 * a stored copy of the page asking for files of an older build, a file lost on a weak signal, or the
 * phone's storage not answering.
 *
 * First failure: the stored page copies are dropped and the page reloads once (the coach's data is in
 * IndexedDB and is not touched). Second failure, no internet, or nothing on screen after 20 s: a message
 * with a reload button instead of the empty page.
 */
export const BOOT_GUARD = `(function(){
var K='pf-boot-retry',done=false;
function fresh(){var go=function(){location.reload()};
try{caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('pf-app-')===0}).map(function(k){return caches.delete(k)}))}).then(go,go)}catch(e){go()}}
function show(){var el=document.querySelector('.pf-boot');if(!el||el.firstChild)return;
var ru=false;try{ru=localStorage.getItem('lang')==='ru'}catch(e){}
el.removeAttribute('aria-busy');
el.innerHTML='<div class="wrap" role="alert" style="padding:15vh 20px;text-align:center"><h1>'+(ru?'Страница не загрузилась':'Sahifa yuklanmadi')+'</h1><p class="sub">'+(ru?'Проверьте интернет и попробуйте ещё раз. Ваши сохранённые данные на месте.':"Internetni tekshirib, qayta urinib ko'ring. Saqlangan ma'lumotlaringiz joyida.")+'</p><button class="btn" type="button">'+(ru?'Обновить':'Yangilash')+'</button></div>';
el.querySelector('button').onclick=fresh}
window.__pfBoot={
fail:function(){if(done)return;if(navigator.onLine===false){show();return}
var tried=true;try{tried=sessionStorage.getItem(K)==='1';sessionStorage.setItem(K,'1')}catch(e){}
if(tried)show();else fresh()},
ok:function(){done=true;try{sessionStorage.removeItem(K)}catch(e){}}};
window.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&/\\/_next\\/static\\//.test(t.src||''))window.__pfBoot.fail()},true);
setTimeout(function(){if(!done)show()},20000);
})()`
