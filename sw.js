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
const VERSION = PREFIXE + '-2b1ab48996';
// Modèles de lecture (100 Mo) : pris à la première lecture, gardés d'une version du jeu à l'autre.
const MODELES = PREFIXE + '-lecture-7a22af6';
// Écrits par outils/assembler.sh d'après fichiers.txt : tout ce que le jeu contient, leçons comprises.
const FICHIERS = ['./','bd/bal-des-mots.html','bd/bal-des-mots.pdf','bd/diademe.html','bd/diademe.pdf','icones/icone-192.png','icones/icone-512.png','index.html','jeu.js','langue-ar.js','langue-classe-ar.js','lecons/arabe-marbuta/index.html','lecons/arabe-marbuta/voix/0fbfc5203e23.mp3','lecons/arabe-marbuta/voix/1578f09327cd.mp3','lecons/arabe-marbuta/voix/1788b88365b0.mp3','lecons/arabe-marbuta/voix/1b1e46ce0508.mp3','lecons/arabe-marbuta/voix/1c9134fcd728.mp3','lecons/arabe-marbuta/voix/22433a2c8c77.mp3','lecons/arabe-marbuta/voix/25d861de5f52.mp3','lecons/arabe-marbuta/voix/3aacbf342975.mp3','lecons/arabe-marbuta/voix/514afb96725a.mp3','lecons/arabe-marbuta/voix/55cfedbddee2.mp3','lecons/arabe-marbuta/voix/656656ade0b4.mp3','lecons/arabe-marbuta/voix/72d7e0efdc96.mp3','lecons/arabe-marbuta/voix/7501fded54d0.mp3','lecons/arabe-marbuta/voix/8a551b43ff68.mp3','lecons/arabe-marbuta/voix/94528813382d.mp3','lecons/arabe-marbuta/voix/9f219f389966.mp3','lecons/arabe-marbuta/voix/a8ce92744631.mp3','lecons/arabe-marbuta/voix/aef79aa3b024.mp3','lecons/arabe-marbuta/voix/b01e89715dc4.mp3','lecons/arabe-marbuta/voix/b826d09c3867.mp3','lecons/arabe-marbuta/voix/c01390e753e7.mp3','lecons/arabe-marbuta/voix/d69983af3df8.mp3','lecons/arabe-marbuta/voix/d72a5766b9b9.mp3','lecons/arabe-marbuta/voix/ec5b10c412ff.mp3','lecons/arabe-marbuta/voix/eee349c4cb36.mp3','lecons/arabe-marbuta/voix/f4a01278e252.mp3','lecons/eveil-regimes/index.html','lecons/eveil-regimes/voix/06a1889c1e9f.mp3','lecons/eveil-regimes/voix/162fcd2844f3.mp3','lecons/eveil-regimes/voix/1c2302fba4ec.mp3','lecons/eveil-regimes/voix/4256e456241c.mp3','lecons/eveil-regimes/voix/4441078d2b44.mp3','lecons/eveil-regimes/voix/48a55774e9ec.mp3','lecons/eveil-regimes/voix/52b113e0208d.mp3','lecons/eveil-regimes/voix/6a0ea15354da.mp3','lecons/eveil-regimes/voix/71c985acb1a9.mp3','lecons/eveil-regimes/voix/88906cd51665.mp3','lecons/eveil-regimes/voix/94a8afc27477.mp3','lecons/eveil-regimes/voix/9cdc40cde0a8.mp3','lecons/eveil-regimes/voix/a78c4e6dfa7b.mp3','lecons/eveil-regimes/voix/b01d6224cd9f.mp3','lecons/eveil-regimes/voix/b643272eb312.mp3','lecons/eveil-regimes/voix/bd301c7c3ba9.mp3','lecons/eveil-regimes/voix/bf1635fa2da0.mp3','lecons/eveil-regimes/voix/d3db397da806.mp3','lecons/eveil-regimes/voix/e2d3072ad453.mp3','lecons/eveil-regimes/voix/f376b3151522.mp3','lecons/eveil-regimes/voix/f517851b0325.mp3','lecons/eveil-regimes/voix/f9f3910e386b.mp3','lecons/eveil-regimes/voix/faae5739d217.mp3','lecons/maths-addition/index.html','lecons/maths-addition/voix/101033913583.mp3','lecons/maths-addition/voix/145a3daf96df.mp3','lecons/maths-addition/voix/1e48cd9c2b7b.mp3','lecons/maths-addition/voix/46f6d1bc622e.mp3','lecons/maths-addition/voix/4e60cfa40815.mp3','lecons/maths-addition/voix/547ca2cae33b.mp3','lecons/maths-addition/voix/631b4dd30379.mp3','lecons/maths-addition/voix/75b5697a0761.mp3','lecons/maths-addition/voix/881ecc8127ec.mp3','lecons/maths-addition/voix/a03c26be3f3a.mp3','lecons/maths-addition/voix/a7f6ce3ec5dc.mp3','lecons/maths-addition/voix/b571c83a58ad.mp3','lecons/maths-addition/voix/c2fc14a4d0dc.mp3','lecons/maths-addition/voix/c61216a2dcad.mp3','lecons/maths-addition/voix/c740a690b84f.mp3','lecons/maths-addition/voix/c9a7d6433fdd.mp3','lecons/maths-addition/voix/c9b34d62ed25.mp3','lecons/maths-addition/voix/d47846b207fb.mp3','lecons/maths-addition/voix/d69f53c09797.mp3','lecons/maths-addition/voix/d8d325252506.mp3','lecons/maths-addition/voix/dfe1486808f1.mp3','lecons/maths-addition/voix/e434da74fe33.mp3','lecons/maths-addition/voix/f9649d5f6ec3.mp3','lecons/soustraction/ch01/audio/ar/accueil.mp3','lecons/soustraction/ch01/audio/ar/calcul.mp3','lecons/soustraction/ch01/audio/ar/contexte.mp3','lecons/soustraction/ch01/audio/ar/ecart.mp3','lecons/soustraction/ch01/audio/ar/echange.mp3','lecons/soustraction/ch01/audio/ar/final1.mp3','lecons/soustraction/ch01/audio/ar/finish.mp3','lecons/soustraction/ch01/audio/ar/intro.mp3','lecons/soustraction/ch01/audio/ar/levres.js','lecons/soustraction/ch01/audio/ar/q1.mp3','lecons/soustraction/ch01/audio/ar/q2.mp3','lecons/soustraction/ch01/audio/ar/timings.js','lecons/soustraction/ch01/audio/ar/wrap.mp3','lecons/soustraction/ch01/audio/ar/zeros.mp3','lecons/soustraction/ch01/index.html','lecons/soustraction/lib/book.css','lecons/soustraction/lib/compagnon.js','lecons/soustraction/lib/engine.css','lecons/soustraction/lib/engine.js','lecons/soustraction/lib/volume.css','lecons/soustraction/lib/volume.js','lecture/transcrire.js','manifest.webmanifest','missions-classe.js','missions.js','personnage-3d.js','polices/noto-naskh-arabic-400.woff2','polices/noto-naskh-arabic-700.woff2','sons/bravo.mp3','sons/trophee.mp3','style.css','theme.css','trimestre-aides.js','trimestre-competences.js','trimestre-defis-langues.js','trimestre-defis.js','trimestre-langue-ar.js','trimestre-outils.js','trimestre-scenarios.js','trimestre1-langues.js','trimestre1.js','trimestre2-langues.js','trimestre2.js','trimestre3-langues.js','trimestre3.js','version.js'];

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
