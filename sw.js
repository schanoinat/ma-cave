const V='cave-v25';
const CORE=["./", "index.html", "manifest.webmanifest", "seed.json", "icon-180.png", "icon-192.png", "icon-512.png", "ocr/tesseract.min.js", "photos/aerstone-sea-cask-10.jpg", "photos/akashi-blended.jpg", "photos/akashi-pure-malt.jpg", "photos/akashi-sherry.jpg", "photos/bellevoye-bleu.jpg", "photos/bercloux.jpg", "photos/bowmore-legend.jpg", "photos/caol-ila-12.jpg", "photos/cardhu-gold-reserve.jpg", "photos/chivas-12.jpg", "photos/deanston-virgin-oak.jpg", "photos/fondaudege-heritage.jpg", "photos/glen-turner-triple-cask.jpg", "photos/glenmorangie-lasanta-12.jpg", "photos/glenmorangie-triple-cask.jpg", "photos/hatozaki-double-cask.jpg", "photos/hojin.jpg", "photos/hwayo.jpg", "photos/kasei.jpg", "photos/knockando-12.jpg", "photos/lascaw-17.jpg", "photos/muteki.jpg", "photos/talisker-skye.jpg", "photos/the-deacon.jpg", "photos/togouchi-beer-cask.jpg", "photos/togouchi-premium.jpg", "photos/toki.jpg", "photos/tresor-legendaire.jpg", "photos/west-cork-port.jpg", "photos/whisky-normandie-single-cask.jpg", "photos/yushan.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&(x.startsWith('whisky-')||x.startsWith('cave-'))).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(/\/prix\.json$/.test(new URL(r.url).pathname))return; // prix : toujours depuis le réseau
  const isPage=r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
  if(isPage){ // réseau d'abord pour recevoir les mises à jour, cache si hors ligne
    const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')||caches.match('./'));
    const net=fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(res=>{if(!res.ok)throw 0;const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res});
    // réseau d'abord, mais si pas de connexion ou réseau trop lent (3 s) : la version enregistrée s'ouvre tout de suite
    e.respondWith(new Promise(ok=>{let done=false;const t=setTimeout(()=>fromCache().then(m=>{if(m&&!done){done=true;ok(m)}}),3000);
      net.then(res=>{if(!done){done=true;clearTimeout(t);ok(res)}}).catch(()=>fromCache().then(m=>{if(!done){done=true;clearTimeout(t);ok(m||Response.error())}}))}));return}
  e.respondWith(caches.match(r,{ignoreSearch:/\.(jpg|png|js|webmanifest)$/.test(new URL(r.url).pathname)}).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
