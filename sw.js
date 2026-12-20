// Garde cette page publique et ses icônes pour l'ouvrir sans réseau. Aucune donnée ici : seulement les fichiers de ce dossier.
// Réseau d'abord (une nouvelle version de la page est prise tout de suite), copie si rien n'arrive en 4 s.
const C = "nsm-1", FILES = ["./", "manifest.webmanifest", "favicon-32.png", "icone-180.png", "icone-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("nsm-") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === "navigate" ? "./" : r;
  const net = fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, y))); } return x; });
  const copy = () => caches.open(C).then(c => c.match(key));
  e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 4000))]).then(x => x || copy().then(y => y || net), () => copy().then(y => y || Response.error())));
});
