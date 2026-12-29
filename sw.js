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
const VERSION = PREFIXE + '-4d96818aaf';
// Écrits par outils/assembler.sh d'après fichiers.txt : tout ce que le jeu contient, leçons comprises.
const FICHIERS = ['./','icones/icone-192.png','icones/icone-512.png','index.html','jeu.js','langue-ar.js','langue-classe-ar.js','lecons/soustraction/ch01/audio/ar/accueil.mp3','lecons/soustraction/ch01/audio/ar/calcul.mp3','lecons/soustraction/ch01/audio/ar/contexte.mp3','lecons/soustraction/ch01/audio/ar/ecart.mp3','lecons/soustraction/ch01/audio/ar/echange.mp3','lecons/soustraction/ch01/audio/ar/final1.mp3','lecons/soustraction/ch01/audio/ar/finish.mp3','lecons/soustraction/ch01/audio/ar/intro.mp3','lecons/soustraction/ch01/audio/ar/levres.js','lecons/soustraction/ch01/audio/ar/q1.mp3','lecons/soustraction/ch01/audio/ar/q2.mp3','lecons/soustraction/ch01/audio/ar/timings.js','lecons/soustraction/ch01/audio/ar/wrap.mp3','lecons/soustraction/ch01/audio/ar/zeros.mp3','lecons/soustraction/ch01/index.html','lecons/soustraction/lib/book.css','lecons/soustraction/lib/compagnon.js','lecons/soustraction/lib/engine.css','lecons/soustraction/lib/engine.js','lecons/soustraction/lib/volume.css','lecons/soustraction/lib/volume.js','manifest.webmanifest','missions-classe.js','missions.js','personnage-3d.js','polices/noto-naskh-arabic-400.woff2','polices/noto-naskh-arabic-700.woff2','sons/bravo.mp3','sons/trophee.mp3','style.css','theme.css','trimestre-aides.js','trimestre-competences.js','trimestre-defis-langues.js','trimestre-defis.js','trimestre-langue-ar.js','trimestre-outils.js','trimestre-scenarios.js','trimestre1-langues.js','trimestre1.js','trimestre2-langues.js','trimestre2.js','trimestre3-langues.js','trimestre3.js','version.js'];

self.addEventListener('install', e => {
  // cache: 'reload' : jamais une copie gardée par le navigateur, qui mélangerait deux versions.
  const frais = FICHIERS.map(f => new Request(f, { cache: 'reload' }));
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
