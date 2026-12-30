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
const VERSION = PREFIXE + '-f7b5ded55c';
// Modèles de lecture (100 Mo) : pris à la première lecture, gardés d'une version du jeu à l'autre.
const MODELES = PREFIXE + '-lecture-7a22af6';
// Écrits par outils/assembler.sh d'après fichiers.txt : tout ce que le jeu contient, leçons comprises.
const FICHIERS = ['./','icones/icone-192.png','icones/icone-512.png','index.html','jeu.js','langue-ar.js','langue-classe-ar.js','lecons/arabe-marbuta/index.html','lecons/arabe-marbuta/voix/0e64b565ab26.mp3','lecons/arabe-marbuta/voix/2ceffa37df57.mp3','lecons/arabe-marbuta/voix/399818a86afb.mp3','lecons/arabe-marbuta/voix/4243e9f93ea2.mp3','lecons/arabe-marbuta/voix/4307798152e0.mp3','lecons/arabe-marbuta/voix/481ed99dcaa6.mp3','lecons/arabe-marbuta/voix/4f12eb310d6b.mp3','lecons/arabe-marbuta/voix/52cf2f70c36e.mp3','lecons/arabe-marbuta/voix/57b75f44a345.mp3','lecons/arabe-marbuta/voix/66000424c231.mp3','lecons/arabe-marbuta/voix/66a2b881a4a9.mp3','lecons/arabe-marbuta/voix/69a489eb9a49.mp3','lecons/arabe-marbuta/voix/6b39d05d6985.mp3','lecons/arabe-marbuta/voix/6ceddbe25e7b.mp3','lecons/arabe-marbuta/voix/6e3525220dee.mp3','lecons/arabe-marbuta/voix/732031459591.mp3','lecons/arabe-marbuta/voix/77d1c21c8107.mp3','lecons/arabe-marbuta/voix/78a4f7146ecf.mp3','lecons/arabe-marbuta/voix/8cbb1c405e56.mp3','lecons/arabe-marbuta/voix/93fd9334e1ad.mp3','lecons/arabe-marbuta/voix/9cf8e718883c.mp3','lecons/arabe-marbuta/voix/d3a3194d264a.mp3','lecons/arabe-marbuta/voix/dff39d2b7ccb.mp3','lecons/arabe-marbuta/voix/ece7067a2419.mp3','lecons/arabe-marbuta/voix/f4869275d8de.mp3','lecons/arabe-marbuta/voix/ff1f980dccb1.mp3','lecons/eveil-regimes/index.html','lecons/eveil-regimes/voix/076f42c188c1.mp3','lecons/eveil-regimes/voix/0d51e43c9d10.mp3','lecons/eveil-regimes/voix/24f78c566119.mp3','lecons/eveil-regimes/voix/3319b75ad9c3.mp3','lecons/eveil-regimes/voix/38c784d2ef5e.mp3','lecons/eveil-regimes/voix/40f61493dd13.mp3','lecons/eveil-regimes/voix/41eeb0c74f67.mp3','lecons/eveil-regimes/voix/4818825b9293.mp3','lecons/eveil-regimes/voix/4d3df1eddae1.mp3','lecons/eveil-regimes/voix/4e8f97fa65a5.mp3','lecons/eveil-regimes/voix/500e3fe22418.mp3','lecons/eveil-regimes/voix/583f9c1725d7.mp3','lecons/eveil-regimes/voix/60e4e6b81729.mp3','lecons/eveil-regimes/voix/8b96bc2fc08a.mp3','lecons/eveil-regimes/voix/9759637e6ab9.mp3','lecons/eveil-regimes/voix/9baf2ef20634.mp3','lecons/eveil-regimes/voix/a323cadfe1a4.mp3','lecons/eveil-regimes/voix/afdab3ef527d.mp3','lecons/eveil-regimes/voix/b39340af7e08.mp3','lecons/eveil-regimes/voix/b52c66e1eda5.mp3','lecons/eveil-regimes/voix/b5e7b06e2af5.mp3','lecons/eveil-regimes/voix/b7d5eabf1dd5.mp3','lecons/eveil-regimes/voix/d5947ec35c27.mp3','lecons/maths-addition/index.html','lecons/maths-addition/voix/0fe41c4accce.mp3','lecons/maths-addition/voix/1bb5b230d771.mp3','lecons/maths-addition/voix/1cd047fdcede.mp3','lecons/maths-addition/voix/2166a6089756.mp3','lecons/maths-addition/voix/2c401b767c58.mp3','lecons/maths-addition/voix/3fa893539f69.mp3','lecons/maths-addition/voix/4887035430ae.mp3','lecons/maths-addition/voix/5022b788a24e.mp3','lecons/maths-addition/voix/582f7e202bd1.mp3','lecons/maths-addition/voix/6b950d5e48c9.mp3','lecons/maths-addition/voix/6bce5adcca03.mp3','lecons/maths-addition/voix/766fc834cb51.mp3','lecons/maths-addition/voix/77197dde5580.mp3','lecons/maths-addition/voix/813e487861dc.mp3','lecons/maths-addition/voix/87923593df16.mp3','lecons/maths-addition/voix/9a111c81bb3a.mp3','lecons/maths-addition/voix/9b1b82ae70d3.mp3','lecons/maths-addition/voix/a2a0ab4be3e0.mp3','lecons/maths-addition/voix/d381463cd901.mp3','lecons/maths-addition/voix/d4bcbe25455d.mp3','lecons/maths-addition/voix/d814efb050ab.mp3','lecons/maths-addition/voix/f0f6f831aa90.mp3','lecons/maths-addition/voix/fbf2011a1020.mp3','lecons/soustraction/ch01/audio/ar/accueil.mp3','lecons/soustraction/ch01/audio/ar/calcul.mp3','lecons/soustraction/ch01/audio/ar/contexte.mp3','lecons/soustraction/ch01/audio/ar/ecart.mp3','lecons/soustraction/ch01/audio/ar/echange.mp3','lecons/soustraction/ch01/audio/ar/final1.mp3','lecons/soustraction/ch01/audio/ar/finish.mp3','lecons/soustraction/ch01/audio/ar/intro.mp3','lecons/soustraction/ch01/audio/ar/levres.js','lecons/soustraction/ch01/audio/ar/q1.mp3','lecons/soustraction/ch01/audio/ar/q2.mp3','lecons/soustraction/ch01/audio/ar/timings.js','lecons/soustraction/ch01/audio/ar/wrap.mp3','lecons/soustraction/ch01/audio/ar/zeros.mp3','lecons/soustraction/ch01/index.html','lecons/soustraction/lib/book.css','lecons/soustraction/lib/compagnon.js','lecons/soustraction/lib/engine.css','lecons/soustraction/lib/engine.js','lecons/soustraction/lib/volume.css','lecons/soustraction/lib/volume.js','lecture/transcrire.js','manifest.webmanifest','missions-classe.js','missions.js','personnage-3d.js','polices/noto-naskh-arabic-400.woff2','polices/noto-naskh-arabic-700.woff2','sons/bravo.mp3','sons/trophee.mp3','style.css','theme.css','trimestre-aides.js','trimestre-competences.js','trimestre-defis-langues.js','trimestre-defis.js','trimestre-langue-ar.js','trimestre-outils.js','trimestre-scenarios.js','trimestre1-langues.js','trimestre1.js','trimestre2-langues.js','trimestre2.js','trimestre3-langues.js','trimestre3.js','version.js'];

self.addEventListener('install', e => {
  // cache: 'reload' : jamais une copie gardée par le navigateur, qui mélangerait deux versions.
  const frais = FICHIERS.map(f => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(frais)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIXE + '-') && k !== VERSION && k !== MODELES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.url.includes('/lecture/modele/')) {
    e.respondWith(caches.open(MODELES).then(async c => {
      const garde = await c.match(req);
      if (garde) return garde;
      const rep = await fetch(req);
      if (rep.ok) await c.put(req, rep.clone()).catch(() => {});   // plus de place : on jouera quand même
      return rep;
    }));
    return;
  }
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
