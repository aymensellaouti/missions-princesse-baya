// Essai sur émulateur : ouvre « Mes bandes dessinées » et touche « Télécharger le PDF » dans l'application.
// La WebView est pilotée par le protocole DevTools (port 9222), ouvert seulement dans l'APK de débogage :
// l'outil Android uiautomator ne voit pas le contenu de la page.
const pause = ms => new Promise(f => setTimeout(f, ms));
let page;
for (let i = 0; i < 30 && !page; i++) {
  page = await fetch('http://127.0.0.1:9222/json').then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null);
  if (!page) await pause(1000);
}
if (!page) throw new Error('page du jeu introuvable');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
let n = 0;
const attente = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); attente.get(m.id)?.(m); };
const evaluer = expression => new Promise(ok => {
  attente.set(++n, m => ok(m.result?.result?.value));
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true, userGesture: true } }));
});
async function toucher(selecteur) {
  for (let i = 0; i < 30; i++) {
    if (await evaluer(`(() => { const e = document.querySelector(${JSON.stringify(selecteur)}); if (e) { e.scrollIntoView(); e.click(); } return !!e; })()`)) return pause(2000);
    await pause(1000);
  }
  throw new Error(`« ${selecteur} » introuvable dans le jeu`);
}
await toucher('[data-ong="bd"]');
await toucher('.bd-carte a[download]');
await pause(3000);
ws.close();
console.log('Bouton « Télécharger le PDF » touché');
