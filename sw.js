// Quitou: guarda o app no aparelho para abrir sem internet.
// Com internet, busca a versão nova (espera até 4 segundos); sem internet, abre a cópia guardada.
const VERSAO='quitou-1.0-1';
const ARQUIVOS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('quitou-')&&x!==VERSAO).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const guardado=()=>caches.match(r).then(h=>h||(r.mode==='navigate'?caches.match('./'):null));
 const rede=fetch(r).then(n=>{if(n.ok){const cp=n.clone();return caches.open(VERSAO).then(c=>c.put(r,cp)).then(()=>n,()=>n)}return guardado().then(h=>h||n)});
 if(r.mode!=='navigate'){e.respondWith(rede.catch(()=>guardado().then(h=>h||Response.error())));return}
 e.waitUntil(rede.then(()=>{},()=>{}));
 e.respondWith(new Promise(ok=>{let f=0;const d=x=>{if(!f&&x){f=1;ok(x)}};const t=setTimeout(()=>guardado().then(d),4000);
  rede.then(n=>{clearTimeout(t);d(n)},()=>{clearTimeout(t);guardado().then(h=>{if(!f){f=1;ok(h||Response.error())}})})}))});
