/*
 * Service worker : rend le jeu jouable hors ligne une fois ouvert une première fois.
 * Stratégie : une version = un cache, installé en entier puis jamais modifié. On répond depuis
 * ce cache ; le réseau ne sert qu'aux fichiers absents. (Un rafraîchissement fichier par fichier
 * remettait d'anciens fichiers, gardés 10 minutes par le navigateur, dans le nouveau cache.)
 * Quand une nouvelle version est installée, la page propose de recharger (index.html et jeu.js) ;
 * sinon elle s'affiche au lancement suivant. Test : outils/tester-mise-a-jour.mjs.
 * VERSION est réécrite à chaque publication (outils/publier.sh) : PREFIXE du jeu + empreinte.
 * Les jeux publiés sur aymensellaouti.github.io partagent la même origine, donc le même
 * stockage des caches : chaque jeu ne supprime QUE ses propres anciens caches (PREFIXE).
 */
const PREFIXE = 'baya';
const VERSION = PREFIXE + '-8c750c3795';
const FICHIERS = ['./', 'index.html', 'style.css', 'theme.css', 'polices/noto-naskh-arabic-400.woff2', 'polices/noto-naskh-arabic-700.woff2', 'version.js', 'missions.js', 'encouragements.js', 'competences.js', 'erreurs.js', 'jeu.js', 'entrainement.js','trimestre-competences.js','trimestre-defis-langues.js','trimestre-defis.js','trimestre-outils.js','trimestre1-langues.js','trimestre1.js','trimestre2-langues.js','trimestre2.js','trimestre3-langues.js','trimestre3.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];
// Leçons animées du pack, écrites par outils/assembler.sh (vide si le pack n'en a pas).
const LECONS = [];

self.addEventListener('install', e => {
  // cache: 'reload' : jamais une copie gardée par le navigateur, qui mélangerait deux versions.
  const frais = FICHIERS.concat(LECONS).map(f => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(frais)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIXE + '-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Une leçon s'ouvre dans un cadre : c'est aussi une navigation, mais vers sa propre page.
  const url = new URL(req.url), lecon = url.pathname.includes('/lecons/');
  // Seule la page du jeu répond « index.html » : un lien vers un PDF du même site doit ouvrir le PDF.
  const cle = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname) && !lecon ? 'index.html' : lecon ? url.origin + url.pathname : req;
  e.respondWith(caches.match(cle, { cacheName: VERSION, ignoreSearch: true }).then(enCache => {
    // Le lecteur audio demande des morceaux de fichier (Range) : on les découpe dans la copie en cache.
    if (enCache) return req.headers.has('range') ? morceau(enCache, req.headers.get('range')) : enCache;
    return fetch(req).catch(() => new Response('Hors ligne : ouvre le jeu une première fois avec Internet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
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
