/*
 * Service worker : rend le jeu jouable hors ligne une fois ouvert une première fois.
 * Stratégie : on répond depuis le cache tout de suite, et on rafraîchit le cache en
 * arrière-plan (la nouvelle version s'affiche au lancement suivant).
 * VERSION est réécrite à chaque publication (outils/publier.sh) : PREFIXE du jeu + empreinte.
 * Les jeux publiés sur aymensellaouti.github.io partagent la même origine, donc le même
 * stockage des caches : chaque jeu ne supprime QUE ses propres anciens caches (PREFIXE).
 */
const PREFIXE = 'baya';
const VERSION = PREFIXE + '-e9b9d3c925';
const FICHIERS = ['./', 'index.html', 'style.css', 'theme.css', 'missions.js', 'encouragements.js', 'competences.js', 'jeu.js', 'entrainement.js','trimestre-competences.js','trimestre-defis-langues.js','trimestre-defis.js','trimestre-outils.js','trimestre1-langues.js','trimestre1.js','trimestre2-langues.js','trimestre2.js','trimestre3-langues.js','trimestre3.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];
// Leçons animées du pack, écrites par outils/assembler.sh (vide si le pack n'en a pas).
const LECONS = [];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.concat(LECONS))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIXE + '-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    // Une leçon s'ouvre dans un cadre : c'est aussi une navigation, mais vers sa propre page.
    const lecon = new URL(req.url).pathname.includes('/lecons/');
    const cle = req.mode === 'navigate' && !lecon ? 'index.html' : lecon ? new URL(req.url).origin + new URL(req.url).pathname : req;
    const enCache = await cache.match(cle, { ignoreSearch: true });
    // Le lecteur audio demande des morceaux de fichier (Range) : on les découpe dans la copie en cache.
    if (enCache && req.headers.has('range')) return morceau(enCache, req.headers.get('range'));
    const reseau = fetch(req).then(rep => {
      if (rep && rep.status === 200) cache.put(cle, rep.clone());
      return rep;
    }).catch(() => null);
    if (enCache) { e.waitUntil(reseau); return enCache; }
    return (await reseau) || new Response('Hors ligne : ouvre le jeu une première fois avec Internet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});

async function morceau(rep, range) {
  const buf = await rep.arrayBuffer(), n = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const debut = m[1] ? +m[1] : Math.max(0, n - (+m[2] || n)), fin = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (debut >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(buf.slice(debut, fin + 1), { status: 206, headers: {
    'Content-Type': rep.headers.get('Content-Type') || 'audio/mpeg', 'Content-Length': String(fin - debut + 1),
    'Content-Range': `bytes ${debut}-${fin}/${n}`, 'Accept-Ranges': 'bytes' } });
}
