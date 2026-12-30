// Worker : transcrit un enregistrement (mono 16 kHz) avec TinyASR. L'audio ne quitte pas l'appareil.
let x, vad;
const modeles = {};
const octets = () => new Uint8Array(x.memory.buffer);
const poser = b => { const p = x.tinyasr_alloc(b.length); octets().set(b, p); return [p, b.length]; };
const rendre = ([p, n]) => x.tinyasr_dealloc(p, n);
const chaine = p => { const m = octets(); let f = p; while (m[f]) f++; return new TextDecoder().decode(m.slice(p, f)); };
function essayer(appel) {
  const err = x.tinyasr_alloc(512); octets()[err] = 0;
  const r = appel(err, 512), message = chaine(err);
  x.tinyasr_dealloc(err, 512);
  if (!r) throw new Error(message || 'échec du modèle');
  return r;
}
async function lire(nom) {
  const r = await fetch('modele/' + nom);
  if (!r.ok) throw new Error(`modele/${nom} absent : lancer « node preparer.mjs »`);
  const b = new Uint8Array(await r.arrayBuffer());
  if (b[0] !== 0x1f || b[1] !== 0x8b) return b;   // pas compressé
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function moteur() {
  if (x) return;
  let code = await lire('tinyasr-relaxed.wasm');
  if (!WebAssembly.validate(code)) code = await lire('tinyasr.wasm');
  const { instance } = await WebAssembly.instantiate(code, { env: { now: () => performance.now() / 1000 } });
  vad = await lire('silero_vad.onnx.bin');
  x = instance.exports;
}
async function modele(paquet) {
  if (modeles[paquet]) return modeles[paquet];
  const a = poser(await lire(paquet + '.tzf.bin')), v = poser(vad);
  try { return (modeles[paquet] = essayer((e, n) => x.tinyasr_load(a[0], a[1], v[0], v[1], e, n))); } finally { rendre(a); rendre(v); }
}
// Les demandes passent une par une : deux chargements à la fois doubleraient la mémoire.
let file = Promise.resolve();
onmessage = ({ data }) => { file = file.then(() => traiter(data)); };
async function traiter({ id, pcm, langue, paquet, contexte }) {
  try {
    await moteur();
    if (!pcm) { await modele(paquet); postMessage({ id }); return; }   // préparation seule
    const m = await modele(paquet), debut = performance.now();
    const l = poser(new TextEncoder().encode(langue + '\0'));
    let f;
    try { f = essayer((e, n) => x.tinyasr_file_new(m, l[0], 4, e, n)); } finally { rendre(l); }
    // Le modèle sait quel énoncé est lu : sinon il remplace un terme d'école par un mot courant (العاشب → العشب).
    // Dose par défaut (1,5) : à 4 il « entend » des mots jamais dits.
    const c = poser(new TextEncoder().encode(contexte + '\0'));
    x.tinyasr_file_set_context(f, c[0], 0, 0, 1.5); rendre(c);
    const morceaux = [];
    const vider = () => { for (let r; (r = x.tinyasr_file_next(f));) morceaux.push(...JSON.parse(chaine(r))); };
    const p = x.tinyasr_alloc(pcm.length * 4);
    new Float32Array(x.memory.buffer, p, pcm.length).set(pcm);
    x.tinyasr_file_push(f, p, pcm.length); x.tinyasr_dealloc(p, pcm.length * 4);
    vider(); x.tinyasr_file_finish(f); vider(); x.tinyasr_file_free(f);
    postMessage({ id, texte: morceaux.map(s => s.text).join(' ').trim(), calcul: (performance.now() - debut) / 1000 });
  } catch (e) { postMessage({ id, erreur: String(e.message || e) }); }
}
