/* Moteur des jeux de missions. Fichier construit depuis moteur-missions/src : ne pas le modifier. */
(() => {
  // moteur-missions/src/etat/courant.js
  var cleanup = [];
  var run = null;
  var routeCourante = null;
  var leconOuverte = null;
  var collectCourant = null;
  var parentOuvert = false;
  var poserCleanup = (v) => cleanup = v;
  var poserRun = (v) => run = v;
  var poserRouteCourante = (v) => routeCourante = v;
  var poserLeconOuverte = (v) => leconOuverte = v;
  var poserCollectCourant = (v) => collectCourant = v;
  var poserParentOuvert = (v) => parentOuvert = v;

  // moteur-missions/src/pack/config.js
  var params = new URLSearchParams(location.search);
  var DEMO = params.has("demo") || params.has("autotest");
  var AUTO = params.has("autotest");
  var later = (f, ms) => AUTO ? f() : setTimeout(f, ms);
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // moteur-missions/src/noyau/texte.js
  var esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  function rich(t) {
    return esc(t).replace(/&lt;(\/?)(br|i|b)&gt;/g, "<$1$2>").replace(/\{(\d+)\}/g, (m, n) => `<span class="num">${fmt(n)}</span>`).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  }
  var plain = (t) => String(t || "").replace(/<[^>]+>/g, " ").replace(/\{(\d+)\}/g, (m, n) => n).replace(/\*\*/g, "").replace(/[…_]{1,2}/g, " ");
  function parseNum(v) {
    if (v == null) return null;
    const s = String(v).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s\u202F\u00A0.,]/g, "");
    return /^\d+$/.test(s) ? parseInt(s, 10) : null;
  }
  function normText(s, mode) {
    let r = String(s || "").replace(/[’‘`]/g, "'").replace(/\s+([.,!?;:])/g, "$1").replace(/\s+/g, " ").trim();
    return mode === "nocase" ? r.toLowerCase() : r;
  }
  var tokenize = (s) => String(s).match(/[^\s.!?,;:]+|[.!?,;:]/g) || [];
  var isPunct = (t) => /^[.!?,;:]$/.test(t);
  var joinTokens = (tokens) => normText(tokens.join(" "));
  var deepCopy = (x) => JSON.parse(JSON.stringify(x == null ? null : x));
  var plural = (n, s, p) => n + " " + (n > 1 ? p || s + "s" : s);
  var dirOf = (ex, it) => it && it.ltr ? "ltr" : it && it.dir || (ex.rtl ? "rtl" : "ltr");
  var sens = (d) => d === "rtl" ? 'dir="rtl" lang="ar"' : 'dir="ltr" lang="fr"';
  var NB = "(?:\\{\\d+\\}|\\d{1,3}(?:[   ]\\d{3})+(?!\\d)|\\d+|__)";
  var CALCUL = new RegExp(`(?:×\\s*)?${NB}(?:\\s*[-+−×=<>]\\s*${NB})+|×\\s*${NB}|(?<=\\s)[<>](?=\\s)`, "g");
  var iso = (t, rtl) => rtl && t ? t.replace(CALCUL, (x) => `⁦${x}⁩`) : t;
  function isolerCalculs(ex) {
    if (!ex.rtl) return ex;
    ["consigne", "histoire", "aide", "solution", "note"].forEach((k) => {
      if (/[\u0600-\u06FF]/.test(ex[k] || "")) ex[k] = iso(ex[k], true);
    });
    if (ex.taches) ex.taches = ex.taches.map((t) => iso(t, true));
    return ex;
  }

  // moteur-missions/src/pack/contenu.js
  var D = window.AGENT_DATA;
  var MISSIONS = D.MISSIONS;
  MISSIONS.forEach((m) => m.exercices.forEach(isolerCalculs));
  var TH = Object.assign({
    cle: "agentSkander.v1",
    prenom: "Skander",
    il: "il",
    e: "",
    toutSeul: "tout seul",
    seul: "seul",
    appel: "agent",
    avatar: "🕵️",
    guideRapport: "sandra",
    felicitations: "Mission accomplie, Agent Skander !",
    zeroErreur: "Rapport de mission : aucune erreur ! Travail d'agent spécial. 🎉",
    chercheSeul: "Je ne te dis pas lesquelles : un vrai agent les retrouve lui-même !",
    bravoLecture: "Bravo, agent ! Consigne bien lue. 🕵️",
    regle1: "🕵️ <b>Règle secrète 1 : je lis TOUTE la consigne.</b>",
    regle1Rappel: "c'est la règle secrète 1 ! 🕵️",
    reglePreuve: "règle secrète 2",
    reglesTitre: "🔐 Les 3 règles secrètes de l'agent",
    reglesCarnet: "🔐 Les 3 règles secrètes",
    accepter: "🕵️ J'accepte la mission",
    unParJour: "🌙 Une mission par jour, agent ! La prochaine s'ouvre demain.",
    carteTitre: "Opération Hiver : la carte au trésor",
    carteAria: "Carte au trésor des 10 missions",
    carteDeco: [["🌴", 40, 80], ["🌊", 400, 560], ["⛰️", 600, 110], ["🌴", 950, 560], ["🌵", 330, 390], ["🐪", 960, 240]],
    carnet: "📒 Le carnet de l'agent",
    gadgets: "🎒 Mes gadgets",
    nouveauGadget: "Nouveau gadget",
    travailDe: "le travail de l'agent",
    diplomeTexte: "pour avoir accompli les 10 missions secrètes de l'Opération Hiver<br>avec courage, patience et vérification !",
    diplomeEncore: "Encore un effort, agent !",
    signature: "Signature du chef des agents",
    fluence: [75, 90],
    objTitre: "🎯 Objectifs du cahier",
    objIntro: "Ces objectifs viennent de l'évaluation du 1er trimestre, qui a servi à construire les missions. Chacun a une priorité et une nature de difficulté.",
    objBilan: "",
    prio: { haute: "Priorité haute", moyenne: "Priorité moyenne", basse: "Priorité basse" },
    // Objectifs mesurés autrement : lecture chronométrée, consignes lues, mini-questions ;
    // ops : dans une opération posée, objectif de la soustraction et de l'addition.
    objLecture: 4,
    objConsignes: 6,
    objQuestions: 3,
    objOps: { "-": 1, "+": 8 },
    porte: [6, 9, 6, 9]
  }, D.THEME || {});
  var KEY = TH.cle;
  var KIND = { maths: "🧮", fr: "✏️", en: "🔤", ar: "✍️", ev: "🔬", defi: "🔍", flu: "📖" };
  var LECONS = D.LECONS || {};
  var OBJ = D.OBJECTIFS || [];

  // moteur-missions/src/noyau/parametres.js
  var PARAMETRES = [
    { id: "voix", groupe: "Avant et pendant un exercice", type: "oui-non", defaut: true, libelle: "🎙️ Lire chaque consigne à voix haute avant de jouer (micro)" },
    { id: "comprehension", groupe: "Avant et pendant un exercice", type: "oui-non", defaut: true, libelle: "🤔 Dans un problème, demander d'abord « Qu'est-ce qu'on te demande ? »" },
    { id: "unParJour", groupe: "Temps d'écran", type: "oui-non", defaut: false, libelle: "Une seule nouvelle mission par jour (limite le temps d'écran)" },
    { id: "seancesMax", groupe: "Temps d'écran", type: "choix", defaut: 3, libelle: "Séances d'entraînement par jour, au plus", choix: [[1, "1"], [2, "2"], [3, "3"]] },
    { id: "pause", groupe: "Temps d'écran", type: "choix", defaut: 15, libelle: "⏱ Proposer une pause au bout de", choix: [[10, "10 minutes"], [15, "15 minutes"], [20, "20 minutes"], [0, "jamais"]] },
    { id: "son", groupe: "Ambiance", type: "oui-non", defaut: true, libelle: "Sons du jeu : applaudissements, nouvelle mission ouverte, fin du chronomètre" },
    { id: "fetes", groupe: "Ambiance", type: "oui-non", defaut: true, libelle: "🎆 Fêtes animées : feu d'artifice, applaudissements, petits mots pendant les exercices (sans cela, les messages d'encouragement restent, sans animation)" }
  ];
  var parId = Object.fromEntries(PARAMETRES.map((p) => [p.id, p]));
  var parametre = (id) => {
    if (!parId[id]) throw new Error("paramètre inconnu : " + id);
    return parId[id];
  };
  var valide = (id, v) => {
    const p = parametre(id);
    return p.type === "oui-non" ? typeof v === "boolean" : p.choix.some(([x]) => x === v);
  };
  var defauts = () => Object.fromEntries(PARAMETRES.map((p) => [p.id, p.defaut]));
  function normaliser(brut) {
    const r = Object.assign({}, brut && typeof brut === "object" && !Array.isArray(brut) ? brut : {});
    PARAMETRES.forEach((p) => {
      if (!valide(p.id, r[p.id])) r[p.id] = p.defaut;
    });
    return r;
  }

  // moteur-missions/src/etat/stockage.js
  var appareil = {
    lire: (cle) => {
      try {
        return localStorage.getItem(cle);
      } catch (e) {
        return null;
      }
    },
    ecrire: (cle, texte2) => {
      try {
        localStorage.setItem(cle, texte2);
      } catch (e) {
      }
    }
  };
  var memoire = { lire: () => null, ecrire: () => {
  } };
  var actif = DEMO ? memoire : appareil;
  var abonnes = [];
  var lireTexte = (cle) => actif.lire(cle);
  function ecrireTexte(cle, texte2) {
    actif.ecrire(cle, texte2);
    abonnes.forEach((f) => {
      try {
        f(cle, texte2);
      } catch (e) {
        console.error(e);
      }
    });
  }

  // moteur-missions/src/etat/sauvegarde.js
  var fresh = () => ({ v: 1, missions: {}, fluence: {}, settings: defauts(), encours: null, journal: [], travail: {}, lecons: {}, entr: {} });
  function chargerEtat(raw) {
    const s = Object.assign(fresh(), JSON.parse(raw));
    s.settings = normaliser(s.settings);
    ["missions", "fluence", "travail", "lecons", "entr"].forEach((k) => {
      if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
    });
    if (!Array.isArray(s.journal)) s.journal = [];
    return s;
  }
  var S = fresh();
  try {
    const raw = lireTexte(KEY);
    if (raw) S = chargerEtat(raw);
  } catch (e) {
    console.error(e);
  }
  function save() {
    ecrireTexte(KEY, JSON.stringify(S));
  }
  if (DEMO && params.get("fetes") === "non") S.settings.fetes = false;
  var poserS = (v) => S = v;

  // moteur-missions/src/etat/progression.js
  var mState = (id) => S.missions[id] || {};
  var travailDe = (id) => {
    if (!S.travail || typeof S.travail !== "object") S.travail = {};
    return S.travail[id] = Array.isArray(S.travail[id]) ? S.travail[id] : [];
  };
  var totalStars = () => Object.values(S.missions).reduce((t, m) => t + (m.stars || 0) + (m.bonus || 0), 0);
  function gradeOf(t) {
    let g = D.GRADES[0];
    D.GRADES.forEach((x) => {
      if (t >= x.min) g = x;
    });
    return g;
  }
  var grade = () => gradeOf(totalStars());
  var nextGrade = () => D.GRADES.find((x) => x.min > totalStars());
  var unlocked = (idx) => idx === 0 || !!mState(MISSIONS[idx - 1].id).done;
  function currentIndex() {
    const i = MISSIONS.findIndex((m) => !mState(m.id).done);
    return i === -1 ? MISSIONS.length - 1 : i;
  }
  function textRecord(letter) {
    let best = null;
    MISSIONS.forEach((m) => m.exercices.forEach((ex) => {
      if (ex.type === "reading" && ex.texte === letter && S.fluence[m.id] > 0) best = Math.max(best || 0, S.fluence[m.id]);
    }));
    return best;
  }
  function bestFluence() {
    const v = Object.values(S.fluence).filter((n) => n > 0);
    return v.length ? Math.max(...v) : null;
  }
  function enCours() {
    const e = S.encours;
    if (!e || !MISSIONS[e.idx] || MISSIONS[e.idx].id !== e.id || MISSIONS[e.idx].exercices.length !== e.nEx) return null;
    return e;
  }
  function etapeEnCours(e) {
    if (e.ecran === "correction") return "correction à regarder";
    if (e.ecran === "report") return "rapport de mission";
    if (e.phase === "hunt") return `chasse aux erreurs (${e.hp + 1} sur ${e.hunt.length})`;
    return `exercice ${Math.min(e.ex + 1, e.nEx)} sur ${e.nEx}`;
  }
  var essaisDe = (m) => ((S.travail || {})[m.id] || []).filter((e) => e && e.nEx === m.exercices.length);

  // moteur-missions/src/noyau/acces.js
  var TOUT_OUVERT = { offre: "essai", contenus: ["*"], jusqua: null, verifie: null };
  var HORS_LIGNE = 30;
  var correspond = (regle, contenu) => regle === "*" || regle === contenu || regle.endsWith(":*") && contenu.startsWith(regle.slice(0, -1));
  var joursEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  function refus(droits2, contenu, jour2) {
    if (!droits2 || !Array.isArray(droits2.contenus) || !droits2.contenus.some((r) => correspond(r, contenu))) return "offre";
    if (droits2.jusqua && jour2 > droits2.jusqua) return "expire";
    if (droits2.verifie && joursEntre(droits2.verifie, jour2) > HORS_LIGNE) return "a-verifier";
    return null;
  }

  // moteur-missions/src/noyau/dates.js
  function today() {
    const d = /* @__PURE__ */ new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  var dateCourte = (d) => {
    const [, mo, j] = String(d).split("-");
    return `${j}/${mo}`;
  };
  var duree = (ms) => {
    const mn = Math.round((ms || 0) / 6e4);
    return mn < 1 ? "< 1 min" : mn + " min";
  };
  var jour = (d, n) => {
    const [a, m, j] = d.split("-").map(Number), x = new Date(Date.UTC(a, m - 1, j + n));
    return x.toISOString().slice(0, 10);
  };

  // moteur-missions/src/etat/acces.js
  var droits = DEMO && params.has("droits") ? { ...TOUT_OUVERT, contenus: params.get("droits").split(",") } : TOUT_OUVERT;
  var poserDroits = (d) => droits = d || TOUT_OUVERT;
  var refuse = (contenu) => refus(droits, contenu, today());
  var MOT_REFUS = "🔒 Cette partie n'est pas encore ouverte. Demande à un parent de regarder la zone parent.";

  // moteur-missions/src/etat/reglages.js
  var reglage = (id) => {
    const v = S.settings[id];
    return valide(id, v) ? v : parametre(id).defaut;
  };
  function regler(id, v) {
    if (!valide(id, v)) return false;
    S.settings[id] = v;
    save();
    return true;
  }

  // moteur-missions/src/interface/ecrans.js
  var ecrans = {};

  // moteur-missions/src/services/voix.js
  var TTS = "speechSynthesis" in window;
  if (TTS) {
    try {
      speechSynthesis.getVoices();
    } catch (e) {
    }
  }
  function voiceFor(lang) {
    if (!TTS) return null;
    try {
      return speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith(lang)) || null;
    } catch (e) {
      return null;
    }
  }
  var canSpeak = (lang) => TTS && (!!voiceFor(lang) || lang === "fr" && !speechSynthesis.getVoices().length);
  if (TTS && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", () => document.querySelectorAll("[data-speak][hidden]").forEach((b) => {
    b.hidden = !canSpeak(b.dataset.speak);
  }));
  function speak(text2, lang) {
    if (!TTS) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text2);
      u.lang = { ar: "ar-SA", en: "en-GB", fr: "fr-FR" }[lang] || "fr-FR";
      u.rate = 0.88;
      const v = voiceFor(lang);
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {
    }
  }

  // moteur-missions/src/interface/page.js
  var app = document.getElementById("app");
  function screen(html2, cls) {
    poserCollectCourant(null);
    cleanup.forEach((f) => {
      try {
        f();
      } catch (e) {
      }
    });
    poserCleanup([]);
    if (TTS) {
      try {
        speechSynthesis.cancel();
      } catch (e) {
      }
    }
    app.innerHTML = `<section class="screen ${cls || ""}">${html2}</section>`;
    annoncerMaj();
    window.scrollTo(0, 0);
    updateHeader();
    return app.firstElementChild;
  }
  function versionJeu() {
    const v = window.VERSION_JEU || {};
    if (!v.date) return "Version de travail";
    const [a, m, j] = v.date.split("-"), mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][m - 1];
    return `Version du ${+j} ${mois} ${a} (${esc(v.empreinte)})${v.apk ? `, application ${esc(v.apk)}` : ""}`;
  }
  function annoncerMaj() {
    const la = document.querySelector(".maj");
    if (!window.MAJ_PRETE || run) {
      if (la) la.remove();
      return;
    }
    if (la) return;
    const d = document.createElement("div");
    d.className = "maj";
    d.setAttribute("role", "status");
    d.innerHTML = '<span>✨ Une nouvelle version du jeu est prête.</span><button type="button" class="btn primary">Recharger</button>';
    d.querySelector("button").onclick = () => location.reload();
    document.body.appendChild(d);
  }
  if (DEMO && params.has("maj")) window.MAJ_PRETE = true;
  window.addEventListener("maj-prete", annoncerMaj);
  function toast(msg, kind) {
    const t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.innerHTML = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("out"), 2800);
    setTimeout(() => t.remove(), 3300);
  }
  function updateHeader() {
    const g = grade();
    const st = document.getElementById("hdr-stars");
    if (st) st.textContent = totalStars();
    const gr = document.getElementById("hdr-grade");
    if (gr) gr.textContent = g.nom;
    const son = document.getElementById("hdr-son");
    if (son) son.textContent = reglage("son") ? "🔊" : "🔇";
  }

  // moteur-missions/src/interface/routes.js
  var CLE_ECRAN = KEY + "-ecran";
  var RETOUR_MAX = 60 * 6e4;
  var lireEcran = () => {
    try {
      const v = JSON.parse(lireTexte(CLE_ECRAN));
      return v && typeof v.r === "string" ? v : null;
    } catch (e) {
      return null;
    }
  };
  var ecrireEcran = (v) => {
    ecrireTexte(CLE_ECRAN, JSON.stringify(v));
  };
  function route(r, d) {
    const avant = routeCourante;
    poserRouteCourante(r);
    if (DEMO) return;
    const remplace = avant === null || /\/(jeu|seance)$/.test(avant);
    try {
      if (location.hash !== "#/" + r) history[remplace ? "replaceState" : "pushState"](null, "", "#/" + r);
    } catch (e) {
    }
    ecrireEcran({ r, t: Date.now(), d });
  }
  var routeAdresse = () => {
    const m = /^#\/(.+)$/.exec(location.hash);
    try {
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) {
      return null;
    }
  };
  function routeDepart(adresse, vu, maintenant) {
    if (adresse) return adresse;
    if (!vu || vu.r.startsWith("parent")) return "carte";
    return maintenant - vu.t < RETOUR_MAX ? vu.r : vu.r.startsWith("entrainement") ? "entrainement" : "carte";
  }

  // moteur-missions/src/noyau/calcul.js
  var compute = (it) => it.op === "-" ? it.a - it.b : it.op === "×" ? it.a * it.b : it.a + it.b;
  var signe = (it) => it.op === "-" ? "−" : it.op === "×" ? "×" : "+";
  var nCols = (it) => Math.max(String(it.a).length, String(it.b).length, String(compute(it)).length);

  // moteur-missions/src/noyau/correction.js
  var GRADED = (t) => t !== "reading" && t !== "paper";
  var ERR = null;
  var brancherExplications = (e) => ERR = e;
  function expliquer(ex, it, donne, r, ans) {
    if (r.ok || !ERR || !ERR.concerne(ex, it)) return r;
    r.calcul = true;
    const e = ERR.reconnaitre(ex, it, donne == null ? "" : donne, ans);
    if (e) r.err = e;
    return r;
  }
  var CORRECTION = {
    number: {
      grade: (ex, ans) => ex.items.map((it, i) => expliquer(ex, it, ans && ans[i], {
        ok: parseNum(ans && ans[i]) === it.a,
        q: it.q.replace("__", "…"),
        given: ans && ans[i] ? ans[i] : "",
        exp: fmt(it.a) + (it.suffix ? " " + it.suffix : ""),
        dir: dirOf(ex, it),
        note: it.note,
        fig: it.fig
      }, ans)),
      correct: (ex) => ex.items.map((it) => String(it.a))
    },
    choice: {
      grade: (ex, ans) => ex.items.map((it, i) => expliquer(ex, it, ans && ans[i], {
        ok: !!ans && ans[i] === it.a,
        q: it.q,
        given: ans && ans[i] != null ? ans[i] : "",
        exp: it.a,
        dir: dirOf(ex, it),
        note: it.note,
        fig: it.fig
      })),
      correct: (ex) => ex.items.map((it) => it.a)
    },
    text: {
      grade: (ex, ans) => ex.items.map((it, i) => {
        const g = ans && ans[i] || "";
        return expliquer(ex, it, g.trim(), { ok: !!g && it.a.some((a) => normText(a, it.mode) === normText(g, it.mode)), q: it.q.replace("__", "…"), given: g, exp: it.a[0], dir: dirOf(ex, it), note: it.note });
      }),
      correct: (ex) => ex.items.map((it) => it.a[0])
    },
    vertical: {
      grade: (ex, ans) => ex.items.map((it, i) => {
        const r = ans && ans[i] ? ans[i].r : "";
        return expliquer(ex, it, r, { ok: parseNum(r) === compute(it), q: `${fmt(it.a)} ${signe(it)} ${fmt(it.b)} =`, given: r ? fmt(parseNum(r) == null ? r : parseNum(r)) : "", exp: fmt(compute(it)), dir: "ltr", note: it.note });
      }),
      correct: (ex) => ex.items.map((it) => ({ r: String(compute(it)), p: it.op === "-" ? String(it.a) : "", proofOk: it.op === "-" ? true : null }))
    },
    select: {
      grade: (ex, ans) => ex.words.map((w, k) => {
        const want = ex.a.includes(w), got = !!(ans && ans[k]);
        return { ok: want === got, q: w, given: got ? "touché" : "pas touché", exp: want ? "à toucher" : "à laisser", dir: "ltr" };
      }),
      correct: (ex) => ex.words.map((w) => ex.a.includes(w))
    },
    classify: {
      grade: (ex, ans) => ex.items.map((it, k) => expliquer(ex, it, ans && ans[k], {
        ok: !!ans && ans[k] === it.c,
        q: it.w,
        given: ans && ans[k] != null ? ex.cats[ans[k]] : "",
        exp: ex.cats[it.c],
        dir: dirOf(ex),
        note: it.note
      })),
      correct: (ex) => ex.items.map((it) => it.c)
    },
    order: {
      grade: (ex, ans) => ex.a.map((w, p) => ({
        ok: !!ans && ex.items[ans[p]] === w,
        q: `${p + 1}`,
        given: ans && ans[p] != null ? ex.items[ans[p]] : "",
        exp: w,
        dir: dirOf(ex)
      })),
      correct: (ex) => ex.a.map((w) => ex.items.indexOf(w))
    },
    repair: {
      grade: (ex, ans) => ex.items.map((it, i) => {
        const g = ans && ans[i] ? joinTokens(ans[i]) : it.s;
        return expliquer(ex, it, g, { ok: g === normText(it.a), q: it.s, given: g, exp: it.a, dir: "ltr" });
      }),
      correct: (ex) => ex.items.map((it) => tokenize(it.a))
    },
    reading: {
      grade: () => [],
      correct: () => ({ words: 80 })
    },
    paper: {
      grade: () => [],
      correct: (ex) => ({ done: true, checks: ex.checklist.map(() => true) })
    }
  };

  // moteur-missions/src/exercices/number.js
  var number = {
    render(ex, ans, root) {
      root.innerHTML = ex.items.map((it, i) => {
        const inp = `<input class="in-num" data-i="${i}" inputmode="numeric" autocomplete="off" value="${esc(ans && ans[i] || "")}" aria-label="réponse ${i + 1}">`;
        let q = rich(it.q);
        q = q.includes("__") ? q.replace("__", inp) : `${q} ${inp}`;
        return `<div class="item" ${sens(dirOf(ex, it))}>${it.fig || ""}${q}${it.suffix ? ` <span class="suffix">${esc(it.suffix)}</span>` : ""}</div>`;
      }).join("");
      return () => ex.items.map((it, i) => root.querySelector(`[data-i="${i}"]`).value.trim());
    },
    empty: (ex, ans) => ans.some((v) => !v) ? "Il manque des réponses." : null
  };

  // moteur-missions/src/exercices/choice.js
  var choice = {
    render(ex, ans, root) {
      const st = ans ? ans.slice() : [];
      const label = (o) => ex.labels && ex.labels[o] || o;
      root.innerHTML = ex.items.map((it, i) => {
        let q = rich(it.q);
        const slot = `<span class="slot${st[i] != null ? " filled" : ""}" data-slot="${i}">${st[i] != null ? esc(st[i]) : "…"}</span>`;
        q = q.includes("…") ? q.replace("…", slot) : q;
        const opts = it.opts.map((o) => `<button type="button" class="opt${st[i] === o ? " on" : ""}" data-i="${i}" data-v="${esc(o)}">${esc(label(o))}</button>`).join("");
        return `<div class="item choice" ${sens(dirOf(ex, it))}>${it.fig || ""}<div class="q">${q}</div><div class="opts${it.opts.some((o) => o.length > 18) ? " long" : ""}">${opts}</div></div>`;
      }).join("");
      root.onclick = (e) => {
        const b = e.target.closest(".opt");
        if (!b) return;
        const i = +b.dataset.i;
        st[i] = b.dataset.v;
        root.querySelectorAll(`.opt[data-i="${i}"]`).forEach((x) => x.classList.toggle("on", x === b));
        const s = root.querySelector(`[data-slot="${i}"]`);
        if (s) {
          s.textContent = st[i];
          s.classList.add("filled");
          s.classList.remove("pop");
          void s.offsetWidth;
          s.classList.add("pop");
        }
      };
      return () => ex.items.map((it, i) => st[i] == null ? null : st[i]);
    },
    empty: (ex, ans) => ans.some((v) => v == null) ? "Il manque des réponses." : null
  };

  // moteur-missions/src/exercices/text.js
  var text = {
    render(ex, ans, root) {
      root.innerHTML = ex.items.map((it, i) => {
        const inp = `<input class="in-text${it.court ? " court" : ""}" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(ans && ans[i] || "")}" aria-label="réponse ${i + 1}">`;
        let q = rich(it.q);
        q = q.includes("__") ? q.replace("__", inp) : `${q} ${inp}`;
        return `<div class="item" ${sens(dirOf(ex, it))}>${q}</div>`;
      }).join("");
      return () => ex.items.map((it, i) => root.querySelector(`[data-i="${i}"]`).value);
    },
    empty: (ex, ans) => ans.some((v) => !String(v).trim()) ? "Il manque des réponses." : null
  };

  // moteur-missions/src/exercices/vertical.js
  function padDigits(v, n) {
    let s = String(v == null ? "" : v);
    if (s.length > n) s = s.slice(-n);
    return Array(n - s.length).fill("").concat(s.split(""));
  }
  var digitCells = (v, n, cls) => padDigits(v, n).map((d) => `<span class="${cls}">${d}</span>`).join("");
  function digitInputs(i, row, v, n) {
    return padDigits(v, n).map((d, c) => `<input class="vd" data-i="${i}" data-row="${row}" data-c="${c}" inputmode="numeric" maxlength="2" value="${d}" aria-label="chiffre ${c + 1}">`).join("");
  }
  var carryRow = (i, row, n) => "<span></span>" + Array.from({ length: n }, (_, c) => `<input class="vc${row === "cs" ? " low" : ""}" data-i="${i}" data-row="${row}" data-c="${c}" inputmode="numeric" maxlength="2" aria-label="retenue">`).join("");
  function vCard(it, i, st) {
    const n = nCols(it), sub2 = it.op === "-", sign = signe(it);
    const hint = sub2 ? "Petites cases jaunes <b>en bas</b> : tes retenues, sous le chiffre du bas (si tu veux)" : "Petites cases jaunes <b>en haut</b> : tes retenues (si tu veux)";
    let html2 = `<div class="vcard" dir="ltr"><div class="vtitle">${fmt(it.a)} ${sign} ${fmt(it.b)}</div><div class="vhint">${hint}</div>
      <div class="vop" style="--cols:${n + 1}">
        ${sub2 ? "" : carryRow(i, "ca", n)}
        <span></span>${digitCells(it.a, n, "vdig")}
        <span class="vsign">${sign}</span>${digitCells(it.b, n, "vdig")}
        ${sub2 ? carryRow(i, "cs", n) : ""}
        <span class="vbar"></span>
        <span></span>${digitInputs(i, "r", st.r, n)}
      </div>`;
    if (sub2) {
      html2 += `<div class="proof"><div class="ptitle">🔍 Preuve : ta réponse + ${fmt(it.b)} doit redonner ${fmt(it.a)}</div>
        <div class="vhint">Petites cases jaunes <b>en haut</b> : les retenues de l'addition (si tu veux)</div>
        <div class="vop" style="--cols:${n + 1}">
          ${carryRow(i, "cp", n)}
          <span></span><span class="ptop" data-i="${i}">${digitCells(st.r, n, "vdig mine")}</span>
          <span class="vsign">+</span>${digitCells(it.b, n, "vdig")}
          <span class="vbar"></span>
          <span></span>${digitInputs(i, "p", st.p, n)}
        </div>
        <button type="button" class="btn small btn-proof" data-i="${i}">Vérifier ma preuve</button>
        <div class="pmsg${st.proofOk ? " ok" : ""}" data-i="${i}">${st.proofOk ? "✔ Preuve vérifiée." : ""}</div></div>`;
    }
    return html2 + "</div>";
  }
  var vertical = {
    render(ex, ans, root) {
      const st = ex.items.map((it, i) => Object.assign({ r: "", p: "", proofOk: null }, ans && ans[i]));
      root.innerHTML = '<div class="vgrid">' + ex.items.map((it, i) => vCard(it, i, st[i])).join("") + "</div>";
      const read = (i, row) => [...root.querySelectorAll(`.vd[data-i="${i}"][data-row="${row}"]`)].map((b) => b.value).join("");
      function refreshProof(i) {
        const top = root.querySelector(`.ptop[data-i="${i}"]`);
        if (!top) return;
        top.innerHTML = digitCells(st[i].r, nCols(ex.items[i]), "vdig mine");
      }
      function proofMsg(i, txt, cls) {
        const m = root.querySelector(`.pmsg[data-i="${i}"]`);
        if (m) {
          m.innerHTML = txt;
          m.className = "pmsg " + (cls || "");
        }
      }
      root.addEventListener("input", (e) => {
        const t = e.target;
        if (!t.classList.contains("vd") && !t.classList.contains("vc")) return;
        t.value = t.value.replace(/[^0-9]/g, "").slice(-1);
        if (t.classList.contains("vc")) return;
        const i = +t.dataset.i, row = t.dataset.row, c = +t.dataset.c;
        if (t.value) {
          const prev = root.querySelector(`.vd[data-i="${i}"][data-row="${row}"][data-c="${c - 1}"]`);
          if (prev) prev.focus();
        }
        if (row === "r") {
          st[i].r = read(i, "r");
          refreshProof(i);
        } else st[i].p = read(i, "p");
        st[i].proofOk = null;
        proofMsg(i, "");
      });
      root.addEventListener("keydown", (e) => {
        const t = e.target;
        if (!t.classList.contains("vd") || e.key !== "Backspace" || t.value) return;
        const nx = root.querySelector(`.vd[data-i="${t.dataset.i}"][data-row="${t.dataset.row}"][data-c="${+t.dataset.c + 1}"]`);
        if (nx) {
          nx.value = "";
          nx.focus();
          nx.dispatchEvent(new Event("input", { bubbles: true }));
          e.preventDefault();
        }
      });
      root.addEventListener("click", (e) => {
        const b = e.target.closest(".btn-proof");
        if (!b) return;
        const i = +b.dataset.i, it = ex.items[i];
        if (!st[i].r) {
          proofMsg(i, "Écris d'abord ta réponse.", "warn");
          return;
        }
        const p = parseNum(st[i].p);
        if (p == null) {
          proofMsg(i, "Calcule d'abord l'addition de la preuve.", "warn");
          return;
        }
        if (p === it.a) {
          st[i].proofOk = true;
          proofMsg(i, `✔ La preuve retombe sur ${fmt(it.a)} : ton calcul est vérifié !`, "ok");
        } else {
          st[i].proofOk = false;
          proofMsg(i, `⚠ Ta preuve donne ${fmt(p)}, pas ${fmt(it.a)}. Une erreur se cache dans la soustraction ou dans la preuve : cherche-la !`, "warn");
        }
      });
      setTimeout(() => {
        const first = root.querySelector('.vd[data-row="r"]:last-of-type');
        if (first && !DEMO) first.focus({ preventScroll: true });
      }, 50);
      return () => st.map((x) => ({ r: x.r, p: x.p, proofOk: x.proofOk }));
    },
    empty(ex, ans) {
      if (ans.some((x) => !x.r)) return "Il manque des chiffres dans une opération.";
      if (ex.items.some((it, i) => it.op === "-" && ans[i].proofOk === null)) return `N'oublie pas la preuve (${TH.reglePreuve}) : appuie sur « Vérifier ma preuve ».`;
      return null;
    }
  };

  // moteur-missions/src/exercices/select.js
  var select = {
    render(ex, ans, root) {
      const st = ex.words.map((w, k) => !!(ans && ans[k]));
      root.innerHTML = `<div class="chips${ex.words.some((w) => w.length > 20) ? " col1" : ""}">` + ex.words.map((w, k) => `<button type="button" class="chip circle${st[k] ? " on" : ""}" data-k="${k}">${esc(w)}</button>`).join("") + "</div>";
      root.onclick = (e) => {
        const b = e.target.closest(".chip");
        if (!b) return;
        const k = +b.dataset.k;
        st[k] = !st[k];
        b.classList.toggle("on", st[k]);
      };
      return () => st.slice();
    },
    empty: (ex, ans) => ans.some(Boolean) ? null : "Tu n'as encore rien choisi."
  };

  // moteur-missions/src/exercices/classify.js
  var classify = {
    render(ex, ans, root) {
      const st = ex.items.map((_, k) => ans && ans[k] != null ? ans[k] : null);
      let sel = null;
      const chip = (k) => `<button type="button" class="chip${sel === k ? " sel" : ""}" data-k="${k}">${esc(ex.items[k].w)}</button>`;
      function draw() {
        const pool = ex.items.map((it, k) => st[k] == null ? chip(k) : "").join("");
        root.innerHTML = `<div class="pool">${pool || '<span class="muted">Tout est rangé ✔</span>'}</div>
          <div class="cols">${ex.cats.map((c, ci) => `<div class="col${sel != null ? " target" : ""}" data-c="${ci}"><div class="col-h">${esc(c)}</div><div class="col-b">${ex.items.map((it, k) => st[k] === ci ? chip(k) : "").join("")}</div></div>`).join("")}</div>`;
      }
      root.onclick = (e) => {
        const ch2 = e.target.closest(".chip");
        if (ch2) {
          const k = +ch2.dataset.k;
          if (st[k] != null) {
            st[k] = null;
            sel = k;
          } else sel = sel === k ? null : k;
          draw();
          return;
        }
        const col = e.target.closest(".col");
        if (col && sel != null) {
          st[sel] = +col.dataset.c;
          sel = null;
          draw();
        }
      };
      draw();
      return () => st.slice();
    },
    empty: (ex, ans) => ans.some((v) => v == null) ? "Il reste des étiquettes à ranger." : null
  };

  // moteur-missions/src/exercices/order.js
  var order = {
    render(ex, ans, root) {
      const st = ans ? ans.slice() : [];
      function draw() {
        root.innerHTML = `<div class="chips">${ex.items.map((w, k) => {
          const r = st.indexOf(k);
          return `<button type="button" class="chip${r >= 0 ? " on" : ""}" data-k="${k}">${r >= 0 ? `<span class="rank">${r + 1}</span>` : ""}${ex.puce || "🐌"} ${esc(w)}</button>`;
        }).join("")}</div>
        <div class="order-line">${st.map((k, r) => `<span>${r + 1}. ${esc(ex.items[k])}</span>`).join("")}</div>
        <button type="button" class="btn small ghost" data-reset="1">↺ Recommencer</button>`;
      }
      root.onclick = (e) => {
        if (e.target.closest("[data-reset]")) {
          st.length = 0;
          draw();
          return;
        }
        const b = e.target.closest(".chip");
        if (!b) return;
        const k = +b.dataset.k, r = st.indexOf(k);
        if (r >= 0) st.splice(r);
        else st.push(k);
        draw();
      };
      draw();
      return () => st.slice();
    },
    empty: (ex, ans) => ans.length < ex.items.length ? ex.vide || "Range tous les escargots." : null
  };

  // moteur-missions/src/exercices/repair.js
  var repair = {
    render(ex, ans, root) {
      const orig = ex.items.map((it) => tokenize(it.s));
      const st = ex.items.map((it, i) => ans && ans[i] ? ans[i].slice() : orig[i].slice());
      let editing = null;
      function draw() {
        root.innerHTML = ex.items.map((it, i) => `<div class="item repair"><span class="rnum">${i + 1}.</span><span class="sent">${st[i].map((t, j) => {
          if (isPunct(t)) return `<span class="punct">${esc(t)}</span>`;
          if (editing && editing[0] === i && editing[1] === j) return `<input class="tok-in" value="${esc(t)}" data-i="${i}" data-j="${j}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(4, t.length + 2)}">`;
          return `<button type="button" class="tok${t !== orig[i][j] ? " edited" : ""}" data-i="${i}" data-j="${j}">${esc(t)}</button>`;
        }).join(" ")}</span><button type="button" class="btn tiny ghost" data-reset="${i}" title="Remettre la phrase">↺</button></div>`).join("");
        const inp = root.querySelector(".tok-in");
        if (inp) {
          inp.focus();
          inp.select();
        }
      }
      function commit(inp) {
        if (!inp || !editing) return;
        const [i, j] = editing;
        editing = null;
        st[i][j] = inp.value.trim() || orig[i][j];
        draw();
      }
      root.onclick = (e) => {
        const rs = e.target.closest("[data-reset]");
        if (rs) {
          const i = +rs.dataset.reset;
          st[i] = orig[i].slice();
          editing = null;
          draw();
          return;
        }
        const b = e.target.closest(".tok");
        if (!b) return;
        const cur = root.querySelector(".tok-in");
        if (cur) commit(cur);
        editing = [+b.dataset.i, +b.dataset.j];
        draw();
      };
      root.addEventListener("keydown", (e) => {
        if (e.target.classList.contains("tok-in") && e.key === "Enter") {
          e.preventDefault();
          commit(e.target);
        }
      });
      root.addEventListener("focusout", (e) => {
        if (e.target.classList.contains("tok-in")) setTimeout(() => commit(e.target.isConnected ? e.target : null), 120);
      });
      draw();
      return () => {
        const cur = root.querySelector(".tok-in");
        if (cur) commit(cur);
        return st.map((x) => x.slice());
      };
    },
    empty: () => null
  };

  // moteur-missions/src/services/son.js
  var AC = null;
  function audio() {
    if (!reglage("son") || DEMO) return null;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      return AC;
    } catch (e) {
      return null;
    }
  }
  function tone(freqs, dur, type, gap) {
    if (!audio()) return;
    try {
      freqs.forEach((f, i) => {
        const o = AC.createOscillator(), g = AC.createGain();
        const t = AC.currentTime + i * (gap || 0.09);
        o.type = type || "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(1e-4, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-4, t + (dur || 0.12));
        o.connect(g).connect(AC.destination);
        o.start(t);
        o.stop(t + (dur || 0.12) + 0.03);
      });
    } catch (e) {
    }
  }
  var SFX = {
    star: () => tone([880, 1175], 0.12, "triangle"),
    unlock: () => tone([392, 523, 659, 784, 1046], 0.2, "triangle", 0.1),
    pouce: () => tone([440, 554, 659], 0.22, "sine", 0.16),
    end: () => tone([784, 659, 523, 784], 0.2, "triangle", 0.15)
  };

  // moteur-missions/src/exercices/reading.js
  var reading = {
    render(ex, ans, root, ctx) {
      const txt = D.TEXTES[ex.texte], mid = ctx.mission.id;
      const total = txt.lignes[txt.lignes.length - 1][1];
      const rec = textRecord(ex.texte);
      let words = ans && ans.words != null ? ans.words : S.fluence[mid] || null;
      root.innerHTML = `<div class="flu-top"><div>Texte ${ex.texte} : <b>${esc(txt.titre)}</b> <span class="muted">(${total} mots)</span></div>
          <div class="rec">🏁 Record sur ce texte : <b>${rec ? rec + " mots" : "pas encore"}</b></div></div>
        <div class="chrono-row"><div class="chrono"><svg viewBox="0 0 100 100"><circle class="ring-bg" cx="50" cy="50" r="44"/><circle class="ring" cx="50" cy="50" r="44"/></svg><span class="chrono-t">60</span></div>
          <div><button type="button" class="btn primary" data-go-chrono="1">▶ Démarrer le chrono (1 minute)</button>
          <p class="muted small">Lis à voix haute. L'adulte compte les mots lus correctement : le nombre gris donne le total en fin de ligne.</p></div></div>
        <div class="flu-text">${txt.lignes.map(([l, n]) => `<div class="fl"><span>${esc(l)}</span><span class="fl-n">${n}</span></div>`).join("")}</div>
        <div class="parent-box" data-pbox="1"><span>👨 Zone parent : mots lus correctement en 1 minute</span>
          <input class="in-num" inputmode="numeric" data-words="1" value="${words != null ? words : ""}" aria-label="mots lus">
          <span class="muted small">Objectif : ${TH.fluence[0]} maintenant, ${TH.fluence[1]} en fin d'année.</span></div>`;
      let timer = null;
      const ring = root.querySelector(".ring"), lab = root.querySelector(".chrono-t");
      const C3 = 2 * Math.PI * 44;
      ring.style.strokeDasharray = C3;
      ring.style.strokeDashoffset = 0;
      root.querySelector("[data-go-chrono]").onclick = (e) => {
        if (timer) return;
        const btn = e.currentTarget;
        btn.disabled = true;
        btn.textContent = "📖 Lis à voix haute…";
        root.querySelector(".flu-text").classList.add("live");
        const t0 = Date.now();
        timer = setInterval(() => {
          const left = Math.max(0, 60 - (Date.now() - t0) / 1e3);
          lab.textContent = Math.ceil(left);
          ring.style.strokeDashoffset = C3 * (1 - left / 60);
          if (left <= 0) {
            clearInterval(timer);
            timer = null;
            SFX.end();
            lab.textContent = "Stop";
            btn.textContent = "⏱ Stop ! Arrête-toi au mot où tu es.";
            root.querySelector(".flu-text").classList.remove("live");
            const pb = root.querySelector("[data-pbox]");
            pb.classList.add("flash");
            pb.querySelector("input").focus();
          }
        }, 200);
      };
      cleanup.push(() => {
        if (timer) clearInterval(timer);
      });
      return () => {
        const n = parseNum(root.querySelector("[data-words]").value);
        if (n != null && n > 0 && n < 400) {
          S.fluence[mid] = n;
          save();
        }
        return { words: n };
      };
    },
    empty: () => null
  };

  // moteur-missions/src/interface/confettis.js
  function confetti(n) {
    if (REDUCED || DEMO) return;
    const c = document.getElementById("confetti");
    if (!c || !c.getContext) return;
    const ctx = c.getContext("2d");
    c.width = innerWidth;
    c.height = innerHeight;
    c.style.display = "block";
    const cols = ["#f0b429", "#2e86de", "#e55039", "#27ae60", "#8e44ad", "#16a085"];
    const P = Array.from({ length: n || 160 }, () => ({
      x: Math.random() * c.width,
      y: -20 - Math.random() * c.height * 0.5,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3,
      r: 4 + Math.random() * 5,
      a: Math.random() * 6,
      va: (Math.random() - 0.5) * 0.3,
      col: cols[Math.floor(Math.random() * cols.length)]
    }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      P.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.a += p.va;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, c.width, c.height);
        c.style.display = "none";
      }
    })(t0);
  }

  // moteur-missions/src/pedagogie/encouragements.js
  var actif2 = () => reglage("fetes");
  var tour = Math.floor(Math.random() * 7);
  var varier = (L) => L[tour++ % L.length];
  var liste = (L) => {
    const x = [...new Set(L)].slice(0, 3).map((t) => `<b>${esc(t)}</b>`);
    return x.length < 2 ? x.join("") : x.slice(0, -1).join(", ") + " et " + x[x.length - 1];
  };
  var EN_ROUTE = [`Tu avances, continue !`, `Un de plus, garde ce rythme !`, `Bien, tu ne lâches rien !`, `C'est fait, on passe au suivant !`, `Tu restes concentré${TH.e}, c'est bien !`];
  var claps = null;
  function applaudir() {
    const ac = audio();
    if (!ac) return;
    try {
      if (!claps) {
        const f = ac.sampleRate, N2 = Math.floor(f * 2.4), b = ac.createBuffer(1, N2, f), d = b.getChannelData(0);
        for (let m = 0; m < 22; m++) {
          let t = Math.random() * 0.25;
          const pas = 0.19 + Math.random() * 0.09, force = 0.25 + Math.random() * 0.4;
          while (t < 2.25) {
            const i0 = Math.floor(t * f), env = Math.min(1, t / 0.25) * Math.min(1, (2.4 - t) / 1), n = Math.floor(f * 0.022);
            for (let i = 0; i < n && i0 + i < N2; i++) d[i0 + i] += (Math.random() * 2 - 1) * force * env * Math.exp(-i / (f * 45e-4));
            t += pas * (0.9 + Math.random() * 0.2);
          }
        }
        let max = 0;
        for (let i = 0; i < N2; i++) max = Math.max(max, Math.abs(d[i]));
        for (let i = 0; i < N2; i++) d[i] *= 0.9 / (max || 1);
        claps = b;
      }
      const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = claps;
      p.type = "bandpass";
      p.frequency.value = 1500;
      p.Q.value = 0.7;
      g.gain.value = 0.8;
      s.connect(p).connect(g).connect(ac.destination);
      s.start();
    } catch (e) {
    }
  }
  var feuNo = 0;
  function feu(nb) {
    if (REDUCED || DEMO && !params.has("feu")) return;
    const c = document.getElementById("confetti");
    if (!c || !c.getContext) return;
    const ctx = c.getContext("2d"), moi = ++feuNo;
    c.width = innerWidth;
    c.height = innerHeight;
    c.style.display = "block";
    const cols = ["#f0b429", "#2e86de", "#e55039", "#27ae60", "#8e44ad", "#16a085"], P = [];
    const fusees = Array.from({ length: nb }, (_, k) => ({ t: k * 380, x: c.width * (0.15 + 0.7 * ((k * 0.37 + Math.random() * 0.2) % 1)), y: c.height * (0.15 + Math.random() * 0.3), col: cols[k % cols.length] }));
    const t0 = performance.now(), fin = nb * 380 + 1500;
    let av = t0;
    (function image(t) {
      if (moi !== feuNo) return;
      const dt = Math.min(40, t - av) / 16;
      av = t;
      ctx.clearRect(0, 0, c.width, c.height);
      fusees.forEach((f) => {
        const a = t - t0 - f.t;
        if (a < 0 || f.fini) return;
        if (a < 420) {
          const p = a / 420, y = c.height - (c.height - f.y) * (1 - (1 - p) * (1 - p));
          ctx.fillStyle = f.col;
          ctx.beginPath();
          ctx.arc(f.x, y, 4, 0, 7);
          ctx.fill();
          return;
        }
        f.fini = true;
        for (let i = 0; i < 64; i++) {
          const an = i / 64 * 6.283, v = 2.5 + Math.random() * 4.5;
          P.push({ x: f.x, y: f.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vie: 1, r: 3 + Math.random() * 3.5, col: Math.random() < 0.8 ? f.col : "#fff3c4" });
        }
      });
      P.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        p.vy = p.vy * 0.98 + 0.07 * dt;
        p.vie -= 0.014 * dt;
        if (p.vie <= 0) return;
        ctx.globalAlpha = p.vie;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (t - t0 < fin) requestAnimationFrame(image);
      else {
        ctx.clearRect(0, 0, c.width, c.height);
        c.style.display = "none";
      }
    })(t0);
  }
  var GENRES = { trophee: "🏆", bravo: "👏", bien: "🌟", pouce: "👍" };
  var bandeau = (genre, titre, lignes) => `<div class="fete fete-${genre}${actif2() ? "" : " calme"}" role="status"><div class="fete-ico" aria-hidden="true">${GENRES[genre]}</div>
    <div class="fete-t"><div class="fete-titre">${esc(titre)}</div>${lignes.filter(Boolean).map((l) => `<p>${l}</p>`).join("")}</div></div>`;
  function jouer(genre) {
    if (!actif2()) return;
    if (genre === "trophee") {
      applaudir();
      feu(6);
    } else if (genre === "bravo") {
      applaudir();
      feu(4);
    } else if (genre === "bien") {
      SFX.star();
      confetti(70);
    } else SFX.pouce();
  }
  function petit(html2) {
    document.querySelectorAll(".petit-mot").forEach((x) => x.remove());
    if (!actif2()) return;
    const t = document.createElement("div");
    t.className = "petit-mot";
    t.setAttribute("role", "status");
    t.innerHTML = html2;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1900);
  }
  var exerciceFait = (no, total, complet) => petit(complet ? `💪 <b>${no} sur ${total}</b> · ${varier(EN_ROUTE)}` : `<b>${no} sur ${total}</b> · On avance, tu pourras chercher ce qui manque à la fin.`);
  var cahierFait = () => {
    petit("📝 <b>Bravo, c'est fait !</b> Tu as travaillé sur ton cahier jusqu'au bout.");
    jouer("bien");
  };
  var leconFaite = () => {
    petit("🎬 <b>Leçon terminée, bravo !</b> Sers-t'en tout de suite dans l'exercice.");
    jouer("bien");
  };
  var chasseFaite = (repare, reste) => petit(repare && reste ? `🔍 Tu en as retrouvé une partie ${TH.toutSeul} : ${repare} réparée${repare > 1 ? "s" : ""}. On regarde le reste ensemble juste après.` : repare ? varier([`🔍 Réparé ! Relire et corriger, c'est comme ça qu'on apprend.`, `🔍 Trouvé ${TH.toutSeul} ! Ta relecture a servi.`]) : `👍 Tu as cherché, et ça compte. On regarde la solution ensemble juste après.`);
  var rapport = (R) => R.fragiles.length ? { genre: "pouce", titre: `C'est bien, ${TH.prenom}, tu es allé${TH.e} jusqu'au bout !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : "Tu t'es attaqué" + TH.e + " à des exercices difficiles, et c'est comme ça qu'on progresse.", `Il manque encore un petit quelque chose : ${liste(R.fragiles)}. Cherche, tu peux le trouver ${TH.toutSeul} !`] } : { genre: "bravo", titre: `Bravo, ${TH.prenom} !`, lignes: [`Tout est juste du premier coup : ${liste(R.reussis)}.`] };
  function mission(R) {
    if (R.pct >= 0.7 || !R.fragiles.length) return { genre: R.tout ? "trophee" : "bravo", titre: `${R.tout ? "Un grand bravo" : "Bravo"}, ${TH.prenom} !`, lignes: [R.reussis.length ? `Tu as réussi : ${liste(R.reussis)}.` : "Mission menée jusqu'au bout.", R.fragiles.length ? `Pour la prochaine fois : ${liste(R.fragiles)}.` : ""] };
    return { genre: "pouce", titre: `Bravo pour ton effort, ${TH.prenom} !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : "Tu es allé" + TH.e + " jusqu'au bout, même quand c'était difficile.", `On va continuer à travailler ensemble : ${liste(R.fragiles)}.`, R.repare ? "🔍 Et tu as retrouvé des erreurs " + TH.toutSeul + " : garde ce réflexe." : ""] };
  }
  function seance(R) {
    const reste = R.fragiles.length ? `On reprend bientôt, tranquillement : ${liste(R.fragiles)}.` : "";
    if (R.acquis.length) return { genre: "trophee", titre: `Un grand bravo, ${TH.prenom} !`, lignes: [`Tu maîtrises maintenant : ${liste(R.acquis)}. Tu l'as réussi plusieurs fois, à tous les niveaux.`, reste] };
    if (R.montes.length) return { genre: "bravo", titre: `Bravo, ${TH.prenom}, tu montes de niveau !`, lignes: [`Nouveau niveau pour : ${liste(R.montes)}.`, reste] };
    if (R.reussis.length >= R.fragiles.length) return { genre: "bien", titre: `Belle séance, ${TH.prenom} !`, lignes: [`Tu as réussi : ${liste(R.reussis)}.`, reste] };
    return { genre: "pouce", titre: `Bravo pour ton effort, ${TH.prenom} !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : "C'était difficile, et tu es allé" + TH.e + " jusqu'au bout.", `Il manque encore un petit quelque chose : ${liste(R.fragiles)}. On le revoit bientôt, avec le cours si tu en as besoin.`] };
  }
  var html = (x) => bandeau(x.genre, x.titre, x.lignes);
  var ENC = { petit, exerciceFait, cahierFait, leconFaite, chasseFaite, rapport, mission, seance, html, jouer, applaudir };

  // moteur-missions/src/exercices/paper.js
  var paper = {
    render(ex, ans, root) {
      const st = Object.assign({ done: false, checks: [] }, ans);
      const dir = ex.rtl ? "rtl" : "ltr";
      const voix = ex.dictee && canSpeak("fr");
      root.innerHTML = `<div class="paper-badge">📝 Sur ton cahier papier</div>
        <div ${sens(dir)}>${ex.taches.map((t) => `<p>${rich(t)}</p>`).join("")}</div>
        ${ex.banque ? `<div class="chips">${ex.banque.map((w) => `<span class="chip bank">${esc(w)}</span>`).join("")}</div>` : ""}
        ${ex.dictee ? `<div class="dictee">${voix ? ex.dictee.map((p, k) => `<button type="button" class="btn small" data-dict="${k}">🔊 Phrase ${k + 1}</button>`).join("") : ""}
          <p class="muted small">${voix ? "Chaque phrase est lue deux fois plus lentement si tu appuies encore." : "Pas de voix sur cet appareil : l'adulte lit les phrases (corrigé, à la fin de la mission)."}</p></div>` : ""}
        <label class="done-toggle${st.done ? " on" : ""}"><input type="checkbox" data-done="1"${st.done ? " checked" : ""}> ✅ J'ai fini sur mon cahier</label>
        <details class="parent"${st.checks.some(Boolean) ? " open" : ""}><summary>👨 Vérification par le parent</summary>
          <div ${sens(dir)}>${ex.checklist.map((c, k) => `<label class="chk"><input type="checkbox" data-chk="${k}"${st.checks[k] ? " checked" : ""}> ${esc(c)}</label>`).join("")}</div></details>`;
      const said = {};
      let fete = st.done;
      root.onclick = (e) => {
        const b = e.target.closest("[data-dict]");
        if (!b) return;
        const k = +b.dataset.dict;
        said[k] = (said[k] || 0) + 1;
        speak(ex.dictee[k], "fr");
      };
      root.addEventListener("change", (e) => {
        if (e.target.dataset.done) {
          st.done = e.target.checked;
          e.target.parentElement.classList.toggle("on", st.done);
          if (st.done && !fete) {
            fete = true;
            ENC.cahierFait();
          }
        }
        if (e.target.dataset.chk) st.checks[+e.target.dataset.chk] = e.target.checked;
      });
      return () => ({ done: st.done, checks: st.checks.slice() });
    },
    empty: (ex, ans) => ans.done ? null : "As-tu terminé sur ton cahier ? Coche « J'ai fini sur mon cahier »."
  };

  // moteur-missions/src/exercices/index.js
  var VUES = { number, choice, text, vertical, select, classify, order, repair, reading, paper };
  var T = Object.fromEntries(Object.entries(VUES).map(([type, vue2]) => [type, { ...CORRECTION[type], ...vue2 }]));

  // moteur-missions/src/seance/journal.js
  function journalLigne(mid) {
    if (!Array.isArray(S.journal)) S.journal = [];
    const d = today();
    let l = S.journal.find((x) => x.d === d && x.m === mid);
    if (!l) {
      l = { d, m: mid, exos: 0, ms: 0, fini: false };
      S.journal.push(l);
      if (S.journal.length > 300) S.journal.shift();
    }
    return l;
  }
  function compterTemps() {
    if (!run) return;
    const now = Date.now(), dt = Math.min(5 * 6e4, Math.max(0, now - (run.tick || now)));
    run.tick = now;
    journalLigne(run.m.id).ms += dt;
  }

  // moteur-missions/src/seance/deroulement.js
  function reprendre() {
    const e = enCours();
    if (!e) {
      S.encours = null;
      save();
      return ecrans.carte();
    }
    poserRun(Object.assign({ hunt: [], hp: 0, lu: {}, comp: {} }, deepCopy(e), { m: MISSIONS[e.idx], t0: Date.now() - (e.elapsed || 0), tick: Date.now() }));
    reprendreEcran();
  }
  function reprendreEcran() {
    if (run.ecran === "correction" && run.final) return ecrans.correction();
    if (run.ecran === "report" && run.first) return ecrans.rapport();
    if (run.phase === "play" && run.ex >= run.m.exercices.length) return endPlay();
    ecrans.exercice();
  }
  function startMission(i) {
    poserRun({ idx: i, m: MISSIONS[i], ex: 0, answers: [], phase: "play", t0: Date.now(), tick: Date.now(), warned: false, hunt: [], hp: 0, lu: {}, comp: {} });
    journalLigne(run.m.id);
    ecrans.exercice();
  }
  var routeRun = () => route(run.entr ? "entrainement/seance" : `mission/${run.m.id}/jeu`);
  var gradeAll = (answers) => run.m.exercices.map((ex, k) => GRADED(ex.type) ? T[ex.type].grade(ex, answers[k]) : null);
  function endPlay() {
    run.first = gradeAll(run.answers);
    run.firstAnswers = deepCopy(run.answers);
    ecrans.rapport(true);
  }
  function endHunt() {
    run.final = gradeAll(run.answers);
    ecrans.correction();
  }
  var nomRun = (m) => m.entr ? esc(m.titre) : `Mission ${m.id}`;

  // moteur-missions/src/ecrans/briefing.js
  function showBriefing(i) {
    const m = MISSIONS[i], g = D.EQUIPE[m.guide], ms = mState(m.id), ec = enCours();
    if (!DEMO && reglage("unParJour") && !ms.done && !(ec && ec.idx === i) && MISSIONS.some((x) => mState(x.id).date === today() && x.id !== m.id)) {
      toast(TH.unParJour, "warn");
      return;
    }
    if (!(ec && ec.idx === i) && refuse("mission:" + m.id)) {
      toast(MOT_REFUS, "info");
      return;
    }
    route(`mission/${m.id}`);
    const kinds = m.exercices.map((ex) => `<span class="kchip k-${ex.kind}" title="${esc(plain(ex.titre))}">${ex.type === "paper" ? "📝" : KIND[ex.kind]}</span>`).join("");
    const el = screen(`
      <div class="mission-banner"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">Mission ${m.id}</div><h1>${esc(m.titre)}</h1></div></div>
      <div class="briefing">
        <div class="guide"><div class="guide-av">${g.emoji}</div><div class="guide-name">${g.nom}<br><span class="muted small">${g.role}</span></div></div>
        <div class="bubble" aria-live="polite"><span class="typed"></span><span class="caret">▍</span></div>
      </div>
      <div class="card prog"><b>Au programme :</b> <span class="kchips">${kinds}</span>
        <p class="muted small">Environ 15 à 20 minutes. Les tâches 📝 se font sur le cahier papier.${ms.done ? ` Déjà réussie : ${"★".repeat(ms.stars || 0)}. Tu peux la rejouer pour améliorer ton score.` : ""}</p></div>
      ${i === 0 ? `<div class="card regles"><h3>${TH.reglesTitre}</h3>${D.REGLES.map((r) => `<p>${rich(r)}</p>`).join("")}</div>` : ""}
      ${ec && ec.idx === i ? `<div class="card reprise">💾 Mission commencée : ${etapeEnCours(ec)}. Ton travail est sauvegardé.</div>` : ""}
      <div class="actions"><button class="btn ghost" data-back="1">🗺️ Carte</button>${ec && ec.idx === i ? '<button class="btn ghost" data-start="1">↺ Recommencer à zéro</button><button class="btn primary big" data-reprendre="1">▶ Reprendre</button>' : `<button class="btn primary big" data-start="1">${TH.accepter}</button>`}</div>`, "brief-screen");
    const typed = el.querySelector(".typed");
    const txt = m.briefing;
    if (REDUCED || DEMO) typed.textContent = txt;
    else {
      let k = 0;
      const iv = setInterval(() => {
        typed.textContent = txt.slice(0, ++k);
        if (k >= txt.length) clearInterval(iv);
      }, 28);
      cleanup.push(() => clearInterval(iv));
    }
    el.querySelector("[data-back]").onclick = () => ecrans.carte();
    const rp = el.querySelector("[data-reprendre]");
    if (rp) rp.onclick = reprendre;
    el.querySelector("[data-start]").onclick = () => {
      if (ec && !DEMO) {
        const msg = ec.idx === i ? `Recommencer la mission ${m.id} à zéro ? Le travail déjà fait dans cette mission sera effacé.` : `La mission ${MISSIONS[ec.idx].id} est en cours (${etapeEnCours(ec)}). La laisser de côté et commencer celle-ci ? Le travail de la mission ${MISSIONS[ec.idx].id} sera effacé.`;
        if (!window.confirm(msg)) return;
      }
      startMission(i);
    };
  }
  ecrans.briefing = showBriefing;

  // moteur-missions/src/ecrans/travail-fait.js
  function travailResume() {
    const J = S.journal || [];
    const jours = new Set(J.map((l) => l.d)).size;
    const exos = J.reduce((t, l) => t + (l.exos || 0), 0), ms = J.reduce((t, l) => t + (l.ms || 0), 0);
    const finies = MISSIONS.filter((m) => mState(m.id).done).length;
    return { jours, exos, ms, finies, vide: !J.length };
  }
  function travailTable(max) {
    const J = (S.journal || []).slice().reverse().slice(0, max), ec = enCours();
    if (!J.length) return '<p class="muted">Pas encore de travail enregistré.</p>';
    return `<table class="ptable journal"><tr><th>Jour</th><th>Mission</th><th>Exercices faits</th><th>Temps</th><th>Où en est-on</th></tr>${J.map((l) => {
      const m = MISSIONS.find((x) => x.id === l.m) || { id: l.m, lieu: "", titre: "" };
      if (l.m === "E") return `<tr><td>${dateCourte(l.d)}</td><td>🏋️ Entraînement</td><td>${l.exos || 0}</td><td>${duree(l.ms)}</td><td>${l.fini ? "✅ séance terminée" : "⏸ commencée"}</td></tr>`;
      const statut = l.fini ? `✅ terminée${l.etoiles ? ` · ⭐ ${l.etoiles}` : ""}` : ec && ec.id === l.m && l.d === (S.journal.filter((x) => x.m === l.m).slice(-1)[0] || {}).d ? `⏸ en cours : ${etapeEnCours(ec)}` : "commencée";
      return `<tr><td>${dateCourte(l.d)}</td><td>${m.lieu} ${m.id}. ${esc(m.titre)}</td><td>${l.exos || 0} / ${m.exercices ? m.exercices.length : "?"}</td><td>${duree(l.ms)}</td><td>${statut}</td></tr>`;
    }).join("")}</table>`;
  }

  // moteur-missions/src/etat/entrainement.js
  var suivi = () => {
    const e = S.entr && typeof S.entr === "object" ? S.entr : S.entr = {};
    ["n", "pri"].forEach((k) => {
      if (!e[k] || typeof e[k] !== "object") e[k] = {};
    });
    if (!Array.isArray(e.seances)) e.seances = [];
    if (!Array.isArray(e.err)) e.err = [];
    return e;
  };
  var etatNotion = (id) => suivi().n[id];
  function sauverSeance(run2) {
    const c = {};
    ["m", "fiches", "ex", "phase", "ecran", "answers", "lu", "comp", "hunt", "hp", "warned"].forEach((k) => {
      c[k] = run2[k];
    });
    suivi().encours = Object.assign(c, { valides: run2.valides || {}, first: run2.first || null, firstAnswers: run2.firstAnswers || null, final: run2.final || null, elapsed: Date.now() - run2.t0 });
  }

  // moteur-missions/src/seance/sauvegarde-continue.js
  function leaveRunOk() {
    if (!run) return true;
    const entr = run.entr;
    if (run.fini) {
      poserRun(null);
      return true;
    }
    sauverEnSortant();
    poserRun(null);
    toast(entr ? "💾 Séance sauvegardée : tu pourras la reprendre dans « Mon entraînement »." : "💾 Mission sauvegardée : tu pourras la reprendre depuis la carte.", "info");
    return true;
  }
  function saveRun() {
    if (!run || run.fini) return;
    compterTemps();
    if (run.entr) {
      sauverSeance(run);
      save();
      return;
    }
    S.encours = {
      idx: run.idx,
      id: run.m.id,
      nEx: run.m.exercices.length,
      ex: run.ex,
      phase: run.phase,
      ecran: run.ecran || "ex",
      answers: run.answers,
      lu: run.lu,
      comp: run.comp,
      hunt: run.hunt,
      hp: run.hp,
      valides: run.valides || {},
      first: run.first || null,
      firstAnswers: run.firstAnswers || null,
      final: run.final || null,
      warned: run.warned,
      elapsed: Date.now() - run.t0,
      maj: (/* @__PURE__ */ new Date()).toISOString()
    };
    save();
  }
  function sauverEnSortant() {
    if (routeCourante && !DEMO) {
      const v = lireEcran();
      if (v && v.r === routeCourante) {
        v.t = Date.now();
        ecrireEcran(v);
      }
    }
    if (!run || run.fini) return;
    if (collectCourant) {
      try {
        const c = collectCourant();
        run.answers[c.idx] = c.val;
      } catch (e) {
      }
    }
    saveRun();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sauverEnSortant();
  });
  window.addEventListener("pagehide", sauverEnSortant);
  var gardeSaisie = 0;
  var saisie = () => {
    clearTimeout(gardeSaisie);
    gardeSaisie = setTimeout(() => {
      if (collectCourant) sauverEnSortant();
    }, 1e3);
  };
  if (!DEMO) ["input", "click"].forEach((t) => app.addEventListener(t, saisie));

  // moteur-missions/src/ecrans/carnet.js
  function fluenceChart() {
    const W = 640, H = 240, x0 = 40, y0 = 210, maxV = 130, bw = 40;
    const y = (v) => y0 - v / maxV * 180;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mots lus en une minute par mission">`;
    TH.fluence.forEach((v, k) => {
      s += `<line class="goal" x1="${x0}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}"/><text class="goal-t" x="${W - 12}" y="${y(v) - 4}" text-anchor="end">${k ? "🏆" : "🎯"} ${v}</text>`;
    });
    MISSIONS.forEach((m, i) => {
      const v = S.fluence[m.id], x = x0 + 10 + i * 58;
      if (v) s += `<rect class="barv" x="${x}" y="${y(v)}" width="${bw}" height="${y0 - y(v)}" rx="6"/><text class="val" x="${x + bw / 2}" y="${y(v) - 6}" text-anchor="middle">${v}</text>`;
      s += `<text class="lab" x="${x + bw / 2}" y="${y0 + 18}" text-anchor="middle">M${m.id}</text>`;
    });
    return s + `<line class="axis" x1="${x0}" x2="${W - 10}" y1="${y0}" y2="${y0}"/></svg>`;
  }
  function showCarnet() {
    if (!leaveRunOk()) return;
    poserParentOuvert(false);
    route("carnet");
    const ng = nextGrade();
    screen(`<h1>${TH.carnet}</h1>
      <div class="card"><div class="carnet-grade"><span class="badge-big">${TH.avatar}</span><div><b>${grade().nom}</b><br>⭐ ${totalStars()} étoiles${ng ? ` · prochain grade : ${ng.nom} (${ng.min} ⭐)` : ""}</div></div>
        <div class="bar"><span style="width:${Math.min(100, Math.round(100 * totalStars() / 30))}%"></span></div></div>
      <div class="card"><h3>${TH.gadgets}</h3><div class="gadgets">${MISSIONS.map((m) => mState(m.id).done ? `<div class="gslot on"><span>${m.gadget.emoji}</span><small>${esc(m.gadget.nom)}</small></div>` : `<div class="gslot"><span>❔</span><small>Mission ${m.id}</small></div>`).join("")}</div></div>
      <div class="card"><h3>🗓️ Mon travail</h3>${((r) => r.vide ? '<p class="muted">Ton travail apparaîtra ici dès ta première mission.</p>' : `<p class="travail-resume">📅 <b>${plural(r.jours, "jour")}</b> de travail · ✏️ <b>${plural(r.exos, "exercice")}</b> faits · 🏁 <b>${r.finies}</b> mission${r.finies > 1 ? "s" : ""} sur 10 · ⏱ ${duree(r.ms)}</p>`)(travailResume())}
        ${travailTable(7)}</div>
      <div class="card"><h3>📈 Mon record de lecture (mots lus en 1 minute)</h3>${fluenceChart()}<p class="muted small">Meilleur score : ${bestFluence() ? bestFluence() + " mots" : "pas encore"}.</p></div>
      <div class="card regles"><h3>${TH.reglesCarnet}</h3>${D.REGLES.map((r) => `<p>${rich(r)}</p>`).join("")}</div>
      <div class="actions"><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, "carnet-screen").querySelector("[data-map]").onclick = () => ecrans.carte();
  }
  ecrans.carnet = showCarnet;

  // moteur-missions/src/ecrans/lecon.js
  var boutonLecon = (ex) => ex.lecon && LECONS[ex.lecon] ? `<div class="lecon-l"${ex.rtl ? ' dir="rtl" lang="ar"' : ""}><button type="button" class="btn small lecon" data-lecon="${ex.lecon}">🎬 ${esc(LECONS[ex.lecon].bouton)}</button></div>` : "";
  var brancherLecons = (el) => el.querySelectorAll("[data-lecon]").forEach((b) => {
    b.onclick = () => ouvrirLecon(b.dataset.lecon);
  });
  function leconFinie(id, juste, sur) {
    const v = S.lecons[id] || (S.lecons[id] = { n: 0, date: "", scores: [] });
    v.n++;
    v.date = today();
    v.scores = v.scores.concat([[+juste || 0, +sur || 0]]).slice(-5);
    save();
  }
  function ouvrirLecon(id, rouverte) {
    const L = LECONS[id], t0 = Date.now();
    if (!L) return null;
    if (TTS) {
      try {
        speechSynthesis.cancel();
      } catch (e) {
      }
    }
    const o = document.createElement("div");
    o.className = "lecon-o";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", L.titre);
    o.innerHTML = `<button type="button" class="lecon-x" aria-label="Fermer la leçon">✕</button><iframe src="${L.page}" title="${esc(L.titre)}" allow="autoplay; fullscreen"></iframe>`;
    const cadre = o.querySelector("iframe");
    let suivie = false;
    const recu = (e) => {
      if (e.source !== cadre.contentWindow || !e.data || e.data.lecon !== id) return;
      if (e.data.fini) {
        leconFinie(id, e.data.juste, e.data.sur);
        suivie = true;
      }
      if (e.data.fermer) fermer();
    };
    const fermer = (retour) => {
      if (!o.isConnected) return;
      poserLeconOuverte(null);
      if (!DEMO && retour !== true && history.state && history.state.lecon) history.back();
      window.removeEventListener("message", recu);
      o.remove();
      document.body.classList.remove("lecon-ouverte");
      if (run) run.t0 += Date.now() - t0;
      if (suivie) ENC.leconFaite();
    };
    window.addEventListener("message", recu);
    if (!DEMO && !rouverte) {
      try {
        history.pushState({ lecon: id }, "", location.href);
      } catch (e) {
      }
    }
    poserLeconOuverte(fermer);
    o.querySelector(".lecon-x").onclick = fermer;
    document.body.classList.add("lecon-ouverte");
    document.body.appendChild(o);
    cadre.focus();
    cleanup.push(fermer);
    return { o, fermer };
  }

  // moteur-missions/src/noyau/adaptation.js
  var SEUIL = 80;
  var BAS = 50;
  var triDate = (d) => {
    const m = +d.slice(5, 7), j = +d.slice(8);
    return m >= 9 && (m < 12 || j <= 20) ? "t1" : m === 12 || m <= 3 ? "t2" : "t3";
  };
  var pct = (h) => h[4] ? Math.round(100 * h[2] / h[4]) : 0;
  var dernier = (s) => s && s.h.length ? pct(s.h[s.h.length - 1]) : null;
  var commencee = (s) => !!(s && s.h.length);
  function ajuster(s, niv, ok1, ok2, tot, d) {
    const p = tot ? 100 * ok1 / tot : 0, avant = s.niv, acqAvant = s.acq;
    let effet;
    s.h.push([d, niv, ok1, ok2, tot]);
    if (s.h.length > 30) s.h.shift();
    s.fiche = false;
    if (p >= SEUIL) {
      s.serie++;
      if (s.acq) {
        s.acq = Math.min(4, s.acq + 1);
        s.due = jour(d, [0, 7, 14, 30, 30][s.acq]);
        effet = "garde";
      } else if (s.serie >= 2 || ok1 === tot && tot >= 4) {
        s.serie = 0;
        if (s.niv < 3) {
          s.niv++;
          s.due = jour(d, 2);
          effet = "monte";
        } else {
          s.acq = 1;
          s.due = jour(d, 7);
          effet = "acquis";
        }
      } else {
        s.due = jour(d, 2 * s.niv);
        effet = "bien";
      }
    } else {
      s.serie = 0;
      s.due = jour(d, 1);
      s.acq = 0;
      if (p < BAS && ok2 < tot) {
        s.niv = Math.max(1, s.niv - 1);
        s.fiche = true;
        effet = "cours";
      } else effet = "encore";
    }
    return { effet, avant, acqAvant };
  }
  var effetDe = (s) => {
    const [, niv, ok1, ok2, tot] = s.h[s.h.length - 1], p = tot ? 100 * ok1 / tot : 0;
    if (p >= SEUIL) return s.acq > 1 ? "garde" : s.acq ? "acquis" : s.niv > niv ? "monte" : "bien";
    return p < BAS && ok2 < tot ? "cours" : "encore";
  };

  // moteur-missions/src/pack/notions.js
  var COMPETENCES_NOTIONS = window.AGENT_COMPETENCES || {};
  var TRIS = (window.AGENT_TRIMESTRES || []).slice().sort((a, b) => a.id < b.id ? -1 : 1);
  var NOTIONS = [];
  TRIS.forEach((tri) => tri.MATIERES.forEach((mat, r) => {
    mat.rang = r;
    mat.notions.forEach((n, k) => NOTIONS.push(Object.assign(n, { tri, mat, rang: k })));
  }));
  var parId2 = (id) => NOTIONS.find((n) => n.id === id);
  var NOM_NIV = TH.niveaux || ["", "Découverte", "En progrès", "Expert"];
  var triId = (id) => TRIS.find((t) => t.id === id);
  var nomNotion = (n) => (COMPETENCES_NOTIONS[n.id] || [])[1] || n.titre;
  var ENTR = TRIS.length > 0;

  // moteur-missions/src/entrainement/composition.js
  function ouvrables(tri) {
    const e = suivi(), out = [];
    tri.MATIERES.forEach((m) => {
      const neuves = m.notions.filter((n) => !commencee(e.n[n.id]) && e.pri[n.id] !== "non"), voulues = neuves.filter((n) => e.pri[n.id] === "oui");
      const chantier = m.notions.filter((n) => commencee(e.n[n.id]) && !e.n[n.id].acq && e.pri[n.id] !== "non").length;
      if (voulues.length) out.push(...voulues.slice(0, 2));
      else if (neuves.length && chantier < 3) out.push(neuves[0]);
    });
    return out;
  }
  function composer(d, tri) {
    const e = suivi(), neuves = ouvrables(tri), connues = NOTIONS.filter((n) => commencee(e.n[n.id]) && e.pri[n.id] !== "non"), dejaVues = connues.filter((n) => n.tri === tri);
    const anciennes = connues.filter((n) => n.tri !== tri && e.n[n.id].due <= d);
    const score = (n) => {
      const s = e.n[n.id], v = e.pri[n.id] === "oui" ? 25 : 0;
      if (!commencee(s)) return 50 + v;
      const retard = (Date.parse(d) - Date.parse(s.due)) / 864e5;
      if (retard < 0) return -20 + retard + v / 5;
      return (s.acq ? 35 : dernier(s) < BAS ? 90 : dernier(s) < SEUIL ? 75 : 60) + Math.min(20, retard * 3) + v;
    };
    const pris = [], reste = [...dejaVues, ...neuves, ...anciennes];
    let nouv = 0;
    const compte = (m) => pris.filter((n) => n.mat.id === m.id).length;
    const maxNouv = dejaVues.length < 3 ? 4 : 2;
    while (pris.length < (nouv >= 3 ? 4 : 5) && reste.length) {
      let mieux = -1, ms = -Infinity;
      reste.forEach((n2, i) => {
        if (n2.tri !== tri && pris.some((x) => x.tri !== tri)) return;
        if (compte(n2.mat) >= 2 || !commencee(e.n[n2.id]) && nouv >= maxNouv) return;
        const recent = e.seances.length ? e.seances[e.seances.length - 1].ids.some((x) => parId2(x) && parId2(x).mat.id === n2.mat.id) : false;
        const v = score(n2) - 45 * compte(n2.mat) - (recent ? 5 : 0) + (n2.mat.id === "maths" ? 8 : 0) - n2.mat.rang * 0.1;
        if (v > ms) {
          ms = v;
          mieux = i;
        }
      });
      if (mieux < 0) break;
      const n = reste.splice(mieux, 1)[0];
      pris.push(n);
      if (!commencee(e.n[n.id])) nouv++;
    }
    const force = (n) => commencee(e.n[n.id]) ? dernier(e.n[n.id]) + (e.n[n.id].acq ? 50 : 0) : 60;
    pris.sort((a, b) => force(b) - force(a));
    return pris;
  }
  function diagnostic(s) {
    if (!commencee(s)) return { cls: "gris", txt: "⚪ pas commencée" };
    if (s.acq) return { cls: "vert", txt: "🏆 maîtrisée" };
    const H = s.h.slice(-3), err = H.reduce((t, h) => t + h[4] - h[2], 0), rep = H.reduce((t, h) => t + h[3] - h[2], 0), p = dernier(s);
    if (p >= SEUIL) return { cls: "vert", txt: "🟢 en bonne voie" };
    return { cls: p < BAS ? "rouge" : "jaune", txt: `${p < BAS ? "🔴" : "🟡"} ${err && rep / err >= 0.6 ? `surtout de l'attention : ${TH.il} répare ${TH.seul}` : "à réexpliquer"}` };
  }

  // moteur-missions/src/entrainement/trimestre.js
  var triCourant = () => triId(suivi().tri) || triId(triDate(today())) || TRIS[TRIS.length - 1];
  var vue = null;
  var triVu = () => vue || triCourant();
  var poserVue = (v) => vue = v;

  // moteur-missions/src/noyau/hasard.js
  function hasard(graine) {
    let x = graine >>> 0 || 1;
    const f = () => {
      x = x + 1831565813 >>> 0;
      let t = x;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const r = { f, ent: (a, b) => a + Math.floor(f() * (b - a + 1)), un: (L) => L[Math.floor(f() * L.length)] };
    r.melange = (L) => {
      const a = L.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    r.tirer = (L, n) => r.melange(L).slice(0, n);
    return r;
  }

  // moteur-missions/src/noyau/tirage.js
  function fabriquer(n, niv, r, vus) {
    const def = n.niv[niv - 1], ex = { type: def.type, kind: n.mat.kind, titre: n.titre, notion: n.id, niv };
    ["consigne", "cats", "puce", "vide", "labels", "car"].forEach((k) => {
      if (def[k]) ex[k] = def[k];
    });
    if (n.mat.rtl) ex.rtl = true;
    const moinsVus = (L, k) => {
      const c = (i) => vus && vus[niv + "." + i] || 0, ordre = r.melange(L.map((_, i) => i)).sort((a, b) => c(a) - c(b)).slice(0, k);
      if (vus) ordre.forEach((i) => {
        vus[niv + "." + i] = c(i) + 1;
      });
      return ordre.map((i) => L[i]);
    };
    if (def.gen) Object.assign(ex, def.gen(r));
    else if (def.variantes) Object.assign(ex, moinsVus(def.variantes, 1)[0]);
    else ex.items = r.melange(moinsVus(def.banque, def.n || 5));
    if (def.type === "order") {
      if (!ex.items) ex.items = ex.a;
      while (ex.items.length > 1 && ex.items.every((x, i) => x === ex.a[i])) ex.items = r.melange(ex.items);
    }
    if (def.type === "choice") ex.items = ex.items.map((it) => Object.assign({}, it, { opts: it.fixe ? it.opts : r.melange(it.opts) }));
    if (ex.question) ex.question = Object.assign({}, ex.question, { opts: r.melange(ex.question.opts) });
    if (n.fiche.lecon) ex.lecon = n.fiche.lecon;
    if (niv < 3) ex.aide = "💡 " + n.fiche.regles[0];
    ["consigne", "aide", "solution"].forEach((k) => {
      if (ex[k]) ex[k] = iso(ex[k], ex.rtl);
    });
    return ex;
  }

  // moteur-missions/src/entrainement/seance.js
  function lancerSeance(liste2, titre) {
    if (liste2.some((n) => refuse("trimestre:" + n.tri.id))) {
      toast(MOT_REFUS, "info");
      return;
    }
    const e = suivi(), r = hasard(AUTO ? 7 + e.seances.length * 31 : Date.now()), fiches = {};
    const exercices = liste2.map((n, k) => {
      const s = e.n[n.id] || (e.n[n.id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} });
      if (s.fiche) fiches[k] = 1;
      return fabriquer(n, s.niv, r, s.vus);
    });
    const m = { id: "E", entr: true, lieu: "🏋️", titre, exercices, guide: TH.guideRapport };
    poserRun({ idx: -1, m, entr: true, fiches, ex: 0, answers: [], phase: "play", t0: Date.now(), tick: Date.now(), warned: false, hunt: [], hp: 0, lu: {}, comp: {} });
    journalLigne("E");
    ecrans.exercice();
  }
  var faitesAujourdhui = () => suivi().seances.filter((s) => s.d === today()).length;
  function peutJouer() {
    if (faitesAujourdhui() < reglage("seancesMax") || DEMO) return true;
    toast("🌙 Bravo, tu as assez travaillé pour aujourd'hui ! À demain.", "info");
    return false;
  }
  function nouvelleSeance(f) {
    const e = suivi();
    if (!peutJouer()) return;
    if (e.encours && !DEMO && !window.confirm("Une séance est déjà commencée. L'abandonner et en commencer une autre ?")) return;
    e.encours = null;
    f();
  }
  var seanceDuJour = () => nouvelleSeance(() => {
    const L = composer(today(), triVu());
    if (!L.length) {
      toast("Aucune notion ouverte : un parent peut en ouvrir dans la zone parent.", "info");
      return;
    }
    lancerSeance(L, "Séance du " + dateCourte(today()));
  });
  var seanceEnCours = () => {
    const c = suivi().encours;
    return c && c.m && Array.isArray(c.m.exercices) && c.m.exercices.every((x) => T[x.type] && parId2(x.notion)) ? c : null;
  };
  function reprendreSeance() {
    const c = seanceEnCours();
    if (!c) {
      suivi().encours = null;
      save();
      return ecrans.entrainement();
    }
    poserRun(Object.assign(deepCopy(c), { idx: -1, entr: true, t0: Date.now() - (c.elapsed || 0), tick: Date.now() }));
    reprendreEcran();
  }

  // moteur-missions/src/noyau/mesures.js
  var pc = (a, n) => n ? Math.round(100 * a / n) : 0;
  var couleur = (p, vert, jaune) => p >= vert ? "vert" : p >= jaune ? "jaune" : "rouge";

  // moteur-missions/src/pedagogie/objectifs.js
  var NATURE = { C: "connaissance", P: "technique à automatiser", A: "attention", L: "lecture de consigne", F: "fluence", R: "raisonnement" };
  var natureTxt = (n) => String(n).split("+").map((x) => NATURE[x] || x).join(" + ");
  var PRIO = TH.prio;
  function objItem(ex, j) {
    const it = ex.items && ex.items[j];
    if (it && it.obj) return it.obj;
    if (ex.type === "vertical" && it && TH.objOps) {
      const o = TH.objOps[it.op];
      if (ex.obj.includes(o)) return [o];
    }
    return ex.obj || [];
  }
  var gradeEssai = (m, ans) => m.exercices.map((ex, k) => GRADED(ex.type) ? CORRECTION[ex.type].grade(ex, ans && ans[k]) : null);
  function impactObjectifs() {
    const R = {};
    OBJ.forEach((o) => {
      R[o.id] = { o, n: 0, ok1: 0, ok2: 0, pts: [], missions: [], ancien: 0, extra: "" };
    });
    MISSIONS.forEach((m) => {
      const touches = /* @__PURE__ */ new Set();
      m.exercices.forEach((ex) => ex.obj.forEach((id) => touches.add(id)));
      touches.forEach((id) => {
        if (R[id]) R[id].missions.push(m.id);
      });
      const e = essaisDe(m)[0];
      if (!e) {
        if (mState(m.id).done) touches.forEach((id) => {
          if (R[id]) R[id].ancien++;
        });
        return;
      }
      const g1 = gradeEssai(m, e.a1), g2 = gradeEssai(m, e.a2), par = {};
      const add2 = (id, a, b) => {
        const p = par[id] || (par[id] = { n: 0, ok1: 0, ok2: 0 });
        p.n++;
        if (a) p.ok1++;
        if (b) p.ok2++;
      };
      m.exercices.forEach((ex, k) => {
        if (g1[k]) g1[k].forEach((r, j) => objItem(ex, j).forEach((id) => add2(id, r.ok, g2[k][j].ok)));
        else if (ex.type === "paper") {
          const a = e.a2 && e.a2[k];
          if (a && Array.isArray(a.checks) && a.checks.some(Boolean)) ex.checklist.forEach((c, j) => ex.obj.forEach((id) => add2(id, !!a.checks[j], !!a.checks[j])));
        }
      });
      Object.keys(par).forEach((id) => {
        const r = R[id], p = par[id];
        if (!r) return;
        r.n += p.n;
        r.ok1 += p.ok1;
        r.ok2 += p.ok2;
        r.pts.push({ mid: m.id, n: p.n, ok1: p.ok1, pct: pc(p.ok1, p.n) });
      });
    });
    if (R[TH.objLecture]) R[TH.objLecture].pts = MISSIONS.filter((m) => S.fluence[m.id] > 0).map((m) => ({ mid: m.id, val: S.fluence[m.id] }));
    const lec = MISSIONS.map((m) => mState(m.id).lecture).filter(Boolean);
    const somme = (k) => lec.reduce((t, l) => t + (l[k] || 0), 0);
    if (R[TH.objConsignes] && somme("total")) R[TH.objConsignes].extra = `🎙️ Consignes lues à voix haute : ${somme("lues")} sur ${somme("total")}.`;
    if (R[TH.objQuestions] && somme("questions")) R[TH.objQuestions].extra = `🤔 « Qu'est-ce qu'on te demande ? » : ${somme("comprises")} bonne${somme("comprises") > 1 ? "s" : ""} réponse${somme("comprises") > 1 ? "s" : ""} sur ${somme("questions")}.`;
    Object.keys(LECONS).forEach((id) => {
      const v = S.lecons[id], r = R[LECONS[id].obj];
      if (!v || !r) return;
      r.extra += `${r.extra ? "<br>" : ""}🎬 Leçon animée suivie ${v.n} fois, la dernière le ${esc(v.date)}. Questions justes du premier coup : ${v.scores.map(([a, b]) => `${a} sur ${b}`).join(", puis ")}.`;
    });
    return OBJ.map((o) => R[o.id]);
  }
  function etatObjectif(r) {
    if (r.o.id === TH.objLecture) {
      const last = r.pts.length ? r.pts[r.pts.length - 1].val : null, [f1, f2] = TH.fluence, f0 = f1 - 15;
      if (last == null) return { cls: "gris", txt: "⚪ pas encore mesuré" };
      if (last >= f2) return { cls: "vert", txt: "🟢 objectif de fin d'année atteint" };
      if (last >= f1) return { cls: "vert", txt: "🟢 objectif du moment atteint" };
      return { cls: last >= f0 ? "jaune" : "rouge", txt: `${last >= f0 ? "🟡" : "🔴"} à poursuivre : dernier score ${last} mots` };
    }
    if (!r.n) return { cls: "gris", txt: r.ancien ? "⚪ travaillé, réponses non gardées" : "⚪ pas encore travaillé" };
    const rec = r.pts.slice(-2), p = pc(rec.reduce((t, x) => t + x.ok1, 0), rec.reduce((t, x) => t + x.n, 0));
    const peu = r.n < 5 ? " (peu de réponses)" : "";
    if (p >= 85 && rec.every((x) => x.pct >= 60)) return { cls: "vert", txt: "🟢 réussi" + peu };
    if (p >= 60) return { cls: "jaune", txt: "🟡 encore fragile" + peu };
    return { cls: "rouge", txt: "🔴 à retravailler" + peu };
  }
  function carteObjectif(r) {
    const o = r.o, et = etatObjectif(r);
    let mesure = "";
    if (o.id === TH.objLecture) {
      if (r.pts.length) mesure = `<div class="obj-evol">${r.pts.map((p) => `<span class="pt ${couleur(p.val, TH.fluence[0], TH.fluence[0] - 15)}">M${p.mid} : ${p.val} mots</span>`).join("")}</div>`;
    } else if (r.n) {
      mesure = `<div class="obj-mes"><span>Premier coup</span><span class="obj-bar"><span style="width:${pc(r.ok1, r.n)}%"></span></span><b>${pc(r.ok1, r.n)} %</b>
          <span>Après la chasse</span><span class="obj-bar b2"><span style="width:${pc(r.ok2, r.n)}%"></span></span><b>${pc(r.ok2, r.n)} %</b></div>
        <div class="obj-evol">${r.pts.map((p) => `<span class="pt ${couleur(p.pct, 85, 60)}">M${p.mid} : ${p.pct} %</span>`).join("")}</div>`;
    }
    return `<div class="obj-card"><div class="obj-h"><span class="obj-num">${o.id}</span><b>${esc(o.titre)}</b></div>
      <div class="obj-tags"><span class="tag">${esc(o.domaine)}</span><span class="tag">${esc(natureTxt(o.nature))}</span></div>
      <div class="obj-etat ${et.cls}">${et.txt}</div>${mesure}${r.extra ? `<p class="small">${r.extra}</p>` : ""}
      <p class="muted small">Missions ${r.missions.join(", ")} · ${esc(o.routine)}</p></div>`;
  }
  function bilanObjectifs(imp) {
    const n = { vert: 0, jaune: 0, rouge: 0, gris: 0 };
    imp.forEach((r) => {
      n[etatObjectif(r).cls]++;
    });
    if (n.gris === imp.length) return "";
    return `<p class="obj-bilan"><b>Bilan :</b> 🟢 ${n.vert} réussi${n.vert > 1 ? "s" : ""} · 🟡 ${n.jaune} encore fragile${n.jaune > 1 ? "s" : ""} · 🔴 ${n.rouge} à retravailler · ⚪ ${n.gris} pas encore mesuré${n.gris > 1 ? "s" : ""}, sur ${imp.length} objectifs.</p>${TH.objBilan ? `<p class="small">${TH.objBilan}</p>` : ""}`;
  }

  // moteur-missions/src/pedagogie/competences.js
  var C = D.COMPETENCES || {};
  var NOTIONS2 = COMPETENCES_NOTIONS;
  var MATIERES = { ma: ["🧮", "Maths"], ar: ["✍️", "Arabe"], ev: ["🔬", "Éveil scientifique"], fr: ["✏️", "Français"], en: ["🔤", "Anglais"], me: ["🔍", "Méthode"] };
  var COMP = {
    "ma.nombres": "Nombres",
    "ma.pose": "Calcul posé",
    "ma.mental": "Calcul mental",
    "ma.problemes": "Problèmes",
    "ma.mesures": "Mesures et monnaie",
    "ma.temps": "Heures et durées",
    "ma.geo": "Géométrie",
    "ma.logique": "Logique",
    "ar.lire": "Lecture",
    "ar.gram": "Grammaire",
    "ar.conj": "Conjugaison",
    "ar.ortho": "Orthographe",
    "ar.ecrire": "Écriture",
    "ev.vivant": "Animaux et plantes",
    "ev.corps": "Corps et alimentation",
    "ev.env": "Environnement",
    "ev.matiere": "Matière et énergie",
    "ev.temps": "Temps",
    "fr.voix": "Lecture à voix haute",
    "fr.lire": "Compréhension",
    "fr.gram": "Grammaire",
    "fr.conj": "Conjugaison",
    "fr.ortho": "Orthographe",
    "fr.voc": "Vocabulaire",
    "fr.ecrire": "Écriture",
    "en.phrases": "Construire des phrases",
    "en.voc": "Vocabulaire",
    "me.consignes": "Consignes et soin"
  };
  var matiereDe = (comp) => MATIERES[comp.slice(0, 2)];
  var VERT = 80;
  var JAUNE = 60;
  var PEU = 8;
  var posExercice = (ex) => {
    for (const m of D.MISSIONS) {
      const k = m.exercices.indexOf(ex);
      if (k >= 0) return `${m.id}.${k + 1}`;
    }
    return "";
  };
  var parObj = (ids) => ids.map((id) => (C.obj || {})[id]).filter(Boolean);
  function deItem(ex, j) {
    if (ex.notion) return NOTIONS2[ex.notion] ? [NOTIONS2[ex.notion]] : [];
    const propre = (C.ex || {})[posExercice(ex)];
    return propre ? [propre] : parObj(objItem(ex, j));
  }
  function deExercice(ex) {
    const L = ex.items && !ex.notion ? ex.items.flatMap((_, j) => deItem(ex, j)) : deItem(ex, 0);
    return [...new Map(L.map((x) => [x.join("|"), x])).values()];
  }
  function etiquette(ex) {
    const L = deExercice(ex);
    if (!L.length) return "";
    const texte2 = L.length === 1 ? `<b>${COMP[L[0][0]]}</b> · ${esc(L[0][1])}` : L.slice(0, 3).map((x) => `<b>${COMP[x[0]]}</b>`).filter((x, i, a) => a.indexOf(x) === i).join(" + ") + (new Set(L.map((x) => x[0])).size === 1 ? ` · ${L.map((x) => esc(x[1])).join(", ")}` : "");
    return `<div class="comp-l" dir="ltr" lang="fr"><span class="comp" title="Compétence travaillée">🎯 ${texte2}${ex.niv ? ` <i>niveau ${ex.niv} sur 3</i>` : ""}</span></div>`;
  }
  function resultats(exercices, g1, g2) {
    const R = /* @__PURE__ */ new Map();
    exercices.forEach((ex, k) => {
      if (g1[k]) g1[k].forEach((r, j) => deItem(ex, j).forEach((x) => {
        const cle = x.join("|"), v = R.get(cle) || { comp: x[0], nom: x[1], n: 0, ok1: 0, ok2: 0 };
        R.set(cle, v);
        v.n++;
        if (r.ok) v.ok1++;
        if (((g2 || g1)[k][j] || r).ok) v.ok2++;
      }));
    });
    return [...R.values()];
  }
  var trier = (L, seuil) => ({ reussis: L.filter((x) => pc(x.ok1, x.n) >= seuil).map((x) => x.nom), fragiles: L.filter((x) => pc(x.ok1, x.n) < seuil).sort((a, b) => a.ok1 / a.n - b.ok1 / b.n).map((x) => x.nom) });
  function pastilles(L) {
    const M = /* @__PURE__ */ new Map();
    L.forEach((x) => {
      const v = M.get(x.comp) || { n: 0, ok1: 0 };
      v.n += x.n;
      v.ok1 += x.ok1;
      M.set(x.comp, v);
    });
    return `<span class="comp-pts">${[...M].map(([c, v]) => `<span class="pt ${couleur(pc(v.ok1, v.n), VERT, JAUNE)}">${matiereDe(c)[0]} ${COMP[c]} : ${v.ok1}/${v.n}</span>`).join("")}</span>`;
  }
  function evaluer(series) {
    const S2 = /* @__PURE__ */ new Map(), E = {};
    series.slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).forEach((s) => {
      const k = s.comp + "|" + s.nom;
      if (!S2.has(k)) S2.set(k, { comp: s.comp, nom: s.nom, L: [], suivi: "" });
      const v = S2.get(k);
      v.L.push(s);
      if (s.suivi) v.suivi = s.suivi;
    });
    const somme = (L, k) => L.reduce((t, x) => t + x[k], 0);
    S2.forEach((v) => {
      const rec = v.L.slice(-2), av = v.L.slice(-4, -2);
      Object.assign(v, { n: somme(rec, "n"), ok1: somme(rec, "ok1"), ok2: somme(rec, "ok2"), total: somme(v.L, "n") });
      v.p = pc(v.ok1, v.n);
      v.avant = av.length ? pc(somme(av, "ok1"), somme(av, "n")) : null;
      (E[v.comp] || (E[v.comp] = { comp: v.comp, sf: [] })).sf.push(v);
    });
    return Object.keys(COMP).filter((c) => E[c]).map((c) => {
      const e = E[c], L = e.sf;
      e.n = somme(L, "n");
      e.ok1 = somme(L, "ok1");
      e.ok2 = somme(L, "ok2");
      e.total = somme(L, "total");
      e.p = pc(e.ok1, e.n);
      e.fragiles = L.filter((x) => x.p < VERT).sort((a, b) => a.p - b.p);
      e.cls = e.p >= VERT && L.every((x) => x.p >= JAUNE) ? "vert" : e.p >= JAUNE ? "jaune" : "rouge";
      const err = e.n - e.ok1;
      e.attention = err >= 3 && (e.ok2 - e.ok1) / err >= 0.6;
      const anc = L.filter((x) => x.avant != null);
      e.progres = anc.length ? Math.round(anc.reduce((t, x) => t + x.p - x.avant, 0) / anc.length) : null;
      return e;
    });
  }
  var ETATS = { vert: "🟢 réussi", jaune: "🟡 encore fragile", rouge: "🔴 à retravailler" };
  var conseil = (e) => e.cls === "vert" ? "" : e.attention ? `${TH.il === "elle" ? "Elle" : "Il"} retrouve seul${TH.e} la plupart de ses erreurs : c'est surtout une question de relecture.` : "Erreurs peu réparées à la chasse : à réexpliquer ensemble, avec un exemple.";
  function ligne(e) {
    return `<details class="ev ${e.cls}"><summary><span class="ev-nom">${COMP[e.comp]}</span><span class="obj-bar"><span class="${e.cls}" style="width:${e.p}%"></span></span><b class="ev-p">${e.p} %</b>
        <span class="obj-etat ${e.cls}">${ETATS[e.cls]}${e.total < PEU ? " <small>(à confirmer)</small>" : ""}${e.progres >= 10 ? " <small>↗ en progrès</small>" : e.progres <= -10 && e.cls !== "vert" ? " <small>↘ en baisse</small>" : ""}</span></summary>
      ${conseil(e) ? `<p class="small">💡 ${conseil(e)}</p>` : ""}
      <ul class="ev-sf">${e.sf.slice().sort((a, b) => a.p - b.p).map((x) => `<li><span class="pt ${couleur(x.p, VERT, JAUNE)}">${x.p} %</span> ${esc(x.nom)} <span class="muted small">· ${plural(x.total, "réponse")}, ${pc(x.ok2, x.n)} % après la chasse${x.suivi ? " · " + x.suivi : ""}</span></li>`).join("")}</ul></details>`;
  }
  function evaluation(series, lecture) {
    const L = evaluer(series), noms = (X2, max) => X2.slice(0, max).map((e) => `${COMP[e.comp]} <span class="muted">(${matiereDe(e.comp)[1].toLowerCase()})</span>`).join(", ");
    const forts = L.filter((e) => e.cls === "vert" && e.total >= PEU).sort((a, b) => b.p - a.p), faibles = L.filter((e) => e.cls !== "vert").sort((a, b) => a.p - b.p);
    return `<div class="card evaluation"><h3>🎯 Évaluation par compétence</h3>
      ${L.length ? `<p>${ENTR ? "Missions et entraînement réunis" : "Toutes les missions réunies"}. Chaque compétence est évaluée séparément : il n'y a pas de note globale. Touchez une ligne pour voir le détail.</p>
      <div class="ev-resume">${faibles.length ? `<p>🔧 <b>À travailler en premier :</b> ${noms(faibles, 3)}.<br><span class="small">Commencez par : ${esc(faibles[0].fragiles.length ? faibles[0].fragiles[0].nom : COMP[faibles[0].comp])}.</span></p>` : ""}${forts.length ? `<p>💪 <b>Points forts :</b> ${noms(forts, 4)}.</p>` : ""}</div>
      ${Object.keys(MATIERES).map((m) => {
      const X2 = L.filter((e) => e.comp.startsWith(m + ".")), voix = m === "fr" && lecture;
      if (!X2.length && !voix) return "";
      return `<section class="ev-mat"><h4>${MATIERES[m][0]} ${MATIERES[m][1]}</h4>${voix ? `<div class="ev ev-voix"><span class="ev-nom">${COMP["fr.voix"]}</span><span class="obj-etat ${lecture.cls}">${lecture.txt}</span></div>` : ""}${X2.map(ligne).join("")}</section>`;
    }).join("")}
      <p class="muted small">Pourcentage : réponses justes du premier coup, sur les deux derniers passages de chaque savoir-faire. 🟢 réussi : 80 % ou plus, aucun savoir-faire sous 60 % · 🟡 encore fragile : 60 % ou plus · 🔴 à retravailler : moins de 60 %. « À confirmer » : moins de ${PEU} réponses en tout. Les étoiles et les niveaux restent des récompenses de jeu, pas une évaluation.</p>` : `<p class="muted">L'évaluation apparaîtra ici après la première mission ou la première séance, compétence par compétence.</p>`}</div>`;
  }
  var CPT = { COMP, deExercice, etiquette, resultats, trier, pastilles, evaluer, evaluation, connue: (x) => Array.isArray(x) && !!COMP[x[0]] && !!x[1] };

  // moteur-missions/src/pedagogie/erreurs-langues.js
  function erreurs_langues_default(O) {
    const { X: X2 } = O;
    const mots = (s) => String(s).replace(/[.!?؟؛،,:«»]/g, " ").trim().split(/\s+/).filter(Boolean);
    const nues = (s) => String(s).replace(/[\u064B-\u0652]/g, "");
    const petit2 = (s) => String(s || "").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
    const remplir = (q, mot) => String(q).replace(/…|__/, mot).replace(/\s*(→|←).*$/, "").trim();
    const distance = (a, b) => {
      let L = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) {
        const M = [i];
        for (let j = 1; j <= b.length; j++) M[j] = Math.min(L[j] + 1, M[j - 1] + 1, L[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        L = M;
      }
      return L[b.length];
    };
    const VIDES = new Set("avec dans pour elle elles leur leurs mais plus tout tous cette sont quand comme avait était fait deux trois this that with have there they what على إلى كان كانت التي الذي لأنه لأنّه لأنها لأنّ".split(" "));
    const racine = (m) => {
      const s = nues(m).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^.'/, "");
      return /[\u0600-\u06FF]/.test(s) ? s.replace(/^(وال|بال|فال|كال|لل|ال|و|ف|ب|ل)(?=.{3})/, "").slice(0, 4) : s.slice(0, 5);
    };
    const cles = (s) => mots(s).filter((m) => nues(m).length > 2 && !VIDES.has(m.toLowerCase())).map(racine).filter((x) => x.length > 2);
    function preuve(histoire, it) {
      if (it.preuve) return it.preuve === 1 ? null : it.preuve;
      const P = histoire.replace(/^[«"]|[»"]$/g, "").split(/(?<=[.!?؟])\s+/), R = cles(it.a), Q = cles(it.q);
      const L = P.map((p) => {
        const K = new Set(cles(p));
        return { p, r: R.filter((x) => K.has(x)).length, q: Q.filter((x) => K.has(x)).length };
      }).filter((x) => x.r).sort((a, b) => b.r * 2 + b.q - a.r * 2 - a.q);
      return L.length ? L[0].p.replace(/[«»"]/g, "").trim() : null;
    }
    const lire = (g, it, ex) => {
      if (it.car) return null;
      if (/titre|عنوان/.test(it.q)) return { id: "lire-titre" };
      const p = it.preuve !== 1 && preuve(ex.histoire, it);
      return p ? { id: "lire", p } : { id: "lire-indices" };
    };
    const PRO = ["je", "tu", "il ou elle", "nous", "vous", "ils ou elles"];
    const FINS = [/(ais|ai|e|s|x)$/, /(ais|as|es|s|x)$/, /(ait|a|e|t|d)$/, /(ions|ons)$/, /(iez|ez|tes)$/, /(aient|ont|ent)$/];
    function conjugaison(g, it) {
      const { v, F: F2, i } = it.conj, a = F2[i], n = petit2(g).replace(/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )/, "");
      if (!n || n === a) return null;
      const qui = F2.map((f, k) => f === n ? PRO[k] : "").filter(Boolean);
      if (qui.length) return { id: "fr-personne", f: n, qui: qui.join(", "), p: PRO[i], a };
      if (n === v) return { id: "fr-infinitif-laisse", v, p: PRO[i], a };
      if (a.includes(" ")) {
        const [aux, part] = a.split(" ");
        if (n === part) return { id: "fr-auxiliaire", aux, a };
        if (n === `${aux} ${v}`) return { id: "fr-participe", part };
        if (n === aux) return { id: "fr-participe", part };
        return n.startsWith(aux + " ") && distance(n, a) < 3 ? { id: "fr-participe", part } : null;
      }
      if (i === 4 && /ez$/.test(n) && /tes$/.test(a)) return { id: "fr-special", a, p: PRO[i] };
      const fin = (FINS[i].exec(a) || [""])[0], rad = a.slice(0, a.length - fin.length);
      return fin && rad.length > 1 && n.startsWith(rad) ? { id: "fr-terminaison", p: PRO[i], fin, a } : null;
    }
    const TEST = { a: "avait", est: "était", ont: "avaient", sont: "étaient", et: "et puis", son: "mon", on: "il" };
    const homophone = (g, it) => {
      const a = Array.isArray(it.a) ? it.a[0] : it.a, n = petit2(g);
      return n !== a && (n in TEST || n === "à") ? { id: "fr-homophone", a, g: n, q: it.q } : null;
    };
    const estPluriel = (m) => /[sx]$/.test(m);
    function accord(g, a) {
      const G = mots(g), A2 = mots(a), k = A2.findIndex((m2, i) => G[i] !== m2);
      if (k < 0 || G.length !== A2.length) return null;
      const [m, n] = [G[k], A2[k]];
      return /aux$/.test(n) && !/aux$/.test(m) ? { id: "fr-pluriel-x", n } : estPluriel(m) !== estPluriel(n) ? { id: "fr-nombre", n, pl: estPluriel(n) } : { id: "fr-genre", n, m };
    }
    const MEME = /* @__PURE__ */ new Set(["grimper", "rempli", "saisir", "vieux", "brave", "lentement", "brûlant", "joyeux", "content", "vite", "remonter", "sage"]), OPPOSE = /* @__PURE__ */ new Set(["triste", "commencer", "lent", "réparer", "ignorer", "étroit", "dégoûtant"]);
    function sens2(g, it, ex) {
      const c2 = /contraire|≠/i.test(it.q) || /contraire/i.test(ex.consigne) && !/synonyme/i.test(ex.consigne), base = String(it.q).replace(/\*\*/g, "").replace(/^Le (contraire|synonyme) (de |d')/i, "").replace(/\s*[=≠:→].*$/, "").replace(/[«»]/g, "").trim();
      if (c2 && MEME.has(g)) return { id: "fr-sens", c: c2, g, base, vu: 1 };
      if (!c2 && OPPOSE.has(g)) return { id: "fr-sens", c: c2, g, base, vu: 1 };
      if (/^(dé|in|re|dés)(possible|faire|prudent|habiller|visible)$/.test(g) && !["refaire", "défaire"].includes(g)) return { id: "fr-prefixe", g, a: it.a };
      if (/^(re|r)(faire|habiller|coller)$/.test(g)) return { id: "fr-prefixe", g, a: it.a, re: 1 };
      return { id: "fr-sens", c: c2, g, base };
    }
    const famille = (g, it) => {
      const q = String(it.q);
      if (/pense à/.test(q)) {
        const m = /pense à (?:un |une )?([^)]+)/.exec(q)[1];
        return { id: "fr-muette", m, a: it.a, mot: q.split("…")[0] + it.a };
      }
      const base = q.split(/ → | : |,/)[0];
      return /intrus/.test(q) ? { id: "fr-intrus", g, a: it.a, base } : { id: "fr-famille", g, a: it.a, base };
    };
    const TEMPS_DE = (q) => /^(Hier|Autrefois|Ce matin)/.test(q) ? 0 : /^En ce moment/.test(q) ? 1 : 2, TEMPS = ["passé", "présent", "futur"];
    const DICO = { hello: "bonjour", blue: "bleu", red: "rouge", black: "noir", yellow: "jaune", sorry: "pardon", green: "vert", white: "blanc", brown: "marron", friday: "vendredi", saturday: "samedi", thursday: "jeudi", twenty: "vingt", two: "deux", five: "cinq", fourteen: "quatorze", twelve: "douze", eleven: "onze", ten: "dix", grey: "gris", orange: "orange", pink: "rose", "a bag": "un sac", "a desk": "un bureau", "a pen": "un stylo", "a pencil case": "une trousse", "a board": "un tableau", "a pupil": "un élève", "a cat": "un chat", "a duck": "un canard", "a frog": "une grenouille", "a cow": "une vache", "a house": "une maison", "a sheep": "un mouton", "a goat": "une chèvre", "a mouse": "une souris", grandmother: "la grand-mère", "a family": "une famille", shorts: "un short", "a cap": "une casquette", "a skirt": "une jupe", "a shirt": "une chemise", "a hand": "une main", "a jumper": "un pull", gloves: "des gants", "the living room": "le salon", "the garage": "le garage", "the door": "la porte", "the wall": "le mur", "a bath": "une baignoire", "a sofa": "un canapé", "i have lunch": "je déjeune à midi", "i go home": "je rentre à la maison", "i have dinner": "je dîne", "it's half past six": "il est six heures et demie", "it's six years": "ça fait six ans", "it's nine o'clock": "il est neuf heures", "it's half past ten": "il est dix heures et demie", "it's cloudy": "il y a des nuages", "it's snowing": "il neige", "it's hot": "il fait chaud", "it's rainy": "le temps est pluvieux", autumn: "l'automne", spring: "le printemps", swimsuit: "un maillot de bain", sunglasses: "des lunettes de soleil", umbrella: "un parapluie", coat: "un manteau", beach: "la plage", snow: "la neige", bed: "le lit", cold: "froid", hot: "chaud", summer: "l'été", winter: "l'hiver", window: "la fenêtre", weather: "le temps qu'il fait", kite: "un cerf-volant", fish: "un poisson", ball: "un ballon", cake: "un gâteau", balloon: "un ballon de baudruche", card: "une carte", swimming: "en train de nager", running: "en train de courir", riding: "en train de rouler (à vélo, à cheval)", reading: "en train de lire", sleeping: "en train de dormir", singing: "en train de chanter", eating: "en train de manger", playing: "en train de jouer", "his sister": "sa sœur", please: "s'il te plaît", "thank you": "merci", goodbye: "au revoir", monday: "lundi", tuesday: "mardi", wednesday: "mercredi", sunday: "dimanche", thirteen: "treize", fifteen: "quinze" };
    let dico = null;
    const dire = (w) => {
      if (!dico) {
        dico = Object.assign({}, DICO);
        TRIS.forEach((t2) => t2.MATIERES.filter((m) => m.id === "anglais").forEach((m) => m.notions.forEach((n) => n.niv.forEach((v) => (v.banque || []).forEach((it) => {
          const x = /^«?\s*([^«»:→]+?)\s*»?\s*(?::| se dit)\s*…$/.exec(it.q || "");
          if (x && it.opts) dico[petit2(it.a).replace(/[.!]$/, "")] = x[1];
        })))));
      }
      return dico[petit2(w).replace(/[.!]$/, "")];
    };
    const dans = (L, ...x) => x.every((y) => L.includes(y));
    function anglais(g, it, ex) {
      if (!it.q) return null;
      const a = Array.isArray(it.a) ? it.a[0] : it.a, q = it.q, G = petit2(g), A2 = petit2(a);
      if (ex.type === "text") {
        if (!G) return null;
        if (/→$/.test(q)) return petit2(g).replace(/[^a-z']/g, "") === petit2(a).replace(/[^a-z']/g, "") ? { id: "en-phrase", a } : null;
        if (G === A2) return { id: "en-majuscule", a };
        if (/ing$/.test(A2) && /\((\w+)\)/.test(q)) {
          const b = /\((\w+)\)/.exec(q)[1];
          if (G === b || G === b + "s") return { id: "en-ing", a };
          if (G === b + "ing") return { id: "en-ing-ecrit", a, b };
        }
        if (["in", "on", "under"].includes(G) && ["in", "on", "under"].includes(A2)) return { id: "en-place", a: A2, g: G };
        if (dans(["is", "are", "am"], G, A2)) return /There/.test(q) ? { id: "en-there", a } : { id: "en-be" };
        return dire(G) && G !== A2 ? { id: "en-mot", g: G, d: dire(G), a } : distance(G, A2) <= (A2.length > 4 ? 2 : 1) ? { id: "en-lettres", a } : null;
      }
      if (dans(["a", "an"], g, a)) return { id: "en-an", a };
      if (dans(["he's", "she's", "his", "her", "my name", "he"], G, A2)) return { id: "en-his", a };
      if (/^there/.test(A2)) return { id: "en-there", a };
      if (dans(["in", "on", "under", "at", "for"], G, A2)) return A2 === "at" || /Saturday/.test(q) ? { id: "en-heure", a } : A2 === "for" ? null : { id: "en-place", a: A2, g: G };
      if (/^(yes|no), i …/i.test(q.split("? ")[1] || "")) {
        const m = /(Do|Have|Can)\b/.exec(q);
        return m ? { id: "en-court", m: m[1] } : null;
      }
      if (/^(yes|no), …/i.test(q.split("? ")[1] || "")) return { id: "en-yesno", a, q };
      if (/got/.test(q)) return { id: "en-have", a };
      if (dans(["can", "can't"], G, A2)) return { id: "en-can-sens", a };
      if (/\bcan …/.test(q)) return { id: "en-can", a };
      if (/^(do|does|don't|doesn't)$/.test(A2)) return { id: "en-do", a };
      if (/^(am|is|are)$/.test(A2)) return { id: "en-be" };
      if (/ing[.?]?$/.test(A2) && !/^it/.test(A2) && !/\w{2,}ing$/.test(G)) return { id: "en-ing", a: mots(a).pop() };
      if (/^(he|she|they|i)('s|'re|'m)? /.test(A2) && /ing/.test(A2)) return { id: "en-ing", a: mots(a).pop() };
      if (A2 === G + "s" || A2 === G + "es" || G === A2 + "s" || G === A2 + "es" || dans(["have", "has", "having"], G, A2) || G === A2.replace(/e?s$/, "") + "ing" || G === A2.replace(/e$/, "") + "ing" || G === A2.replace(/e?s$/, "").replace(/(.)$/, "$1$1") + "ing") return { id: "en-s", a, s: /s$/.test(A2) };
      if (/^(it's|they're)/.test(A2) && /^(it's|they're|i'm)/.test(G) && /pen|book/.test(A2)) return { id: "en-pluriel", a };
      if (mots(G).slice().sort().join() === mots(A2).slice().sort().join() || /^an blue/.test(G)) return { id: "en-ordre", a };
      const d = dire(g);
      return d ? { id: "en-mot", g, d, a } : null;
    }
    const cas = (m) => {
      const L = String(m).match(/[\u064B-\u0650]/g);
      return L ? { "ُ": "raf3", "ٌ": "raf3", "َ": "nasb", "ً": "nasb", "ِ": "jarr", "ٍ": "jarr" }[L[L.length - 1]] : "";
    };
    const NOMCAS = { raf3: "مرفوع : آخره ضمّة ُ أو ٌ", nasb: "منصوب : آخره فتحة َ أو ً" };
    function irab(g, a, id, roles) {
      const G = mots(g), A2 = mots(a);
      for (let k = 0; k < A2.length; k++) if (G[k] !== A2[k] && nues(G[k] || "").replace(/ا$/, "") === nues(A2[k]).replace(/ا$/, "")) return { id, m: A2[k], role: roles[k - (A2.length - 2)] || roles[0], c: cas(A2[k]) };
      return null;
    }
    const TAMAM = { "هذا": "مفرد مذكّر", "هذه": "مفرد مؤنّث", "هذان": "مثنّى مذكّر", "هاتان": "مثنّى مؤنّث", "هؤلاء": "جمع", "الذي": "مفرد مذكّر", "التي": "مفرد مؤنّث", "اللّذان": "مثنّى مذكّر", "اللّتان": "مثنّى مؤنّث", "الذين": "جمع مذكّر", "اللّاتي": "جمع مؤنّث" };
    const ism = (g, it) => TAMAM[g] && TAMAM[it.a] ? { id: "ar-ism", g, dg: TAMAM[g], a: it.a, da: TAMAM[it.a] } : null;
    const ROLE = { "الفعل": "ما هو العمل؟", "الفاعل": "من قام بالعمل؟", "المفعول به": "على من أو على ماذا وقع العمل؟" };
    const role = (g, it) => {
      const W = mots(it.q.split(".")[0]), k = W.indexOf(g), cherche = (/(المفعول به|الفاعل|الفعل) هو/.exec(it.q) || [])[1];
      return k < 0 || !cherche ? null : { id: "ar-dawr", g, r: k === 0 ? "الفعل" : k === 1 ? "الفاعل" : W[2] === g ? "المفعول به" : "", cherche, a: it.a };
    };
    const FINS_AMR = [[/وا$/, "أنتم"], [/نَ$/, "أنتنّ"], [/ي$/, "أنتِ"], [/[اآ]$/, "أنتما"], [/ْ$/, "أنتَ"]], quiAmr = (f) => (FINS_AMR.find(([x]) => x.test(f)) || [])[1];
    const FIN_MADI = { "أنا": "تُ", "أنتَ": "تَ", "أنتِ": "تِ", "هو": "َ", "هي": "تْ", "نحن": "نا" };
    const RABIT = { "قبل أن": "الحدث الذي بعدها يأتي في ما بعد", "بعد أن": "الحدث الذي بعدها وقع أوّلًا", "عندما": "في اللّحظة التي وقع فيها شيء", "بينما": "حدثان في نفس الوقت" };
    const SUAL = { "أين": "المكان", "متى": "الزّمان", "كم": "العدد", "من": "الشّخص", "ماذا": "الشّيء أو العمل", "لماذا": "السّبب (لأنّ)", "كيف": "الحال والطّريقة" };
    const NASIKH = { "إنّ": "للتّأكيد", "كأنّ": "للتّشبيه", "لعلّ": "للرّجاء", "لكنّ": "لتصحيح الفكرة السّابقة", "كان": "للحديث عن الماضي", "كانت": "للحديث عن الماضي" };
    const accordKhabar = (a) => {
      const n = nues(a);
      return /ان$/.test(n) ? "مثنّى" : /ات$/.test(n) ? "جمع مؤنّث" : /ون$|سعداء/.test(n) ? "جمع مذكّر" : /ة$/.test(n) ? "مفرد مؤنّث" : "مفرد مذكّر";
    };
    const marbuta = (g, a) => /ات$/.test(nues(a)) ? { id: "ar-ta", a, t: "جمع" } : /[ةـ]/.test(a.slice(-1)) || /ة$/.test(a) ? /ات$/.test(nues(g)) ? { id: "ar-ta", a, t: "مفرد" } : { id: "ar-ta", a, t: "ة" } : { id: "ar-ta", a, t: /^(بيت|صوت)$/.test(a) ? "أصل" : "فعل" };
    const A = (nom2, conseil2, ar) => ({ nom: nom2, conseil: conseil2, ar, matiere: "arabe" }), F = (nom2, conseil2, fr) => ({ nom: nom2, conseil: conseil2, fr, matiere: "francais" }), E = (nom2, conseil2, fr) => ({ nom: nom2, conseil: conseil2, fr, matiere: "anglais" });
    const CAT2 = {
      /* ---------- lecture ---------- */
      lire: { nom: "Retrouver la réponse dans le texte", conseil: "Ne donnez pas la réponse : demandez « où est-ce écrit ? » et faites-lui poser le doigt sur la phrase.", matiere: "lecture", fr: (v) => `Je relis cette phrase du texte : « ${v.p} »`, ar: (v) => `أعيد قراءة هذه الجملة من النّصّ : «${v.p}»` },
      "lire-indices": { nom: "Comprendre ce que le texte ne dit pas", conseil: "Demandez : qu'est-ce qui te fait dire ça ? Une réponse vaut si un mot du texte la soutient.", matiere: "lecture", fr: () => "La réponse n'est pas écrite telle quelle. Je cherche ce que le personnage fait ou dit, puis je me demande pourquoi.", ar: () => "الجواب غير مكتوب كما هو. أبحث عمّا تفعله الشّخصيّة أو تقوله، ثمّ أسأل : لماذا؟" },
      "lire-titre": { nom: "Choisir un titre", conseil: "Faites-lui raconter l'histoire en une phrase : le titre est tout près.", matiere: "lecture", fr: () => "Un bon titre parle de toute l'histoire, pas d'un petit détail. Je la raconte en une phrase, puis je choisis.", ar: () => "العنوان الجيّد يتحدّث عن الحكاية كلّها، لا عن تفصيل صغير. أحكيها في جملة واحدة، ثمّ أختار." },
      /* ---------- français ---------- */
      "fr-personne": F("Terminaison d'un autre pronom", "Faites-lui conjuguer le verbe à voix haute avec tous les pronoms, en écrivant la fin de chacun.", (v) => `« ${v.f} » va avec **${v.qui}**. Ici, c'est **${v.p}** : ${v.a}.`),
      "fr-infinitif-laisse": F("Verbe laissé à l'infinitif", "Rappelez que l'infinitif est le nom du verbe : dans la phrase, il change avec le pronom.", (v) => `« ${v.v} », c'est le nom du verbe. Avec **${v.p}**, il change : ${v.a}.`),
      "fr-terminaison": F("Fin du verbe", "Le début du verbe est bon. Affichez les six terminaisons du temps travaillé près du bureau.", (v) => `Le début du verbe est bon ! Je regarde la fin : avec **${v.p}**, c'est **-${v.fin}**.`),
      "fr-special": F("Verbes spéciaux avec « vous »", "Trois verbes seulement : vous êtes, vous faites, vous dites. À chanter ensemble.", (v) => `Trois verbes sont spéciaux avec **vous** : vous êtes, vous faites, vous dites. Ici : **${v.a}**.`),
      "fr-auxiliaire": F("Passé composé écrit en un seul mot", "Faites-lui compter : au passé composé, il y a toujours deux mots (j'ai mangé).", (v) => `Au passé composé, il y a deux mots. Il manque le petit mot devant : **${v.aux}**.`),
      "fr-participe": F("Participe passé", "Le truc : remplacer par « vendre » ou « vendu ». J'ai vendu, donc mangé avec -é.", (v) => `Le deuxième mot est le participe passé : **${v.part}**. Le truc : si je peux dire « vendu », j'écris -é, pas -er.`),
      "fr-homophone": F("Petits mots qui se ressemblent (a/à, et/est, son/sont, on/ont)", "Un seul geste à chaque fois : essayer le mot magique (avait, était, étaient, avaient, mon, il) dans la phrase.", (v) => v.a === "à" ? `J'essaie avec « avait » : « ${remplir(v.q, "**avait**")} » Ça ne va pas, donc j'écris **à**, avec l'accent.` : `J'essaie avec « ${TEST[v.a]} » : « ${remplir(v.q, `**${TEST[v.a]}**`)} » Ça va bien, donc j'écris **${v.a}**.`),
      "fr-ponct": F("Point, point d'interrogation, point d'exclamation", "Lisez la phrase à voix haute avec le ton : la voix monte pour une question.", (v) => ({ ".": "La phrase raconte simplement quelque chose : elle finit par un point.", "?": "La phrase pose une question, on attend une réponse : elle finit par **?**", "!": "La phrase montre une émotion ou un ordre fort : elle finit par **!**" })[v.a]),
      "fr-bords": F("Majuscule au début, point à la fin", "Après chaque phrase écrite, @il vérifie deux endroits seulement : le début et la fin.", () => "Je vérifie les deux bouts : une **majuscule** au début, un **point** à la fin."),
      "fr-ordre": F("Ordre des mots dans la phrase", "Faites-lui lire la phrase tout haut : l'oreille repère ce qui cloche.", () => "Je lis la phrase tout haut. Les mots doivent être dans un ordre qui a du sens : qui ? fait quoi ?"),
      "fr-verbe": F("Trouver le verbe", "Le jeu du temps : hier, aujourd'hui, demain. Le mot qui change est le verbe.", (v) => `Je change le temps : hier, demain. Le mot qui change, c'est le verbe. « ${v.g} » ne change pas.`),
      "fr-infinitif": F("Trouver l'infinitif", "Demandez : « il est en train de… ? » La réponse est l'infinitif.", (v) => `Je dis « il est en train de… » : le mot qui vient est l'infinitif, le nom du verbe : **${v.a}**.`),
      "fr-sujet": F("Trouver le sujet", "Posez toujours la même question : qui est-ce qui… ? La réponse est le sujet.", (v) => `Je pose la question « Qui est-ce qui… ? » avec le verbe. La réponse est le sujet : **${v.a}**.`),
      "fr-pronom": F("Remplacer par il, elle, ils, elles", "Deux questions à poser : fille ou garçon ? un seul ou plusieurs ? Un garçon dans le groupe, et c'est « ils ».", (v) => ({ Il: "Un seul, masculin : **il**.", Elle: "Une seule, féminin : **elle**.", Ils: "Plusieurs, avec au moins un masculin : **ils**.", Elles: "Plusieurs, seulement du féminin : **elles**." })[v.a]),
      "fr-accord-sujet": F("Accord du verbe avec son sujet", "Faites-lui remplacer le sujet par un pronom avant d'écrire la fin du verbe.", (v) => `Je cherche qui fait l'action, puis je le remplace par un pronom : ${v.p}. Le verbe s'accorde : **${v.a}**.`),
      "fr-nom-propre": F("Nom commun ou nom propre", "Le nom propre est le nom unique de quelqu'un ou d'un lieu : il garde sa majuscule partout.", (v) => v.c ? `« ${v.w} » est le nom d'une personne ou d'un lieu précis : nom propre, avec une majuscule.` : `Il existe beaucoup de choses qu'on appelle « ${v.w} » : c'est un nom commun.`),
      "fr-determinant": F("Choix du déterminant", "Faites-lui dire le nom avec un ou une, puis se demander : un seul ou plusieurs ?", (v) => `Je regarde le nom : masculin ou féminin ? un seul ou plusieurs ? Ici, il faut **${v.a}**.`),
      "fr-nature": F("Nom, verbe ou déterminant", "Trois tests rapides : « une ___ » pour le nom, « il est en train de ___ » pour le verbe, « ___ chat(s) » pour le déterminant.", (v) => [`Je peux dire « un » ou « une » devant « ${v.w} » : c'est un nom.`, `Je peux dire « en train de ${v.w} » : c'est un verbe.`, `« ${v.w} » se place devant un nom (${v.w} chat${v.w === "une" ? "te" : "s"}) : c'est un déterminant.`][v.c]),
      "fr-alphabet": F("Ordre alphabétique", "Même première lettre ? On compare la deuxième, puis la troisième, en récitant l'alphabet.", () => "Je compare la première lettre. Si c'est la même, je compare la deuxième, puis la troisième."),
      "fr-dico": F("Chercher un mot dans le dictionnaire", "Le dictionnaire range un verbe à l'infinitif et un nom ou un adjectif au masculin singulier.", (v) => `Dans le dictionnaire, un verbe est à l'infinitif, un nom ou un adjectif est au singulier : **${v.a}**.`),
      "fr-genre": F("Accord au féminin ou au masculin", "Faites-lui trouver d'abord le nom, le « capitaine » : c'est lui qui décide.", (v) => `Je cherche le nom et je dis un ou une devant. Les autres mots le suivent : **${v.n}**.`),
      "fr-nombre": F("Accord au pluriel", "Faites-lui surligner le petit mot qui annonce le nombre : des, les, mes, deux.", (v) => v.pl ? `Il y en a plusieurs : j'ajoute la marque du pluriel, **${v.n}**.` : `Il n'y en a qu'un : pas de marque du pluriel, **${v.n}**.`),
      "fr-pluriel-x": F("Pluriels en -aux et -eaux", "Deux familles à retenir : un cheval, des chevaux ; un gâteau, des gâteaux.", (v) => `Au pluriel, les noms en -al font souvent -aux, et ceux en -eau prennent un x : **${v.n}**.`),
      "fr-famille": F("Mots de la même famille", "Deux conditions à la fois : un morceau commun et une idée commune.", (v) => `Je cherche un morceau commun **et** une idée commune. « ${v.a} » parle bien de « ${v.base} » ; « ${v.g} », non.`),
      "fr-intrus": F("Trouver l'intrus d'une famille de mots", "Demandez pour chaque mot : est-ce qu'il parle de la même chose ?", (v) => `« ${v.g} » parle bien de « ${v.base} » : il est de la famille. L'intrus, « ${v.a} », lui ressemble, mais son idée est différente.`),
      "fr-muette": F("Lettre muette à la fin d'un mot", "Le truc : chercher un mot de la famille où la lettre s'entend.", (v) => `Dans « ${v.m} », j'entends **${v.a}**. Je l'écris aussi à la fin : « ${v.mot} ».`),
      "fr-sens": F("Synonyme ou contraire", "Faites-lui redire la consigne avant de répondre : même sens, ou sens opposé ?", (v) => v.c ? v.vu ? `« ${v.g} » veut dire presque la même chose que « ${v.base} ». Ici, je cherche l'inverse.` : `Je cherche l'inverse de « ${v.base} ». Je dis : ce n'est pas ${/er$|re$|ir$/.test(v.base) ? "" : ""}« ${v.base} », c'est…` : v.vu ? `« ${v.g} » veut dire l'inverse de « ${v.base} ». Ici, je cherche le même sens.` : `Je remplace « ${v.base} » dans une phrase : le sens doit rester le même.`),
      "fr-prefixe": F("Début du mot : in-, im-, dé-, re-", "Fabriquez des mots en jouant : dé-coller, re-coller, im-possible. Lesquels existent ?", (v) => v.re ? `**re-** veut dire « encore une fois ». Pour dire l'inverse, ici : **${v.a}**.` : `Je dis le mot tout haut : « ${v.g} » ne se dit pas. Ici, on dit **${v.a}**.`),
      "fr-temps": F("Reconnaître passé, présent, futur", "Associez un geste à chaque temps : derrière moi, ici, devant moi.", (v) => v.mot ? `« ${v.w} » annonce le ${v.t}.` : `Je mets hier, maintenant ou demain devant. Ce qui va bien ici, c'est « ${["hier", "maintenant", "demain"][v.c]} » : ${v.t}.`),
      "fr-complement": F("Où ? Quand ? Quoi ?", "Posez la question juste après le verbe : il mange quoi ? il dort où ? il part quand ?", () => "Je pose la question après le verbe. **Où ?** donne le lieu, **quand ?** donne le moment, **quoi ?** donne la chose."),
      /* ---------- anglais ---------- */
      "en-mot": E("Mot confondu avec un autre", "Deux cartes à retourner, le mot et le dessin : on ne garde que les deux mots confondus, une minute par jour.", (v) => `« ${v.g} », c'est « ${v.d} ». Ici, on veut **${v.a}**.`),
      "en-lettres": E("Presque le bon mot, orthographe", "Le mot est connu. Il l'épelle en le regardant, puis sans le regarder.", (v) => `J'y suis presque ! J'épelle le mot : ${v.a.split("").join("-")}.`),
      "en-majuscule": E("Majuscule oubliée", "En anglais : majuscule aux mois, aux jours, et au mot « I ».", (v) => `En anglais, les mois et les jours prennent une majuscule : **${v.a}**.`),
      "en-phrase": E("Majuscule, espaces et point dans une phrase", "@Il relit en touchant chaque mot : un espace entre deux mots, une majuscule au début, un point à la fin.", (v) => `Je sépare les mots avec des espaces, je mets une majuscule au début, et la ponctuation à la fin : ${v.a}`),
      "en-be": E("am, is ou are", "À réciter comme une comptine : I am, you are, he is, she is, it is, we are, they are.", () => "Je récite : I **am**, you **are**, he, she, it **is**, we **are**, they **are**."),
      "en-have": E("have got ou has got", "Une seule règle : has avec he, she, it (ou un prénom).", () => "**Has** avec he, she, it ou un prénom. **Have** avec I, you, we, they."),
      "en-do": E("do, does, don't, doesn't", "Does va avec he et she ; do avec tous les autres.", (v) => `Avec I, you, we, they : **do**, **don't**. Avec he, she ou un prénom : **does**, **doesn't**. Ici : **${v.a}**.`),
      "en-s": E("Le -s de he et she", "Faites-lui dire « he, she, it : un s » avant d'écrire le verbe.", (v) => v.s ? `Avec he, she ou un prénom, le verbe prend un **s** : **${v.a}**.` : `Avec I, you, we, they, le verbe ne prend pas de s : **${v.a}**.`),
      "en-ing": E("Le présent en -ing", "Pour « en train de », il faut deux morceaux : am, is ou are, puis le verbe avec -ing.", (v) => `« En train de » demande deux morceaux : am, is ou are, **et** le verbe en **-ing** : **${v.a}**.`),
      "en-ing-ecrit": E("Écrire un verbe en -ing", "Deux cas à retenir : run double son n (running), dance perd son e (dancing).", (v) => v.b.endsWith("e") ? `Le e de « ${v.b} » s'en va avant -ing : **${v.a}**.` : `La dernière lettre de « ${v.b} » se double avant -ing : **${v.a}**.`),
      "en-can": E("Le verbe après can", "Après can, le verbe reste tout nu : pas de s, pas de -ing.", (v) => `Après **can**, le verbe ne change jamais : pas de s, pas de -ing. **${v.a}**.`),
      "en-can-sens": E("can ou can't", "Faites-lui répondre par le geste : pouce levé, can ; pouce baissé, can't.", () => "**Can** : il peut le faire. **Can't** : il ne peut pas. Je relis la phrase : est-ce vrai ?"),
      "en-an": E("a ou an", "On écoute le début du mot suivant : une voyelle, et on dit an.", (v) => v.a === "an" ? "Le mot qui suit commence par une voyelle (a, e, i, o, u) : **an**." : "Le mot qui suit commence par une consonne : **a**."),
      "en-ordre": E("Place de la couleur", "En anglais, la couleur vient avant la chose : a red ball.", (v) => `En anglais, la couleur se place **avant** le nom : **${v.a}**.`),
      "en-his": E("Garçon ou fille : he, his, she, her", "Reprenez avec des photos de famille : he pour lui, she pour elle.", () => "Pour un garçon ou un homme : **he, he's, his**. Pour une fille ou une femme : **she, she's, her**."),
      "en-there": E("There is ou there are", "@Il compte avant de parler : un seul, there is ; plusieurs, there are.", () => "Je compte : un seul, **there is** (there's). Plusieurs, **there are**."),
      "en-place": E("in, on, under", "Avec une boîte et un jouet : dans, sur, sous. @Il place, vous dites, puis on échange.", (v) => `**In** : dans. **On** : sur. **Under** : sous. J'ai mis « ${v.g} », je relis la phrase : il faut **${v.a}**.`),
      "en-heure": E("at pour l'heure, on pour le jour", "Deux exemples suffisent : at eight o'clock, on Saturday.", () => "**At** avec une heure (at nine o'clock), **on** avec un jour (on Saturday)."),
      "en-pluriel": E("It's ou They're", "Montrez un stylo, puis trois : it's a pen, they're pens.", () => "Une seule chose : **It's a** pen. Plusieurs choses : **They're** pens, avec un s et sans « a »."),
      "en-court": E("Réponse courte", "La réponse reprend le premier mot de la question.", (v) => `La réponse courte reprend le premier mot de la question : **${v.m}** you…? Yes, I **${v.m.toLowerCase()}**. No, I **${{ Do: "don't", Have: "haven't", Can: "can't" }[v.m]}**.`),
      "en-yesno": E("Yes, it is ou No, it isn't", "Oui va avec is, non va avec isn't : faites-lui hocher la tête en répondant.", (v) => /Yes/.test(v.q) ? "Je réponds **yes** : la phrase reste positive, Yes, it **is**." : "Je réponds **no** : il faut la négation, No, it **isn't**."),
      /* ---------- arabe ---------- */
      "ar-pronom": A("Terminaison d'un autre pronom", "Faites-lui conjuguer à voix haute avec chaque pronom, en montrant la personne du doigt : moi, toi, lui, elle, nous.", (v) => `«${v.f}» تُقال مع «${v.qui}».${v.sujet ? ` «${v.sujet}» أعوّضها بـ«${v.p}» : ` : ` ومع «${v.p}» أقول : `}«${v.a}».`),
      "ar-damir": A("Retrouver le pronom d'après la fin du verbe", "Couvrez le début du verbe : la fin suffit pour savoir qui agit.", (v) => `آخر الفعل يدلّ على الضّمير. مع «${v.g}» أقول : «${v.f}». أنظر إلى آخر «${v.v}».`),
      "ar-malik": A("À qui est-ce ? Fin du nom", "Jouez avec les objets de la maison : mon livre, ton livre, son livre, en montrant la personne.", (v) => `«${v.f}» لـ«${v.qui}». وأنا أبحث عن شيء لـ«${v.p}» : «${v.a}».`),
      "ar-kol-jumla": A("Changer tous les mots de la phrase, pas seulement le verbe", "@Il met un point sous chaque mot qui parle de la personne : le verbe, et aussi le nom.", (v) => v.t === "اسم" ? `غيّرت الفعل، أحسنت. بقي آخر الاسم : «${v.m}».` : v.t === "فعل" ? `غيّرت الاسم، أحسنت. بقي آخر الفعل : «${v.m}».` : `أنتبه إلى الشّخص المطلوب : «${v.a}».`),
      "ar-tamma": A("Phrase complète ou incomplète", "Lisez la phrase et arrêtez-vous : attend-on encore quelque chose ?", (v) => v.a === "تامّة" ? "فهمت المعنى كاملًا، ولا أنتظر كلمة أخرى : الجملة تامّة." : "توقّفت الجملة قبل أن أفهم كلّ شيء : أسأل «ماذا؟» أو «أين؟» ولا أجد الجواب. الجملة ناقصة."),
      "ar-iqra": A("Mot qui ne va pas dans la phrase", "Faites-lui relire toute la phrase à voix haute avec le mot choisi.", (v) => `أقرأ الجملة كاملةً بصوت عالٍ : «${v.s}». هل لها معنى؟ الكلمة المناسبة هي «${v.a}».`),
      "ar-nawe": A("Phrase verbale ou nominale", "Une seule chose à regarder : le premier mot. Verbe, ou nom ?", (v) => v.c === 0 ? `أوّل كلمة هي «${v.m}»، وهي فعل : الجملة فعليّة.` : `أوّل كلمة هي «${v.m}»، وهي اسم : الجملة اسميّة.`),
      "ar-tahwil": A("Transformer phrase verbale et nominale", "On échange la place du nom et du verbe, et on garde l'accord fille ou garçon.", (v) => `أبدّل المكان : إذا بدأت الجملة بفعل، أبدأ الآن بالاسم، والعكس. والفعل يوافق الاسم : «${v.a}»`),
      "ar-marbuta": A("ة séparée ou ـة attachée", "Une petite liste à connaître : après د ذ ر ز و ا, rien ne s'attache.", (v) => `الحرف الأخير هو «${v.l}». ${v.a === "ة" ? "هذا الحرف لا يتّصل بما بعده : أكتب ة منفصلة." : "هذا الحرف يتّصل بما بعده : أكتب ـة متّصلة."}`),
      "ar-ta": A("ت ou ة en fin de mot", "Le truc : s'arrêter sur le mot. Si on entend « h », c'est ة ; si on entend « t », c'est ت.", (v) => ({ "ة": `أقف على آخر الاسم فأسمع «ه» : أكتب ة بنقطتين، «${v.a}».`, "فعل": `هذا فعل : في آخر الفعل أكتب دائمًا ت مفتوحة، «${v.a}».`, "جمع": `هنّ كثيرات : جمع المؤنّث ينتهي بـ«ات»، «${v.a}».`, "مفرد": `واحدة فقط : أكتب ة، «${v.a}». و«ات» للجمع.`, "أصل": `أقف على آخر الكلمة فأسمع «ت» : أكتب ت مفتوحة، «${v.a}».` })[v.t]),
      "ar-madd": A("Voyelle longue", "Étirez le mot en le disant : ba-a-ab. Ce qu'on étire s'écrit avec ا, و ou ي ; ce qui est court ne s'écrit pas.", (v) => v.trop ? `أنطق الكلمة ببطء : «${v.a}». الصّوت هنا قصير، فلا أكتب له حرف مدّ.` : `أنطق الكلمة ببطء وأمدّ الصّوت : «${v.a}». الصّوت الطّويل يُكتب بـ ا أو و أو ي.`),
      "ar-madd-nawe": A("Quelle voyelle longue ?", "Trois gestes : bouche ouverte (آ), bouche ronde (أو), sourire (إي).", (v) => `أنطق «${v.w}» ببطء : أسمع صوتًا طويلًا «${["آ", "أو", "إي"][v.c]}»، إذن المدّ ${["بالألف", "بالواو", "بالياء"][v.c]}.`),
      "ar-dawr": A("Verbe, sujet ou complément", "Toujours les deux mêmes questions : qui l'a fait ? sur quoi ?", (v) => `${v.r ? `«${v.g}» هو ${v.r}. ` : ""}وأنا أبحث عن ${v.cherche}. أسأل : ${ROLE[v.cherche]} «${v.a}».`),
      "ar-ism": A("Masculin, féminin, duel ou pluriel (هذا، الذي…)", "Avec des objets et des photos : un, deux, plusieurs ; garçon, fille.", (v) => `«${v.g}» : ${v.dg}. و«${v.a}» : ${v.da}. أنظر إلى الاسم : مذكّر أم مؤنّث؟ واحد، اثنان أم كثير؟`),
      "ar-alif": A("Lettre qu'on entend et qu'on n'écrit pas", "Quelques mots à photographier avec les yeux : هذا، هذه، ذلك، هكذا، لكن، هؤلاء. Un par jour sur une ardoise.", (v) => `في هذه الكلمة ألف أسمعها ولا أكتبها : «${v.a}». أحفظ صورتها.`),
      "ar-rasm": A("Mot à connaître par cœur", "Regarder, cacher, écrire, vérifier : une minute par mot.", (v) => `أنظر إلى الكلمة جيّدًا، أغطّيها، ثمّ أكتبها : «${v.a}».`),
      "ar-lam": A("Un lâm ou deux (الذي، اللّذان)", "الذي، التي، الذين : un seul lâm. Le duel et اللّاتي en ont deux.", (v) => `الذي، التي، الذين : لام واحدة. اللّذان، اللّتان، اللّاتي : لامان. هنا : «${v.a}».`),
      "ar-rabit": A("Avant, après, pendant", "Mimez les deux actions : laquelle en premier ? Puis on choisit le mot.", (v) => `«${v.a}» : ${RABIT[v.a]}. ${RABIT[v.g] ? `و«${v.g}» : ${RABIT[v.g]}.` : ""}`),
      "ar-mubtada": A("Trouver le sujet ou l'information de la phrase nominale", "Deux questions : de quoi je parle ? qu'est-ce que j'en dis ?", (v) => v.r ? `أسأل : عمّن أو عمّاذا أتحدّث؟ عن «${v.a}» : هذا هو المبتدأ، وهو في البداية.` : `أسأل : ماذا أقول عن «${v.m}»؟ إنّه «${v.a}» : هذا هو الخبر.`),
      "ar-khabar": A("Accord de l'information avec le sujet", "Faites-lui compter et regarder : un, deux ou plusieurs ? garçon ou fille ?", (v) => v.m === "الأزهار" ? "الأزهار جمع لأشياء، لا لأشخاص : أصفها كأنّها مفرد مؤنّث، «جميلة»." : `الخبر يتبع المبتدأ : «${v.m}» ${v.t}، إذن «${v.a}».`),
      "ar-irab-ism": A("Voyelles finales de la phrase nominale", "Sans rien devant, le sujet et l'information portent tous les deux la damma.", (v) => `«${v.m}» ${v.role}. في الجملة الاسميّة، المبتدأ والخبر كلاهما مرفوع : آخرهما ضمّة.`),
      "ar-irab-kana": A("Voyelles finales après كان", "Après كان, c'est la fin de la phrase qui change (fatha). Le début garde sa damma.", (v) => `بعد كان وأخواتها : المبتدأ يبقى مرفوعًا، والخبر يصبح منصوبًا. «${v.m}» هو ${v.role}.`),
      "ar-irab-inna": A("Voyelles finales après إنّ", "Après إنّ, c'est l'inverse de كان : le début change (fatha), la fin garde sa damma.", (v) => `بعد إنّ وأخواتها : المبتدأ يصبح منصوبًا، والخبر يبقى مرفوعًا. «${v.m}» هو ${v.role}.`),
      "ar-irab-fi3l": A("Voyelle finale du sujet et du complément", "Celui qui agit porte la damma, ce qui reçoit l'action porte la fatha.", (v) => `«${v.m}» هو ${v.role}، و${v.role} ${NOMCAS[v.c]}.`),
      "ar-kana-inna": A("كان ou إنّ", "Regardez la fin des mots : fatha sur le premier, c'est إنّ ; fatha sur le dernier, c'est كان.", (v) => v.a === "إنّ" ? "أنظر إلى الشّكل : المبتدأ آخره فتحة، والخبر آخره ضمّة. هذا عمل «إنّ»." : "أنظر إلى الشّكل : المبتدأ آخره ضمّة، والخبر آخره فتحة. هذا عمل «كان»."),
      "ar-kana-jins": A("كان ou كانت", "Garçon ou fille ? Le petit tâ s'ajoute pour le féminin.", (v) => v.a === "كانت" ? "الاسم الذي بعدها مؤنّث : أضيف التّاء، «كانت»." : "الاسم الذي بعدها مذكّر : «كان»، بدون تاء."),
      "ar-nasikh": A("Sens de إنّ، كأنّ، لعلّ، لكنّ", "Un exemple court pour chacun : كأنّ compare, لعلّ espère, إنّ insiste.", (v) => `«${v.a}» ${NASIKH[v.a]}، و«${v.g}» ${NASIKH[v.g]}.`),
      "ar-nahy": A("Interdire : لا + verbe", "On part de la forme en « ta- » et on enlève le ن de la fin : تلعبون, لا تلعبوا.", (v) => v.t === "نون" ? `بعد «لا» النّاهية أحذف النّون : «${v.a}»` : v.t === "أمر" ? `بعد «لا» لا أستعمل فعل الأمر، بل المضارع الذي يبدأ بالتّاء : «${v.a}»` : `أخاطب شخصًا أمامي : الفعل يبدأ بالتّاء لا بالياء، «${v.a}»`),
      "ar-ithbat": A("Affirmer, nier, demander", "Trois indices : un mot de question et ؟ ; un mot de négation لا، لم، ما ; sinon on affirme.", (v) => ["لا أرى أداة نفي ولا أداة استفهام : الجملة تخبرني بشيء، فهي إثبات.", "أرى «لم» أو «ما» أو «لا» : الجملة تقول إنّ الشّيء لم يقع، فهي نفي.", "أرى أداة سؤال وعلامة ؟ : الجملة استفهام."][v.c]),
      "ar-sual": A("Choisir le mot de la question", "Partez de la réponse : un lieu, c'est أين ; un moment, متى ; un nombre, كم.", (v) => `أبدأ من الجواب : هو يدلّ على ${SUAL[v.a]}، إذن أسأل بـ«${v.a}». و«${v.g}» تسأل عن ${SUAL[v.g]}.`),
      "ar-nafy": A("Choisir لا، لم ou لن", "لا pour maintenant, لم pour hier, لن pour demain. Un geste pour chaque temps aide beaucoup.", (v) => `«لم» مع المضارع لنفي ما مضى، و«لا» لنفي الحاضر، و«لن» لنفي المستقبل : «${v.a}»`),
      "ar-lil": A("لـ devant الـ", "لـ et الـ se rencontrent : le alif disparaît, il reste للـ.", (v) => /^لل/.test(v.a) ? `عندما تدخل «لـ» على «الـ»، تختفي الألف : «${v.a}».` : `«عزيز» ليس فيه «الـ» : أضيف لامًا واحدة فقط، «${v.a}».`),
      "ar-hamza": A("Hamza au début du verbe", "On met « و » devant : si le « a » disparaît (واستمع), pas de hamza ; s'il s'entend encore (وأكل), hamza.", (v) => /^أ/.test(v.a) ? `أضع «و» قبل الكلمة : «و${v.a}». ما زلت أسمع الهمزة، إذن أكتب أ.` : `أضع «و» قبل الكلمة : «و${v.a}». لا أسمع الهمزة، إذن أكتب ا بدون همزة.`)
    };
    const typo = (g, a) => nues(g).includes("ا") && !nues(a).includes("ا") || /^ه[اٰ]/.test(g) || /^ذا/.test(g) || /^لا/.test(g);
    const rasm = (g, it) => TAMAM[g] && TAMAM[it.a] ? ism(g, it) : /^ال?ل/.test(nues(it.a)) && /^(ا?ل)/.test(nues(g).replace(/^أ/, "ا")) && !/^لك|^لا/.test(nues(it.a)) ? { id: "ar-lam", a: it.a } : typo(g, it.a) && /^(هذا|هذه|هذان|هؤلاء|ذلك|هكذا|لكنّ|لكن)$/.test(it.a) ? { id: "ar-alif", a: it.a } : { id: "ar-rasm", a: it.a };
    const madd = (g, it) => ({ id: "ar-madd", a: it.a, trop: nues(g).length > nues(it.a).length });
    const IRAB_ISM = ["المبتدأ", "الخبر"];
    const DET2 = {
      /* français */
      "f1-phrase": (g, it, ex) => ex.niv === 1 || it.opts.includes("?") ? { id: "fr-ponct", a: it.a } : mots(petit2(g)).join() === mots(petit2(it.a)).join() ? { id: "fr-bords" } : { id: "fr-ordre" },
      "f1-verbe": (g, it, ex) => /→/.test(it.q) && ex.type === "choice" && ex.niv === 1 ? { id: "fr-verbe", g } : { id: "fr-infinitif", a: Array.isArray(it.a) ? it.a[0] : it.a },
      "f1-sujet": (g, it, ex) => it.opts.includes("Ils") ? { id: "fr-pronom", a: it.a } : ex.niv === 1 ? { id: "fr-sujet", a: it.a } : { id: "fr-accord-sujet", a: it.a, p: /ons$/.test(it.a) ? "nous" : /(ent|ont)$/.test(it.a) ? "ils ou elles" : /s$/.test(it.a) ? "tu" : "il ou elle" },
      "f1-nom": (g, it, ex) => ex.type === "choice" ? { id: "fr-determinant", a: it.a } : ex.cats.length === 2 ? { id: "fr-nom-propre", w: it.w, c: it.c } : { id: "fr-nature", w: it.w, c: it.c },
      "f1-alphabet": (g, it) => /comprendre/.test(it.q) ? { id: "fr-dico", a: it.a } : { id: "fr-alphabet" },
      "f1-homophones": homophone,
      "f-homophones": homophone,
      "f3-homophones": homophone,
      "f-gn": (g, it, ex) => {
        const e = accord(g, it.a);
        return e && ex.type === "repair" && e.id === "fr-genre" && mots(it.s).length !== mots(g).length ? null : e;
      },
      "f-familles": famille,
      "f-synonymes": sens2,
      "f3-mots": (g, it, ex) => /intrus/.test(it.q) ? famille(g, it) : ex.niv === 1 ? sens2(g, it, ex) : /^Le contraire/.test(it.q) ? { id: "fr-prefixe", g, a: it.a } : null,
      "f3-temps": (g, it, ex) => ex.type === "classify" ? { id: "fr-temps", w: it.w, c: it.c, t: TEMPS[it.c], mot: ex.niv === 1 } : { id: "fr-temps", mot: 1, w: it.q.split(/[,…]/)[0].trim(), t: TEMPS[TEMPS_DE(it.q)] },
      "f3-complements": () => ({ id: "fr-complement" }),
      /* arabe */
      "a1-madi": (g, it) => {
        if (!FIN_MADI[g]) return null;
        const v = mots(it.q.replace("…", ""))[0], f = FIN_MADI[it.a];
        return v.endsWith(f) ? { id: "ar-damir", g, v, f: v.slice(0, -f.length) + FIN_MADI[g] } : null;
      },
      "a1-mukhatab": (g, it) => {
        const [v, n] = mots(it.a), [w, m] = mots(g);
        return { id: "ar-kol-jumla", a: it.a, t: v === w ? "اسم" : n === m ? "فعل" : "", m: v === w ? n : v };
      },
      "a1-jumla": (g, it) => it.opts.includes("تامّة") ? { id: "ar-tamma", a: it.a } : { id: "ar-iqra", s: remplir(it.q, g).replace(/\.$/, ""), a: it.a },
      "a1-nawaa": (g, it, ex) => ex.type === "classify" ? { id: "ar-nawe", c: it.c, m: mots(it.w)[0] } : { id: "ar-tahwil", a: it.a },
      "a1-marbuta": (g, it) => /^(ة|ـ+ة)$/.test(it.a) ? { id: "ar-marbuta", a: it.a, l: it.q.replace(/[…\s]/g, "").slice(-1) === "ّ" ? it.q.replace(/[…\sّ]/g, "").slice(-1) : it.q.replace(/[…\s]/g, "").slice(-1) } : marbuta(g, it.a),
      "a1-madd": (g, it, ex) => ex.type === "classify" ? { id: "ar-madd-nawe", w: it.w, c: it.c } : ex.niv === 2 ? madd(g, it) : null,
      "a-filiya": role,
      "a-ichara": (g, it, ex) => ex.niv === 3 ? rasm(g, it) : ism(g, it),
      "a-mawsoul": (g, it, ex) => ex.niv === 3 ? rasm(g, it) : ism(g, it),
      "a3-rasm": (g, it, ex) => ex.niv === 1 ? rasm(g, it) : ex.niv === 2 ? { id: "ar-lil", a: it.a } : { id: "ar-hamza", a: it.a },
      "a-ta": (g, it, ex) => ex.type === "classify" ? { id: "ar-ta", a: it.w, t: ["فعل", "ة", "جمع"][it.c] } : it.a === "ة" ? { id: "ar-ta", a: it.q.replace("…", "ة"), t: "ة" } : it.a === "ت" ? { id: "ar-ta", a: mots(it.q)[0].replace("…", "ت"), t: "فعل" } : marbuta(g, it.a),
      "a-rawabit": (g, it) => RABIT[it.a] ? { id: "ar-rabit", a: it.a, g } : null,
      "a3-mubtada": (g, it, ex) => ex.niv === 1 ? { id: "ar-mubtada", a: it.a, r: /المبتدأ هو/.test(it.q), m: mots(it.q)[0] } : ex.niv === 2 ? { id: "ar-khabar", a: it.a, m: mots(it.q)[0], t: accordKhabar(it.a) } : irab(g, it.a, "ar-irab-ism", ["هو المبتدأ", "هو الخبر"]),
      "a3-kana": (g, it, ex) => ex.niv === 1 ? { id: "ar-kana-jins", a: it.a } : ex.niv === 2 ? { id: "ar-irab-kana", m: it.a, role: "الخبر" } : mots(g)[0] !== mots(it.a)[0] && nues(mots(g).slice(1).join()) === nues(mots(it.a).slice(1).join()) && mots(g).slice(1).join() === mots(it.a).slice(1).join() ? { id: "ar-kana-jins", a: /ت$/.test(mots(it.a)[0]) ? "كانت" : "كان" } : irab(mots(g).slice(1).join(" "), mots(it.a).slice(1).join(" "), "ar-irab-kana", IRAB_ISM),
      "a3-inna": (g, it, ex) => ex.niv === 1 ? { id: "ar-irab-inna", m: it.a, role: "المبتدأ" } : ex.niv === 2 ? { id: "ar-kana-inna", a: it.a } : { id: "ar-nasikh", a: it.a, g },
      "a3-amr": (g, it) => quiAmr(g) && quiAmr(it.a) ? { id: "ar-pronom", f: g, qui: quiAmr(g), p: quiAmr(it.a), a: it.a } : null,
      "a3-nahy": (g, it) => ({ id: "ar-nahy", a: it.a, t: /لا ا/.test(g) ? "أمر" : /لا ي/.test(g) ? "ياء" : "نون" }),
      "a3-istifham": (g, it, ex) => ex.type === "classify" ? { id: "ar-ithbat", c: it.c } : SUAL[it.a] ? { id: "ar-sual", a: it.a, g } : { id: "ar-nafy", a: it.a },
      "a3-irab": (g, it, ex) => ex.niv === 1 ? { id: "ar-irab-fi3l", m: it.a, role: "الفاعل", c: "raf3" } : ex.niv === 2 ? { id: "ar-irab-fi3l", m: it.a, role: "المفعول به", c: "nasb" } : { id: "ar-irab-fi3l", m: (/«(.+?)»/.exec(it.q) || [])[1], role: it.a === "فاعل" ? "الفاعل" : "المفعول به", c: it.a === "فاعل" ? "raf3" : "nasb" },
      /* toute question d'anglais, de conjugaison ou sur une histoire */
      "*en": anglais,
      "*conj": conjugaison,
      "*lire": lire
    };
    const c = (q, a, ...f) => ({ q, a, opts: [a, ...f] }), C3 = (v, F2, i) => ({ q: "…", a: [F2[i]], conj: { v, F: F2, i } }), t = (q, ...a) => ({ q, a });
    const PR = ["joue", "joues", "joue", "jouons", "jouez", "jouent"], PF = ["fais", "fais", "fait", "faisons", "faites", "font"], PC = ["ai mangé", "as mangé", "a mangé", "avons mangé", "avez mangé", "ont mangé"], IM = ["jouais", "jouais", "jouait", "jouions", "jouiez", "jouaient"];
    const EX = (type, niv, plus) => Object.assign({ type, niv, consigne: "", items: [] }, plus), ch2 = (n) => EX("choice", n), HIST = { histoire: "Aziz ouvre la porte. Le chat gris dort sous le lit." };
    const CAS2 = [
      ["*conj", C3("jouer", PR, 5), "joue", "fr-personne"],
      ["*conj", C3("jouer", PR, 3), "jouer", "fr-infinitif-laisse"],
      ["*conj", C3("faire", PF, 4), "faisez", "fr-special"],
      ["*conj", C3("jouer", IM, 3), "jouons", "fr-terminaison"],
      ["*conj", C3("manger", PC, 0), "mangé", "fr-auxiliaire"],
      ["*conj", C3("manger", PC, 0), "j'ai manger", "fr-participe"],
      ["*conj", C3("jouer", PR, 0), "nage", null],
      ["f-homophones", c("Baya … un livre.", "a", "à"), "à", "fr-homophone"],
      ["f1-homophones", t("Du pain __ du beurre.", "et"), "est", "fr-homophone"],
      ["f3-homophones", t("Il met __ manteau.", "son"), "zon", null],
      ["f1-phrase", c("Où vas-tu …", "?", ".", "!"), ".", "fr-ponct", ch2(1)],
      ["f1-phrase", c("…", "Il pleut.", "il pleut", "Pleut il."), "il pleut", "fr-bords", ch2(2)],
      ["f1-phrase", c("…", "Il pleut.", "il pleut", "Pleut il."), "Pleut il.", "fr-ordre", ch2(2)],
      ["f1-verbe", c("Le chat dort. → …", "dort", "chat"), "chat", "fr-verbe", ch2(1)],
      ["f1-verbe", c("Il finit. → …", "finir", "fini"), "fini", "fr-infinitif", ch2(2)],
      ["f1-sujet", c("Le facteur apporte une lettre. → …", "Le facteur", "une lettre"), "une lettre", "fr-sujet", ch2(1)],
      ["f1-sujet", c("Les chats dorment. → …", "Ils", "Elles"), "Elles", "fr-pronom", ch2(2)],
      ["f1-sujet", c("Les enfants … dehors.", "jouent", "joue"), "joue", "fr-accord-sujet", ch2(3)],
      ["f1-nom", c("… maison", "La", "Le"), "Le", "fr-determinant", ch2(2)],
      ["f1-nom", { w: "Tunis", c: 1 }, 0, "fr-nom-propre", EX("classify", 1, { cats: ["a", "b"] })],
      ["f1-nom", { w: "courir", c: 1 }, 0, "fr-nature", EX("classify", 3, { cats: ["a", "b", "c"] })],
      ["f1-alphabet", c("« Piano » se trouve entre …", "phare et pied", "pain et peur"), "pain et peur", "fr-alphabet"],
      ["f1-alphabet", c("Pour comprendre « chevaux », je cherche …", "cheval", "chevaux"), "chevaux", "fr-dico"],
      ["f-gn", c("une … maison", "petite", "petit"), "petit", "fr-genre"],
      ["f-gn", c("des ballons …", "ronds", "rond"), "rond", "fr-nombre"],
      ["f-gn", c("…", "des chevaux blancs", "des chevals blancs"), "des chevals blancs", "fr-pluriel-x"],
      ["f-familles", c("dent → …", "dentiste", "danse"), "danse", "fr-famille"],
      ["f-familles", c("terre : l'intrus est …", "terrible", "terrain"), "terrain", "fr-intrus"],
      ["f-familles", c("gran… (pense à grandir)", "d", "t"), "t", "fr-muette"],
      ["f-synonymes", c("monter ≠ …", "descendre", "grimper"), "grimper", "fr-sens"],
      ["f-synonymes", c("Le **contraire** de possible : …", "impossible", "dépossible"), "dépossible", "fr-prefixe"],
      ["f3-temps", { w: "hier", c: 0 }, 1, "fr-temps", EX("classify", 1)],
      ["f3-complements", c("Nous partons « demain ». → …", "Quand ?", "Où ?"), "Où ?", "fr-complement"],
      ["*lire", c("Où dort le chat ? …", "sous le lit", "dehors"), "dehors", "lire", HIST],
      ["*lire", c("Le meilleur titre : …", "Le chat", "La pluie"), "La pluie", "lire-titre", HIST],
      ["*lire", c("Comment est-il ? …", "calme", "fâché"), "fâché", "lire-indices", HIST],
      ["*en", c("un oiseau : …", "a bird", "a cow"), "a cow", "en-mot"],
      ["*en", t("8 : __", "eight"), "eigth", "en-lettres", EX("text", 3)],
      ["*en", t("mars = __", "March"), "march", "en-majuscule", EX("text", 3)],
      ["*en", t("ilikeapples →", "I like apples."), "i like apples", "en-phrase", EX("text", 3)],
      ["*en", t("He's (run) __ fast.", "running"), "runing", "en-ing-ecrit", EX("text", 3)],
      ["*en", c("They … running.", "are", "is"), "is", "en-be"],
      ["*en", c("Baya … got a cat.", "has", "have"), "have", "en-have"],
      ["*en", c("I … like fish.", "don't", "doesn't"), "doesn't", "en-do"],
      ["*en", c("Baya … bananas.", "likes", "like"), "like", "en-s"],
      ["*en", c("🏃 He's …", "running", "run"), "run", "en-ing"],
      ["*en", c("He can …", "swim", "swims"), "swims", "en-can"],
      ["*en", c("A fish … swim.", "can", "can't"), "can't", "en-can-sens"],
      ["*en", c("It's … apple.", "an", "a"), "a", "en-an"],
      ["*en", c("« un stylo bleu » : …", "a blue pen", "a pen blue"), "a pen blue", "en-ordre"],
      ["*en", c("This is my mother. … nice.", "She's", "He's"), "He's", "en-his"],
      ["*en", c("… two cats.", "There are", "There's"), "There's", "en-there"],
      ["*en", c("The cat is … the table.", "under", "on"), "on", "en-place"],
      ["*en", c("School starts … nine o'clock.", "at", "on"), "on", "en-heure"],
      ["*en", c("What are these? …", "They're books.", "It's books."), "It's books.", "en-pluriel"],
      ["*en", c("Do you like milk? Yes, I …", "do", "like"), "like", "en-court"],
      ["*en", c("Is it a bag? No, …", "it isn't.", "it is."), "it is.", "en-yesno"],
      ["a1-madi", c("… كتبتُ رسالة", "أنا", "هي"), "هي", "ar-damir"],
      ["a1-mukhatab", c("زرتُ صديقي. (أنتَ) ← …", "زرتَ صديقكَ.", "زرتَ صديقي."), "زرتَ صديقي.", "ar-kol-jumla"],
      ["a1-jumla", c("«ذهبت أمّي إلى» …", "ناقصة", "تامّة"), "تامّة", "ar-tamma"],
      ["a1-jumla", c("شربت بيّة …", "الماء", "فوق"), "فوق", "ar-iqra"],
      ["a1-nawaa", { w: "نام القطّ", c: 0 }, 1, "ar-nawe", EX("classify", 1)],
      ["a1-nawaa", c("نام الطّفل. ← …", "الطّفل نام.", "الطّفل."), "الطّفل.", "ar-tahwil", ch2(3)],
      ["a1-marbuta", c("شجر…", "ة", "ـــة"), "ـــة", "ar-marbuta"],
      ["a1-marbuta", c("أكلت …", "تفّاحة", "تفّاحت"), "تفّاحت", "ar-ta"],
      ["a1-madd", c("أغلقت …", "الباب", "البب"), "البب", "ar-madd", ch2(2)],
      ["a1-madd", { w: "سوق", c: 1 }, 0, "ar-madd-nawe", EX("classify", 1)],
      ["a-filiya", c("أكل القطّ السّمكة. المفعول به هو : …", "السّمكة", "القطّ"), "القطّ", "ar-dawr"],
      ["a-ichara", c("… وردة", "هذه", "هذا"), "هذا", "ar-ism", ch2(1)],
      ["a-ichara", c("… صديقي", "هذا", "هاذا"), "هاذا", "ar-alif", ch2(3)],
      ["a-ichara", c("… صديقي", "هذا", "هذى"), "هذى", "ar-rasm", ch2(3)],
      ["a-mawsoul", c("الكتاب …", "الذي", "اللّذي"), "اللّذي", "ar-lam", ch2(3)],
      ["a-rawabit", c("غسلت يديّ … آكل", "قبل أن", "بعد أن"), "بعد أن", "ar-rabit"],
      ["a3-mubtada", c("البحر هادئ. المبتدأ هو : …", "البحر", "هادئ"), "هادئ", "ar-mubtada", ch2(1)],
      ["a3-mubtada", c("الولدان …", "نشيطان", "نشيط"), "نشيط", "ar-khabar", ch2(2)],
      ["a3-mubtada", c("…", "البابُ مغلقٌ.", "البابُ مغلقًا."), "البابُ مغلقًا.", "ar-irab-ism", ch2(3)],
      ["a3-kana", c("… السّماء", "كانت", "كان"), "كان", "ar-kana-jins", ch2(1)],
      ["a3-kana", c("…", "كان الجوُّ جميلًا.", "كان الجوُّ جميلٌ."), "كان الجوُّ جميلٌ.", "ar-irab-kana", ch2(3)],
      ["a3-inna", c("إنّ … مفيدٌ.", "الكتابَ", "الكتابُ"), "الكتابُ", "ar-irab-inna", ch2(1)],
      ["a3-inna", c("… الجوَّ جميلٌ", "إنّ", "كان"), "كان", "ar-kana-inna", ch2(2)],
      ["a3-inna", c("… المريضَ يشفى", "لعلّ", "كأنّ"), "كأنّ", "ar-nasikh", ch2(3)],
      ["a3-amr", c("يا أولاد، …", "اغسلوا", "اغسلْ"), "اغسلْ", "ar-pronom"],
      ["a3-nahy", c("ارموا. ← …", "لا ترموا.", "لا ترمون."), "لا ترمون.", "ar-nahy"],
      ["a3-istifham", { w: "لم يرجع", c: 1 }, 0, "ar-ithbat", EX("classify", 1)],
      ["a3-istifham", c("… تسكن؟", "أين", "متى"), "متى", "ar-sual"],
      ["a3-istifham", c("سأسافر. ← …", "لن أسافر.", "لم أسافر."), "لم أسافر.", "ar-nafy"],
      ["a3-irab", c("كتب … الدّرسَ.", "التّلميذُ", "التّلميذَ"), "التّلميذَ", "ar-irab-fi3l", ch2(1)],
      ["a3-rasm", c("لـ + الولد = …", "للولد", "لالولد"), "لالولد", "ar-lil", ch2(2)],
      ["a3-rasm", c("…", "استمع", "أستمع"), "أستمع", "ar-hamza", ch2(3)]
    ];
    const SANS_CAS = { "ar-malik": { f: "كتابه", qui: "هو", p: "هي", a: "كتابها" } };
    return { CAT: CAT2, DET: DET2, CAS: CAS2, SANS_CAS };
  }

  // moteur-missions/src/pedagogie/erreurs-maths.js
  function erreurs_maths_default(O) {
    const { X: X2, operation: operation2 } = O;
    const nombres = (s) => (String(s || "").match(/\d+/g) || []).map(Number);
    const P10 = [10, 100, 1e3, 1e4];
    const U = { "كم": ["L", 1e5], "هم": ["L", 1e4], "دكم": ["L", 1e3], "م": ["L", 100], "دسم": ["L", 10], "صم": ["L", 1], "هل": ["C", 1e4], "دكل": ["C", 1e3], "ل": ["C", 100], "دسل": ["C", 10], "صل": ["C", 1], "د": ["M", 1e3], "مي": ["M", 1] };
    const LONG = { "نصف متر": [1, 2, "م"], "نصف دسم": [1, 2, "دسم"], "نصف كيلومتر": [1, 2, "كم"], "نصف دينار": [1, 2, "د"], "ربع متر": [1, 4, "م"] };
    const suiteU = (f) => Object.keys(U).filter((u) => U[u][0] === f);
    const cran = (a, b) => {
      const S2 = suiteU(U[a][0]), i = S2.indexOf(a), j = S2.indexOf(b);
      return S2.slice(Math.min(i, j), Math.max(i, j) + 1);
    };
    function quantites(q, cible) {
      let s = q.replace(/[{}]/g, "");
      const L = [];
      Object.keys(LONG).forEach((k) => {
        if (s.includes(k)) {
          const [a, b, u] = LONG[k];
          s = s.replace(k, " ");
          if (U[u][0] === U[cible][0]) L.push({ n: a, div: b, u, f: U[u][1] / U[cible][1], demi: k });
        }
      });
      s.replace(/(\d+)\s*(دكم|دسم|دكل|دسل|كم|هم|صم|هل|صل|مي|م|ل|د)(?![\u0620-\u06FF])( ونصف)?/g, (m, n, u, dem) => {
        if (U[u][0] === U[cible][0]) {
          L.push({ n: +n, div: 1, u, f: U[u][1] / U[cible][1] });
          if (dem) L.push({ n: 1, div: 2, u, f: U[u][1] / U[cible][1], demi: "نصف" });
        }
        return m;
      });
      return L;
    }
    const val = (t) => t.n * t.f / t.div;
    const conv = (t, cible) => t.f >= 1 ? [t.u, cible, t.f] : [cible, t.u, 1 / t.f];
    const idU = (t, cible) => {
      const [G, P, f] = conv(t, cible);
      return U[G][0] === "M" ? { id: "mon-1000", n: t.f > 1 ? t.n : 1, demi: !!t.demi } : { id: "mes-rang", G, P, f, S: cran(G, P) };
    };
    function mesures(g, it) {
      const cible = it.suffix;
      if (!U[cible]) return null;
      const T2 = quantites(it.q, cible);
      if (!T2.length) return null;
      const som = T2.reduce((s, t) => s + val(t), 0);
      if (som === it.a) {
        if (T2.length === 1) {
          const t = T2[0];
          if (t.demi) return t.f !== 1 && [t.f, t.f / t.div * 10, t.f / t.div / 10].includes(g) ? { id: "mes-demi", t: t.demi, n: t.f, u: cible, a: it.a } : null;
          return P10.some((k) => g * k === it.a || g === it.a * k) || g === t.n ? idU(t, cible) : null;
        }
        const colle = T2.find((x) => x.f !== 1);
        if (colle && T2.length > 1 && String(g) === T2.map((t) => t.n).join("")) return { id: "mes-mele", n: colle.n, u: colle.u, c: cible, v: val(colle) };
        for (const t of T2) {
          const r = som - val(t);
          if (t.f !== 1 && !t.demi && g === r + t.n) return { id: "mes-mele", n: t.n, u: t.u, c: cible, v: val(t) };
          if (t.f !== 1 && P10.some((k) => g === r + val(t) * k || g === r + val(t) / k)) return t.demi ? { id: "mes-demi", t: t.demi, n: t.f, u: cible, a: val(t) } : idU(t, cible);
          if (g === r && r) return { id: "mes-oubli", n: t.demi || t.n, u: t.demi ? "" : t.u, v: val(t), c: cible };
        }
        if (colle && g === T2.reduce((s, t) => s + t.n, 0)) {
          const t = colle;
          return { id: "mes-mele", n: t.n, u: t.u, c: cible, v: val(t) };
        }
        return T2.length === 2 ? sansSigne(operation2(Math.max(val(T2[0]), val(T2[1])), "+", Math.min(val(T2[0]), val(T2[1])), g), "+") : null;
      }
      if (T2.length === 2) {
        const [x, y] = val(T2[0]) > val(T2[1]) ? T2 : [T2[1], T2[0]];
        if (val(x) - val(y) !== it.a) return null;
        if (x.f !== 1 && P10.some((k) => g === val(x) / k - val(y) || g === val(x) * k - val(y))) return idU(x, cible);
        return complement(val(y), val(x), g) || sansSigne(operation2(val(x), "-", val(y), g), "-");
      }
      return null;
    }
    function complement(a, c, g) {
      const vrai = c - a;
      if (!(c % 100 === 0) || ![10, 100, 110, 1e3, 1100, 1110].includes(g - vrai)) return null;
      const pas = a % 100 ? 100 : 1e3, e = Math.ceil(a / pas) * pas;
      return { id: "complement", a, g, c, etape: e > a && e < c ? e : 0 };
    }
    const rendu = (g, it) => {
      const p = nombres(it.q)[0], c = p + it.a;
      return c === 1e3 || c === 5e3 ? g === p ? { id: "pb-donnee", g } : complement(p, c, g) || operation2(c, "-", p, g) : null;
    };
    const faire = { "+": (x, y) => x + y, "-": (x, y) => Math.abs(x - y), "×": (x, y) => x * y };
    const enonce = (ex, it) => nombres(ex.consigne).length > 1 || ex.kind === "defi" && nombres(it.q).length > 1 && /[\u0620-\u06FF]{3}/.test(it.q);
    const sansSigne = (e, op) => !e ? null : e.id === "signe" ? { id: "pb-operation", op } : e.id === "compense" ? null : e;
    function probleme(g, it, ex, ans) {
      const k = (ex.items || []).indexOf(it), N2 = [...new Set(nombres(String(ex.consigne || "").replace(/[①-⑳]/g, "")).concat(nombres(it.q.replace(/[①-⑳]/g, ""))))].filter((n) => n > 0), R = (ex.items || []).slice(0, Math.max(k, 0)).filter((x) => typeof x.a === "number");
      if (N2.length + R.length < 2) return null;
      const V2 = R.map((x) => x.a), autre = (ex.items || []).find((x) => x !== it && x.a === g && x.a !== it.a);
      let e = null;
      const pool = V2.slice().reverse().concat(N2), chercher = () => {
        for (const x of pool) for (const op of ["-", "+", "×"]) for (const y of pool) if ((x !== y || op === "+") && x >= y && faire[op](x, y) === it.a && y > (op === "×" ? 1 : 0)) return [x, op, y];
        return null;
      };
      const [L, l] = N2.length > 1 ? N2 : [0, 0], per = N2.flatMap((x) => N2.map((y) => [x, y])).find(([x, y]) => x > y && 2 * (x + y) === it.a);
      if (per) {
        const p = contour(g, it.a, per);
        if (p) return p;
      }
      e = chercher();
      if (e) {
        const [x, op, y] = e;
        if (ans && R.length) for (const z of [x, y]) {
          const j = V2.indexOf(z), d = j >= 0 ? O.nombre(ans[j]) : null;
          if (d != null && d !== z && faire[op](z === x ? d : x, z === y ? d : y) === g) return { id: "pb-suite" };
        }
        if (autre) return { id: "pb-etape", q: autre.q };
        for (const o of ["+", "-", "×"]) if (o !== op && y > 1 && faire[o](x, y) === g) return { id: "pb-operation", op };
        if (N2.includes(g)) return { id: "pb-donnee", g };
        return (op === "-" ? complement(y, x, g) : null) || (op !== "×" || y < 10 || x < 10 ? sansSigne(operation2(x, op, y, g), op) : P10.some((p) => g * p === it.a || g === it.a * p) ? { id: "zeros" } : null);
      }
      return autre ? { id: "pb-etape", q: autre.q } : N2.includes(g) ? { id: "pb-donnee", g } : null;
    }
    const contour = (g, a, [L, l]) => g === L + l ? { id: "per-demi", L, l } : g === 2 * L + l || g === L + 2 * l ? { id: "per-oubli" } : g === L * l ? { id: "per-aire" } : null;
    const carre = (g, c) => g === 2 * c || g === 3 * c ? { id: "per-oubli" } : g === c * c && c !== 4 ? { id: "per-aire" } : g === c + 4 ? { id: "per-fois", n: 4, c } : operation2(c, "×", 4, g);
    function perimetre(g, it) {
      const N2 = nombres(it.q), F = nombres((String(it.fig || "").match(/>(\d+)</g) || []).join()), M = /مربّع/.test(it.q) && !/مستطيل/.test(it.q);
      let m;
      if (F.length === 2 && !N2.length) return M ? carre(g, F[0]) : contour(g, it.a, [Math.max(...F), Math.min(...F)]);
      if (/دسم/.test(it.q)) {
        const v = [N2[0] * 10, N2[1], N2[2]];
        return g === N2[0] + N2[1] + N2[2] ? { id: "mes-mele", n: N2[0], u: "دسم", c: "صم", v: v[0] } : v.some((x) => g === it.a - x) ? { id: "per-oubli" } : null;
      }
      if (/طول الضّلع$|طول الضّلع \{|طول الضّلع /.test(it.q) && N2.length === 1) {
        const n = N2[0] / it.a;
        return [N2[0] / 2, N2[0] - n, N2[0] * n].includes(g) ? { id: "per-cote", n, p: N2[0] } : null;
      }
      if (/محيط مستطيل/.test(it.q)) {
        const [p, L] = N2;
        return g === p - L ? { id: "per-retour", p, L } : g === p / 2 ? { id: "per-retour", p, L } : null;
      }
      if (/محيط مثلّث/.test(it.q)) {
        const [p, x, y] = N2;
        return g === x + y || g === p - x || g === p - y ? { id: "per-manque", p, x, y } : operation2(p, "-", x + y, g);
      }
      if (/متساوية/.test(it.q) && N2.length === 2) {
        const [n, c] = N2;
        return g === n + c ? { id: "per-fois", n, c } : [n - 1, n + 1].some((k) => g === k * c) ? { id: "per-oubli" } : operation2(c, "×", n, g);
      }
      if (/دورتين/.test(it.q)) {
        const [L, l] = N2;
        return g === it.a / 2 ? { id: "per-tours" } : contour(g, it.a / 2, [L, l]) || contour(g / 2, it.a / 2, [L, l]);
      }
      if (/باب/.test(it.q)) {
        const [L, l, b] = N2, p = 2 * (L + l);
        return g === p ? { id: "per-porte", b } : g === p + b ? { id: "per-porte", b } : contour(g, p, [L, l]) || contour(g + b, p, [L, l]);
      }
      if (M && N2.length === 1) return carre(g, N2[0]);
      if (/مستطيل/.test(it.q) && N2.length === 2) return contour(g, it.a, N2);
      if (N2.length > 2 && N2.reduce((s, x) => s + x, 0) === it.a) return N2.some((x) => g === it.a - x) ? { id: "per-oubli" } : [1, 2, 10, 20].includes(Math.abs(g - it.a)) ? { id: "calcul", i: Math.abs(g - it.a) < 10 ? 0 : 1 } : null;
      return null;
    }
    const CHOIX_POLY = { "مثلّث": ["ثلاثة", 3], "رباعيّ أضلاع": ["أربعة", 4], "خماسيّ أضلاع": ["خمسة", 5], "سداسيّ أضلاع": ["ستّة", 6] };
    const OPS = { "+": "أجمع : كلمات «في الجملة» و«معًا» و«أصبح معه» تدلّ على الجمع.", "-": "أطرح : «كم بقي؟» و«كم ينقص؟» و«ما الفرق؟» و«المال المُرجَع» تدلّ على الطّرح.", "×": "أضرب : نفس العدد يتكرّر عدّة مرّات (ثمن الواحد، وعدد الأشياء)." };
    const CAT2 = {
      "mes-rang": { nom: "Nombre de crans entre deux unités", conseil: "Faites-lui dire la suite des unités en montrant les marches (m, dm, cm) : une marche, c'est × 10 ; deux marches, × 100.", ar: (v) => `أعدّ الدّرجات بين الوحدتين : ${v.S.join(" ← ")}. كلّ درجة تساوي 10 مرّات، إذن 1 ${v.G} = {${v.f}} ${v.P}.` },
      "mes-demi": { nom: "Moitié d'une unité", conseil: "Montrez-le sur un mètre ruban : le mètre entier, puis plié en deux. Combien de centimètres ?", ar: (v) => v.t === "نصف" ? `الوحدة الكاملة تساوي {${v.n}} ${v.u}، ونصفها {${v.a}} ${v.u}.` : `الوحدة الكاملة تساوي {${v.n}} ${v.u}. إذن ${v.t} = {${v.a}} ${v.u}.` },
      "mes-mele": { nom: "Unités différentes additionnées", conseil: "Avant tout calcul, @il écrit la même unité partout. On n'ajoute pas des mètres et des centimètres, comme on n'ajoute pas des dinars et des millimes.", ar: (v) => `أحوّل قبل أن أجمع : {${v.n}} ${v.u} = {${v.v}} ${v.c}.` },
      "mes-oubli": { nom: "Une partie de la mesure oubliée", conseil: "Faites-lui barrer chaque nombre de la question une fois qu'il l'a utilisé : @il voit ce qui reste.", ar: (v) => `بقي جزء لم أحسبه : ${typeof v.n === "number" ? `{${v.n}}` : v.n} ${v.u}${v.v !== v.n ? `، أي {${v.v}} ${v.c}` : ""}.` },
      "mon-1000": { nom: "Dinar et millimes", conseil: "Jouez à la marchande : 1 dinar, c'est 10 pièces de 100 millimes, donc 1 000 millimes. Faites-lui compter les zéros.", ar: (v) => v.demi ? "دينار كامل = {1000} مي، ونصف دينار = {500} مي." : `1 د = {1000} مي : ثلاثة أصفار.${v.n > 1 ? ` إذن {${v.n}} د = {${v.n * 1e3}} مي.` : ""}` },
      "mon-piece": { nom: "Le moins de pièces possible", conseil: "Avec de vraies pièces : @il commence toujours par la plus grande qui ne dépasse pas le prix.", ar: (v) => `أبدأ بأكبر قطعة : ${v.L.map(([n, p]) => `${n} من {${p}}`).join("، ثمّ ")}.` },
      "mon-valeur": { nom: "Compter les pièces au lieu de leur valeur", conseil: "Faites-lui écrire la valeur sous chaque groupe de pièces avant d'additionner.", ar: () => "لا أعدّ القطع فقط : أحسب قيمة كلّ مجموعة، ثمّ أجمع القيم." },
      "pb-etape": { nom: "Réponse à une autre question du problème", conseil: "Avant de calculer, faites-lui redire la question avec ses mots : qu'est-ce qu'on cherche ici ?", ar: (v) => `هذا العدد جواب سؤال آخر : «${v.q.replace(/[؟:]\s*$/, "")}». أعيد قراءة هذا السّؤال.` },
      "pb-suite": { nom: "Bon raisonnement, avec un nombre à reprendre avant", conseil: "Le raisonnement est bon ! Seule l'étape d'avant est à recalculer. Dites-le lui, c'est important.", ar: () => "طريقتي صحيحة 👍 أصلح جواب الخطوة السّابقة، ثمّ أعيد نفس الحساب." },
      "pb-operation": { nom: "Choix de l'opération dans un problème", conseil: "Faites-lui jouer la scène avec des objets : est-ce qu'on ajoute, est-ce qu'on enlève, est-ce qu'on répète le même nombre ?", ar: (v) => OPS[v.op] },
      "pb-donnee": { nom: "Un nombre de l'énoncé donné comme réponse", conseil: "Faites-lui surligner ce qu'on sait dans une couleur, et ce qu'on cherche dans une autre.", ar: (v) => `{${v.g}} مكتوب في المسألة : هو معطى أستعمله في الحساب، وليس الجواب.` },
      "geo-couple": { nom: "Lettre et chiffre échangés sur le quadrillage", conseil: "Répétez l'ordre avec le geste : d'abord je glisse le doigt en bas pour la lettre, ensuite je monte pour le chiffre.", ar: () => "الحرف أوّلًا : أنزل من النّقطة إلى الأسفل لأقرأه. ثمّ أذهب إلى الجانب لأقرأ الرّقم." },
      "geo-voisin": { nom: "Nœud voisin sur le quadrillage", conseil: "Faites-lui suivre la ligne du doigt, du point jusqu'au bord, sans changer de ligne.", ar: () => "أتبع الخطّ بإصبعي من النّقطة إلى الحافة، دون أن أنتقل إلى خطّ مجاور." },
      "geo-fleche": { nom: "Sens des flèches", conseil: "Faites-lui dire chaque flèche à voix haute en bougeant le doigt : à droite, en haut.", ar: () => `أقول كلّ سهم بصوت عالٍ وأحرّك إصبعي : ${X2("→")} إلى اليمين، ${X2("←")} إلى اليسار، ${X2("↑")} إلى الأعلى، ${X2("↓")} إلى الأسفل.` },
      "geo-depart": { nom: "Point de départ donné comme arrivée", conseil: "Posez un pion sur le point et déplacez-le vraiment : où est-il à la fin ?", ar: () => "هذه نقطة الانطلاق. أتبع السّهمين، خطوةً لكلّ سهم، لأعرف أين تصل." },
      "geo-noeuds": { nom: "Compter les points au lieu des pas", conseil: "Faites-lui poser le doigt sur le départ sans rien dire, puis compter à chaque pas.", ar: () => "أضع إصبعي على ● ولا أعدّه. أعدّ خطوة واحدة كلّما انتقلت إلى العقدة الموالية، حتّى □." },
      "geo-envers": { nom: "Chemin décrit à l'envers", conseil: "Faites-lui toujours montrer d'abord le départ (le rond), puis l'arrivée (le carré).", ar: () => "أنطلق من ● لا من □. أضع إصبعي على الدّائرة وأصف كلّ خطوة." },
      "geo-ordre": { nom: "Ordre des flèches d'un chemin", conseil: "@Il décrit le chemin pas à pas, en cochant chaque flèche.", ar: () => "الأسهم صحيحة، لكنّ ترتيبها مهمّ : أتقدّم خطوةً خطوة، وأشير إلى كلّ سهم." },
      "geo-equivalent": { nom: "Chemins de même longueur", conseil: "Deux chemins peuvent avoir des formes différentes et la même longueur : on compte les pas.", ar: () => "لا أنظر إلى الشّكل : أعدّ خطوات المسلك الأوّل، ثمّ خطوات الثّاني، وأقارن العددين." },
      "geo-cotes": { nom: "Compter les côtés d'une figure", conseil: "Faites-lui poser un doigt sur le premier côté, et ne plus le bouger pendant qu'il compte avec l'autre main.", ar: () => "أضع علامة على الضّلع الأوّل، ثمّ أدور حول الشّكل وأعدّ حتّى أرجع إلى العلامة." },
      "geo-nom": { nom: "Nom d'une figure selon ses côtés", conseil: "Le nom contient le nombre : خماسيّ vient de خمسة, سداسيّ de ستّة. Un doigt par côté.", ar: (v) => `«${v.d}» له ${v.nd} أضلاع. أعدّ أضلاع هذا الشّكل، ثمّ أبحث عن الاسم المناسب : ${Object.entries(CHOIX_POLY).map(([k, [, n]]) => `${n} ${k.split(" ")[0]}`).join("، ")}.` },
      "geo-angle": { nom: "Droit, aigu ou obtus", conseil: "Avec le coin d'une feuille : plus fermé que le coin, c'est aigu ; plus ouvert, c'est obtus.", ar: (v) => v.a === "زاوية قائمة" || v.a === "نعم" ? "أضع ركن ورقة على الزّاوية : الفتحتان متطابقتان، إذن هي قائمة، حتّى لو كانت مائلة." : v.a === "زاوية حادّة" ? "أضع ركن ورقة على الزّاوية : فتحتها أصغر من الرّكن، إذن هي حادّة." : v.a === "زاوية منفرجة" ? "أضع ركن ورقة على الزّاوية : فتحتها أكبر من الرّكن، إذن هي منفرجة." : "أضع ركن ورقة على الزّاوية : الفتحتان غير متطابقتين، إذن ليست قائمة." },
      "geo-carre": { nom: "Carré ou rectangle", conseil: "Faites-lui comparer deux côtés qui se touchent : même longueur, c'est un carré.", ar: (v) => v.x === v.y ? `أقارن ضلعين متجاورين : {${v.x}} و{${v.y}}. الأضلاع كلّها متساوية : هذا مربّع.` : `أقارن ضلعين متجاورين : {${v.x}} و{${v.y}}. الطّول والعرض مختلفان : ليس مربّعًا.` },
      "geo-cotes-egaux": { nom: "Côtés égaux du carré et du rectangle", conseil: "Pliez une feuille en deux : les côtés qui se font face tombent l'un sur l'autre.", ar: () => "في المستطيل، الضّلعان المتقابلان متساويان. وفي المربّع، كلّ الأضلاع متساوية." },
      "per-demi": { nom: "Demi-tour au lieu du tour complet", conseil: "Faites-lui suivre le bord du doigt jusqu'à revenir au départ : combien de côtés touchés ? Quatre.", ar: (v) => `${X2(`{${v.L}} + {${v.l}} = {${v.L + v.l}}`)} هو نصف الدّورة : طول واحد وعرض واحد. أضرب في 2 لأكمل الدّورة.` },
      "per-oubli": { nom: "Un côté oublié ou compté en trop", conseil: "@Il coche chaque côté sur le dessin au moment où il l'ajoute.", ar: () => "أضع علامة على كلّ ضلع عندما أجمعه، حتّى أعود إلى نقطة البداية." },
      "per-aire": { nom: "Côtés multipliés entre eux", conseil: "Le périmètre est une longueur, comme une ficelle posée sur le bord : on additionne les côtés.", ar: () => "المحيط هو طول الدّورة حول الشّكل، كخيط أضعه على الحافة : أجمع الأضلاع، ولا أضرب الطّول في العرض." },
      "per-fois": { nom: "Ajouter au lieu de répéter le côté", conseil: "Faites-lui écrire l'addition complète une fois : 6 + 6 + 6 + 6, puis 4 fois 6.", ar: (v) => `الشّكل له ${v.n} أضلاع، وكلّ ضلع طوله {${v.c}}. العدد {${v.c}} يتكرّر ${v.n} مرّات، أي ${X2(`${v.n} × {${v.c}}`)}.` },
      "per-cote": { nom: "Du périmètre au côté", conseil: "Remontez le chemin : le tour fait 24, il y a 4 côtés égaux, donc combien pour un seul ?", ar: (v) => `الدّورة كاملة {${v.p}}، وفيها ${v.n} أضلاع متساوية. أبحث عن العدد الذي أكرّره ${v.n} مرّات فأجد {${v.p}}.` },
      "per-retour": { nom: "Du périmètre à la largeur", conseil: "En deux temps : la moitié du tour, c'est une longueur et une largeur ensemble.", ar: (v) => `نصف الدّورة هو طول وعرض معًا : {${v.p / 2}}. ثمّ أطرح الطّول {${v.L}} لأجد العرض.` },
      "per-manque": { nom: "Côté qui manque dans un triangle", conseil: "@Il additionne les deux côtés connus, puis cherche ce qui manque pour arriver au périmètre.", ar: (v) => `أجمع الضّلعين المعروفين : ${X2(`{${v.x}} + {${v.y}} = {${v.x + v.y}}`)}، ثمّ أبحث عمّا ينقص لأصل إلى {${v.p}}.` },
      "per-tours": { nom: "Nombre de tours oublié", conseil: "Faites-lui surligner « deux tours » dans la question.", ar: () => "هذا طول دورة واحدة. أجري دورتين : أضرب في 2." },
      "per-porte": { nom: "Ouverture oubliée dans une clôture", conseil: "Dessinez le jardin avec sa porte : là, pas de clôture.", ar: (v) => `لا يوجد سياج مكان الباب : أحسب المحيط، ثمّ أطرح {${v.b}} م.` },
      "dur-jours": { nom: "Jours, semaines, mois : les nombres à connaître", conseil: "Un calendrier accroché dans la cuisine suffit : 7 jours, 12 mois, et on compte les semaines ensemble.", ar: () => "أحفظ هذه الأعداد : الأسبوع 7 أيّام، واليوم 24 ساعة، والسّنة 12 شهرًا." },
      "dur-suite": { nom: "Suite des jours et des mois", conseil: "Récitez la suite en marchant, un pas par jour ou par mois, en partant de n'importe lequel.", ar: (v) => `أقول السّلسلة بالتّرتيب : ${v.L.join("، ")}.` },
      "heure-aiguilles": { nom: "Petite et grande aiguilles échangées", conseil: "La petite aiguille dit l'heure, la grande dit les minutes : faites-la lui montrer avant de lire.", ar: () => "العقرب الصّغير الأحمر يدلّ على السّاعة، والعقرب الكبير الأزرق يدلّ على الدّقائق. أبدأ دائمًا بالصّغير." },
      "heure-suivante": { nom: "Heure voisine lue sur la petite aiguille", conseil: "Entre 5 et 6, on est encore à 5 heures : l'heure ne change qu'en arrivant sur le 6.", ar: () => "العقرب الصّغير بين رقمين : السّاعة هي الرّقم الذي تركه، لا الرّقم الذي يقترب منه. ومع «إلّا ربع» فقط أقول الرّقم الموالي." },
      "heure-juste": { nom: "Heure juste : petite aiguille mal lue", conseil: "Faites-lui suivre la petite aiguille du doigt jusqu'au chiffre.", ar: () => "العقرب الكبير على 12 : السّاعة تمامًا. أتبع العقرب الصّغير الأحمر بإصبعي إلى الرّقم الذي يشير إليه." },
      "heure-minutes": { nom: "Minutes mal lues sur la grande aiguille", conseil: "Comptez de 5 en 5 à partir du 12, en suivant les chiffres.", ar: () => `أعدّ من 12 خمسةً خمسة : 1 هو 5 دقائق، 2 هو 10، 3 هو 15 (الرّبع)، 6 هو 30 (النّصف)، 9 هو إلّا ربع.` }
    };
    Object.values(CAT2).forEach((c) => {
      c.matiere = "maths";
    });
    const DET2 = {
      "m1-metre": mesures,
      "m-mesures": (g, it, ex) => ex.type === "number" ? mesures(g, it) : null,
      "m3-unites": mesures,
      "m1-monnaie": (g, it) => {
        const N2 = nombres(it.q);
        if (it.suffix !== "مي") {
          const v = N2[0], L = [1e3, 500, 100].reduce((o, p) => {
            const k = Math.floor(o.r / p);
            if (k) o.L.push([k, p]);
            o.r -= k * p;
            return o;
          }, { r: v, L: [] }).L;
          return g > it.a && g <= v / 100 ? { id: "mon-piece", L } : null;
        }
        return /الثّمن/.test(it.q) ? rendu(g, it) : mesures(g, it);
      },
      "m-monnaie": (g, it) => {
        const N2 = nombres(it.q);
        if (/قطع من/.test(it.q)) {
          const [, a, , b, , k] = N2;
          return g === a + b + k ? { id: "mon-valeur" } : g === a * 100 + b * 500 + k * 100 ? { id: "mon-1000", n: a } : [a * 1e3, b * 500, k * 100].some((x) => g === it.a - x) ? { id: "mon-valeur" } : null;
        }
        return /الثّمن/.test(it.q) ? rendu(g, it) : mesures(g, it);
      },
      "m1-problemes": (g, it, ex, ans) => ex.type === "choice" ? { id: "pb-operation", op: it.a === "أجمع" ? "+" : "-" } : probleme(g, it, ex, ans),
      "m-polygones": (g, it, ex) => ex.type === "number" ? Math.abs(g - it.a) === 1 ? { id: "geo-cotes" } : null : CHOIX_POLY[g] ? { id: "geo-nom", d: g, nd: CHOIX_POLY[g][1] } : null,
      "m-angles": (g, it) => it.fig ? { id: "geo-angle", a: it.a } : null,
      "m1-chemins": (g, it, ex) => ex.type === "number" ? Math.abs(g - it.a) === 1 ? { id: "geo-noeuds" } : null : it.opts.includes("نعم") ? { id: "geo-equivalent" } : null,
      "m3-rectangle": (g, it, ex) => {
        if (it.fig) {
          const [x, y] = nombres((it.fig.match(/>(\d+)</g) || []).join());
          return { id: "geo-carre", x, y };
        }
        return ex.type === "number" ? nombres(it.q).includes(g) ? { id: "geo-cotes-egaux" } : null : null;
      },
      "m3-perimetre": perimetre,
      "m3-perimetre-rect": perimetre,
      "m3-temps": (g, it, ex) => {
        if (ex.type === "choice") return null;
        const N2 = nombres(it.q);
        if (/أسابيع|أسبوعان/.test(it.q)) {
          const n = it.a / 7;
          return [5, 6, 8, 10, 30].some((k) => g === n * k) || g === n + 7 ? { id: "dur-jours" } : operation2(7, "×", n, g);
        }
        if (N2.length === 2 && N2[1] - N2[0] === it.a) return g === it.a + 1 ? null : operation2(N2[1], "-", N2[0], g);
        if (/أسبوعين/.test(it.q)) return [2, 7, 10, 12, 15].some((k) => g === N2[0] + k) ? { id: "dur-jours" } : null;
        if (/سنة|يوم واحد|سنتان|أسبوع/.test(it.q)) return { id: "dur-jours" };
        return null;
      },
      // Un problème : un énoncé avec au moins deux nombres (sinon, une coïncidence donnerait une explication sans rapport).
      "*maths": (g, it, ex, ans) => U[it.suffix] && quantites(it.q, it.suffix).length && mesures(g, it) || (!DET2[ex.notion] && enonce(ex, it) ? probleme(g, it, ex, ans) : null)
    };
    const Q = (q, a, suffix, plus) => Object.assign({ q, a, suffix }, plus);
    const PB = { type: "number", kind: "maths", consigne: "مع عزيز {5000} مي. اشترى {4} كرات، ثمن الكرة {700} مي.", items: [Q("ثمن الكرات", 2800, "مي"), Q("بقي له", 2200, "مي")] };
    const pb = (k, g, id, ans) => ["m-problemes", PB.items[k], g, id, PB, ans];
    const CAS2 = [
      ["m1-metre", Q("{3} م =", 300, "صم"), 30, "mes-rang"],
      ["m1-metre", Q("{400} صم =", 4, "م"), 40, "mes-rang"],
      ["m1-metre", Q("نصف متر =", 50, "صم"), 5, "mes-demi"],
      ["m1-metre", Q("{3} م و{5} صم =", 305, "صم"), 35, "mes-mele"],
      ["m1-metre", Q("{3} م و{5} صم =", 305, "صم"), 300, "mes-oubli"],
      ["m1-metre", Q("{2} م + {40} صم + {6} دسم =", 300, "صم"), 246, "mes-mele"],
      ["m1-metre", Q("أقصّ {40} صم من حبل طوله {3} م. يبقى", 260, "صم"), 360, "complement"],
      ["m1-metre", Q("شريط طوله {4} دسم، أضيف إليه نصف متر. يصبح طوله", 90, "صم"), 40, "mes-oubli"],
      ["m1-metre", Q("{3} م =", 300, "صم"), 77, null],
      ["m-mesures", Q("{3} كم =", 3e3, "م"), 300, "mes-rang"],
      ["m-mesures", Q("{3} كم و{2} هم =", 3200, "م"), 3002, "mes-mele"],
      ["m3-unites", Q("{2} ل و{5} دسل =", 250, "صل"), 205, "mes-mele"],
      ["m3-unites", Q("أشرب {40} صل من قارورة {1} ل. يبقى", 60, "صل"), 140, "pb-operation"],
      ["m1-monnaie", Q("{3} د =", 3e3, "مي"), 300, "mon-1000"],
      ["m1-monnaie", Q("الثّمن {650} مي. يُرجع لي", 350, "مي"), 450, "complement"],
      ["m1-monnaie", Q("الثّمن {650} مي. يُرجع لي", 350, "مي"), 650, "pb-donnee"],
      ["m1-monnaie", Q("الثّمن {2700} مي : عدد القطع", 5), 9, "mon-piece"],
      ["m-monnaie", Q("قطع من 1 د : {2}، وقطع من {500} مي : {3}، وقطع من {100} مي : {4}", 3900, "مي"), 9, "mon-valeur"],
      ["m1-problemes", { q: "…", a: "أطرح", opts: ["أجمع", "أطرح"] }, "أجمع", "pb-operation"],
      pb(1, 2800, "pb-etape"),
      pb(0, 704, "pb-operation"),
      pb(1, 7800, "pb-operation"),
      pb(1, 700, "pb-donnee"),
      pb(1, 3200, "complement", null),
      pb(1, 2300, "pb-suite", ["2700", "2300"]),
      pb(1, 1999, null),
      ["m-polygones", Q("عدد الأضلاع :", 5), 6, "geo-cotes"],
      ["m-polygones", { q: "…", a: "خماسيّ أضلاع", opts: Object.keys(CHOIX_POLY) }, "سداسيّ أضلاع", "geo-nom"],
      ["m-angles", { q: "…", a: "زاوية حادّة", opts: ["زاوية حادّة", "زاوية قائمة"], fig: "<svg>" }, "زاوية قائمة", "geo-angle"],
      ["m1-chemins", Q("الطّول :", 4, "خطوات"), 5, "geo-noeuds"],
      ["m1-chemins", { q: "…", a: "لا", opts: ["نعم", "لا"] }, "نعم", "geo-equivalent"],
      ["m3-rectangle", { q: "…", a: "مربّع", opts: ["مربّع", "مستطيل غير مربّع"], fig: ">5< >5<" }, "مستطيل غير مربّع", "geo-carre"],
      ["m3-rectangle", Q("مستطيل طوله {9} وعرضه {4}. الضّلع المقابل للطّول", 9, "صم"), 4, "geo-cotes-egaux"],
      ["m3-perimetre-rect", Q("مستطيل طوله {20} م وعرضه {12} م. المحيط", 64, "م"), 32, "per-demi"],
      ["m3-perimetre-rect", Q("مستطيل طوله {20} م وعرضه {12} م. المحيط", 64, "م"), 240, "per-aire"],
      ["m3-perimetre-rect", Q("مربّع ضلعه {15} م. المحيط", 60, "م"), 45, "per-oubli"],
      ["m3-perimetre-rect", Q("محيط مربّع {24} م. طول الضّلع", 6, "م"), 12, "per-cote"],
      ["m3-perimetre-rect", Q("محيط مستطيل {30} م، وطوله {9} م. العرض", 6, "م"), 21, "per-retour"],
      ["m3-perimetre-rect", Q("أجري دورتين حول ملعب طوله {30} م وعرضه {20} م. أقطع", 200, "م"), 100, "per-tours"],
      ["m3-perimetre-rect", Q("حديقة طولها {12} م وعرضها {8} م، ولها باب عرضه 2 م. طول السّياج دون الباب", 38, "م"), 40, "per-porte"],
      ["m3-perimetre", Q("محيط مثلّث {24} صم. ضلعان منه : {8} صم و{9} صم. الضّلع الثّالث", 7, "صم"), 17, "per-manque"],
      ["m3-perimetre", Q("مضلّع له {5} أضلاع متساوية، طول الضّلع {8} صم. المحيط", 40, "صم"), 13, "per-fois"],
      ["m3-perimetre", Q("الأضلاع : {4} صم، {5} صم، {6} صم. المحيط", 15, "صم"), 9, "per-oubli"],
      ["m3-temps", Q("{3} أسابيع : كم يومًا؟", 21), 30, "dur-jours"],
      ["m3-temps", Q("سنة واحدة : كم شهرًا؟", 12), 10, "dur-jours"]
    ];
    const SANS_CAS = { "geo-couple": {}, "geo-voisin": {}, "geo-fleche": {}, "geo-depart": {}, "geo-envers": {}, "geo-ordre": {}, "dur-suite": { L: ["الاثنين", "الثّلاثاء", "الأربعاء"] }, "heure-aiguilles": {}, "heure-suivante": {}, "heure-juste": {}, "heure-minutes": {} };
    return { CAT: CAT2, DET: DET2, CAS: CAS2, SANS_CAS };
  }

  // moteur-missions/src/pedagogie/erreurs.js
  var RF = ["unités", "dizaines", "centaines", "milliers", "dizaines de mille"];
  var RA = ["الآحاد", "العشرات", "المئات", "الآلاف", "عشرات الآلاف"];
  var X = (s) => `⁦${s}⁩`;
  var ch = (n, i) => Math.floor(n / 10 ** i) % 10;
  var L10 = (n) => String(n).length;
  var NOM_OP = { "+": ["addition", "جمع"], "-": ["soustraction", "طرح"], "×": ["multiplication", "ضرب"] };
  var decompose = (n) => [3, 2, 1, 0].filter((i) => i < L10(n)).map((i) => [ch(n, i), i]);
  var table = (v, ar) => {
    const [x, y] = v.x >= v.y ? [v.x, v.y] : [v.y, v.x];
    const suite = y > 2 ? ar ? ` أبدأ من نتيجة أعرفها : ${X(`${x} × ${y - 1} = ${x * (y - 1)}`)}، وأضيف ${x}.` : ` Je pars d'un résultat connu : ${x} × ${y - 1} = ${x * (y - 1)}, et ${x} de plus.` : "";
    return (ar ? `أراجع الجدول : ${X(`${x} × ${y} = ${x * y}`)}.` : `On reprend la table : ${x} × ${y} = ${x * y}.`) + suite;
  };
  var CAT = {
    "add-retenue": {
      nom: "Retenue oubliée dans l'addition",
      conseil: `Demandez-lui d'écrire la retenue dans la case jaune avant de passer à la colonne suivante, et de la barrer quand ${TH.il} l'a ajoutée.`,
      fr: (v) => !v.fin ? `Dans la colonne des ${RF[v.i]}, une retenue attend en haut : ${v.x} + ${v.y} + 1 = ${v.x + v.y + 1}.` : `La dernière retenue s'écrit aussi : c'est le 1 des ${RF[v.i]}, tout à gauche.`,
      ar: (v) => !v.fin ? `في منزلة ${RA[v.i]}، الاحتفاظ 1 ينتظر في الأعلى : ${X(`${v.x} + ${v.y} + 1 = ${v.x + v.y + 1}`)}.` : `أكتب الاحتفاظ الأخير أيضًا : هو 1 في منزلة ${RA[v.i]}، على اليسار.`
    },
    "add-colle": {
      nom: "Somme entière écrite dans une seule colonne",
      conseil: "Rappelez la règle : un seul chiffre par case. Avec 15, on écrit 5 et on garde 1 dizaine pour la colonne suivante.",
      fr: (v) => `Un seul chiffre par case : ${v.x} + ${v.y} = ${v.x + v.y}, j'écris ${(v.x + v.y) % 10} et je garde 1 pour les ${RF[v.i + 1]}.`,
      ar: (v) => `أكتب رقمًا واحدًا في كلّ منزلة : ${X(`${v.x} + ${v.y} = ${v.x + v.y}`)}، أكتب ${(v.x + v.y) % 10} وأحتفظ بـ1 لمنزلة ${RA[v.i + 1]}.`
    },
    "add-trop": {
      nom: "Retenue ajoutée sans raison",
      conseil: "Faites-lui dire la somme de la colonne : moins de 10, pas de retenue.",
      fr: (v) => `Dans la colonne des ${RF[v.i]}, la somme est plus petite que 10 : pas de retenue à garder.`,
      ar: (v) => `في منزلة ${RA[v.i]}، المجموع أصغر من 10 : لا يوجد احتفاظ.`
    },
    "add-aligne": {
      nom: "Nombres mal alignés",
      conseil: "Faites-lui poser l'opération sur du papier quadrillé, en commençant par écrire les unités sous les unités.",
      fr: () => "Les unités se placent sous les unités, puis les dizaines sous les dizaines. Je commence par la droite.",
      ar: () => "أضع الآحاد تحت الآحاد، ثمّ العشرات تحت العشرات. أبدأ من اليمين."
    },
    signe: {
      nom: "Signe de l'opération mal lu",
      conseil: `Avant de calculer, ${TH.il} entoure le signe et dit à voix haute le nom de l'opération.`,
      fr: (v) => `Je regarde bien le signe avant de commencer : ici, c'est une ${NOM_OP[v.op][0]}.`,
      ar: (v) => `أنظر جيّدًا إلى العلامة قبل أن أبدأ : هنا عمليّة ${NOM_OP[v.op][1]}.`
    },
    "sub-inverse": {
      nom: "Soustraction retournée (le petit chiffre enlevé du grand)",
      conseil: "C'est l'erreur la plus courante. Reprenez la règle : quand le chiffre du haut est plus petit, on ajoute dix en haut et 1 en bas dans la colonne suivante. La leçon animée de la soustraction la montre pas à pas.",
      fr: (v) => `Dans la colonne des ${RF[v.i]}, ${v.t} est plus petit que ${v.s}, et je garde le même ordre : j'ajoute dix en haut, ${v.t + 10} − ${v.s} = ${v.t + 10 - v.s}, puis 1 en bas dans la colonne suivante.`,
      ar: (v) => `في منزلة ${RA[v.i]}، ${v.t} أصغر من ${v.s}، ولا أبدّل الترتيب : أضيف عشرة في الأعلى، ${X(`${v.t + 10} − ${v.s} = ${v.t + 10 - v.s}`)}، ثمّ أضيف 1 في الأسفل في المنزلة الموالية.`
    },
    "sub-zero": {
      nom: "Zéro en haut dans une soustraction",
      conseil: "Travaillez deux ou trois soustractions avec des zéros (3 000 − 1 245) : 0 devient 10, et on ajoute 1 en bas à chaque fois.",
      fr: (v) => `Dans la colonne des ${RF[v.i]}, j'ai 0 en haut : j'ajoute dix, 10 − ${v.s} = ${10 - v.s}, puis 1 en bas dans la colonne suivante.`,
      ar: (v) => `في منزلة ${RA[v.i]}، عندي 0 في الأعلى : أضيف عشرة، ${X(`10 − ${v.s} = ${10 - v.s}`)}، ثمّ أضيف 1 في الأسفل في المنزلة الموالية.`
    },
    "sub-retenue": {
      nom: "Retenue oubliée dans la soustraction",
      conseil: `Dès que ${TH.il} ajoute dix en haut, ${TH.il} écrit tout de suite le 1 dans la case jaune du bas, avant même de soustraire.`,
      fr: (v) => `Dans la colonne des ${RF[v.i]}, la retenue 1 attend en bas : ${v.b} et 1 font ${v.b + 1}. C'est ${v.b + 1} que je soustrais.`,
      ar: (v) => `في منزلة ${RA[v.i]}، الحَمل 1 ينتظر في الأسفل : ${X(`${v.b} + 1 = ${v.b + 1}`)}. أطرح ${v.b + 1}.`
    },
    "sub-trop": {
      nom: "Retenue ajoutée sans raison dans la soustraction",
      conseil: "Faites-lui comparer les deux chiffres avant chaque colonne : si celui du haut suffit, rien à ajouter.",
      fr: (v) => `Dans la colonne des ${RF[v.i]}, ${v.t} suffit pour enlever ${v.s} : je n'ajoute pas dix, donc pas de retenue ensuite.`,
      ar: (v) => `في منزلة ${RA[v.i]}، ${v.t} يكفي لأطرح ${v.s} : لا أضيف عشرة، إذن لا يوجد حَمل بعدها.`
    },
    "mul-retenue": {
      nom: "Retenue oubliée dans la multiplication",
      conseil: "Même geste que pour l'addition : la retenue s'écrit en petit en haut, et se barre une fois ajoutée.",
      fr: (v) => `Dans la colonne des ${RF[v.i]} : ${v.d} × ${v.b} = ${v.d * v.b}, puis j'ajoute la retenue ${v.c} : ${v.d * v.b + v.c}.`,
      ar: (v) => `في منزلة ${RA[v.i]} : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}، ثمّ أضيف الاحتفاظ ${v.c} : ${v.d * v.b + v.c}.`
    },
    "mul-avant": {
      nom: "Retenue ajoutée avant de multiplier",
      conseil: "Faites-lui dire l'ordre à chaque colonne : « je multiplie, puis j'ajoute la retenue ».",
      fr: (v) => `Je multiplie d'abord, j'ajoute la retenue après : ${v.d} × ${v.b} = ${v.d * v.b}, puis ${v.d * v.b} + ${v.c} = ${v.d * v.b + v.c}.`,
      ar: (v) => `أضرب أوّلًا، ثمّ أضيف الاحتفاظ : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}، ثمّ ${X(`${v.d * v.b} + ${v.c} = ${v.d * v.b + v.c}`)}.`
    },
    "mul-copie": {
      nom: "Un chiffre recopié au lieu d'être multiplié",
      conseil: `Demandez-lui de tracer une flèche du multiplicateur vers chaque chiffre du nombre du haut : ${TH.il} voit s'il en manque une.`,
      fr: (v) => `Chaque chiffre du haut se multiplie, celui des ${RF[v.i]} aussi : ${v.d} × ${v.b} = ${v.d * v.b}.`,
      ar: (v) => `أضرب كلّ أرقام العدد الأعلى، ورقم ${RA[v.i]} أيضًا : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}.`
    },
    "mul-zero": {
      nom: "Multiplier zéro",
      conseil: "Parlez en paquets : 4 boîtes avec 0 bonbon, combien de bonbons ? Zéro.",
      fr: (v) => `${v.b} fois zéro, cela fait zéro : 0 × ${v.b} = 0.${v.c ? ` J'écris seulement la retenue ${v.c}.` : ""}`,
      ar: (v) => `${X(`0 × ${v.b} = 0`)} : الصّفر مهما ضربته يبقى صفرًا.${v.c ? ` أكتب الاحتفاظ ${v.c} فقط.` : ""}`
    },
    "mul-table": { nom: "Résultat voisin dans la table", conseil: `La table est presque sue. Deux minutes par jour sur les produits manqués suffisent, en partant d'un résultat que ${TH.il} connaît.`, fr: (v) => table(v, false), ar: (v) => table(v, true) },
    zeros: {
      nom: "Nombre de zéros",
      conseil: "Faites-lui compter les zéros avant d'écrire : × 10, un zéro ; × 100, deux ; × 1 000, trois.",
      fr: () => "Je compte les zéros avant d'écrire : dix en a 1, cent en a 2, mille en a 3.",
      ar: () => "أعدّ الأصفار قبل أن أكتب : العشرة لها صفر واحد، والمئة صفران، والألف ثلاثة أصفار."
    },
    compense: {
      nom: "Astuce du +9 ou du −9 à moitié faite",
      conseil: "Avec des pièces : pour donner 9, je donne 10 et on me rend 1.",
      fr: (v) => v.op === "+" ? `J'ajoute ${v.b + 1}, c'est 1 de trop : à la fin, j'enlève 1.` : `J'enlève ${v.b + 1}, c'est 1 de trop : à la fin, je rends 1.`,
      ar: (v) => v.op === "+" ? `أضيف {${v.b + 1}}، وهذا أكثر بـ1 : في النّهاية أطرح 1.` : `أطرح {${v.b + 1}}، وهذا أكثر بـ1 : في النّهاية أضيف 1.`
    },
    complement: {
      nom: "Dizaine ou centaine de trop dans un complément",
      conseil: `Faites-lui avancer par étapes sur une droite : 750, puis 800, puis 1 000. Et vérifier en additionnant.`,
      fr: (v) => v.etape ? `J'avance par étapes : {${v.a}} + {${v.etape - v.a}} = {${v.etape}}, puis {${v.etape}} + {${v.c - v.etape}} = {${v.c}}.` : `Je vérifie en additionnant : {${v.a}} + {${v.g}} = {${v.a + v.g}}, et je cherche {${v.c}}.`,
      ar: (v) => v.etape ? `أتقدّم خطوةً خطوة : ${X(`{${v.a}} + {${v.etape - v.a}} = {${v.etape}}`)}، ثمّ ${X(`{${v.etape}} + {${v.c - v.etape}} = {${v.c}}`)}.` : `أتثبّت بالجمع : ${X(`{${v.a}} + {${v.g}} = {${v.a + v.g}}`)}، وأنا أبحث عن {${v.c}}.`
    },
    manque: {
      nom: "Nombre manquant trouvé avec la mauvaise opération",
      conseil: `Faites-lui remettre sa réponse à la place du trou et relire l'égalité : ${TH.il} verra seul${TH.e} si elle tombe juste.`,
      fr: (v) => v.retour ? `Je reviens en arrière : il reste {${v.c}}, et {${v.b}} étaient partis. Je les remets ensemble.` : `Je remets mon nombre dans le trou pour vérifier : ${v.verif}, et je cherche {${v.c}}.`,
      ar: (v) => v.retour ? `أرجع إلى الوراء : بقي {${v.c}}، وذهب {${v.b}}. أجمعهما.` : `أضع العدد في الفراغ لأتثبّت : ${X(v.verif)}، وأنا أبحث عن {${v.c}}.`
    },
    calcul: {
      nom: "Petit écart de calcul",
      conseil: "La méthode est comprise. Il reste à recompter tranquillement, ou à vérifier par l'opération inverse.",
      fr: (v) => v.i ? `La méthode est bonne. Je recompte seulement la colonne des ${RF[v.i]}.` : "La méthode est bonne. Je recompte seulement les unités.",
      ar: (v) => `الطّريقة جيّدة. أعيد فقط حساب منزلة ${RA[v.i]}.`
    },
    "nb-zero": {
      nom: "Zéro oublié ou mal placé dans un nombre",
      conseil: "Dessinez un tableau milliers, centaines, dizaines, unités : une colonne vide se remplit avec un 0.",
      fr: (v) => `${v.D.map(([c, i]) => `${c} ${c > 1 ? RF[i] : RF[i].replace(/s$/, "")}`).join(", ")}. Le zéro garde la place de la colonne vide.`,
      ar: (v) => `${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join("، ")}. الصّفر يحرس المنزلة الفارغة.`
    },
    "nb-colle": {
      nom: "Nombre écrit comme on l'entend",
      conseil: "« Trois mille cinquante » s'écrit 3 050, pas 3 000 50. Le tableau des colonnes aide : un seul chiffre par case.",
      fr: (v) => `Un seul chiffre par colonne : ${v.D.map(([c, i]) => `${c} en ${RF[i]}`).join(", ")}.`,
      ar: (v) => `رقم واحد في كلّ منزلة. ${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join("، ")}.`
    },
    "nb-ordre": {
      nom: "Bons chiffres, dans un autre ordre",
      conseil: "Faites-lui relire le nombre à voix haute après l'avoir écrit, en montrant chaque colonne.",
      fr: (v) => `Tous les chiffres sont là. Je vérifie leur place : ${v.D.map(([c, i]) => `${c} en ${RF[i]}`).join(", ")}.`,
      ar: (v) => `كلّ الأرقام موجودة. أتثبّت من مكانها. ${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join("، ")}.`
    },
    "nb-chiffre": {
      nom: "Chiffre, nombre ou valeur d'une colonne",
      conseil: "Dans 3 529 : le chiffre des centaines est 5, sa valeur est 500, et il y a 35 centaines en tout (des paquets de cent). Reprenez avec un nombre de la maison.",
      fr: () => "Le chiffre est celui de la colonne. Sa valeur compte ses zéros. Et le nombre de centaines, c'est tous les paquets de cent : dans {3529}, 5, puis {500}, puis 35.",
      ar: () => "الرّقم هو المكتوب في المنزلة، وقيمته تحسب الأصفار، وعدد المئات هو كلّ المئات الكاملة. في {3529} : الرّقم 5، وقيمته {500}، وعدد المئات 35."
    },
    "nb-colonne": {
      nom: "Colonne confondue avec une autre",
      conseil: "Faites-lui nommer les colonnes en partant de la droite, en posant le doigt sur chaque chiffre.",
      fr: () => "Je nomme les colonnes en partant de la droite : unités, dizaines, centaines, milliers.",
      ar: () => "أسمّي المنازل من اليمين : الآحاد، العشرات، المئات، الآلاف."
    },
    "nb-suite": {
      nom: "Passage à la centaine ou au millier voisin",
      conseil: "Comptez ensemble à voix haute autour du passage : 3 998, 3 999, 4 000, 4 001, dans les deux sens.",
      fr: () => "Je compte autour du passage : {3998}, {3999}, {4000}, {4001}. Juste après, c'est 1 de plus ; juste avant, 1 de moins.",
      ar: () => `أعدّ حول الألف : ${X("{3998}")}، ${X("{3999}")}، ${X("{4000}")}، ${X("{4001}")}. مباشرةً بعد : 1 أكثر. مباشرةً قبل : 1 أقلّ.`
    },
    "nb-grand": {
      nom: "Former le plus grand nombre",
      conseil: "Avec des étiquettes de chiffres : le plus grand chiffre va dans la colonne qui vaut le plus, à gauche.",
      fr: () => "Le plus grand chiffre va tout à gauche, là où il vaut le plus. Les zéros viennent à la fin.",
      ar: () => "أضع أكبر رقم على اليسار، حيث قيمته أكبر. والأصفار في الأخير."
    },
    "cmp-sens": {
      nom: "Signes < et > échangés",
      conseil: "Faites-lui lire la comparaison à voix haute, de gauche à droite : « 4 205 est plus petit que 4 250 ».",
      fr: () => "Le côté ouvert du signe regarde le plus grand nombre. Je compare d'abord les milliers, puis les centaines, puis les dizaines.",
      ar: () => "الجهة المفتوحة من العلامة تنظر إلى العدد الأكبر. أقارن الآلاف أوّلًا، ثمّ المئات، ثمّ العشرات."
    },
    "cmp-egal": {
      nom: "Égalité non vue, ou vue trop vite",
      conseil: "Demandez-lui de calculer les deux côtés avant de choisir le signe.",
      fr: () => "Je calcule les deux côtés jusqu'au dernier chiffre, puis je compare.",
      ar: () => "أحسب الجهتين إلى آخر رقم، ثمّ أقارن."
    },
    "sens-signes": {
      nom: "Nombre de fois mal compté",
      conseil: "Faites-lui pointer chaque nombre en comptant : 6 + 6 + 6 + 6, c'est 4 fois 6 (il y a pourtant 3 signes +).",
      fr: () => "Je compte combien de fois le nombre est écrit, en le montrant du doigt. Les signes + ne se comptent pas.",
      ar: () => `أعدّ كم مرّةً كُتب العدد، وأشير إليه بإصبعي. لا أعدّ علامات ${X("+")}.`
    },
    "sens-plus": {
      nom: "Addition répétée non reliée à la multiplication",
      conseil: "Avec des objets : 4 assiettes de 6 dattes. « 4 fois 6 » compte des assiettes et des dattes, alors que 4 + 6 les mélange.",
      fr: () => "Un nombre répété plusieurs fois : c'est une multiplication. Le nombre de fois, puis le nombre répété.",
      ar: () => "عدد يتكرّر عدّة مرّات : هذا ضرب. أكتب عدد المرّات، ثمّ العدد الذي يتكرّر."
    },
    car: { nom: "Point du cours à revoir", conseil: "Relisez ensemble la fiche de cours : la phrase à retenir y est.", matiere: "cours", fr: (v) => v.t, ar: (v) => v.t }
  };
  var sorte = (e) => e.id === "sub-zero" ? "sub-inverse" : e.id;
  var poids = (errs) => 10 * new Set(errs.map(sorte)).size + errs.length;
  function refaire(n, colonne, g, max) {
    let mieux = null;
    (function va(i, c, val, errs) {
      if (errs.length > max || mieux && poids(errs) >= poids(mieux)) return;
      if (i === n) {
        if (val + c * 10 ** n === g && errs.length) mieux = errs;
        return;
      }
      colonne(i, c, i === n - 1).forEach(([d, r, e]) => va(i + 1, r, val + d * 10 ** i, e ? errs.concat(e) : errs));
    })(0, 0, 0, []);
    return mieux && mieux[0];
  }
  var add = (a, b, g) => {
    const n = Math.max(L10(a), L10(b));
    return refaire(n + 1, (i, c) => {
      const x = ch(a, i), y = ch(b, i), s = x + y + c, L = [[s % 10, s > 9 ? 1 : 0, null]];
      if (c) L.push([(x + y) % 10, x + y > 9 ? 1 : 0, { id: "add-retenue", i, x, y, fin: i === n }]);
      if (s <= 9 && i < n - 1) L.push([s, 1, { id: "add-trop", i }]);
      return L;
    }, g, n);
  };
  var sub = (a, b, g) => {
    const n = Math.max(L10(a), L10(b));
    return refaire(n, (i, c, fin) => {
      const t = ch(a, i), y = ch(b, i), F = (s) => {
        if (t >= s) return [[t - s, 0, null]].concat(fin ? [] : [[t - s, 1, { id: "sub-trop", i, t, s }]]);
        if (fin) return [];
        const L = [[t + 10 - s, 1, null], [s - t, 0, { id: t ? "sub-inverse" : "sub-zero", i, t, s }]];
        if (!t) L.push([0, 0, { id: "sub-zero", i, t, s }]);
        return L.filter((x) => x[0] < 10);
      };
      return F(y + c).concat(c ? F(y).map(([d, r, e]) => [d, r, [{ id: "sub-retenue", i, b: y }].concat(e || [])]) : []);
    }, g, n);
  };
  var mul = (a, b, g) => {
    const n = L10(a);
    const col = (tables) => (i, c, fin) => {
      const d = ch(a, i), ecrit = (p, e) => fin ? [p % 10, Math.floor(p / 10), e] : [p % 10, Math.floor(p / 10), e], L = [ecrit(d * b + c, null)];
      if (c) L.push(ecrit(d * b, { id: "mul-retenue", i, d, b, c }));
      if (c && d) L.push(ecrit((d + c) * b, { id: "mul-avant", i, d, b, c }));
      if (!d) L.push(ecrit(b + c, { id: "mul-zero", i, b, c }));
      if (i && d) L.push(ecrit(d + c, { id: "mul-copie", i, d, b }));
      if (tables && d > 1) [d * b - b, d * b + b, d * b - d, d * b + d].forEach((p) => L.push(ecrit(p + c, { id: "mul-table", x: d, y: b })));
      return L;
    };
    return refaire(n, col(false), g, n) || refaire(n, col(true), g, 1);
  };
  var exact = (a, op, b) => op === "+" ? a + b : op === "-" ? a - b : a * b;
  function ecart(vrai, g) {
    const d = Math.abs(vrai - g);
    for (let i = 0; i < 4; i++) if (d === 10 ** i || d === 2 * 10 ** i) return { id: "calcul", i };
    return null;
  }
  function operation(a, op, b, g, pose) {
    const vrai = exact(a, op, b);
    if (!pose && op !== "×" && b % 10 === 9 && [1, 2].includes(op === "+" ? g - vrai : vrai - g)) return { id: "compense", op, b };
    if (op === "×") {
      if (a > 0 && b > 0 && g !== vrai && (g * 10 === vrai || g * 100 === vrai || g * 1e3 === vrai || g === vrai * 10 || g === vrai * 100) && (a % 10 === 0 || b % 10 === 0)) return { id: "zeros" };
      if (g === a + b) return { id: "signe", op };
      if (a < 10 && b < 10) return [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].some(([x, y]) => x * y === g) ? { id: "mul-table", x: a, y: b } : Math.abs(g - vrai) <= 2 ? { id: "calcul", i: 0 } : null;
      return b < 10 ? mul(a, b, g) : a < 10 ? mul(b, a, g) : null;
    }
    if (g === exact(a, op === "+" ? "-" : "+", b)) return { id: "signe", op };
    if (op === "+") {
      const r = add(a, b, g);
      if (r) return r;
      const n = Math.max(L10(a), L10(b));
      let colle = "", i0 = -1;
      for (let i = 0; i < n; i++) {
        const s = ch(a, i) + ch(b, i);
        if (s > 9 && i0 < 0) i0 = i;
        colle = s + colle;
      }
      if (i0 >= 0 && +colle === g) return { id: "add-colle", i: i0, x: ch(a, i0), y: ch(b, i0) };
      if (L10(a) !== L10(b)) {
        const [G, P] = a > b ? [a, b] : [b, a], k = L10(G) - L10(P);
        if (Array.from({ length: k }, (_, j) => G + P * 10 ** (j + 1)).includes(g)) return { id: "add-aligne" };
      }
    } else {
      const r = sub(a, b, g);
      if (r) return r;
    }
    return ecart(vrai, g);
  }
  function numeration(vrai, g) {
    const s = String(vrai), t = String(g), nz = (x) => x.replace(/0/g, "");
    if (vrai < 10 || !g) return null;
    const D2 = decompose(vrai), parts = D2.filter(([c]) => c);
    if (L10(vrai) > 1 && t.replace(/0+$/, "") === s.replace(/0+$/, "") && nz(s).length === 1) return { id: "zeros" };
    if (parts.length > 1 && t === parts.map(([c, i]) => c * 10 ** i).join("")) return { id: "nb-colle", D: D2 };
    if (vrai > 99 && nz(s) === nz(t)) return { id: "nb-zero", D: D2 };
    if (vrai > 99 && [...s].sort().join() === [...t].sort().join()) return { id: "nb-ordre", D: D2 };
    return null;
  }
  var PLUS = [erreurs_maths_default, erreurs_langues_default].map((f) => f({ TH, X, operation, numeration, nombre: parseNum }));
  PLUS.forEach((p) => Object.entries(p.CAT).forEach(([id, x]) => {
    CAT[id] = Object.assign(x, { conseil: x.conseil.replace(/@il/g, TH.il).replace(/@Il/g, TH.il.replace(/^./, (y) => y.toUpperCase())) });
  }));
  var DET = Object.assign({}, ...PLUS.map((p) => p.DET));
  var texte = (e, ar) => (CAT[e.id][ar ? "ar" : "fr"] || CAT[e.id][ar ? "fr" : "ar"])(e);
  var MATIERE = { calcul: "calcul", maths: "maths", arabe: "arabe", francais: "français", anglais: "anglais", lecture: "lecture", cours: "cours" };
  var nue = (q) => String(q || "").replace(/[{}\s\u2066\u2069\u202F\u00A0]/g, "").replace(/−/g, "-");
  var maths = (ex) => ex.type === "vertical" || (ex.kind === "maths" || ex.kind === "defi") && ex.type === "number" || ex.kind === "maths" && ex.type === "choice";
  function calculs(ex, it) {
    if (!maths(ex)) return false;
    if (ex.type === "vertical") return true;
    if (ex.type === "choice") return it.opts.includes(">") && /^[\d+]+…[\d+]+$/.test(nue(it.q));
    return /^[\d+×=_-]+$/.test(nue(it.q)) || !!it.nombre;
  }
  var pourquoi = (ex, it) => it.car || ex.car && ex.car[it.c] || "";
  var analyses = (ex, it) => [it.conj && "*conj", ex.histoire && ex.type === "choice" && "*lire", ex.comme || ex.notion, ex.kind === "en" && "*en"].map((k) => k && DET[k]).filter(Boolean);
  var situation = (ex) => ex.type === "number" && (ex.kind === "maths" || ex.kind === "defi") && DET["*maths"];
  var concerne = (ex, it) => !!(it.err || calculs(ex, it) || pourquoi(ex, it) || analyses(ex, it).length || situation(ex));
  function reconnaitre(ex, it, donne, ans) {
    const g = ex.type === "number" ? parseNum(donne) : donne;
    if (g == null || g === "") return null;
    const dite = it.err && it.err[g];
    if (dite) return typeof dite === "string" ? { id: dite } : Object.assign({}, dite);
    if (ex.type !== "vertical" && (g === it.a || ex.type === "classify" && g === it.c)) return null;
    for (const f of analyses(ex, it)) {
      const e = f(g, it, ex, ans);
      if (e) return e;
    }
    const t = pourquoi(ex, it);
    return calcul(ex, it, donne) || situation(ex) && situation(ex)(g, it, ex, ans) || (t ? { id: "car", t } : null);
  }
  function calcul(ex, it, donne) {
    if (!calculs(ex, it)) return null;
    if (ex.type === "choice") return donne === "" ? null : it.opts.includes(">") ? { id: donne === "=" || it.a === "=" ? "cmp-egal" : "cmp-sens" } : null;
    const g = parseNum(donne);
    if (g == null) return null;
    if (ex.type === "vertical") return g === compute(it) ? null : operation(it.a, it.op || "+", it.b, g, true) || numeration(compute(it), g);
    if (g === it.a) return null;
    const q = nue(it.q);
    let m;
    if (m = /^(\d+)([+×-])(\d+)=(?:__)?$/.exec(q)) {
      const [a, op, b] = [+m[1], m[2], +m[3]];
      if (op === "+" && a % 1e3 === 0 && b < 1e3 && b) return numeration(it.a, g) || operation(a, op, b, g);
      return operation(a, op, b, g) || numeration(it.a, g);
    }
    if ((m = /^(\d+)([+×-])__=(\d+)$/.exec(q)) || (m = /^(\d+)=(\d+)([+×-])__$/.exec(q))) {
      const [a, op, c] = m[0].endsWith("__") ? [+m[2], m[3], +m[1]] : [+m[1], m[2], +m[3]];
      if (op === "×") {
        const x = c / a;
        return Math.abs(g - x) === 1 ? { id: "mul-table", x: a, y: x } : numeration(it.a, g);
      }
      if (op === "+") {
        if (g === a + c) return { id: "manque", verif: `{${a}} + {${g}} = {${a + g}}`, c };
        if ([10, 100, 110, 1e3, 1100, 1110].includes(g - it.a) && c % 100 === 0) {
          const pas = a % 100 ? 100 : 1e3, e = Math.ceil(a / pas) * pas;
          return { id: "complement", a, g, c, etape: e > a && e < c ? e : 0 };
        }
        return numeration(it.a, g) || ecart(it.a, g);
      }
      return null;
    }
    if (m = /^__([+-])(\d+)=(\d+)$/.exec(q)) {
      const [op, b, c] = [m[1], +m[2], +m[3]];
      if (g === Math.abs(exact(c, op, b))) return op === "-" ? { id: "manque", retour: 1, b, c } : { id: "manque", verif: `{${g}} + {${b}} = {${g + b}}`, c };
      return numeration(it.a, g);
    }
    if (/^\d+(\+\d+){2,}=$/.test(q)) {
      const P = q.slice(0, -1).split("+").map(Number);
      if (new Set(P).size > 1) return numeration(it.a, g);
      return P.length < 10 && Math.abs(g - it.a) === P[0] ? { id: "sens-signes" } : g === P[0] + P.length ? { id: "sens-plus" } : Math.abs(g - it.a) <= 2 ? { id: "calcul", i: 0 } : null;
    }
    return it.nombre ? numeration(it.a, g) : null;
  }
  var indice = (err, ar) => err && CAT[err.id] ? rich(texte(err, ar)).replace(/\u2066(.*?)\u2069/g, '<span class="eq" dir="ltr">$1</span>') : "";
  var nom = (err) => err && CAT[err.id] ? CAT[err.id].nom : "";
  function carte(L) {
    const par = {};
    L.filter((x) => CAT[x.id]).forEach((x) => {
      const k = x.id === "car" && x.n ? "car " + x.n : x.id;
      (par[k] = par[k] || []).push(x);
    });
    const titre = (t) => `${esc(CAT[t.id].nom)}${t.id === "car" && t.l[0].n ? ` : <bdi>${esc(t.l[0].n)}</bdi>` : ""}`;
    const T2 = Object.entries(par).map(([k, l]) => ({ id: k.split(" ")[0], l: l.sort((a, b) => a.d < b.d ? -1 : 1) })).sort((a, b) => b.l.length - a.l.length || (a.l[a.l.length - 1].d < b.l[b.l.length - 1].d ? 1 : -1));
    const rep = T2.filter((t) => t.l.length > 1).slice(0, 3), une = T2.filter((t) => !rep.includes(t)).slice(0, 4), vues = T2.reduce((n, t) => n + t.l.length, 0);
    const ex = (x) => {
      if (!x.q) return "";
      const ar = /[\u0600-\u06FF]/.test(x.q);
      return `<bdi class="err-ex" ${ar ? 'dir="rtl" lang="ar"' : 'dir="ltr"'}>${rich(x.q)} <s>${esc(x.given)}</s> ${ar ? "←" : "→"} <b>${esc(x.exp)}</b></bdi>`;
    };
    return `<div class="card e-erreurs"><h3>🔎 Ce que montrent ses réponses</h3>
      ${rep.length ? `<p>Ce qui revient le plus souvent, toutes matières, au premier essai, ces 30 derniers jours :</p><ol class="err-l">${rep.map(({ id, l }) => `<li><b>${titre({ id, l })}</b> <span class="tag">${MATIERE[CAT[id].matiere || "calcul"]}</span> <span class="tag">${l.length} fois, la dernière le ${dateCourte(l[l.length - 1].d)}</span><br>${ex(l[l.length - 1])}<p class="err-c">👉 ${esc(CAT[id].conseil)}</p></li>`).join("")}</ol>` : `<p>${L.length ? "Rien ne se répète pour le moment : pas de difficulté installée." : "Rien à signaler pour le moment. Les explications apparaissent ici après quelques exercices."}</p>`}
      ${une.length ? `<p>Vu aussi, à surveiller seulement : ${une.map((t) => titre(t).replace(/^./, (x) => x.toLowerCase())).join(" ; ")}.</p>` : ""}
      ${L.length ? `<p class="muted small">${plural(L.length, "réponse")} à reprendre sur la période, dont ${vues} avec une explication. C'est l'explication la plus probable, pas une certitude : demandez-lui de vous raconter comment ${TH.il} a fait.</p>` : ""}</div>`;
  }
  var V = (a, op, b) => [{ type: "vertical", kind: "maths" }, { a, b, op }];
  var N = (q, a, plus) => [{ type: "number", kind: "maths" }, Object.assign({ q, a }, plus)];
  var C2 = (q, a) => [{ type: "choice", kind: "maths" }, { q, a, opts: [">", "<", "="] }];
  var CAS = [
    [V(1475, "+", 2368), 3733, "add-retenue"],
    [V(1475, "+", 2368), 3833, "add-retenue"],
    [V(47, "+", 38), 715, "add-colle"],
    [V(900, "+", 300), 200, "add-retenue"],
    [V(2070, "+", 2099), 4069, "add-retenue"],
    [V(2456, "+", 78), 10256, "add-aligne"],
    [V(1200, "+", 300), 900, "signe"],
    [V(1234, "+", 1111), 2355, "add-trop"],
    [V(1475, "+", 2368), 3845, "calcul"],
    [V(52, "-", 38), 26, "sub-inverse"],
    [V(52, "-", 38), 24, "sub-retenue"],
    [V(4352, "-", 1728), 3436, "sub-inverse"],
    [V(4352, "-", 1728), 3634, "sub-retenue"],
    [V(3e3, "-", 1245), 2245, "sub-zero"],
    [V(3e3, "-", 1245), 2e3, "sub-zero"],
    [V(7040, "-", 2395), 9435, "signe"],
    [V(4859, "-", 1236), 3613, "sub-trop"],
    [V(6e3, "-", 3750), 2350, "sub-retenue"],
    [V(425, "×", 3), 1265, "mul-retenue"],
    [V(425, "×", 3), 1295, "mul-avant"],
    [V(243, "×", 2), 246, "mul-copie"],
    [V(205, "×", 3), 645, "mul-zero"],
    [V(425, "×", 3), 428, "signe"],
    [V(37, "×", 6), 216, "mul-table"],
    [N("{7} × {6} =", 42), 48, "mul-table"],
    [N("{7} × {6} =", 42), 13, "signe"],
    [N("{7} × {100} =", 700), 70, "zeros"],
    [N("{4} × {30} =", 120), 12, "zeros"],
    [N("{6} × __ = {42}", 7), 8, "mul-table"],
    [N("{47} + {9} =", 56), 57, "compense"],
    [N("{347} − {99} =", 248), 246, "compense"],
    [N("{47} − {9} =", 38), 56, "signe"],
    [N("{250} + {250} =", 500), 400, "add-retenue"],
    [N("{750} + __ = {1000}", 250), 350, "complement"],
    [N("{750} + __ = {1000}", 250), 1750, "manque"],
    [N("{2400} + __ = {3000}", 600), 1600, "complement"],
    [N("__ − {2000} = {3000}", 5e3), 1e3, "manque"],
    [N("{3000} + {50} =", 3050), 350, "nb-zero"],
    [N("{3000} + {50} =", 3050), 300050, "nb-colle"],
    [N("{3000} + {500} + {40} + {2} =", 3542), 3524, "nb-ordre"],
    [N("ثلاثة آلاف وخمسون :", 3050, { nombre: 1 }), 3500, "nb-zero"],
    [N("{3} آلاف =", 3e3, { nombre: 1 }), 300, "zeros"],
    [N("رقم المئات", 5, { err: { 35: "nb-chiffre" } }), 35, "nb-chiffre"],
    [N("6 + 6 + 6 + 6 =", 24), 18, "sens-signes"],
    [N("6 + 6 + 6 + 6 =", 24), 10, "sens-plus"],
    [C2("{4205} … {4250}", "<"), ">", "cmp-sens"],
    [C2("{4205} … {4000} + {205}", "="), ">", "cmp-egal"],
    // Sans explication certaine, le module se tait.
    [V(1475, "+", 2368), 9999, null],
    [V(52, "-", 38), 14, null],
    [N("{7} × {6} =", 42), 99, null],
    [N("ثمن الكرّاسات؟", 2700), 270, null]
  ];
  function autotest(check) {
    let n = 0;
    const vus = /* @__PURE__ */ new Set();
    const essai = (ex, it, g, id, ans) => {
      const r = reconnaitre(ex, it, g, ans);
      n++;
      check((r && r.id) === id, `Erreurs : ${it.q || it.w || it.a + it.op + it.b} répondu ${g} : ${r && r.id} au lieu de ${id}`);
      if (r) {
        vus.add(r.id);
        ecrit(r);
      }
    };
    CAS.forEach(([[ex, it], g, id]) => essai(ex, it, String(g), id));
    PLUS.forEach((p) => p.CAS.forEach(([cle, it, g, id, ex, ans]) => essai(Object.assign({ type: it.opts ? "choice" : it.conj || Array.isArray(it.a) ? "text" : "number", kind: cle === "*en" ? "en" : "x", notion: cle, items: [it] }, ex), it, g, id, ans)));
    essai({ type: "choice", kind: "ev" }, { q: "…", a: "x", opts: ["x", "y"], car: "لأنّ الجذور تمتصّ الماء." }, "y", "car");
    essai({ type: "classify", kind: "ev", car: ["أ", "ب"] }, { w: "x", c: 1 }, 0, "car");
    const sans = Object.assign({ "nb-colonne": {}, "nb-suite": {}, "nb-grand": {} }, ...PLUS.map((p) => p.SANS_CAS));
    function ecrit(r) {
      ["fr", "ar"].filter((l) => CAT[r.id][l]).forEach((l) => {
        const t = texte(r, l === "ar");
        check(t && !/undefined|NaN|null/.test(t), `Erreurs : ${r.id} (${l}) mal écrit : ${t}`);
        check(!/\bfaux|fausse|erreur|tromp|خطأ|أخطأ/i.test(t), `Erreurs : ${r.id} (${l}) contient un reproche`);
        check(l === "fr" || r.id === "car" || /[\u0600-\u06FF]/.test(t), `Erreurs : ${r.id} sans texte arabe`);
      });
    }
    Object.keys(CAT).forEach((id) => {
      check(CAT[id].nom && CAT[id].conseil && !/@|undefined/.test(CAT[id].conseil) && (CAT[id].fr || CAT[id].ar), `Erreurs : fiche ${id} incomplète`);
      if (!vus.has(id)) check(sans[id] && (ecrit(Object.assign({ id }, sans[id])), true), `Erreurs : ${id} n'a pas de cas de test`);
    });
    for (let a = 1005; a < 9900; a += 487) for (const [op, b] of [["+", 688], ["-", 678], ["×", 6]]) {
      n++;
      check(reconnaitre(...V(a, op, b), String(exact(a, op, b))) === null, `Erreurs : réponse juste expliquée (${a} ${op} ${b})`);
    }
    check(/Rien à signaler/.test(carte([])) && /2 fois/.test(carte([1, 2].map((d) => ({ d: `2026-12-0${d}`, id: "sub-inverse", q: "52 − 38 =", given: "26", exp: "14" })))) && /Rien ne se répète/.test(carte([{ d: "2026-12-01", id: "signe", q: "", given: "", exp: "" }])), "Erreurs : carte du parent");
    return `INFO   erreurs reconnues : ${Object.keys(CAT).length} types, ${n} cas vérifiés`;
  }
  var itemValide = (it) => !it.err || Object.entries(it.err).every(([k, x]) => CAT[x.id || x] && k !== String(it.a) && !/undefined|NaN/.test(texte(x.id ? x : { id: x }, false) + texte(x.id ? x : { id: x }, true)));
  var ERR2 = TH.erreurs ? { reconnaitre, concerne, indice, nom, carte, autotest, itemValide } : null;
  brancherExplications(ERR2);

  // moteur-missions/src/seance/barre.js
  var minutes = () => Math.max(0, Math.floor((Date.now() - run.t0) / 6e4));
  function missionBar() {
    const m = run.m;
    const total = run.phase === "play" ? m.exercices.length : run.hunt.length;
    const pos = run.phase === "play" ? run.ex : run.hp;
    const dots = Array.from({ length: total }, (_, k) => `<span class="dot${k < pos ? " done" : ""}${k === pos ? " cur" : ""}"></span>`).join("");
    return `<div class="mbar"><div class="mtitle">${m.lieu} ${m.entr ? "" : `Mission ${m.id} · `}${esc(m.titre)}</div>
        <div class="dots" aria-label="exercice ${pos + 1} sur ${total}">${dots}</div><div class="clock" id="clock">⏱ ${minutes()} min</div></div>`;
  }
  function startClock() {
    const clock = setInterval(() => {
      const c = document.getElementById("clock");
      if (c) c.textContent = `⏱ ${minutes()} min`;
      if (!run.warned && reglage("pause") && minutes() >= reglage("pause")) {
        run.warned = true;
        toast(`⏱ ${reglage("pause")} minutes déjà ! Termine cette mission, puis fais une pause.`, "info");
      }
    }, 1e4);
    cleanup.push(() => clearInterval(clock));
  }

  // moteur-missions/src/ecrans/entrainement.js
  function htmlFiche(n) {
    const ar = n.mat.rtl, f = n.fiche, r = (t) => rich(iso(t, ar)), L = ar ? ["في هذا الدّرس، ", "أتذكّر", "مثال"] : ["Dans cette leçon, ", "Je retiens", "Exemple"];
    return `<article class="card fiche k-${n.mat.kind}" ${sens(ar ? "rtl" : "ltr")}>${CPT.etiquette({ notion: n.id })}<header class="ex-head"><span class="kicon">📖</span><h2>${rich(n.titre)}</h2></header>
      <p class="f-but">${L[0]}${r(f.but)}</p><p class="f-sit">${r(f.sit)}</p>
      <h3>${L[1]}</h3><ul>${f.regles.map((x) => `<li>${r(x)}</li>`).join("")}</ul><p class="f-ex"><b>${L[2]} :</b> ${r(f.ex)}</p>${f.lecon ? boutonLecon({ lecon: f.lecon, rtl: ar }) : ""}</article>`;
  }
  function porteFiche(run2, idx) {
    if (run2.phase !== "play" || !run2.fiches || run2.fiches[idx] !== 1) return false;
    const n = parId2(run2.m.exercices[idx].notion), s = etatNotion(n.id);
    const el = screen(`${missionBar()}<p class="center f-intro">${commencee(s) ? "🔁 On relit le cours ensemble avant de réessayer." : "✨ Nouvelle notion ! Lis bien cette fiche avant de jouer."}</p>${htmlFiche(n)}
      <div class="actions"><button class="btn primary big" data-compris="1">J'ai lu, je m'entraîne ➜</button></div>`, "fiche-screen");
    startClock();
    brancherLecons(el);
    el.querySelector("[data-compris]").onclick = () => {
      run2.fiches[idx] = 2;
      ecrans.exercice();
    };
    return true;
  }
  var CHEMIN = { monte: (s) => `Niveau ${s.niv - 1} réussi, <b>niveau ${s.niv} débloqué</b> 🚀`, acquis: () => "<b>Notion maîtrisée !</b> 🏆", garde: () => "<b>Toujours maîtrisée !</b> 🏆", bien: (s) => `Niveau ${s.niv} : <b>encore une réussite</b> et ${s.niv < 3 ? "tu passes au suivant" : "tu la maîtrises"}`, encore: (s) => `Niveau ${s.niv} : on la revoit demain`, cours: () => "On relira le cours ensemble la prochaine fois 📖" };
  var chemin = (s) => `<span class="e-pas" aria-hidden="true">${[1, 2, 3].map((k) => {
    const fait = s.acq || k < s.niv;
    return `<i class="${fait ? "fait" : k === s.niv ? "ici" + (s.serie ? " demi" : "") : ""}">${fait ? "✔" : k}</i>`;
  }).join("")}</span>`;
  var jourDit = (ok1, ok2, tot) => `<b>${ok1} sur ${tot}</b>${ok1 === tot ? ", tout juste 👏" : 100 * ok1 / tot >= SEUIL ? ", réussi 👍" : ok2 === tot ? ", puis tout corrigé 🔍" : ok2 > ok1 ? `, puis ${ok2} en cherchant 🔍` : ", on s'entraîne encore 💪"}`;
  function finirSeance() {
    const e = suivi(), d = today();
    let ok = 0, tot = 0;
    run.m.exercices.forEach((ex, k) => {
      const a = run.first[k], b = run.final[k], ok1 = a.filter((x) => x.ok).length, ok2 = b.filter((x) => x.ok).length, s = e.n[ex.notion];
      ok += ok1;
      tot += a.length;
      ajuster(s, ex.niv, ok1, ok2, a.length, d);
    });
    if (ERR2) {
      run.m.exercices.forEach((ex, k) => run.first[k].forEach((x) => {
        if (x.calcul) e.err.push([d, ex.notion, x.err ? x.err.id : "", x.err ? x.q : "", x.given, x.exp]);
      }));
      if (e.err.length > 400) e.err = e.err.slice(-400);
    }
    const rep = run.first.reduce((t, a, k) => t + a.filter((x, j) => !x.ok && run.final[k][j].ok).length, 0);
    compterTemps();
    const jl = journalLigne("E");
    jl.fini = true;
    e.seances.push({ d, ms: Date.now() - run.t0, min: minutes(), ok, tot, rep, ids: run.m.exercices.map((x) => x.notion) });
    if (e.seances.length > 200) e.seances.shift();
    run.fini = true;
    e.encours = null;
    save();
    bilanSeance(true);
  }
  function bilanSeance(neuf) {
    const e = suivi(), sc = e.seances[e.seances.length - 1];
    if (!sc) return accueilEntrainement();
    route("entrainement/bilan");
    const lignes = sc.ids.map(parId2).filter((n) => n && commencee(e.n[n.id])).map((n) => {
      const s = e.n[n.id], [, , ok1, ok2, tot] = s.h[s.h.length - 1];
      return { n, s, ok1, ok2, tot, effet: effetDe(s) };
    });
    const noms = (L) => L.map((l) => nomNotion(l.n)), rep = sc.rep, quand = sc.d === today() ? "Aujourd'hui" : `Le ${dateCourte(sc.d)}`, min = sc.min === void 0 ? Math.floor(sc.ms / 6e4) : sc.min;
    const de = (x) => lignes.filter((l) => l.effet === x), fete = ENC.seance({ acquis: noms(de("acquis")), montes: noms(de("monte")), reussis: noms(lignes.filter((l) => ["bien", "garde"].includes(l.effet))), fragiles: noms(lignes.filter((l) => ["encore", "cours"].includes(l.effet))) });
    const el = screen(`<h1 class="center">${neuf ? "Séance terminée" : "Mon dernier bilan"} 🏋️</h1>${ENC.html(fete)}
      <p class="center muted">${min > 90 ? "" : `⏱ ${min} min · `}séance n° ${e.seances.length}${neuf ? "" : ` du ${dateCourte(sc.d)}`}${rep ? ` · 🔍 ${plural(rep, "erreur retrouvée", "erreurs retrouvées")} ${TH.toutSeul}` : ""}</p>
      <ul class="card e-bilan"><li class="e-tete" aria-hidden="true"><span class="e-t"></span><span class="e-auj">${quand}</span><span class="e-ch">Mon chemin</span></li>${lignes.map((l) => `<li><span class="kicon">${KIND[l.n.mat.kind]}</span><span class="e-t"><bdi>${rich(l.n.titre)}</bdi>${l.n.mat.rtl || l.n.mat.kind === "en" ? `<small>${esc(nomNotion(l.n))}</small>` : ""}</span>
        <span class="e-auj"><small class="e-lab">${quand}</small><span>${jourDit(l.ok1, l.ok2, l.tot)}</span></span><span class="e-ch"><small class="e-lab">Mon chemin</small>${chemin(l.s)}<span>${CHEMIN[l.effet](l.s)}</span></span></li>`).join("")}</ul>
      <div class="actions"><button class="btn ghost" data-carte="1">🗺️ Carte des missions</button><button class="btn primary big" data-entr="1">Mon entraînement ➜</button></div>`, "e-fin");
    if (neuf) ENC.jouer(fete.genre);
    el.querySelector("[data-carte]").onclick = () => {
      poserRun(null);
      ecrans.carte();
    };
    el.querySelector("[data-entr]").onclick = () => {
      poserRun(null);
      accueilEntrainement();
    };
  }
  var etoiles = (s) => {
    const k = !commencee(s) ? 0 : s.acq ? 3 : s.niv - 1;
    return `<span class="e-etoiles" aria-label="${k} sur 3">${"★".repeat(k)}<i>${"★".repeat(3 - k)}</i></span>`;
  };
  var nomsTrimestres = () => {
    const L = TRIS.map((t) => t.trimestre), court = L.slice(0, -1).map((x) => x.replace(/ trimestre$/, ""));
    return court.length ? `${court.join(", ")} et ${L[L.length - 1]}` : L[0];
  };
  var onglets = (actif3) => `<nav class="onglets" aria-label="Partie du jeu"><button type="button" class="${actif3 === "map" ? "on" : ""}" data-ong="map">🗺️ Mes missions<small>je consolide ce que j'ai appris</small></button><button type="button" class="${actif3 === "entr" ? "on" : ""}" data-ong="entr">🏋️ Mon entraînement<small>${esc(nomsTrimestres())}</small></button></nav>`;
  function brancherOnglets(el) {
    el.querySelectorAll("[data-ong]").forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        if (b.dataset.ong === "map") ecrans.carte();
        else accueilEntrainement();
      };
    });
  }
  var sousOnglets = () => TRIS.length < 2 ? "" : `<nav class="tris" aria-label="Trimestre">${TRIS.map((t) => `<button type="button" class="${t === triVu() ? "on" : ""}" data-tri="${t.id}">${esc(t.trimestre)}${t === triCourant() ? "<small>en ce moment</small>" : ""}</button>`).join("")}</nav>`;
  function accueilEntrainement() {
    if (run && !run.fini) leaveRunOk();
    poserRun(null);
    route("entrainement" + (triVu() === triCourant() ? "" : "/" + triVu().id));
    const e = suivi(), c = seanceEnCours(), fait = faitesAujourdhui(), tri = triVu(), ND = NOTIONS.filter((n) => n.tri === tri), acq = ND.filter((n) => (e.n[n.id] || {}).acq).length, jours = new Set(e.seances.map((s) => s.d)).size;
    const el = screen(`${onglets("entr")}
      <div class="map-head"><h1>Mon entraînement du ${esc(tri.trimestre)}</h1><p>${e.seances.length ? `📅 <b>${plural(jours, "jour")}</b> d'entraînement · 🏆 <b>${acq}</b> notion${acq > 1 ? "s" : ""} maîtrisée${acq > 1 ? "s" : ""} sur ${ND.length}` : `Une petite séance par jour, environ 10 minutes, pour travailler les leçons du trimestre et devenir expert${TH.e}.`}</p></div>
      ${sousOnglets()}<div class="actions">${c ? `<button class="btn primary big" data-rep="1">▶ Reprendre ma séance</button>` : fait ? `<span class="e-fait">✅ Séance du jour faite. À demain !</span><button class="btn ghost" data-jour="1">Encore une séance</button>` : '<button class="btn primary big" data-jour="1">▶ Ma séance du jour</button>'}${e.seances.length ? '<button class="btn ghost" data-bilan="1">📋 Mon dernier bilan</button>' : ""}</div>${tri === triCourant() ? "" : `<p class="center muted">${tri.id < triCourant().id ? "🔁 Ici, tu revois un trimestre déjà passé." : "🚀 Ici, tu prends de l'avance."}</p>`}
      ${e.seances.length ? '<p class="center muted e-legende">Mon chemin vers la maîtrise : <b>★</b> niveau 1 réussi · <b>★★</b> niveau 2 réussi · <b>★★★</b> notion maîtrisée</p>' : ""}
      ${tri.MATIERES.map((m) => `<section class="card e-mat k-${m.kind}"><h3>${KIND[m.kind]} ${esc(m.nom)}</h3><div class="e-notions">${m.notions.map((n) => {
      const s = e.n[n.id], non = e.pri[n.id] === "non";
      return `<button type="button" class="e-notion${commencee(s) ? "" : " neuve"}${s && s.acq ? " acq" : ""}" data-n="${n.id}"${non ? " disabled" : ""}><bdi ${sens(m.rtl ? "rtl" : "ltr")}>${rich(n.titre)}</bdi>${non ? "<small>🔒 plus tard</small>" : etoiles(s)}</button>`;
    }).join("")}</div></section>`).join("")}`, "entr-screen");
    brancherOnglets(el);
    el.querySelectorAll("[data-tri]").forEach((x) => {
      x.onclick = () => {
        poserVue(triId(x.dataset.tri));
        accueilEntrainement();
      };
    });
    const b = el.querySelector("[data-jour]");
    if (b) b.onclick = seanceDuJour;
    const r = el.querySelector("[data-rep]");
    if (r) r.onclick = reprendreSeance;
    const bl = el.querySelector("[data-bilan]");
    if (bl) bl.onclick = () => bilanSeance(false);
    el.querySelectorAll("[data-n]").forEach((x) => {
      x.onclick = () => voirNotion(x.dataset.n);
    });
  }
  function allerEntrainement(ou, id) {
    if (ou === "seance" && seanceEnCours()) return reprendreSeance();
    if (ou === "bilan") return bilanSeance(false);
    const n = ou === "notion" && parId2(id);
    poserVue(n ? n.tri : triId(ou) || null);
    return n && suivi().pri[id] !== "non" ? voirNotion(id) : accueilEntrainement();
  }
  function voirNotion(id) {
    const n = parId2(id), s = etatNotion(id);
    route("entrainement/notion/" + id);
    const el = screen(`${htmlFiche(n)}<p class="center">${commencee(s) ? `Niveau ${s.niv} : <b>${NOM_NIV[s.niv]}</b>${s.acq ? " · 🏆 maîtrisée" : ""} · dernier résultat : ${dernier(s)} %` : "✨ Pas encore commencée"}</p>
      <div class="actions"><button class="btn ghost" data-retour="1">← Mon entraînement</button><button class="btn primary big" data-go="1">▶ M'entraîner sur cette notion</button></div>`, "fiche-screen");
    brancherLecons(el);
    el.querySelector("[data-retour]").onclick = accueilEntrainement;
    el.querySelector("[data-go]").onclick = () => nouvelleSeance(() => {
      const st = suivi().n[id] || (suivi().n[id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} });
      st.fiche = false;
      lancerSeance([n], n.mat.nom + ", une notion");
    });
  }
  ecrans.entrainement = accueilEntrainement;

  // moteur-missions/src/ecrans/carte.js
  var NODES = [[95, 515], [245, 435], [120, 315], [275, 200], [455, 265], [565, 430], [735, 480], [855, 345], [700, 215], [880, 130]];
  function seg(i) {
    const [x0, y0] = NODES[i], [x1, y1] = NODES[i + 1], mx = (x0 + x1) / 2;
    return `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  function showMap(opt) {
    opt = opt || {};
    poserParentOuvert(false);
    if (run) sauverEnSortant();
    poserRun(null);
    route("carte");
    const ec = enCours();
    const just = opt.justDone;
    const cur = currentIndex();
    const avatarAt = just != null ? just : cur;
    let svg = `<svg class="map" viewBox="0 0 1000 600" role="img" aria-label="${esc(TH.carteAria)}">
      ${TH.carteDeco.map(([e, x, y]) => `<text class="deco" x="${x}" y="${y}">${e}</text>`).join("")}`;
    for (let i = 0; i < NODES.length - 1; i++) {
      const done = !!mState(MISSIONS[i].id).done;
      svg += `<path class="seg${done ? " done" : ""}${just === i ? " draw" : ""}" d="${seg(i)}"/>`;
    }
    MISSIONS.forEach((m, i) => {
      const ms = mState(m.id);
      const state = ms.done ? "done" : unlocked(i) ? "open" : "locked";
      const opening = just != null && i === just + 1 && state === "open";
      const [x, y] = NODES[i];
      const stars = ms.done ? "★".repeat(ms.stars || 0) + "☆".repeat(3 - (ms.stars || 0)) : "";
      svg += `<g class="node ${state}${opening ? " opening" : ""}" data-m="${i}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="Mission ${m.id} : ${esc(m.titre)}">
        <circle class="halo" r="50"/><circle class="disc" r="40"/>
        <text class="lieu" y="13">${m.lieu}</text>
        <text class="mnum" y="-50">${m.id}</text>
        ${state === "locked" || opening ? `<text class="lock" x="26" y="-18">🔒</text>` : ""}
        ${stars ? `<text class="mstars" y="66">${stars}</text>` : ""}
        ${ec && ec.idx === i ? `<g class="encours-badge"><rect x="-38" y="${stars ? 72 : 50}" width="76" height="26" rx="13"/><text y="${stars ? 90 : 68}">⏸ ${ec.phase === "play" && !ec.ecran.match(/report|correction/) ? `${Math.min(ec.ex, ec.nEx)}/${ec.nEx}` : "🔍"}</text></g>` : ""}</g>`;
    });
    const [ax, ay] = NODES[avatarAt];
    svg += `<g class="avatar" style="transform: translate(${ax}px, ${ay - 76}px)"><text class="av">${TH.avatar}</text></g></svg>`;
    const allDone = MISSIONS.every((m) => mState(m.id).done);
    const next = MISSIONS[cur];
    const ng = nextGrade();
    const el = screen(`${ENTR ? onglets("map") : ""}
      <div class="map-head"><h1>${esc(TH.carteTitre)}</h1>
        <p>Grade : <b>${grade().nom}</b> · ⭐ ${totalStars()}${ng ? ` · encore ${ng.min - totalStars()} ⭐ pour devenir <b>${ng.nom}</b>` : " · grade maximum atteint 🏅"}</p></div>
      <div class="map-wrap">${svg}</div>
      ${ec ? `<div class="card reprise">💾 <b>Mission ${MISSIONS[ec.idx].id} en cours</b> : ${MISSIONS[ec.idx].lieu} ${esc(MISSIONS[ec.idx].titre)}, ${etapeEnCours(ec)}. Ton travail est sauvegardé.</div>` : ""}
      <div class="actions">${ec ? `<button class="btn primary big" data-reprendre="1">▶ Reprendre la mission ${MISSIONS[ec.idx].id}</button>` : allDone ? `<button class="btn primary big" data-diplome="1">🏅 Voir mon diplôme</button><button class="btn ghost" data-m="${MISSIONS.length - 1}">Rejouer une mission</button>` : `<button class="btn primary big" data-m="${cur}">▶ Mission ${next.id} : ${esc(next.titre)}</button>`}</div>`, "map-screen");
    if (ENTR) brancherOnglets(el);
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-diplome]")) {
        ecrans.diplome();
        return;
      }
      if (e.target.closest("[data-reprendre]")) {
        reprendre();
        return;
      }
      const n = e.target.closest("[data-m]");
      if (!n) return;
      const i = +n.dataset.m;
      if (!unlocked(i)) {
        toast(`🔒 Termine d'abord la mission ${i}.`, "warn");
        return;
      }
      ecrans.briefing(i);
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.closest(".node")) e.target.closest(".node").dispatchEvent(new Event("click", { bubbles: true }));
    });
    if (just != null) {
      const p = el.querySelector("path.draw");
      if (p && p.getTotalLength) {
        const L = p.getTotalLength();
        p.style.strokeDasharray = L;
        p.style.strokeDashoffset = L;
        p.getBoundingClientRect();
        p.style.transition = "stroke-dashoffset 1.4s ease-in-out";
        setTimeout(() => {
          p.style.strokeDashoffset = 0;
        }, 300);
      }
      if (just + 1 < NODES.length) {
        setTimeout(() => {
          const g = el.querySelector(".node.opening");
          if (g) g.classList.add("opened");
          SFX.unlock();
          const av = el.querySelector(".avatar");
          const [bx, by] = NODES[just + 1];
          av.style.transform = `translate(${bx}px, ${by - 76}px)`;
        }, 1700);
      }
    }
  }
  ecrans.carte = showMap;

  // moteur-missions/src/ecrans/lignes-resultat.js
  function resRows(first, final, avecPremier, ar) {
    const vide = (g) => g === "" ? '<i class="muted">vide</i>' : esc(g);
    return '<div class="res">' + final.map((r, j) => {
      const r1 = first[j] || r, fixed = !r1.ok && r.ok, fl = r.dir === "rtl" ? "←" : "→";
      const premier = avecPremier && !r1.ok && r1.given !== r.given ? `<span class="r1">1er essai : <s>${vide(r1.given)}</s></span>` : "";
      return `<div class="res-row ${r.ok ? "ok" : "ko"}" ${sens(r.dir)}><span class="mark">${r.ok ? "✔" : "✘"}</span>
            <span class="rq">${r.fig || ""}${rich(r.q)}</span>
            <span class="ra">${r.ok ? `<b>${esc(r.exp)}</b>` : `<s>${vide(r.given)}</s> ${fl} <b>${esc(r.exp)}</b>`}</span>
            ${avecPremier && ERR2 && r1.err ? `<span class="r1" dir="ltr" lang="fr">🔎 ${esc(ERR2.nom(r1.err))}</span>` : ""}${premier}${fixed ? `<span class="badge ok">🔍 réparée ${TH.seul}</span>` : ""}</div>${!avecPremier && ERR2 && !r.ok && r.err ? `<p class="indice" ${sens(ar ? "rtl" : "ltr")}>👉 ${ERR2.indice(r.err, ar)}</p>` : ""}`;
    }).join("") + "</div>";
  }

  // moteur-missions/src/ecrans/correction.js
  function showCorrection() {
    const m = run.m;
    run.ecran = "correction";
    routeRun();
    saveRun();
    const cards = m.exercices.map((ex, k) => {
      const dir = ex.rtl ? "rtl" : "ltr";
      let inner = "";
      if (GRADED(ex.type)) {
        inner = resRows(run.first[k], run.final[k], false, ex.rtl);
      } else if (ex.type === "reading") {
        const n = S.fluence[m.id];
        inner = `<p>${n ? `Score : <b>${n} mots</b> en 1 minute. ${n >= TH.fluence[1] ? "🏆 Objectif de fin d'année atteint !" : n >= TH.fluence[0] ? "🎯 Objectif du moment atteint !" : `Objectif : ${TH.fluence[0]} mots.`}` : "Score non saisi (zone parent de la lecture chrono)."}</p>`;
      } else {
        const a = run.answers[k] || {};
        inner = `<p>${a.done ? "✅ Fait sur le cahier." : "⏳ Pas encore fait sur le cahier."}</p><div class="solution" ${sens(dir)}><b>Corrigé pour le parent :</b> ${rich(ex.solution || "")}</div>`;
      }
      const notes = [ex.note].concat(GRADED(ex.type) && ex.items ? ex.items.map((it) => it.note) : []).filter(Boolean);
      return `<article class="card corr k-${ex.kind}">${CPT.etiquette(ex)}<header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === "paper" ? "📝" : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2></header>
        ${inner}${ex.aide ? `<div class="aide" ${sens(dir)}>${rich(ex.aide)}</div>` : ""}${boutonLecon(ex)}${ex.solution && GRADED(ex.type) ? `<div class="solution" ${sens(dir)}>${rich(ex.solution)}</div>` : ""}
        ${notes.length ? `<details class="parent"><summary>👨 Pour le parent</summary>${notes.map((n) => `<p>${esc(n)}</p>`).join("")}</details>` : ""}</article>`;
    }).join("");
    const el = screen(`<div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">${nomRun(m)}</div><h1>La correction</h1></div></div>
      ${cards}<div class="actions"><button class="btn primary big" data-reward="1">${m.entr ? "🏋️ Mes progrès" : "🎁 Mes récompenses"}</button></div>`, "corr-screen");
    el.querySelector("[data-reward]").onclick = ecrans.recompense;
    brancherLecons(el);
  }
  ecrans.correction = showCorrection;

  // moteur-missions/src/ecrans/diplome.js
  function showDiplome() {
    route("diplome");
    const allDone = MISSIONS.every((m) => mState(m.id).done);
    const el = screen(`<div class="diplome">
        <div class="d-medal">🏅</div><div class="d-big">Diplôme ${/^[aeiouyhéèêàâîôû]/i.test(grade().nom) ? "d'" : "de "}${grade().nom}</div>
        <p class="d-name">décerné à <b>${esc(TH.prenom)}</b></p>
        <p>${allDone ? TH.diplomeTexte : `Missions accomplies : ${MISSIONS.filter((m) => mState(m.id).done).length} sur 10. ${TH.diplomeEncore}`}</p>
        <p class="d-stats">⭐ Étoiles gagnées : <b>${totalStars()}</b> · 📖 Meilleur record de lecture : <b>${bestFluence() || "-"}</b> mots/min</p>
        <div class="d-gadgets">${MISSIONS.filter((m) => mState(m.id).done).map((m) => m.gadget.emoji).join(" ")}</div>
        <p class="d-sign">${TH.signature} : ..........................................</p></div>
      <div class="actions"><button class="btn ghost" data-print="1">🖨️ Imprimer</button><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, "diplome-screen");
    if (allDone) ENC.jouer("trophee");
    el.querySelector("[data-print]").onclick = () => window.print();
    el.querySelector("[data-map]").onclick = () => ecrans.carte();
  }
  ecrans.diplome = showDiplome;

  // moteur-missions/src/noyau/lecture.js
  var VOIX_PAR_MOT = 0.3;
  var VOIX_MIN = 1.5;
  var VOIX_MAX = 40;
  var ESSAIS_LECTURE = 2;
  function lectureParts(ex) {
    const parts = [];
    if (ex.histoire) parts.push(ex.histoire);
    if (ex.type === "paper") parts.push(...ex.taches);
    else if (ex.consigne && countWords([ex.consigne]) >= 4) parts.push(ex.consigne);
    else parts.push(...[ex.titre, ex.consigne].filter(Boolean));
    if (ex.question && ex.items && !/[?؟]/.test(ex.consigne || "")) parts.push(...ex.items.map((it) => it.q));
    return parts;
  }
  var countWords = (parts) => plain(parts.join(" ")).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  var voixRequise = (n) => Math.min(VOIX_MAX, Math.max(VOIX_MIN, n * VOIX_PAR_MOT));

  // moteur-missions/src/services/micro.js
  var MIC = {
    ok: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)),
    start(onLevel) {
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then((stream) => {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        const calib = [];
        let thr = null, voiced = 0, t0 = performance.now(), last = t0;
        const timer = setInterval(() => {
          an.getFloatTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          const rms = Math.sqrt(sum / buf.length), now = performance.now(), dt = now - last;
          last = now;
          if (now - t0 < 400) {
            calib.push(rms);
            onLevel(0, false);
            return;
          }
          if (thr === null) {
            calib.sort((a, b) => a - b);
            thr = Math.min(0.05, Math.max(0.012, 3 * (calib[Math.floor(calib.length * 0.2)] || 0)));
          }
          const on = rms > thr;
          if (on) voiced += dt;
          onLevel(Math.min(1, rms / 0.12), on);
        }, 50);
        return { stop() {
          clearInterval(timer);
          stream.getTracks().forEach((t) => t.stop());
          try {
            ctx.close();
          } catch (e) {
          }
          return voiced;
        } };
      });
    }
  };
  var micImpl = MIC;
  var poserMicImpl = (v) => micImpl = v;

  // moteur-missions/src/ecrans/lecture.js
  var questionActive = (ex) => !!ex.question && reglage("comprehension");
  var lectureActive = (ex) => reglage("voix") && ex.type !== "reading";
  function showLecture(idx, etatDemo) {
    const m = run.m, ex = m.exercices[idx];
    const dir = ex.rtl ? "rtl" : "ltr";
    const parts = lectureParts(ex), mots = countWords(parts), requis = voixRequise(mots);
    const el = screen(`${missionBar()}
      <article class="card lire k-${ex.kind}">
        <header class="ex-head" ${sens(dir)}><span class="kicon">🎙️</span><h2>${rich(ex.titre)}</h2></header>
        <p class="lire-intro">${TH.regle1} Lis-la à voix haute, doucement et en entier, avant de jouer.</p>
        <div class="lire-texte" ${sens(dir)}>${parts.map((p) => `<p>${rich(p)}</p>`).join("")}</div>
        <div class="lire-zone">
          <div class="vu" aria-hidden="true">${"<span></span>".repeat(14)}</div>
          <p class="lire-msg" role="status"></p>
          <button type="button" class="btn primary big" data-lire="1"></button>
        </div>
      </article>`, "lire-screen");
    startClock();
    const btn = el.querySelector("[data-lire]"), msg = el.querySelector(".lire-msg"), zone = el.querySelector(".lire-zone");
    const bars = [...el.querySelectorAll(".vu span")];
    let essais = 0, ctrl = null, etat = null, stopAuto = null;
    const meter = (lvl, on) => bars.forEach((b, k) => {
      const h = Math.max(0.08, lvl * (0.55 + 0.45 * Math.abs(Math.sin(k * 1.7 + performance.now() / 160))));
      b.style.transform = `scaleY(${h.toFixed(2)})`;
      b.classList.toggle("on", on);
    });
    const finir = (statut) => {
      run.lu[idx] = { s: statut, essais };
      later(() => {
        if (run && run.m === m) ecrans.exercice();
      }, statut === "ok" ? 900 : 0);
    };
    const set = (st, texte2) => {
      etat = st;
      zone.className = "lire-zone " + st;
      msg.innerHTML = texte2 || "";
      btn.disabled = false;
      if (st !== "ecoute") meter(0, false);
      btn.textContent = {
        attente: "🎙️ Je lis à voix haute",
        ecoute: "✅ J'ai fini de lire",
        echec: "🎙️ Je relis (2e essai)",
        force: "Jouer ➜",
        ok: "👍 Consigne lue !",
        sansmicro: "✅ J'ai lu à voix haute"
      }[st];
    };
    const arreter = () => {
      if (stopAuto) {
        clearTimeout(stopAuto);
        stopAuto = null;
      }
      if (!ctrl) return 0;
      const v = ctrl.stop();
      ctrl = null;
      return v;
    };
    cleanup.push(arreter);
    const juger = (voiced) => {
      essais++;
      if (voiced >= requis * 1e3) {
        set("ok", TH.bravoLecture);
        btn.disabled = true;
        finir("ok");
      } else if (essais < ESSAIS_LECTURE) {
        set("echec", "Je ne t'ai pas bien entendu. Relis <b>toute</b> la consigne, doucement et à voix haute.");
      } else {
        set("force", `D'accord, tu peux jouer. La prochaine fois, lis toute la consigne à voix haute : ${TH.regle1Rappel}`);
      }
    };
    const sansMicro = () => {
      set("sansmicro", "Le micro n'est pas disponible. Lis la consigne à voix haute à un adulte, puis appuie sur le bouton.");
      btn.disabled = true;
      later(() => {
        btn.disabled = false;
      }, Math.min(30, mots * 0.4) * 1e3);
    };
    const ecouter = () => {
      set("ecoute", "Je t'écoute… Lis toute la consigne, puis appuie sur le bouton.");
      btn.disabled = true;
      let res;
      try {
        res = micImpl.start(meter);
      } catch (e) {
        return sansMicro();
      }
      const go = (c) => {
        if (etat !== "ecoute" || !document.body.contains(btn)) {
          try {
            c.stop();
          } catch (e) {
          }
          return;
        }
        ctrl = c;
        btn.disabled = false;
        stopAuto = AUTO ? null : setTimeout(() => juger(arreter()), (requis * 4 + 60) * 1e3);
      };
      if (res && typeof res.then === "function") res.then(go, sansMicro);
      else go(res);
    };
    btn.onclick = () => {
      if (etat === "attente" || etat === "echec") {
        if (micImpl.ok()) ecouter();
        else sansMicro();
      } else if (etat === "ecoute") juger(arreter());
      else if (etat === "force") finir("force");
      else if (etat === "sansmicro") finir("sansmicro");
    };
    if (etatDemo === "echec") {
      juger(0);
      return;
    }
    if (etatDemo === "force") {
      essais = 1;
      juger(0);
      return;
    }
    if (etatDemo === "ok") {
      set("ok", TH.bravoLecture);
      return;
    }
    if (etatDemo === "sansmicro") return sansMicro();
    if (etatDemo === "ecoute") {
      set("ecoute", "Je t'écoute… Lis toute la consigne, puis appuie sur le bouton.");
      meter(0.7, true);
      return;
    }
    set("attente", `${plural(mots, "mot")} à lire. Quand tu es prêt${TH.e}, appuie sur le bouton et lis.`);
  }
  function showQuestion(idx, etatDemo) {
    const m = run.m, ex = m.exercices[idx], q = ex.question;
    const dir = ex.rtl ? "rtl" : "ltr";
    const el = screen(`${missionBar()}
      <article class="card question k-${ex.kind}">
        <header class="ex-head"><span class="kicon">🤔</span><h2>Qu'est-ce qu'on te demande ?</h2></header>
        <div class="lire-texte small" ${sens(dir)}>${lectureParts(ex).map((p) => `<p>${rich(p)}</p>`).join("")}</div>
        <h3 class="q-titre" ${sens(dir)}>${rich(q.q)}</h3>
        <div class="opts long q-opts" ${sens(dir)}>${q.opts.map((o, k) => `<button type="button" class="opt" data-o="${k}">${rich(o)}</button>`).join("")}</div>
        <p class="lire-msg" role="status"></p>
        <div class="actions"><button type="button" class="btn primary big" data-q-next="1" hidden>À toi de jouer ➜</button></div>
      </article>`, "question-screen");
    startClock();
    const msg = el.querySelector(".lire-msg"), next = el.querySelector("[data-q-next]");
    const btns = [...el.querySelectorAll("[data-o]")];
    let essais = 0;
    const bonne = () => btns.find((b) => q.opts[+b.dataset.o] === q.a);
    const fin = (ok) => {
      run.comp[idx] = { ok, essais };
      btns.forEach((b) => {
        b.disabled = true;
      });
    };
    const montrer = () => {
      bonne().classList.add("good");
      msg.innerHTML = "Voilà ce qu'on te demande. Relis l'énoncé avec cette idée en tête, puis à toi de jouer !";
      fin(false);
      next.hidden = false;
    };
    btns.forEach((b) => {
      b.onclick = () => {
        essais++;
        if (q.opts[+b.dataset.o] === q.a) {
          b.classList.add("good");
          msg.innerHTML = "✔ C'est bien ça ! Maintenant, calcule.";
          fin(true);
          later(() => {
            if (run && run.m === m) ecrans.exercice();
          }, 900);
        } else {
          b.classList.add("bad");
          b.disabled = true;
          if (essais < 2) msg.innerHTML = "Non : ça, l'énoncé te le donne déjà. Relis et cherche ce qu'il faut <b>trouver</b>.";
          else montrer();
        }
      };
    });
    next.onclick = () => ecrans.exercice();
    if (etatDemo === "aide") {
      essais = 2;
      btns.filter((b) => q.opts[+b.dataset.o] !== q.a).forEach((b) => {
        b.classList.add("bad");
        b.disabled = true;
      });
      montrer();
    }
  }
  ecrans.lecture = showLecture;
  ecrans.question = showQuestion;

  // moteur-missions/src/ecrans/exercice.js
  function showExercise() {
    const m = run.m;
    const idx = run.phase === "play" ? run.ex : run.hunt[run.hp];
    const ex = m.exercices[idx];
    run.ecran = "ex";
    routeRun();
    saveRun();
    if (run.entr && porteFiche(run, idx)) return;
    if (run.phase === "play" && lectureActive(ex) && !run.lu[idx]) return ecrans.lecture(idx);
    if (run.phase === "play" && questionActive(ex) && !run.comp[idx]) return ecrans.question(idx);
    const dir = ex.rtl ? "rtl" : "ltr";
    const lang = ex.rtl ? "ar" : ex.kind === "en" ? "en" : "fr";
    const nErr = run.phase === "hunt" ? run.first[idx].filter((r) => !r.ok).length : 0;
    const total = run.phase === "play" ? m.exercices.length : run.hunt.length;
    const pos = run.phase === "play" ? run.ex : run.hp;
    const el = screen(`${missionBar()}
      ${run.phase === "hunt" ? `<div class="hunt-banner">🔍 <b>Chasse aux erreurs</b> : ${plural(nErr, "erreur cachée", "erreurs cachées")} dans cet exercice. Relis, trouve et répare !</div>` : ""}
      <article class="card ex k-${ex.kind}">${CPT.etiquette(ex)}
        <header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === "paper" ? "📝" : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2>
          ${TTS && ex.type !== "reading" ? `<button type="button" class="btn tiny ghost" data-speak="${lang}"${canSpeak(lang) ? "" : " hidden"} title="Écouter la consigne">🔊</button>` : ""}</header>
        ${ex.histoire ? `<div class="histoire"${ex.rtl ? ' dir="rtl" lang="ar"' : ""}>${rich(ex.histoire)}</div>` : ""}
        ${ex.consigne ? `<div class="consigne" ${sens(dir)}>${rich(ex.consigne)}</div>` : ""}
        ${ex.aide ? `<div class="aide" ${sens(dir)}>${rich(ex.aide)}</div>` : ""}${boutonLecon(ex)}
        <div class="ex-body" ${sens(dir)}></div>
      </article>
      <div class="actions">${run.phase === "play" && run.ex > 0 ? '<button class="btn ghost" data-prev="1">← Précédent</button>' : ""}
        <button class="btn primary big" data-ok="1">${pos + 1 < total ? "Valider ➜" : run.phase === "play" ? run.entr ? "Terminer la séance 🏁" : "Terminer la mission 🏁" : "Fin de la chasse 🔍"}</button></div>`, "ex-screen");
    const body = el.querySelector(".ex-body");
    const collect = T[ex.type].render(ex, run.answers[idx], body, { mission: m });
    poserCollectCourant(() => ({ idx, val: collect() }));
    const sp = el.querySelector("[data-speak]");
    if (sp) sp.onclick = () => speak(plain(ex.titre + ". " + (ex.consigne || "")), lang);
    brancherLecons(el);
    startClock();
    const prev = el.querySelector("[data-prev]");
    if (prev) prev.onclick = () => {
      run.answers[idx] = collect();
      run.ex--;
      showExercise();
    };
    const okBtn = el.querySelector("[data-ok]");
    okBtn.onclick = () => {
      const ans = collect();
      const msg = T[ex.type].empty(ex, ans);
      if (msg && !okBtn.dataset.force) {
        okBtn.dataset.force = "1";
        toast(`${msg}<br><small>Appuie encore sur le bouton pour continuer quand même.</small>`, "warn");
        return;
      }
      run.answers[idx] = ans;
      if (run.phase === "play" && !(run.valides || (run.valides = {}))[idx]) {
        run.valides[idx] = 1;
        journalLigne(m.id).exos++;
      }
      if (run.phase === "play") {
        run.ex++;
        if (run.ex < m.exercices.length) {
          showExercise();
          ENC.exerciceFait(run.ex, m.exercices.length, !msg);
        } else endPlay();
      } else {
        const g = T[ex.type].grade(ex, ans), reste = g.filter((r) => !r.ok).length;
        run.hp++;
        if (run.hp < run.hunt.length) showExercise();
        else endHunt();
        ENC.chasseFaite(g.filter((r, j) => r.ok && !run.first[idx][j].ok).length, reste);
      }
    };
  }
  ecrans.exercice = showExercise;

  // moteur-missions/src/ecrans/entrainement-parent.js
  function carteEntrainement() {
    const e = suivi(), rouges = NOTIONS.filter((n) => commencee(e.n[n.id]) && ["rouge", "jaune"].includes(diagnostic(e.n[n.id]).cls));
    const tc = triCourant(), suite = composer(today(), tc);
    return `<div class="card e-parent"><h3>🏋️ Entraînement au quotidien</h3>
      <p><label><b>Trimestre en cours :</b> <select data-tri-parent="1"><option value="">Automatique, d'après la date (${esc((triId(triDate(today())) || tc).trimestre)})</option>${TRIS.map((t) => `<option value="${t.id}"${e.tri === t.id ? " selected" : ""}>${esc(t.trimestre)}</option>`).join("")}</select></label></p>
      <p>${e.seances.length ? `${plural(e.seances.length, "séance")} en ${plural(new Set(e.seances.map((s) => s.d)).size, "jour")}. Les résultats sont plus haut, dans l'évaluation par compétence ; ici, l'organisation des séances et le détail de chaque notion.` : "Pas encore de séance. La première fait découvrir quatre notions, avec leur fiche de cours."}</p>
      ${rouges.length ? `<p><b>À reprendre ensemble :</b> ${rouges.map((n) => `<bdi>${esc(n.titre)}</bdi> (${esc(n.mat.nom)})`).join(", ")}.</p>` : ""}
      <p><b>Prochaine séance :</b> ${suite.map((n) => `<bdi>${esc(n.titre)}</bdi>`).join(" · ") || "aucune notion ouverte"}.</p>
      ${TRIS.map((t) => `<details class="e-tri"${t === tc ? " open" : ""}><summary><b>${esc(t.trimestre)}</b></summary>${t.MATIERES.map((m) => `<details class="e-det"><summary>${KIND[m.kind]} <b>${esc(m.nom)}</b> : ${m.notions.filter((n) => (e.n[n.id] || {}).acq).length} maîtrisée(s), ${m.notions.filter((n) => commencee(e.n[n.id])).length} commencée(s) sur ${m.notions.length}</summary>
        <div class="tscroll"><table class="ptable"><tr><th>Notion</th><th>Niveau</th><th>1er essai, puis après la chasse</th><th>État</th><th>Revient le</th><th>En classe</th></tr>
        ${m.notions.map((n) => {
      const s = e.n[n.id], g = diagnostic(s), h = s && s.h[s.h.length - 1], v = e.pri[n.id] || "";
      return `<tr><td><bdi>${esc(n.titre)}</bdi><br><span class="muted small">${esc(n.src)}</span></td><td>${commencee(s) ? s.niv + " / 3" : "-"}</td><td>${h ? `${pct(h)} %, puis ${pc(h[3], h[4])} %` : "-"}</td><td><span class="obj-etat ${g.cls}">${g.txt}</span></td><td>${commencee(s) ? dateCourte(s.due) : "-"}</td>
          <td><select data-pri="${n.id}" aria-label="Avancement en classe"><option value="">Automatique</option><option value="oui"${v === "oui" ? " selected" : ""}>Vue en classe : priorité</option><option value="non"${v === "non" ? " selected" : ""}>Pas encore : attendre</option></select></td></tr>`;
    }).join("")}</table></div></details>`).join("")}</details>`).join("")}
      <p class="muted small">Le jeu choisit seul : une notion ratée revient le lendemain, une notion réussie revient plus tard à un niveau plus élevé. 80 % du premier coup deux fois de suite (ou 100 % une fois, sur 4 questions au moins) fait monter d'un niveau. Sous 50 % sans réparation, le niveau descend et le cours est remontré. La colonne « En classe » sert à suivre le rythme de l'école. ${plural(reglage("seancesMax"), "séance")} par jour au plus (voir Réglages).</p></div>`;
  }
  var seriesEntrainement = () => {
    const e = suivi(), K = COMPETENCES_NOTIONS;
    return NOTIONS.filter((n) => K[n.id] && commencee(e.n[n.id])).flatMap((n) => {
      const s = e.n[n.id];
      return s.h.map((h) => ({ comp: K[n.id][0], nom: K[n.id][1], d: h[0], n: h[4], ok1: h[2], ok2: h[3], suivi: s.acq ? "🏆 maîtrisée" : `niveau ${s.niv} sur 3` }));
    });
  };
  var erreursEntrainement = () => suivi().err.map(([d, id0, id, q, given, exp]) => ({ d, id, q, given, exp, n: (parId2(id0) || {}).titre }));
  function brancherCarteEntrainement(el) {
    const t = el.querySelector("[data-tri-parent]");
    if (t) t.onchange = () => {
      const e = suivi();
      if (t.value) e.tri = t.value;
      else delete e.tri;
      poserVue(null);
      save();
    };
    el.querySelectorAll("[data-pri]").forEach((x) => {
      x.onchange = () => {
        const e = suivi();
        if (x.value) e.pri[x.dataset.pri] = x.value;
        else delete e.pri[x.dataset.pri];
        save();
      };
    });
  }

  // moteur-missions/src/ecrans/reglages.js
  var ligne2 = (p) => p.type === "oui-non" ? `<label class="chk"><input type="checkbox" data-set="${p.id}"${reglage(p.id) ? " checked" : ""}> ${esc(p.libelle)}</label>` : `<label class="chk choix">${esc(p.libelle)} <select data-set="${p.id}">${p.choix.map(([v, nom2]) => `<option value="${v}"${reglage(p.id) === v ? " selected" : ""}>${esc(nom2)}</option>`).join("")}</select></label>`;
  function carteReglages() {
    const L = PARAMETRES.filter((p) => ENTR || p.id !== "seancesMax"), groupes = [...new Set(L.map((p) => p.groupe))];
    return `<div class="card reglages"><h3>Réglages</h3>${groupes.map((g) => `<h4>${esc(g)}</h4>${L.filter((p) => p.groupe === g).map(ligne2).join("")}`).join("")}</div>`;
  }
  function brancherReglages(el) {
    el.addEventListener("change", (e) => {
      const id = e.target.dataset.set;
      if (!id) return;
      regler(id, parametre(id).type === "oui-non" ? e.target.checked : +e.target.value);
      updateHeader();
    });
  }

  // moteur-missions/src/ecrans/parent.js
  function erreursRecentes() {
    const lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const M = MISSIONS.flatMap((m) => essaisDe(m).flatMap((e) => gradeEssai(m, e.a1).flatMap((g) => (g || []).filter((r) => r.calcul).map((r) => ({ d: e.d, id: r.err ? r.err.id : "", q: r.err ? r.q : "", given: r.given, exp: r.exp })))));
    return M.concat(ENTR ? erreursEntrainement() : []).filter((x) => x.d >= lim);
  }
  var seriesMissions = () => MISSIONS.flatMap((m) => essaisDe(m).flatMap((e) => CPT.resultats(m.exercices, gradeEssai(m, e.a1), gradeEssai(m, e.a2)).map((x) => Object.assign(x, { d: e.d }))));
  var lectureEval = (imp) => {
    const r = imp.find((x) => x.o.id === TH.objLecture);
    return r && r.pts.length ? etatObjectif(r) : null;
  };
  function showParent() {
    if (!leaveRunOk()) return;
    if (!parentOuvert && !params.has("demo")) return ecrans.porteParent();
    route("parent");
    const r = travailResume(), ec = enCours(), imp = impactObjectifs();
    const tuile = (ico, val, lab) => `<div class="tuile"><span class="t-ico">${ico}</span><b>${val}</b><small>${lab}</small></div>`;
    const sansDetail = MISSIONS.filter((m) => mState(m.id).done && !essaisDe(m).length).map((m) => m.id);
    const voir = (m) => essaisDe(m).length || ec && ec.id === m.id ? `<button type="button" class="btn tiny" data-voir="${m.id}">👁 Voir</button>` : mState(m.id).done ? '<span class="muted small">non gardées</span>' : "-";
    const el = screen(`<h1>⚙️ Zone parent</h1>
      <div class="card"><h3>📊 Vue d'ensemble</h3><div class="tuiles">
        ${tuile("🏁", `${r.finies} / 10`, "missions terminées")}${tuile("✏️", r.exos, "exercices faits")}${tuile("📅", r.jours, "jours de travail")}
        ${tuile("⏱", duree(r.ms), "de travail")}${tuile("⭐", totalStars(), "étoiles · " + grade().nom)}${tuile("📖", bestFluence() ? bestFluence() + " mots" : "-", "meilleure lecture en 1 min")}</div>
        ${ec ? `<p class="reprise-note">⏸ Mission ${ec.id} en cours : ${etapeEnCours(ec)}.</p>` : ""}</div>
      ${CPT.evaluation(seriesMissions().concat(ENTR ? seriesEntrainement() : []), lectureEval(imp))}
      ${ERR2 ? ERR2.carte(erreursRecentes()) : ""}
      ${ENTR ? carteEntrainement() : ""}
      <div class="card"><h3>${TH.objTitre}</h3>
        <p>${TH.objIntro} Pour chacun : les réponses justes du premier coup, puis après la chasse aux erreurs, et l'évolution mission par mission.</p>
        ${sansDetail.length ? `<p class="muted small">Mission${sansDetail.length > 1 ? "s" : ""} ${sansDetail.join(", ")} : terminée${sansDetail.length > 1 ? "s" : ""} avant cette version du jeu, réponses non gardées. Elle${sansDetail.length > 1 ? "s" : ""} ne compte${sansDetail.length > 1 ? "nt" : ""} pas dans les pourcentages ; étoiles, premier coup et lecture restent dans le tableau des missions.</p>` : ""}
        ${bilanObjectifs(imp)}
        ${["haute", "moyenne", "basse"].map((p) => `<h4 class="obj-prio ${p}">${PRIO[p]}</h4><div class="obj-grid">${imp.filter((x) => x.o.priorite === p).map(carteObjectif).join("")}</div>`).join("")}
        <p class="muted small">L'état se calcule sur les deux dernières missions qui travaillent l'objectif. 🟢 réussi : au moins 85 % juste du premier coup, sans mission sous 60 % · 🟡 encore fragile : au moins 60 % · 🔴 à retravailler : moins de 60 %. Les tâches sur papier comptent quand vous avez coché leur vérification.</p></div>
      <div class="card"><h3>📂 Le travail de chaque mission</h3>
        <div class="tscroll"><table class="ptable"><tr><th>Mission</th><th>Réponses</th><th>Étoiles</th><th>Premier coup, par compétence</th><th>Lecture</th><th>Consignes lues</th><th>Questions comprises</th></tr>
        ${MISSIONS.map((m) => {
      const s = mState(m.id), l = s.lecture;
      return `<tr><td>${m.id}. ${esc(m.titre)}</td><td>${voir(m)}</td><td>${s.done ? "★".repeat(s.stars) + (s.bonus ? ` +${s.bonus}` : "") : ec && ec.id === m.id ? "⏸ en cours" : "-"}</td><td>${s.done ? ((e) => e ? CPT.pastilles(CPT.resultats(m.exercices, gradeEssai(m, e.a1), gradeEssai(m, e.a2))) : `${s.pct} % <span class="muted small">(réponses non gardées)</span>`)(essaisDe(m)[0]) : "-"}</td><td>${S.fluence[m.id] || "-"}</td><td>${l && l.total ? `${l.lues}/${l.total}${l.forcees ? ` <span class="muted small">(${l.forcees} passée${l.forcees > 1 ? "s" : ""})</span>` : ""}${l.sansMicro ? ` <span class="muted small">(${l.sansMicro} sans micro)</span>` : ""}` : "-"}</td><td>${l && l.questions ? `${l.comprises}/${l.questions}` : "-"}</td></tr>`;
    }).join("")}</table></div>
        <p class="muted small">« 👁 Voir » : chaque exercice avec sa réponse, celle du premier essai et la bonne réponse. «&nbsp;Consignes lues&nbsp;» : lues assez longtemps au micro. «&nbsp;Passée&nbsp;» : deux essais trop courts, l'exercice s'est ouvert quand même. «&nbsp;Questions comprises&nbsp;» : bonne réponse à «&nbsp;Qu'est-ce qu'on te demande&nbsp;?&nbsp;» en deux essais au plus.</p></div>
      <div class="card"><h3>🗓️ Travail réalisé</h3>
        <div class="tscroll">${travailTable(60)}</div>
        <p class="muted small">Tout est enregistré sur cet appareil au fil de l'eau : une mission interrompue (appli fermée, retour à la carte) reprend là où elle s'était arrêtée. Le temps compte les minutes passées dans les missions (une pause de plus de 5 minutes n'est pas comptée).</p></div>
      ${carteReglages()}
    <div class="card"><h3>Comment ça marche</h3>
        <p>Une mission par jour pendant les vacances, puis deux ou trois par semaine. Compter 15 à 20 minutes. Les rédactions, la dictée et la copie se font sur le cahier papier : l'écran sert aux exercices qui se corrigent seuls.</p>
        <p>À la fin d'une mission, le jeu annonce seulement le nombre d'erreurs par exercice. ${TH.prenom} part à leur recherche (chasse aux erreurs) ; chaque erreur retrouvée ${TH.seul} rapporte une étoile bonus (2 au maximum par mission, pour qu'il ne soit jamais rentable de se tromper exprès). Puis la correction complète s'affiche, avec des notes pour vous.</p>
        <p>Étoiles : 1 pour la mission terminée, 1 si 70 % est juste du premier coup, 1 si tout est réparé à la fin. Grades : ${D.GRADES.slice(1).map((g) => `${g.min} ⭐ ${g.nom}`).join(", ")}.</p>
        <p>🎙️ Lecture des consignes : avant chaque exercice, ${TH.prenom} lit la consigne à voix haute. Le micro mesure seulement qu'${TH.il} parle assez longtemps pour la longueur du texte : <b>aucun son n'est enregistré ni conservé</b>, rien ne quitte l'appareil. Après deux essais trop courts, l'exercice s'ouvre quand même et c'est noté dans le tableau des missions. Sans micro, ${TH.il} lit la consigne à un adulte. Pour les problèmes, une mini-question « Qu'est-ce qu'on te demande ? » vérifie qu'${TH.il} a compris ce qu'il faut trouver.</p>
        <p>Lecture chrono : lancez le chrono, comptez les mots lus correctement (le nombre gris en fin de ligne aide) et saisissez le score dans la zone parent de l'exercice.</p></div>
      <div class="card"><button class="btn danger" data-reset="1">Effacer toute la progression</button></div>
      <p class="center muted small" data-version="1">${versionJeu()}</p>
      <div class="actions"><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, "parent-screen");
    brancherReglages(el);
    if (ENTR) brancherCarteEntrainement(el);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-voir]");
      if (b) ecrans.travail(+b.dataset.voir);
    });
    el.querySelector("[data-reset]").onclick = () => {
      if (window.confirm("Effacer toutes les étoiles, missions, scores de lecture et tout le travail enregistré ?")) {
        poserS(fresh());
        save();
        ecrans.carte();
        toast("Progression effacée.", "info");
      }
    };
    el.querySelector("[data-map]").onclick = () => ecrans.carte();
  }
  ecrans.parent = showParent;

  // moteur-missions/src/ecrans/porte-parent.js
  var ecranParent = (r) => {
    const [, quoi, id, essai] = r.split("/");
    return quoi === "mission" ? ecrans.travail(+id, essai === void 0 ? null : essai === "encours" ? essai : +essai) : ecrans.parent();
  };
  function showPorteParent(ensuite) {
    ensuite = ensuite || "parent";
    route(ensuite);
    const [a0, a1, b0, b1] = TH.porte, a = a0 + Math.floor(Math.random() * (a1 - a0 + 1)), b = b0 + Math.floor(Math.random() * (b1 - b0 + 1));
    const el = screen(`<h1>⚙️ Zone parent</h1>
      <div class="card porte"><p>Cette zone est réservée aux adultes : on y trouve les réponses, le suivi et les réglages.</p>
        <p class="porte-q">Pour entrer : <b>${a} × ${b}</b> = <input class="in-num" inputmode="numeric" autocomplete="off" data-porte="1" aria-label="résultat"></p>
        <div class="actions"><button class="btn ghost" data-map="1">🗺️ Carte</button><button class="btn primary" data-entrer="1">Entrer</button></div></div>`, "porte-screen");
    const inp = el.querySelector("[data-porte]");
    const go = () => {
      if (parseNum(inp.value) === a * b) {
        poserParentOuvert(true);
        ecranParent(ensuite);
        return;
      }
      toast("Ce n'est pas le bon résultat.", "warn");
      showPorteParent(ensuite);
    };
    el.querySelector("[data-entrer]").onclick = go;
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") go();
    });
    el.querySelector("[data-map]").onclick = () => ecrans.carte();
    if (!DEMO) setTimeout(() => inp.focus(), 50);
  }
  ecrans.porteParent = showPorteParent;

  // moteur-missions/src/ecrans/rapport.js
  function showReport(fete) {
    const m = run.m, g = D.EQUIPE[TH.guideRapport];
    run.ecran = "report";
    routeRun();
    saveRun();
    const errs = run.first.map((r) => r ? r.filter((x) => !x.ok).length : 0);
    const tot = errs.reduce((a, b) => a + b, 0);
    const rows = m.exercices.map((ex, k) => {
      let badge;
      if (ex.type === "reading") badge = `<span class="badge info">📖 ${S.fluence[m.id] ? S.fluence[m.id] + " mots" : "lecture"}</span>`;
      else if (ex.type === "paper") badge = `<span class="badge info">📝 cahier</span>`;
      else badge = errs[k] ? `<span class="badge err">🔍 ${plural(errs[k], "erreur")}</span>` : `<span class="badge ok">✔ 0 erreur</span>`;
      return `<li class="rep-row"><span class="kicon">${ex.type === "paper" ? "📝" : KIND[ex.kind]}</span><span class="rep-t"><bdi ${sens(ex.rtl ? "rtl" : "ltr")}>${rich(ex.titre)}</bdi>${CPT.etiquette(ex)}</span>${badge}</li>`;
    }).join("");
    const bilan = ENC.rapport(CPT.trier(CPT.resultats(m.exercices, run.first), 100));
    const line = tot === 0 ? m.entr ? "Rapport de séance : aucune erreur, bravo ! 🎉" : TH.zeroErreur : `Rapport de ${m.entr ? "séance" : "mission"} : il reste ${plural(tot, "erreur cachée", "erreurs cachées")}. ${TH.chercheSeul}${m.entr ? "" : " Chaque erreur retrouvée vaut une étoile bonus."}`;
    const el = screen(`
      <div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">${nomRun(m)}</div><h1>${m.entr ? "Rapport de séance" : "Rapport de mission"}</h1></div></div>
      ${ENC.html(bilan)}
      <div class="briefing"><div class="guide"><div class="guide-av">${g.emoji}</div><div class="guide-name">${g.nom}</div></div><div class="bubble">${esc(line)}</div></div>
      <ul class="card report">${rows}</ul>
      <div class="actions">${tot ? '<button class="btn ghost" data-skip="1">Voir la correction sans chercher</button><button class="btn primary big" data-hunt="1">🔍 Chasser les erreurs</button>' : '<button class="btn primary big" data-skip="1">Voir la correction ➜</button>'}</div>`, "report-screen");
    if (fete) ENC.jouer(bilan.genre);
    const h = el.querySelector("[data-hunt]");
    if (h) h.onclick = () => {
      run.phase = "hunt";
      run.hunt = errs.map((n, k) => n ? k : -1).filter((k) => k >= 0);
      run.hp = 0;
      ecrans.exercice();
    };
    el.querySelector("[data-skip]").onclick = () => {
      run.final = run.first;
      ecrans.correction();
    };
  }
  ecrans.rapport = showReport;

  // moteur-missions/src/seance/bilan.js
  var BONUS_MAX = 2;
  function computeStars() {
    let tot = 0, firstOk = 0, finalOk = 0, bonus = 0;
    run.first.forEach((r, k) => {
      if (!r) return;
      r.forEach((x, j) => {
        tot++;
        if (x.ok) firstOk++;
        if (run.final[k][j].ok) finalOk++;
        if (!x.ok && run.final[k][j].ok) bonus++;
      });
    });
    const pct2 = tot ? firstOk / tot : 1;
    return { pct: pct2, found: bonus, bonus: Math.min(BONUS_MAX, bonus), crit: [true, pct2 >= 0.7, finalOk === tot] };
  }
  function lectureStats() {
    const L = Object.values(run.lu || {}), Q = Object.values(run.comp || {});
    if (!L.length && !Q.length) return null;
    const n = (s) => L.filter((x) => x.s === s).length;
    return { total: L.length, lues: n("ok"), forcees: n("force"), sansMicro: n("sansmicro"), questions: Q.length, comprises: Q.filter((x) => x.ok).length };
  }

  // moteur-missions/src/ecrans/recompense.js
  function showReward() {
    if (run.entr) return finirSeance();
    const m = run.m, prev = mState(m.id);
    const gBefore = grade();
    const { pct: pct2, found, bonus, crit } = computeStars();
    const s = crit.filter(Boolean).length;
    const firstTime = !prev.done;
    const lec = lectureStats();
    S.missions[m.id] = { done: true, stars: Math.max(prev.stars || 0, s), bonus: Math.max(prev.bonus || 0, bonus), date: today(), pct: Math.round(pct2 * 100), lecture: lec || prev.lecture };
    const essais = travailDe(m.id);
    essais.push({ d: today(), nEx: m.exercices.length, a1: deepCopy(run.firstAnswers || run.answers), a2: deepCopy(run.answers), flu: S.fluence[m.id] || null, ms: Date.now() - run.t0, etoiles: s + bonus, pct: Math.round(pct2 * 100) });
    if (essais.length > 4) essais.splice(1, 1);
    compterTemps();
    const jl = journalLigne(m.id);
    jl.fini = true;
    jl.etoiles = s + bonus;
    run.fini = true;
    S.encours = null;
    save();
    const gAfter = grade();
    const comp = CPT.resultats(m.exercices, run.first, run.final), fete = ENC.mission(Object.assign({ pct: pct2, tout: s === 3, repare: found }, CPT.trier(comp, 80)));
    ecranRecompense({ id: m.id, crit, found, bonus, lec, firstTime, promo: gAfter.nom !== gBefore.nom, t: minutes(), fete });
    crit.forEach((c, k) => {
      if (c) setTimeout(SFX.star, 300 + k * 450);
    });
    setTimeout(() => ENC.jouer(fete.genre), 1300);
  }
  function ecranRecompense(R) {
    const { crit, found, bonus, lec, firstTime, promo, t, fete } = R, idx = MISSIONS.findIndex((x) => x.id === R.id), m = MISSIONS[idx], gAfter = grade(), ng = nextGrade();
    route(`mission/${m.id}/recompense`, R);
    const labels = ["Mission terminée", "70 % juste du premier coup", "Tout est réparé à la fin"];
    const el = screen(`
      <h1 class="center">${esc(TH.felicitations)}</h1>${ENC.html(fete)}
      <div class="big-stars">${crit.map((c, k) => `<span class="bstar${c ? " won" : ""}" style="--d:${0.3 + k * 0.45}s">★</span>`).join("")}</div>
      <ul class="card crit">${crit.map((c, k) => `<li class="${c ? "ok" : ""}">${c ? "⭐" : "☆"} ${esc(labels[k])}</li>`).join("")}
        ${found ? `<li class="ok bonus">✨ +${plural(bonus, "étoile bonus", "étoiles bonus")} : ${plural(found, "erreur retrouvée", "erreurs retrouvées")} ${TH.toutSeul} !${found > bonus ? ` <span class="muted small">(2 étoiles bonus au maximum par mission)</span>` : ""}</li>` : ""}
        ${lec && lec.total ? `<li class="${lec.lues === lec.total ? "ok" : ""}">🎙️ Consignes lues à voix haute : ${lec.lues} sur ${lec.total}${lec.questions ? ` · 🤔 Questions comprises : ${lec.comprises} sur ${lec.questions}` : ""}</li>` : ""}</ul>
      ${firstTime ? `<div class="gadget"><div class="gadget-card"><div class="g-emoji">${m.gadget.emoji}</div><div>${TH.nouveauGadget}<br><b>${esc(m.gadget.nom)}</b></div></div></div>` : ""}
      ${promo ? `<div class="card promo">🎖️ Nouveau grade : <b>${gAfter.nom}</b> !</div>` : ""}
      <div class="card"><div>⭐ Total : <b>${totalStars()}</b> étoiles · Grade : <b>${gAfter.nom}</b></div>
        <div class="bar"><span style="width:${Math.min(100, Math.round(100 * totalStars() / 30))}%"></span></div>
        <p class="muted small">${ng ? `Encore ${ng.min - totalStars()} ⭐ pour devenir ${ng.nom}.` : `Grade maximum : ${D.GRADES[D.GRADES.length - 1].nom} 🏅`} Temps de la mission : ${t} min.</p></div>
      <div class="actions">${m.id === MISSIONS.length ? '<button class="btn primary big" data-diplome="1">🏅 Mon diplôme</button>' : ""}
        <button class="btn ${m.id === MISSIONS.length ? "ghost" : "primary big"}" data-map="1">🗺️ Retour à la carte</button></div>`, "reward-screen");
    el.querySelector("[data-map]").onclick = () => {
      poserRun(null);
      ecrans.carte({ justDone: firstTime ? idx : null });
    };
    const dp = el.querySelector("[data-diplome]");
    if (dp) dp.onclick = () => {
      poserRun(null);
      ecrans.diplome();
    };
  }
  ecrans.recompense = showReward;
  ecrans.recompenseGardee = ecranRecompense;

  // moteur-missions/src/ecrans/travail.js
  function showTravail(mid, quel) {
    const m = MISSIONS.find((x) => x.id === mid);
    if (!m) return ecrans.parent();
    route(`parent/mission/${mid}${quel == null ? "" : "/" + quel}`);
    const essais = essaisDe(m), ec = enCours() && enCours().id === mid ? enCours() : null;
    if (quel == null) quel = essais.length ? essais.length - 1 : "encours";
    if (quel === "encours" && !ec) quel = essais.length - 1;
    let a1, a2, flu, valides = null, entete;
    if (quel === "encours") {
      a2 = ec.answers || [];
      a1 = ec.firstAnswers || a2;
      flu = S.fluence[mid];
      if (!ec.first) valides = ec.valides || {};
      entete = `<p>⏸ <b>Mission en cours</b> : ${etapeEnCours(ec)}. Réponses provisoires : la mission n'est pas terminée.</p>`;
    } else {
      const e = essais[quel];
      if (!e) return ecrans.parent();
      a1 = e.a1;
      a2 = e.a2;
      flu = e.flu;
      const g = gradeEssai(m, a2).filter(Boolean).flat();
      entete = `<p>✅ Terminée le <b>${dateCourte(e.d)}</b> · ⭐ ${e.etoiles} · ⏱ ${duree(e.ms)} · erreurs restantes après la chasse : <b>${g.filter((x) => !x.ok).length}</b></p><p>Premier coup, par compétence : ${CPT.pastilles(CPT.resultats(m.exercices, gradeEssai(m, a1), gradeEssai(m, a2)))}</p>`;
    }
    const onglets2 = essais.map((e, i) => ({ k: i, lab: `${i === 0 ? "1re fois" : "Rejouée"} · ${dateCourte(e.d)}` })).concat(ec ? [{ k: "encours", lab: "⏸ En cours" }] : []);
    const g1 = gradeEssai(m, a1), g2 = gradeEssai(m, a2);
    const cards = m.exercices.map((ex, k) => {
      const dir = ex.rtl ? "rtl" : "ltr";
      const objs = ex.obj.map((id) => OBJ.find((o) => o.id === id)).filter(Boolean).map((o) => `<span class="tag obj">🎯 ${o.id}. ${esc(o.titre)}</span>`).join("");
      let inner, bilan = "";
      if (valides && !valides[k]) inner = '<p class="muted">Pas encore fait.</p>';
      else if (GRADED(ex.type)) {
        const e1 = g1[k].filter((r) => !r.ok).length, e2 = g2[k].filter((r) => !r.ok).length;
        const provisoire = quel === "encours" && !ec.first;
        bilan = provisoire ? e2 ? `<span class="badge err">${plural(e2, "erreur")} pour l'instant</span>` : `<span class="badge ok">✔ tout juste pour l'instant</span>` : !e1 ? '<span class="badge ok">✔ tout juste du premier coup</span>' : `<span class="badge ${e2 ? "err" : "ok"}">${plural(e1, "erreur")} au premier essai · ${e2 ? `${e2} restante${e2 > 1 ? "s" : ""}` : "toutes réparées"}</span>`;
        inner = resRows(g1[k], g2[k], true);
      } else if (ex.type === "reading") {
        inner = `<p>${flu ? `Score : <b>${flu} mots</b> en 1 minute.` : "Score non saisi."}</p>`;
      } else {
        const a = a2[k] || {}, checks = Array.isArray(a.checks) ? a.checks : [];
        inner = `<p>${a.done ? "✅ Fait sur le cahier." : "⏳ Pas indiqué comme fait."}</p>` + (checks.some(Boolean) ? `<div class="checks" ${sens(dir)}>${ex.checklist.map((c, j) => `<span class="${checks[j] ? "ok" : "ko"}">${checks[j] ? "✔" : "✘"} ${esc(c)}</span>`).join("")}</div>` : '<p class="muted small">Vérification du parent pas encore cochée.</p>');
      }
      const notes = [ex.note].concat(GRADED(ex.type) && ex.items ? ex.items.map((it) => it.note) : []).filter(Boolean);
      return `<article class="card corr k-${ex.kind}">${CPT.etiquette(ex)}<header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === "paper" ? "📝" : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2></header>
        <div class="bilan-ex" dir="ltr">${bilan}<span class="obj-tags">${objs}</span></div>${inner}
        ${notes.length ? `<details class="parent"><summary>👨 Pièges fréquents</summary>${notes.map((n) => `<p>${esc(n)}</p>`).join("")}</details>` : ""}</article>`;
    }).join("");
    const el = screen(`<div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">Mission ${m.id} · ${TH.travailDe}</div><h1>${esc(m.titre)}</h1></div></div>
      <div class="card travail-entete">${entete}
        ${onglets2.length > 1 ? `<div class="onglets">${onglets2.map((o) => `<button type="button" class="btn small${o.k === quel ? " primary" : " ghost"}" data-essai="${o.k}">${o.lab}</button>`).join("")}</div>` : ""}
        <p class="muted small">✔ juste · ✘ faux, avec la bonne réponse · « 1er essai » : sa réponse avant la chasse aux erreurs.</p></div>
      ${cards}<div class="actions"><button class="btn primary" data-retour="1">← Tableau de bord</button></div>`, "travail-screen");
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-essai]");
      if (!b) return;
      showTravail(mid, b.dataset.essai === "encours" ? "encours" : +b.dataset.essai);
    });
    el.querySelector("[data-retour]").onclick = () => ecrans.parent();
  }
  ecrans.travail = showTravail;

  // moteur-missions/src/demo/reponses.js
  function demoAnswers(ex) {
    const a = deepCopy(T[ex.type].correct(ex));
    if (!GRADED(ex.type)) return a;
    switch (ex.type) {
      case "number":
        a[0] = String(ex.items[0].a + 100);
        break;
      case "choice":
        a[0] = ex.items[0].opts.find((o) => o !== ex.items[0].a);
        break;
      case "text":
        a[0] = "xx";
        break;
      case "vertical":
        a[0].r = String(compute(ex.items[0]) + 10);
        break;
      case "select":
        a[0] = !a[0];
        break;
      case "classify":
        a[0] = (a[0] + 1) % ex.cats.length;
        break;
      case "order":
        a.reverse();
        break;
      case "repair":
        a[0] = tokenize(ex.items[0].s);
        break;
    }
    return a;
  }
  var toutLu = (m) => Object.fromEntries(m.exercices.map((ex, k) => [k, { s: "ok", ok: true, essais: 1 }]));

  // moteur-missions/src/demo/entrainement.js
  var ecarts = [];
  function simuler(jours, chance, rep, r, tri) {
    let d = "2027-01-04";
    const e = suivi(), compos = [];
    for (let k = 0; k < jours; k++, d = jour(d, 1)) {
      const L = composer(d, tri || triCourant());
      compos.push(L.map((n) => [n.id, commencee(e.n[n.id])]));
      let ok = 0, tot = 0;
      L.forEach((n) => {
        const s = e.n[n.id] || (e.n[n.id] = { niv: 1, serie: 0, acq: 0, due: d, h: [], fiche: true, vus: {} }), N2 = 5, a = Array.from({ length: N2 }, () => r.f() < chance(n, s)), o1 = a.filter(Boolean).length, o2 = o1 + a.filter((x) => !x && r.f() < rep).length;
        ok += o1;
        tot += N2;
        const { effet } = ajuster(s, s.niv, o1, o2, N2, d);
        if (effetDe(s) !== effet) ecarts.push(`${n.id} : ${effetDe(s)} au lieu de ${effet}`);
      });
      e.seances.push({ d, ms: 6e5, ok, tot, rep: 0, ids: L.map((n) => n.id) });
    }
    return compos;
  }
  function demoEntrainement(p) {
    const quoi = p.get("ecran") || "accueil", r = hasard(5);
    poserVue(triId(p.get("tri")) || null);
    if (p.has("jours")) simuler(+p.get("jours"), (n) => ({ maths: 0.75, arabe: 0.85, eveil: 0.92, francais: 0.6, anglais: 0.95 })[n.mat.id], 0.5, r);
    if (quoi === "fiche") return voirNotion(p.get("n") || "m-sens");
    if (quoi === "ex") {
      const n = parId2(p.get("n"));
      poserRun({ idx: -1, entr: true, fiches: {}, m: { id: "E", entr: true, lieu: "🏋️", titre: "Démo", exercices: [fabriquer(n, +p.get("niv") || 1, hasard(+p.get("g") || 3), {})] }, ex: 0, answers: [], phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: { 0: { s: "ok" } }, comp: { 0: { ok: true } } });
      return ecrans.exercice();
    }
    if (quoi === "fin") {
      lancerSeance(composer(today(), triVu()), "Démo");
      run.answers = run.m.exercices.map((ex, k) => k % 2 ? demoAnswers(ex) : T[ex.type].correct(ex));
      run.first = gradeAll(run.answers);
      run.final = gradeAll(run.m.exercices.map((ex) => T[ex.type].correct(ex)));
      return finirSeance();
    }
    if (quoi === "bilan") {
      const ids = (p.get("seance") || "m-nombres:4-5-5,a-madi:6-6-6,e-respiration:5-5-5,f-present:6-6-6").split(",").map((x) => {
        const [id, r3] = x.split(":"), [a, b, c] = r3.split("-").map(Number), s = suivi().n[id] || (suivi().n[id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} });
        ajuster(s, s.niv, a, b, c, today());
        return id;
      });
      suivi().seances.push({ d: today(), ms: 0, min: +p.get("min") || 4, ok: 0, tot: 0, rep: ids.reduce((t, id) => {
        const h = suivi().n[id].h.slice(-1)[0];
        return t + h[3] - h[2];
      }, 0), ids });
      return bilanSeance(!p.has("relu"));
    }
    if (quoi === "erreurs" || quoi === "parent" && ERR2 && p.has("jours")) {
      const calcul2 = "m1-nombres:3,m1-addition:2,m1-soustraction:2,m-sens:1,m-tables:2,m-poser:3,m1-complement:2", autres = "m1-metre:2,m-problemes:2,m3-perimetre-rect:1,a1-madi:1,a3-kana:2,e1-corps:1,e1-plante:1,f1-sujet:3,f-gn:1,n-food:2";
      const ex = (p.get("err") || (quoi === "parent" ? `${calcul2},${autres}` : calcul2)).split(",").map((x) => x.split(":")).filter(([id]) => parId2(id)).map(([id, k]) => fabriquer(parId2(id), +k || 1, r, {}));
      const rate = ex.map((x, k) => {
        const a = deepCopy(T[x.type].correct(x));
        x.items.forEach((it, i) => {
          if (i > 1 || (k + i) % 4 === 3) return;
          const poss = x.type === "choice" ? it.opts : x.type === "classify" ? x.cats.map((c, j) => j) : x.type === "text" ? it.conj ? it.conj.F : [] : Array.from({ length: 9999 }, (_, g) => String(g)), par = {};
          poss.forEach((g) => {
            const c = ERR2.reconnaitre(x, it, g);
            if (c && !["calcul", "add-trop", "sub-trop", "nb-ordre"].includes(c.id)) (par[c.id] = par[c.id] || []).push(g);
          });
          const id = r.un(Object.keys(par));
          if (id) {
            const g = r.un(par[id]);
            if (x.type === "vertical") a[i].r = g;
            else a[i] = g;
          }
        });
        return a;
      });
      poserRun({ idx: -1, entr: true, fiches: {}, m: { id: "E", entr: true, lieu: "🏋️", titre: "Démo", exercices: ex }, ex: 0, answers: rate, phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} });
      run.first = run.final = gradeAll(rate);
      if (quoi === "erreurs") return reprendreEcran(Object.assign(run, { ecran: "correction" }));
      ex.forEach((x, k) => run.first[k].forEach((y) => {
        if (y.calcul) suivi().err.push([today(), x.notion, y.err ? y.err.id : "", y.err ? y.q : "", y.given, y.exp]);
      }));
      poserRun(null);
    }
    if (quoi === "parent") {
      poserParentOuvert(true), ecrans.parent();
      document.querySelectorAll(".e-det").forEach((x, i) => {
        x.open = i < 2;
      });
      return;
    }
    if (quoi === "seance") return lancerSeance(composer(today(), triVu()), "Démo");
    return ecrans.entrainement();
  }

  // moteur-missions/src/demo/demo.js
  function seedDone(n) {
    const ancien = +params.get("ancien") || 0;
    for (let k = 0; k < n; k++) {
      const m = MISSIONS[k], d = `2026-12-${String(8 + k).padStart(2, "0")}`;
      S.missions[m.id] = { done: true, stars: k % 3 === 2 ? 2 : 3, bonus: k % 2, date: d, pct: 80 + k, lecture: { total: 6, lues: 6 - k % 2, forcees: k % 2, sansMicro: 0, questions: 1 + k % 2, comprises: 1 } };
      S.fluence[m.id] = 62 + k * 3;
      S.journal.push({ d, m: m.id, exos: m.exercices.length, ms: (14 + k) * 6e4, fini: true, etoiles: (k % 3 === 2 ? 2 : 3) + k % 2 });
      if (k < ancien) continue;
      const juste = (ex) => deepCopy(T[ex.type].correct(ex));
      S.travail[m.id] = [{
        d,
        nEx: m.exercices.length,
        flu: S.fluence[m.id],
        ms: (14 + k) * 6e4,
        etoiles: 3,
        pct: 80 + k,
        a1: m.exercices.map((ex, j) => (j + k) % 3 === 0 ? demoAnswers(ex) : juste(ex)),
        a2: m.exercices.map((ex, j) => (j + k) % 6 === 0 ? demoAnswers(ex) : juste(ex))
      }];
    }
  }
  function demo(what) {
    const mi = Math.max(0, Math.min(9, (+params.get("m") || 1) - 1));
    seedDone(+params.get("done") || (["brief", "ex", "report", "hunt", "correction", "reward"].includes(what) ? mi : what === "travail" ? mi + 1 : 0));
    if (params.has("encours")) {
      const i = Math.min(9, +params.get("done") || 0), m = MISSIONS[i];
      S.encours = { idx: i, id: m.id, nEx: m.exercices.length, ex: 3, phase: "play", ecran: "ex", answers: m.exercices.slice(0, 3).map(demoAnswers), lu: { 0: { s: "ok" }, 1: { s: "ok" }, 2: { s: "ok" } }, comp: {}, hunt: [], hp: 0, valides: { 0: 1, 1: 1, 2: 1 }, elapsed: 7 * 6e4 };
      S.journal.push({ d: "2026-12-21", m: m.id, exos: 3, ms: 7 * 6e4, fini: false });
    }
    const fakeRun = () => {
      poserRun({ idx: mi, m: MISSIONS[mi], ex: 0, answers: MISSIONS[mi].exercices.map((ex) => params.has("juste") ? deepCopy(T[ex.type].correct(ex)) : demoAnswers(ex)), phase: "play", t0: Date.now() - 9 * 6e4, warned: true, hunt: [], hp: 0 });
      run.first = gradeAll(run.answers);
      run.firstAnswers = deepCopy(run.answers);
      const exs = MISSIONS[mi].exercices.map((ex, k) => [k, ex]);
      run.lu = Object.fromEntries(exs.filter(([, ex]) => lectureActive(ex)).map(([k]) => [k, { s: k === 1 ? "force" : "ok" }]));
      run.comp = Object.fromEntries(exs.filter(([, ex]) => ex.question).map(([k]) => [k, { ok: true }]));
    };
    switch (what) {
      case "brief":
        return ecrans.briefing(mi);
      case "ex":
        poserRun({ idx: mi, m: MISSIONS[mi], ex: +params.get("e") || 0, answers: [], phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: toutLu(MISSIONS[mi]), comp: toutLu(MISSIONS[mi]) });
        ecrans.exercice();
        if (params.has("mot")) ENC.exerciceFait(run.ex, run.m.exercices.length, true);
        return;
      case "lecture":
      case "question": {
        const e = +params.get("e") || 0;
        poserRun({ idx: mi, m: MISSIONS[mi], ex: e, answers: [], phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} });
        if (what === "lecture") return ecrans.lecture(e, params.get("etat") || "attente");
        if (!MISSIONS[mi].exercices[e].question) return ecrans.exercice();
        return ecrans.question(e, params.get("etat"));
      }
      case "report":
        fakeRun();
        return ecrans.rapport(true);
      case "hunt":
        fakeRun();
        run.phase = "hunt";
        run.hunt = run.first.map((r, k) => r && r.some((x) => !x.ok) ? k : -1).filter((k) => k >= 0);
        run.hp = +params.get("e") || 0;
        return ecrans.exercice();
      case "correction":
        fakeRun();
        run.answers = MISSIONS[mi].exercices.map((ex, k) => k % 2 ? T[ex.type].correct(ex) : run.answers[k]);
        run.final = gradeAll(run.answers);
        return ecrans.correction();
      case "reward":
        fakeRun();
        run.final = params.has("rate") ? run.first : gradeAll(MISSIONS[mi].exercices.map((ex) => T[ex.type].correct(ex)));
        if (params.has("rate")) run.first.forEach((r) => r && r.forEach((x, j) => {
          if (j % 3 < 2) x.ok = false;
        }));
        return ecrans.recompense();
      case "entr":
        return ENTR ? demoEntrainement(params) : ecrans.carte();
      case "carnet":
        return ecrans.carnet();
      case "parent":
        return ecrans.parent();
      case "porte":
        return ecrans.porteParent();
      case "travail":
        return ecrans.travail(mi + 1);
      case "diplome":
        seedDone(10);
        return ecrans.diplome();
      default:
        return ecrans.carte({ justDone: params.has("anim") ? Math.max(0, (+params.get("done") || 1) - 1) : null });
    }
  }

  // moteur-missions/src/ecrans/navigation.js
  function aller(r) {
    const [ou, a, b] = String(r).split("/"), vu = lireEcran();
    const memeRun = run && !run.fini && r === (run.entr ? "entrainement/seance" : `mission/${run.m.id}/jeu`);
    if (run && !memeRun) leaveRunOk();
    poserRouteCourante(null);
    if (memeRun) return reprendreEcran();
    if (ou === "carnet") return ecrans.carnet();
    if (ou === "diplome" && MISSIONS.every((m) => mState(m.id).done)) return ecrans.diplome();
    if (ou === "parent") return parentOuvert ? ecranParent(r) : ecrans.porteParent(r);
    if (ou === "entrainement" && ENTR) return allerEntrainement(a, b);
    const i = ou === "mission" ? MISSIONS.findIndex((m) => String(m.id) === a) : -1;
    if (i >= 0 && unlocked(i)) {
      const ec = enCours();
      if (b === "jeu" && ec && ec.idx === i) return reprendre();
      if (b === "recompense" && vu && vu.r === r && vu.d && vu.d.id === MISSIONS[i].id) return ecrans.recompenseGardee(vu.d);
      if (b !== "recompense") ecrans.briefing(i);
    }
    if (routeCourante === null) ecrans.carte();
  }
  function demarrer() {
    const lecon = history.state && history.state.lecon;
    try {
      aller(routeDepart(routeAdresse(), lireEcran(), Date.now()));
    } catch (e) {
      console.error(e);
      poserRun(null);
      poserRouteCourante(null);
      ecrans.carte();
    }
    if (lecon && LECONS[lecon]) ouvrirLecon(lecon, true);
    window.addEventListener("popstate", () => {
      if (leconOuverte) {
        leconOuverte(true);
        return;
      }
      const r = routeAdresse() || "carte";
      if (r !== routeCourante) aller(r);
    });
  }

  // moteur-missions/src/tests/autotest-entrainement.js
  function autotestEntrainement(check, outils) {
    const bac = document.createElement("div");
    bac.style.display = "none";
    document.body.appendChild(bac);
    const ids = /* @__PURE__ */ new Set();
    let nEx = 0;
    const parNotion = {};
    NOTIONS.forEach((n) => {
      check(!ids.has(n.id), `Entraînement : identifiant en double ${n.id}`);
      ids.add(n.id);
      check(CPT.connue(COMPETENCES_NOTIONS[n.id]), `${n.tri.id} ${n.id} : compétence absente ou inconnue`);
      check(n.niv.length === 3 && n.fiche && n.fiche.but && n.fiche.sit && n.fiche.regles.length > 0 && n.fiche.ex && n.src, `${n.tri.id} ${n.id} : 3 niveaux et fiche complète attendus`);
      [1, 2, 3].forEach((niv) => {
        const vus = {}, textes = /* @__PURE__ */ new Set();
        for (let g = 1; g <= 12; g++) {
          const ou = `${n.tri.id} ${n.id} niveau ${niv} tirage ${g}`;
          try {
            const ex = deepCopy(fabriquer(n, niv, hasard(g * 97), vus));
            nEx++;
            textes.add(JSON.stringify(ex.items));
            if (ERR2) ex.items.forEach((it) => check(ERR2.itemValide(it), `${ou} : erreur annoncée invalide ${JSON.stringify(it.err)}`));
            check(!!ex.consigne && ex.items.length >= 2, `${ou} : consigne ou questions manquantes`);
            if (ex.type === "choice") ex.items.forEach((it) => check(it.opts.includes(it.a) && it.opts.length >= 2 && new Set(it.opts).size === it.opts.length, `${ou} : choix mal formés « ${it.q} » ${JSON.stringify(it.opts)} → ${it.a}`));
            if (ex.type === "number") ex.items.forEach((it) => check(Number.isInteger(it.a) && it.a >= 0 && it.a <= 9999, `${ou} : résultat ${it.a}`));
            if (ex.type === "vertical") ex.items.forEach((it) => check(compute(it) > 0 && compute(it) <= 9999, `${ou} : résultat ${compute(it)}`));
            if (ex.type === "order") check(ex.a.length === ex.items.length && new Set(ex.a).size === ex.a.length && ex.a.every((x) => ex.items.includes(x)), `${ou} : ordre invalide`);
            if (ex.type === "classify") check(ex.items.every((it) => ex.cats[it.c]), `${ou} : colonne invalide`);
            if (ex.type === "repair") ex.items.forEach((it) => check(tokenize(it.s).length === tokenize(it.a).length && it.s !== it.a, `${ou} : phrase « ${it.s} »`));
            const grand = ex.type !== "vertical" && JSON.stringify(ex, (k, v) => k === "fig" ? "" : v).match(/\d{5,}/);
            check(!grand, `${ou} : nombre au-delà de 9999 (${grand})`);
            if (ex.question) check(ex.question.opts.length === 3 && ex.question.opts.includes(ex.question.a), `${ou} : mini-question`);
            const b = document.createElement("div");
            bac.appendChild(b);
            const juste = T[ex.type].grade(ex, T[ex.type].render(ex, T[ex.type].correct(ex), b, { mission: { id: "E" } })());
            check(juste.every((x) => x.ok), `${ou} : réponse juste refusée`);
            if (ex.type !== "order") check(!T[ex.type].grade(ex, demoAnswers(ex))[0].ok, `${ou} : réponse fausse acceptée`);
            b.remove();
          } catch (err) {
            check(false, `${ou} : exception ${err.message}`);
          }
        }
        check(textes.size >= 2, `${n.tri.id} ${n.id} niveau ${niv} : toujours le même exercice`);
      });
    });
    const neuf = () => {
      poserS(fresh());
    };
    let C3;
    poserVue(null);
    TRIS.forEach((tri) => {
      const ND = NOTIONS.filter((n) => n.tri === tri), ou = `Adaptation ${tri.id}`;
      neuf();
      C3 = simuler(80, () => 1, 1, hasard(1), tri);
      const acq = ND.filter((n) => (suivi().n[n.id] || {}).acq).length;
      check(acq === ND.length, `${ou} : élève parfait, ${acq} notions maîtrisées sur ${ND.length}`);
      check(C3.every((L) => L.length >= 4 && L.length <= 5), `${ou} : une séance compte 4 ou 5 exercices`);
      check(C3.slice(0, 20).every((L) => new Set(L.map((x) => parId2(x[0]).mat.id)).size >= 3), `${ou} : au moins 3 matières par séance`);
      check(C3.slice(1).every((L) => L.filter((x) => !x[1]).length <= 2), `${ou} : 2 nouvelles notions au plus par séance`);
      check(C3.every((L) => L.every((x) => parId2(x[0]).tri === tri)), `${ou} : notion d'un autre trimestre jamais commencé`);
      neuf();
      simuler(30, () => 0, 0, hasard(2), tri);
      check(Object.values(suivi().n).every((s2) => s2.niv === 1 && !s2.acq && s2.fiche), `${ou} : élève en échec, il doit rester au niveau 1 avec le cours`);
      check(Object.keys(suivi().n).length <= 15, `${ou} : trop de notions ouvertes en même temps`);
      const [n1, n2] = ND.filter((n) => n.mat.id === "maths");
      neuf();
      C3 = simuler(40, (n) => n === n1 ? 0 : 1, 0, hasard(3), tri);
      const vu = (id) => C3.filter((L) => L.some((x) => x[0] === id)).length;
      check(vu(n1.id) > 2 * vu(n2.id), `${ou} : une notion ratée doit revenir plus souvent (${vu(n1.id)} contre ${vu(n2.id)})`);
      const der = ND.filter((n) => n.mat.id === "maths").pop();
      neuf();
      suivi().pri[der.id] = "oui";
      suivi().pri[n1.id] = "non";
      const L1 = composer("2027-01-04", tri).map((n) => n.id);
      check(L1.includes(der.id) && !L1.includes(n1.id), `${ou} : réglage du parent ignoré`);
    });
    if (TRIS.length > 1) {
      const [A, B] = TRIS;
      neuf();
      simuler(10, () => 0.6, 0.5, hasard(4), A);
      const L = composer("2027-02-01", B);
      check(L.filter((n) => n.tri === A).length === 1 && L.filter((n) => n.tri === B).length >= 3, "Trimestres : une seule notion ancienne à revoir par séance");
    }
    check(triDate("2026-10-05") === "t1" && triDate("2026-12-26") === "t2" && triDate("2027-02-10") === "t2" && triDate("2027-04-12") === "t3", "Trimestres : choix par la date");
    check(!ecarts.length, `Entraînement : bilan relu différent (${ecarts.length}) ${ecarts.slice(0, 3).join(" ; ")}`);
    const s0 = () => ({ niv: 2, serie: 0, acq: 0, due: "", h: [], fiche: false, vus: {} });
    let s = s0();
    ajuster(s, 2, 4, 5, 5, "2027-01-31");
    check(s.niv === 2 && s.due === "2027-02-04", "Adaptation : 80 % une fois");
    ajuster(s, 2, 4, 5, 5, "2027-02-04");
    check(s.niv === 3, "Adaptation : 80 % deux fois fait monter");
    s = s0();
    ajuster(s, 2, 1, 5, 5, "2027-01-10");
    check(s.niv === 2 && !s.fiche && /attention/.test(diagnostic(s).txt), "Adaptation : tout réparé, le niveau ne descend pas");
    s = s0();
    ajuster(s, 2, 1, 2, 5, "2027-01-10");
    check(s.niv === 1 && s.fiche && s.due === "2027-01-11" && /réexpliquer/.test(diagnostic(s).txt), "Adaptation : échec, niveau plus bas et cours");
    try {
      neuf();
      const { app: app2, click, lireSiBesoin } = outils;
      ecrans.carte();
      check(!!app2.querySelector('[data-ong="entr"]'), "Entraînement : onglet absent de la carte");
      click('[data-ong="entr"]');
      check(app2.querySelectorAll("[data-n]").length === NOTIONS.filter((n) => n.tri === triCourant()).length, "Entraînement : notions absentes de l'accueil");
      TRIS.forEach((t) => {
        if (TRIS.length < 2) return;
        click(`[data-tri="${t.id}"]`);
        check(app2.querySelectorAll("[data-n]").length === NOTIONS.filter((n) => n.tri === t).length, `Entraînement : notions du ${t.trimestre}`);
      });
      poserVue(null);
      ecrans.entrainement();
      click("[data-jour]");
      check(!!app2.querySelector(".fiche"), "Entraînement : la fiche n'est pas montrée pour une nouvelle notion");
      const nb = run.m.exercices.length;
      check(nb === 4, `Entraînement : première séance de ${nb} exercices`);
      const passer = (faux) => {
        if (app2.querySelector("[data-compris]")) click("[data-compris]");
        lireSiBesoin();
        const k = run.phase === "play" ? run.ex : run.hunt[run.hp], ex = run.m.exercices[k];
        run.answers[k] = faux ? demoAnswers(ex) : T[ex.type].correct(ex);
        ecrans.exercice();
        click("[data-ok]");
        if (app2.querySelector("[data-ok][data-force]")) click("[data-ok]");
      };
      passer(true);
      passer(false);
      saveRun();
      const garde = JSON.stringify(S);
      poserRun(null);
      poserS(chargerEtat(garde));
      ecrans.entrainement();
      check(!!app2.querySelector("[data-rep]"), "Entraînement : reprise non proposée");
      click("[data-rep]");
      check(run.ex === 2 && run.m.exercices.length === nb, "Entraînement : reprise au mauvais exercice");
      const g2 = JSON.stringify(S);
      poserRun(null);
      poserS(chargerEtat(g2));
      allerEntrainement("seance");
      check(run && run.ex === 2, "Entraînement : la route de la séance ne reprend pas");
      while (run.phase === "play" && run.ex < nb) passer(false);
      check(!!app2.querySelector(".report-screen"), "Entraînement : rapport absent");
      click("[data-hunt]");
      passer(false);
      check(!!app2.querySelector(".corr-screen"), "Entraînement : correction absente");
      click("[data-reward]");
      const e = suivi();
      check(!!app2.querySelector(".e-bilan") && e.seances.length === 1 && !e.encours && Object.values(e.n).every((x) => x.h.length === 1), "Entraînement : bilan de séance");
      check(Object.values(e.n).filter((x) => x.niv === 2).length === nb - 1, "Entraînement : niveaux après la séance");
      check(app2.querySelectorAll(".e-pas").length === nb && app2.querySelectorAll(".e-pas .fait").length === nb - 1, "Entraînement : chemin affiché au bilan");
      check(!Object.keys(S.missions).length && !S.encours, "Entraînement : la séance a touché aux missions");
      click("[data-entr]");
      check(app2.textContent.includes("Séance du jour faite"), "Entraînement : séance du jour non signalée");
      delete e.seances[0].min;
      const avantBilan = JSON.stringify(S);
      poserS(chargerEtat(avantBilan));
      ecrans.entrainement();
      click("[data-bilan]");
      check(app2.querySelectorAll(".e-bilan .e-pas").length === nb && app2.textContent.includes("Mon dernier bilan") && JSON.stringify(S) === avantBilan, "Entraînement : dernier bilan relu depuis l'historique");
      allerEntrainement("seance");
      check(!!app2.querySelector("[data-jour]"), "Entraînement : séance finie, retour à l'accueil attendu");
      allerEntrainement("bilan");
      check(!!app2.querySelector(".e-bilan"), "Entraînement : route du bilan");
      allerEntrainement("notion", NOTIONS[0].id);
      check(!!app2.querySelector("[data-go]"), "Entraînement : route d'une notion");
      allerEntrainement("notion", "inconnue");
      check(!!app2.querySelector("[data-jour]"), "Entraînement : notion inconnue");
      poserVue(null);
      ecrans.entrainement();
      poserParentOuvert(true), ecrans.parent();
      check(!!app2.querySelector(".e-parent") && app2.querySelectorAll("[data-pri]").length === NOTIONS.length, "Entraînement : zone parent");
      const vieux = chargerEtat(JSON.stringify({ missions: { 1: { done: true, stars: 3 } }, settings: {} }));
      check(vieux.missions[1].stars === 3 && vieux.entr && typeof vieux.entr === "object", "Entraînement : ancienne sauvegarde");
    } catch (err) {
      check(false, "Entraînement, parcours : " + err.message);
    }
    bac.remove();
    poserRun(null);
    neuf();
    return `INFO   entraînement : ${TRIS.length} trimestre(s), ${NOTIONS.length} notions, ${nEx} exercices tirés et vérifiés, 3 élèves simulés par trimestre`;
  }

  // moteur-missions/src/tests/autotest.js
  function autotest2() {
    const out = [];
    let fail = 0, nChecks = 0;
    const check = (c, msg) => {
      nChecks++;
      if (!c) {
        fail++;
        out.push("ECHEC  " + msg);
      }
    };
    const sandbox = document.createElement("div");
    sandbox.style.display = "none";
    document.body.appendChild(sandbox);
    let nEx = 0, nItems = 0;
    MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => {
      const where = `M${m.id} ex${k + 1} (${ex.type})`;
      nEx++;
      if (!T[ex.type]) {
        check(false, where + " : type inconnu");
        return;
      }
      if (ex.type === "vertical") ex.items.forEach((it) => check(compute(it) === it.r, `${where} : ${it.a} ${it.op} ${it.b} = ${compute(it)}, le corrigé dit ${it.r}`));
      if (ex.type === "choice") ex.items.forEach((it) => check(it.opts.includes(it.a), `${where} : réponse hors des choix (${it.q})`));
      if (ex.type === "select") ex.a.forEach((w) => check(ex.words.includes(w), `${where} : mot absent ${w}`));
      if (ex.type === "classify") ex.items.forEach((it) => check(it.c >= 0 && it.c < ex.cats.length, `${where} : colonne invalide ${it.w}`));
      if (ex.type === "order") check(ex.a.length === ex.items.length && ex.a.every((x) => ex.items.includes(x)), `${where} : ordre invalide`);
      if (ex.type === "repair") ex.items.forEach((it) => {
        check(tokenize(it.s).length === tokenize(it.a).length, `${where} : nombre de mots différent « ${it.s} »`);
        check(normText(it.s) !== normText(it.a), `${where} : phrase sans erreur « ${it.s} »`);
      });
      if (ex.type === "reading") check(!!D.TEXTES[ex.texte], `${where} : texte ${ex.texte} absent`);
      if (ex.type === "paper") check(Array.isArray(ex.checklist) && !!ex.solution, `${where} : checklist ou corrigé manquant`);
      const body = document.createElement("div");
      sandbox.appendChild(body);
      try {
        const collect = T[ex.type].render(ex, T[ex.type].correct(ex), body, { mission: m });
        const got = collect();
        if (GRADED(ex.type)) {
          const res = T[ex.type].grade(ex, got);
          nItems += res.length;
          check(res.length > 0 && res.every((r) => r.ok), `${where} : réponses justes refusées ${JSON.stringify(res.filter((r) => !r.ok).map((r) => r.q))}`);
          const bad = T[ex.type].grade(ex, demoAnswers(ex));
          check(!bad[0].ok || ex.type === "order", `${where} : réponse fausse acceptée`);
          check(T[ex.type].empty(ex, got) === null, `${where} : réponses complètes jugées incomplètes`);
        }
        const body2 = document.createElement("div");
        sandbox.appendChild(body2);
        const empty = T[ex.type].render(ex, void 0, body2, { mission: m })();
        if (GRADED(ex.type) && ex.type !== "repair") check(T[ex.type].empty(ex, empty) !== null, `${where} : exercice vide jugé complet`);
      } catch (e) {
        check(false, `${where} : exception ${e.message}`);
      }
    }));
    Object.entries(D.TEXTES).forEach(([key, txt]) => {
      let c = 0;
      txt.lignes.forEach(([l, n]) => {
        c += l.split(/[\s']+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
        if (c !== n) out.push(`INFO   texte ${key}, ligne « ${l.slice(0, 30)}… » : ${c} mots comptés, ${n} affichés`);
        c = n;
      });
    });
    check(MISSIONS.length === 10, "il faut 10 missions");
    MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => {
      if (ex.lecon) check(!!LECONS[ex.lecon], `M${m.id} ex${k + 1} : leçon ${ex.lecon} absente`);
    }));
    Object.keys(LECONS).forEach((id) => {
      check(OBJ.some((o) => o.id === LECONS[id].obj), `leçon ${id} : objectif inconnu`);
      const f = ouvrirLecon(id);
      check(!!document.querySelector(".lecon-o iframe"), `leçon ${id} : ne s'ouvre pas`);
      f.fermer();
      check(!document.querySelector(".lecon-o"), `leçon ${id} : ne se ferme pas`);
      const avant = S.lecons;
      S.lecons = {};
      leconFinie(id, 3, 5);
      leconFinie(id, 5, 5);
      check(S.lecons[id].n === 2 && impactObjectifs().some((r) => r.extra.includes("3 sur 5, puis 5 sur 5")), `leçon ${id} : suivi absent du bilan`);
      S.lecons = avant;
    });
    try {
      const mV = MISSIONS.find((m) => m.exercices.some((ex) => ex.type === "vertical" && ex.items[0].op === "-"));
      const exV = mV.exercices.find((ex) => ex.type === "vertical" && ex.items[0].op === "-"), itV = exV.items[0], nV = nCols(itV);
      const chiffres = (v) => String(v).padStart(nV, "0");
      const bV = document.createElement("div");
      sandbox.appendChild(bV);
      const colV = T.vertical.render(exV, void 0, bV, { mission: mV });
      const typeRow = (row, digits) => digits.split("").forEach((d, c) => {
        const box = bV.querySelector(`.vd[data-i="0"][data-row="${row}"][data-c="${c}"]`);
        box.value = d;
        box.dispatchEvent(new Event("input", { bubbles: true }));
      });
      typeRow("r", chiffres(compute(itV)));
      typeRow("p", chiffres(itV.a));
      bV.querySelector('.btn-proof[data-i="0"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
      const v0 = colV()[0];
      check(parseNum(v0.r) === compute(itV) && v0.proofOk === true, `Saisie posée : ${JSON.stringify(v0)}`);
      typeRow("p", chiffres(itV.a + 10));
      bV.querySelector('.btn-proof[data-i="0"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
      check(colV()[0].proofOk === false && bV.querySelector(".pmsg.warn"), "Preuve fausse non signalée");
      const mR = MISSIONS.find((m) => m.exercices.some((ex) => ex.type === "repair"));
      const exR = mR.exercices.find((ex) => ex.type === "repair"), bR = document.createElement("div");
      sandbox.appendChild(bR);
      const colR = T.repair.render(exR, void 0, bR, { mission: mR });
      const tS = tokenize(exR.items[0].s), tA = tokenize(exR.items[0].a);
      tS.forEach((t, j) => {
        if (t === tA[j]) return;
        bR.querySelector(`.tok[data-i="0"][data-j="${j}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true }));
        const inp = bR.querySelector(".tok-in");
        inp.value = tA[j];
        inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      });
      const r0 = T.repair.grade(exR, colR())[0];
      check(r0.ok, `Réparation d'un mot : « ${r0.given} »`);
    } catch (e) {
      check(false, "Interactions fines : " + e.message);
    }
    sandbox.remove();
    let nQ = 0;
    MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => {
      const where = `M${m.id} ex${k + 1}`;
      if (ex.question) {
        nQ++;
        check(ex.question.opts.length === 3 && ex.question.opts.includes(ex.question.a) && new Set(ex.question.opts).size === 3, `${where} : mini-question mal formée`);
      }
      if (lectureActive(ex)) check(countWords(lectureParts(ex)) >= 3, `${where} : texte à lire trop court (${countWords(lectureParts(ex))} mots)`);
    }));
    check(nQ === 10, `10 mini-questions attendues, ${nQ} trouvées`);
    const click = (sel) => {
      const b = app.querySelector(sel);
      if (!b) throw new Error("bouton absent : " + sel);
      b.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    };
    let fakeVoix = 0;
    const fakeMic = { ok: () => true, start: (lvl) => {
      lvl(0.5, true);
      return { stop: () => fakeVoix };
    } };
    poserMicImpl(fakeMic);
    const lire = (ms) => {
      fakeVoix = ms;
      click("[data-lire]");
      click("[data-lire]");
    };
    try {
      poserS(fresh());
      poserRun({ idx: 0, m: MISSIONS[0], ex: 1, answers: [], phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} });
      ecrans.exercice();
      check(!!app.querySelector(".lire-screen"), "Lecture : la consigne n'est pas demandée avant l'exercice");
      check(!app.querySelector(".ex-body"), "Lecture : l'exercice est visible avant la lecture");
      lire(500);
      check(!!app.querySelector(".lire-zone.echec"), "Lecture : un premier essai trop court devrait être refusé");
      lire(500);
      check(!!app.querySelector(".lire-zone.force"), "Lecture : après deux essais, le jeu devrait laisser jouer");
      click("[data-lire]");
      check(run.lu[1] && run.lu[1].s === "force" && run.lu[1].essais === 2, `Lecture : statut forcé mal noté ${JSON.stringify(run.lu[1])}`);
      check(!!app.querySelector(".question-screen"), "Mini-question absente après la lecture d'un problème");
      const q = MISSIONS[0].exercices[1].question;
      const faux = [...app.querySelectorAll("[data-o]")].filter((b) => q.opts[+b.dataset.o] !== q.a);
      faux[0].dispatchEvent(new MouseEvent("click", { bubbles: true }));
      check(!!app.querySelector(".question-screen") && !run.comp[1], "Mini-question : une mauvaise réponse ne doit pas faire passer");
      faux[1].dispatchEvent(new MouseEvent("click", { bubbles: true }));
      check(!!app.querySelector(".opt.good") && run.comp[1] && run.comp[1].ok === false, "Mini-question : la bonne réponse n'est pas montrée après deux erreurs");
      click("[data-q-next]");
      check(!!app.querySelector(".ex-screen .ex-body"), "Mini-question : l'exercice ne s'ouvre pas après l'aide");
      run.ex = 0;
      ecrans.exercice();
      lire(6e4);
      check(run.lu[0] && run.lu[0].s === "ok" && !!app.querySelector(".ex-screen"), "Lecture réussie : l'exercice ne s'ouvre pas");
      run.ex = 1;
      ecrans.exercice();
      check(!!app.querySelector(".ex-screen"), "Lecture : un exercice déjà lu ne doit pas être redemandé");
      run.ex = 3;
      ecrans.exercice();
      lire(0);
      lire(6e4);
      check(run.lu[3] && run.lu[3].s === "ok" && run.lu[3].essais === 2, `Lecture au 2e essai mal notée ${JSON.stringify(run.lu[3])}`);
      check(voixRequise(2) === VOIX_MIN && voixRequise(1e3) === VOIX_MAX && voixRequise(20) === 6, "Durée de voix exigée incorrecte");
      poserMicImpl({ ok: () => false });
      run.ex = 4;
      ecrans.exercice();
      click("[data-lire]");
      check(!!app.querySelector(".lire-zone.sansmicro"), "Sans micro : pas de repli « lis à un adulte »");
      click("[data-lire]");
      check(run.lu[4] && run.lu[4].s === "sansmicro" && !!app.querySelector(".ex-screen"), "Sans micro : l'exercice ne s'ouvre pas");
      poserMicImpl({ ok: () => true, start: () => {
        throw new Error("NotAllowedError");
      } });
      run.ex = 5;
      ecrans.exercice();
      click("[data-lire]");
      check(!!app.querySelector(".lire-zone.sansmicro"), "Micro refusé : pas de repli");
      S.settings.voix = false;
      run.lu = {};
      run.comp = {};
      run.ex = 1;
      ecrans.exercice();
      check(!!app.querySelector(".question-screen"), "Lecture désactivée : la mini-question devrait rester");
      S.settings.comprehension = false;
      ecrans.exercice();
      check(!!app.querySelector(".ex-screen") && !run.comp[1] && !run.lu[1], "Lecture et compréhension désactivées : l'exercice devrait s'ouvrir directement");
      poserRun(null);
      poserS(fresh());
      poserParentOuvert(true);
      ecrans.parent();
      PARAMETRES.filter((p) => ENTR || p.id !== "seancesMax").forEach((p) => {
        const c = app.querySelector(`[data-set="${p.id}"]`);
        check(c && (p.type === "oui-non" ? c.checked === p.defaut : c.value === String(p.defaut)), `Réglage ${p.id} : absent ou mal affiché`);
        if (!c) return;
        const autre = p.type === "oui-non" ? !p.defaut : p.choix.find(([v]) => v !== p.defaut)[0];
        if (p.type === "oui-non") c.checked = autre;
        else c.value = String(autre);
        c.dispatchEvent(new Event("change", { bubbles: true }));
        check(S.settings[p.id] === autre, `Réglage ${p.id} : ${S.settings[p.id]} au lieu de ${autre}`);
      });
      check(!regler("pause", 999) && chargerEtat(JSON.stringify({ settings: { pause: "x" } })).settings.pause === 15, "Réglage invalide accepté");
      poserS(fresh());
      poserDroits({ offre: "test", contenus: ["mission:2"] });
      ecrans.carte();
      ecrans.briefing(0);
      check(!app.querySelector(".brief-screen"), "Accès : mission fermée ouverte quand même");
      if (ENTR) {
        ecrans.entrainement();
        click("[data-jour]");
        check(!run, "Accès : séance d'un trimestre fermé lancée");
      }
      poserDroits({ offre: "test", contenus: ["mission:*"] });
      ecrans.briefing(0);
      check(!!app.querySelector(".brief-screen"), "Accès : mission ouverte refusée");
      startMission(0);
      saveRun();
      poserRun(null);
      poserDroits({ offre: "test", contenus: [] });
      ecrans.briefing(0);
      check(!!app.querySelector("[data-reprendre]"), "Accès : une mission commencée doit pouvoir se finir");
      document.querySelectorAll(".toast").forEach((t) => t.remove());
    } catch (e) {
      check(false, "Porte de lecture, réglages et accès : " + e.message);
    }
    poserDroits(null);
    poserParentOuvert(false);
    poserRun(null);
    poserS(fresh());
    poserMicImpl(fakeMic);
    const passerPorte = () => {
      if (app.querySelector(".lire-screen")) lire(6e4);
      if (app.querySelector(".question-screen")) {
        const ex = run.m.exercices[run.ex];
        [...app.querySelectorAll("[data-o]")].find((b) => ex.question.opts[+b.dataset.o] === ex.question.a).dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    };
    const redemarrer = () => {
      poserRun(null);
      poserS(JSON.parse(JSON.stringify(S)));
      ecrans.carte();
    };
    try {
      poserS(fresh());
      const m1 = MISSIONS[0];
      ecrans.carte();
      click('.node[data-m="0"]');
      click("[data-start]");
      run.answers = m1.exercices.map(demoAnswers);
      ecrans.exercice();
      for (let k = 0; k < 3; k++) {
        passerPorte();
        click("[data-ok]");
      }
      check(S.encours && S.encours.id === 1 && S.encours.ex === 3, `Sauvegarde : mission en cours non enregistrée ${JSON.stringify(S.encours && S.encours.ex)}`);
      const j1 = (S.journal || []).find((l) => l.m === 1);
      check(j1 && j1.exos === 3 && !j1.fini, `Journal : ${JSON.stringify(j1)}`);
      const avant = JSON.stringify(run.answers.slice(0, 3));
      redemarrer();
      check(!!app.querySelector("[data-reprendre]") && app.textContent.includes("exercice 4 sur"), "Reprise : bouton ou étape absents sur la carte");
      check(!!app.querySelector(".encours-badge"), "Reprise : badge de la mission en cours absent");
      click("[data-reprendre]");
      check(run.ex === 3 && JSON.stringify(run.answers.slice(0, 3)) === avant, "Reprise : mauvais exercice ou réponses perdues");
      check([0, 1, 2].every((k) => !lectureActive(m1.exercices[k]) || run.lu[k]), "Reprise : les consignes déjà lues sont redemandées");
      passerPorte();
      check(!!app.querySelector(".ex-screen"), "Reprise : l'exercice 4 ne s'affiche pas");
      S.encours.answers[3] = null;
      window.dispatchEvent(new Event("pagehide"));
      check(S.encours.answers[3] != null, "Sauvegarde en sortant : réponses de l'exercice affiché perdues");
      document.querySelector('#hdr [data-nav="map"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
      check(enCours() && enCours().ex === 3 && !!app.querySelector("[data-reprendre]"), "Retour carte : mission en cours perdue");
      click('.node[data-m="0"]');
      check(!!app.querySelector(".brief-screen [data-reprendre]"), "Briefing : bouton Reprendre absent");
      click("[data-reprendre]");
      for (let k = run.ex; k < m1.exercices.length; k++) {
        passerPorte();
        click("[data-ok]");
      }
      check(!!app.querySelector(".report-screen") && S.encours.ecran === "report", "Sauvegarde : rapport non enregistré");
      redemarrer();
      click("[data-reprendre]");
      check(!!app.querySelector(".report-screen"), "Reprise : le rapport ne revient pas");
      click("[data-skip]");
      check(S.encours.ecran === "correction", "Sauvegarde : correction non enregistrée");
      redemarrer();
      click("[data-reprendre]");
      check(!!app.querySelector(".corr-screen"), "Reprise : la correction ne revient pas");
      click("[data-reward]");
      const j2 = S.journal.find((l) => l.m === 1);
      check(S.encours === null && j2.fini && j2.exos === m1.exercices.length && S.missions[1].done, `Fin de mission : ${JSON.stringify(j2)}`);
      redemarrer();
      check(!app.querySelector("[data-reprendre]") && !!app.querySelector('.node.open[data-m="1"]'), "Après la mission : reprise fantôme ou mission 2 fermée");
      poserParentOuvert(true);
      ecrans.parent();
      check(!!app.querySelector(".ptable.journal") && app.textContent.includes("terminée"), "Zone parent : travail réalisé absent");
      ecrans.carnet();
      check(app.textContent.includes("Mon travail") && app.textContent.includes("1 jour"), "Carnet : travail absent");
      S.encours = { idx: 0, id: 99, nEx: 1 };
      ecrans.carte();
      check(!app.querySelector("[data-reprendre]"), "Sauvegarde incohérente : reprise proposée à tort");
    } catch (e) {
      check(false, "Sauvegarde : " + e.message);
    }
    poserS(fresh());
    MISSIONS.forEach((m, i) => {
      const where = `Parcours M${m.id}`;
      try {
        ecrans.carte();
        click(`.node[data-m="${i}"]`);
        click("[data-start]");
        run.answers = m.exercices.map(demoAnswers);
        ecrans.exercice();
        for (let k = 0; k < m.exercices.length; k++) {
          passerPorte();
          click("[data-ok]");
        }
        check(!!app.querySelector(".report-screen"), `${where} : pas de rapport à la fin`);
        check(!!app.querySelector(".fete-pouce") && !app.querySelector(".fete-bravo"), `${where} : avec des erreurs, un pouce est attendu`);
        const nGraded = m.exercices.filter((ex) => GRADED(ex.type)).length;
        check(app.querySelectorAll(".badge.err").length === nGraded, `${where} : le rapport devrait signaler ${nGraded} exercices à reprendre`);
        m.exercices.forEach((ex, k) => {
          run.answers[k] = deepCopy(T[ex.type].correct(ex));
        });
        click("[data-hunt]");
        for (let k = 0; k < run.hunt.length; k++) click("[data-ok]");
        check(!!app.querySelector(".corr-screen"), `${where} : pas de correction après la chasse`);
        check(app.querySelectorAll(".res-row.ko").length === 0, `${where} : erreurs restantes après réparation`);
        click("[data-reward]");
        const st = S.missions[m.id] || {};
        check(st.done && st.stars >= 2 && st.bonus > 0, `${where} : récompense inattendue ${JSON.stringify(st)}`);
        const nLire = m.exercices.filter(lectureActive).length, nQm = m.exercices.filter((ex) => ex.question).length;
        check(st.lecture && st.lecture.total === nLire && st.lecture.lues === nLire && st.lecture.questions === nQm && st.lecture.comprises === nQm, `${where} : bilan de lecture inattendu ${JSON.stringify(st.lecture)}`);
        check(!!app.querySelector(".reward-screen .fete"), `${where} : pas d'encouragement à la fin`);
        click("[data-map]");
        if (i + 1 < MISSIONS.length) check(!!app.querySelector(`.node.open[data-m="${i + 1}"]`), `${where} : la mission suivante ne s'ouvre pas`);
      } catch (e) {
        check(false, `${where} : ${e.message}`);
      }
    });
    check(MISSIONS.every((m) => S.missions[m.id] && S.missions[m.id].done), "Parcours : les 10 missions ne sont pas toutes terminées");
    try {
      ecrans.diplome();
      check(app.innerHTML.includes(TH.diplomeTexte) && app.querySelector(".d-name").textContent.includes(TH.prenom), "Diplôme final absent");
    } catch (e) {
      check(false, "Diplôme : " + e.message);
    }
    out.push(`INFO   parcours complet : ${totalStars()} étoiles, grade ${grade().nom}`);
    const entrer = (juste) => {
      const [a, b] = app.querySelector(".porte-q b").textContent.split("×").map((x) => parseInt(x, 10));
      app.querySelector("[data-porte]").value = String(a * b + (juste ? 0 : 1));
      click("[data-entrer]");
    };
    try {
      check(MISSIONS.every((m) => essaisDe(m).length === 1), "Travail : réponses non gardées pour chaque mission");
      MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => check(ex.obj.length && ex.obj.every((id) => OBJ.some((o) => o.id === id)), `M${m.id} ex${k + 1} : objectif absent ou inconnu`)));
      check(OBJ.length > 0 && OBJ.every((o) => MISSIONS.some((m) => m.exercices.some((ex) => ex.obj.includes(o.id)))), "Objectifs : un objectif n'est travaillé par aucun exercice");
      const imp = impactObjectifs();
      const mal = imp.filter((r) => r.o.id !== TH.objLecture && !(r.n > 0 && r.ok2 === r.n && r.ok1 < r.n)).map((r) => r.o.id);
      check(!mal.length, `Impact sur les objectifs inattendu : ${mal.join(", ")}`);
      check(imp.find((r) => r.o.id === TH.objLecture).pts.length === 10, "Objectif lecture : scores de lecture absents");
      poserParentOuvert(false);
      ecrans.parent();
      check(!!app.querySelector(".porte-screen") && !app.querySelector(".obj-card"), "Porte parent : la zone s'ouvre sans question");
      entrer(false);
      check(!!app.querySelector(".porte-screen"), "Porte parent : un mauvais résultat ouvre la zone");
      entrer(true);
      check(app.querySelectorAll(".evaluation .ev").length >= 8 && !/globale? :/.test(app.querySelector(".evaluation").textContent), "Tableau de bord : évaluation par compétence absente");
      check(app.querySelectorAll(".obj-card").length === OBJ.length && !!app.querySelector(".obj-bilan") && app.querySelectorAll("[data-voir]").length === 10, "Tableau de bord : objectifs ou boutons Voir absents");
      click('[data-voir="3"]');
      check(!!app.querySelector(".travail-screen") && !!app.querySelector(".travail-screen .r1") && !!app.querySelector(".travail-screen .res-row .badge.ok"), "Relecture : premier essai ou réparation absents");
      MISSIONS.forEach((m) => {
        ecrans.travail(m.id);
        check(app.querySelectorAll(".travail-screen article.corr").length === m.exercices.length, `Relecture M${m.id} incomplète`);
      });
      click("[data-retour]");
      check(!!app.querySelector(".parent-screen"), "Relecture : pas de retour au tableau de bord");
      ecrans.carte();
      ecrans.parent();
      check(!!app.querySelector(".porte-screen"), "Porte parent : ne se referme pas après le retour au jeu");
      ecrans.carte();
      click('.node[data-m="0"]');
      click("[data-start]");
      run.answers = MISSIONS[0].exercices.map((ex) => deepCopy(T[ex.type].correct(ex)));
      ecrans.exercice();
      for (let k = 0; k < MISSIONS[0].exercices.length; k++) {
        passerPorte();
        click("[data-ok]");
      }
      click("[data-skip]");
      click("[data-reward]");
      const e1 = essaisDe(MISSIONS[0]);
      check(e1.length === 2 && e1[1].pct === 100 && e1[0].pct < 100, "Mission rejouée : essais mal gardés");
      const o1 = impactObjectifs().find((r) => MISSIONS[0].exercices.some((ex) => GRADED(ex.type) && ex.obj.includes(r.o.id)));
      check(o1.ok1 < o1.n, "Mission rejouée : le score des objectifs devrait rester celui de la 1re fois");
    } catch (e) {
      check(false, "Tableau de bord : " + e.message);
    }
    try {
      const m3 = MISSIONS[2], ans3 = m3.exercices.slice(0, 2).map(demoAnswers);
      const lignes3 = m3.exercices.slice(0, 2).reduce((t, ex, k) => t + (GRADED(ex.type) ? T[ex.type].grade(ex, ans3[k]).length : 0), 0);
      const ancienne = {
        missions: {
          1: { done: true, stars: 3, bonus: 1, date: "2026-12-18", pct: 83, lecture: { total: 5, lues: 5, forcees: 0, sansMicro: 0, questions: 1, comprises: 1 } },
          2: { done: true, stars: 2, bonus: 0, date: "2026-12-19", pct: 64, lecture: { total: 4, lues: 3, forcees: 1, sansMicro: 0, questions: 0, comprises: 0 } }
        },
        fluence: { 1: 64, 2: 70 },
        settings: { son: false, unParJour: true, voix: true },
        encours: { idx: 2, id: 3, nEx: m3.exercices.length, ex: 2, phase: "play", ecran: "ex", answers: ans3, lu: { 0: { s: "ok" }, 1: { s: "ok" } }, comp: { 1: { ok: true }, 2: { ok: true } }, hunt: [], hp: 0, valides: { 0: 1, 1: 1 }, elapsed: 3e5 },
        journal: [{ d: "2026-12-18", m: 1, exos: 6, ms: 9e5, fini: true, etoiles: 4 }, { d: "2026-12-19", m: 2, exos: 5, ms: 8e5, fini: true, etoiles: 2 }, { d: "2026-12-20", m: 3, exos: 2, ms: 3e5, fini: false }]
      };
      poserS(chargerEtat(JSON.stringify(ancienne)));
      check(
        totalStars() === 6 && S.fluence[2] === 70 && S.settings.son === false && S.settings.unParJour === true && S.journal.length === 3 && enCours() && enCours().id === 3 && !Object.keys(S.travail).length,
        "Mise à jour : la sauvegarde précédente a perdu des données"
      );
      const premiere = chargerEtat(JSON.stringify({ missions: { 1: { done: true, stars: 2, bonus: 0, date: "2026-12-15", pct: 70 } }, fluence: {}, settings: { son: true, unParJour: false } }));
      check(
        premiere.missions[1].done && premiere.settings.voix === true && Array.isArray(premiere.journal) && premiere.encours === null && premiere.travail,
        "Mise à jour depuis la 1re version : état incomplet"
      );
      poserParentOuvert(true);
      ecrans.parent();
      check(
        app.querySelectorAll(".obj-card").length === OBJ.length && app.textContent.includes("non gardées") && app.textContent.includes("Missions 1, 2 : terminées avant") && !!app.querySelector('[data-voir="3"]'),
        "Mise à jour : tableau de bord incomplet"
      );
      click('[data-voir="3"]');
      check(
        app.textContent.includes("Mission en cours") && app.textContent.includes("Pas encore fait") && app.querySelectorAll(".travail-screen .res-row").length === lignes3,
        "Mise à jour : relecture de la mission en cours"
      );
      ecrans.carte();
      click("[data-reprendre]");
      passerPorte();
      check(run && run.idx === 2 && run.ex === 2 && !!app.querySelector(".ex-screen"), "Mise à jour : la mission en cours ne reprend pas");
      poserRun(null);
    } catch (e) {
      check(false, "Mise à jour : " + e.message);
    }
    try {
      const vues = /* @__PURE__ */ new Set();
      MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => {
        const L = CPT.deExercice(ex);
        L.forEach((x) => vues.add(x[0]));
        check(L.length > 0 && L.every(CPT.connue), `M${m.id} ex${k + 1} : compétence absente ou inconnue`);
      }));
      Object.keys((D.COMPETENCES || {}).ex || {}).forEach((k) => {
        const [m, e] = k.split(".");
        check(MISSIONS[m - 1] && MISSIONS[m - 1].exercices[e - 1], `Compétence d'un exercice inexistant : ${k}`);
      });
      check(OBJ.every((o) => CPT.connue(((D.COMPETENCES || {}).obj || {})[o.id])), "Compétences : un objectif n'en a pas");
      const sr = (nom2, d, n, ok1, ok2, comp) => ({ comp: comp || "ma.pose", nom: nom2, d, n, ok1, ok2 }), ev = (L) => CPT.evaluer(L)[0];
      check(ev([sr("a", "1", 5, 5, 5), sr("a", "2", 5, 4, 5)]).cls === "vert", "Évaluation : réussi");
      check(ev([sr("a", "1", 5, 5, 5), sr("a", "2", 5, 5, 5), sr("b", "2", 5, 2, 2)]).cls === "jaune", "Évaluation : un savoir-faire raté empêche « réussi »");
      const p1 = ev([sr("a", "1", 5, 0, 0), sr("a", "2", 5, 0, 0), sr("a", "3", 5, 5, 5), sr("a", "4", 5, 5, 5)]);
      check(p1.cls === "vert" && p1.progres === 100, "Évaluation : les anciens échecs ne doivent plus peser, le progrès se voit");
      check(ev([sr("a", "1", 5, 1, 5)]).attention && !ev([sr("a", "1", 5, 1, 1)]).attention, "Évaluation : attention ou à réexpliquer");
      check(CPT.evaluer([sr("a", "1", 5, 5, 5), sr("b", "1", 5, 0, 0, "fr.conj")]).map((e) => e.cls).join() === "vert,rouge", "Évaluation : deux compétences ne se mélangent pas");
      check(/après la première mission/.test(CPT.evaluation([], null)), "Évaluation : écran vide");
      poserS(fresh());
      poserRun({ idx: 0, m: MISSIONS[0], ex: 0, answers: [], phase: "play", t0: Date.now(), warned: true, hunt: [], hp: 0, lu: toutLu(MISSIONS[0]), comp: toutLu(MISSIONS[0]) });
      const mot = (juste) => {
        run.ex = 0;
        run.answers[0] = juste ? deepCopy(T[MISSIONS[0].exercices[0].type].correct(MISSIONS[0].exercices[0])) : demoAnswers(MISSIONS[0].exercices[0]);
        ecrans.exercice();
        check(!!app.querySelector(".ex-screen .comp"), "Étiquette de compétence absente");
        click("[data-ok]");
        const x = document.querySelector(".petit-mot");
        return x ? x.textContent.replace(/·.*/, "") : "";
      };
      check(mot(true) && mot(true) === mot(false), "Petit mot : il ne doit pas dépendre des réponses");
      S.settings.fetes = false;
      document.querySelectorAll(".petit-mot").forEach((x) => x.remove());
      check(!mot(true), "Fêtes coupées : aucun petit mot attendu");
      poserRun(null);
      poserS(fresh());
      const cas = [
        ENC.rapport({ reussis: ["x"], fragiles: [] }),
        ENC.rapport({ reussis: ["x"], fragiles: ["y"] }),
        ENC.rapport({ reussis: [], fragiles: ["y"] }),
        ENC.mission({ pct: 1, tout: true, reussis: ["x"], fragiles: [] }),
        ENC.mission({ pct: 0.5, reussis: [], fragiles: ["y"], repare: 1 }),
        ENC.seance({ acquis: ["x"], montes: [], reussis: [], fragiles: ["y"] }),
        ENC.seance({ acquis: [], montes: ["x"], reussis: [], fragiles: [] }),
        ENC.seance({ acquis: [], montes: [], reussis: ["x"], fragiles: ["y"] }),
        ENC.seance({ acquis: [], montes: [], reussis: [], fragiles: ["y"] })
      ];
      check(cas.map((x) => x.genre).join() === "bravo,pouce,pouce,trophee,pouce,trophee,bravo,bien,pouce", "Encouragements : " + cas.map((x) => x.genre).join());
      check(cas.every((x) => !/undefined|null|\s:\s*\./.test(ENC.html(x)) && !/intelligent|génie|parfait/i.test(ENC.html(x))), "Encouragements : message vide ou compliment sur la personne");
      out.push(`INFO   compétences : ${vues.size} domaines travaillés dans les missions`);
    } catch (e) {
      check(false, "Compétences et encouragements : " + e.message);
    }
    if (ERR2) {
      out.push(ERR2.autotest(check));
      MISSIONS.forEach((m) => m.exercices.forEach((ex, k) => (GRADED(ex.type) && ex.items || []).forEach((it2) => check(ERR2.itemValide(it2), `M${m.id} ex${k + 1} : erreur annoncée invalide`))));
      const vm = MISSIONS.find((m) => m.exercices.some((ex) => ex.type === "vertical" && ex.items.some((it2) => it2.op === "-"))), vk = vm.exercices.findIndex((ex) => ex.type === "vertical" && ex.items.some((it2) => it2.op === "-")), vx = vm.exercices[vk], vi = vx.items.findIndex((it2) => it2.op === "-");
      const rep = vm.exercices.map((ex) => deepCopy(T[ex.type].correct(ex))), it = vx.items[vi];
      rep[vk][vi].r = String(it.a + it.b);
      const g = T.vertical.grade(vx, rep[vk]);
      check(g[vi].err && g[vi].err.id === "signe" && g.filter((r) => r.err).length === 1, "Erreurs : non jointe au résultat");
      check(/class="indice"/.test(resRows(g, g, false, vx.rtl)) && !/class="indice"/.test(resRows(g, g, true, vx.rtl)) && /🔎/.test(resRows(g, g, true, vx.rtl)), "Erreurs : indice à l'enfant, nom au parent");
      poserS(fresh());
      S.travail[vm.id] = [{ d: today(), nEx: vm.exercices.length, a1: rep, a2: rep }];
      check(erreursRecentes().length === 1 && erreursRecentes()[0].id === "signe", "Erreurs : relevé des missions");
      poserS(fresh());
    }
    try {
      const va = (r, attendu) => {
        aller(r);
        check(routeCourante === attendu && !!app.querySelector(".screen"), `Route ${r} : ${routeCourante} au lieu de ${attendu}`);
      };
      poserS(fresh());
      poserRun(null);
      poserParentOuvert(false);
      const m1 = MISSIONS[0], id = m1.id, der = MISSIONS[MISSIONS.length - 1].id;
      va("carte", "carte");
      va("carnet", "carnet");
      va(`mission/${id}`, `mission/${id}`);
      va(`mission/${der}`, "carte");
      va("mission/99", "carte");
      va("n'importe/quoi", "carte");
      va("diplome", "carte");
      va(`mission/${id}/recompense`, "carte");
      va(`mission/${id}/jeu`, `mission/${id}`);
      startMission(0);
      run.ex = 1;
      run.answers[0] = deepCopy(T[m1.exercices[0].type].correct(m1.exercices[0]));
      saveRun();
      check(routeCourante === `mission/${id}/jeu`, "Route de la mission en cours");
      poserS(chargerEtat(JSON.stringify(S)));
      poserRun(null);
      va(`mission/${id}/jeu`, `mission/${id}/jeu`);
      check(run && run.ex === 1 && run.answers[0] != null, "Route : la mission ne reprend pas au même exercice");
      va(`mission/${id}`, `mission/${id}`);
      check(!run && enCours() && enCours().ex === 1, "Route : quitter la mission a perdu l'étape");
      va(`parent/mission/${id}`, `parent/mission/${id}`);
      check(!!app.querySelector(".porte-screen"), "Route : la porte de la zone parent est contournée");
      poserParentOuvert(true);
      va(`parent/mission/${id}`, `parent/mission/${id}`);
      check(!!app.querySelector(".travail-screen"), "Route : relecture d'une mission");
      va("parent", "parent");
      poserParentOuvert(false);
      const h = 36e5, dep = (r, age, adr) => routeDepart(adr || null, r && { r, t: 0 }, age);
      check([dep(null, 0), dep("entrainement/bilan", h / 2), dep("entrainement/bilan", 2 * h), dep(`mission/${id}/jeu`, 2 * h), dep("parent", 1), dep("carte", 1, "carnet")].join() === "carte,entrainement/bilan,entrainement,carte,carte,carnet", "Route de départ");
      poserS(fresh());
      poserRun(null);
    } catch (e) {
      check(false, "Routes : " + e.message);
    }
    if (ENTR) {
      const lireSiBesoin = () => {
        if (app.querySelector("[data-lire]")) lire(6e4);
        if (app.querySelector(".question-screen")) {
          const q = run.m.exercices[run.ex].question;
          click(`[data-o="${q.opts.indexOf(q.a)}"]`);
        }
      };
      out.push(autotestEntrainement(check, { app, click, lireSiBesoin }));
    }
    out.push(`INFO   ${nChecks} vérifications, dont tableau de bord et mise à jour de la sauvegarde`);
    const head = `${fail ? "AUTOTEST ECHEC" : "AUTOTEST OK"} : ${MISSIONS.length} missions, ${nEx} exercices, ${nItems} items corrigés automatiquement, ${fail} échec(s)`;
    document.title = head;
    app.innerHTML = `<pre id="autotest">${esc([head].concat(out).join("\n"))}</pre>`;
  }

  // moteur-missions/src/principal.js
  document.getElementById("hdr").addEventListener("click", (e) => {
    const b = e.target.closest("[data-nav]");
    if (!b) return;
    const to = b.dataset.nav;
    if (to === "son") {
      regler("son", !reglage("son"));
      updateHeader();
      return;
    }
    if (to === "map") {
      if (leaveRunOk()) ecrans.carte();
    }
    if (to === "carnet") ecrans.carnet();
    if (to === "parent") ecrans.parent();
  });
  window.addEventListener("error", (e) => {
    console.error(e.error || e.message);
    toast("Oups, un petit souci technique. Si quelque chose ne répond plus, recharge la page : ta progression est gardée.", "warn");
  });
  updateHeader();
  if (!DEMO && navigator.storage && navigator.storage.persist) {
    try {
      navigator.storage.persist().catch(() => {
      });
    } catch (e) {
    }
  }
  if (params.has("autotest")) autotest2();
  else if (params.has("demo")) demo(params.get("demo"));
  else demarrer();
})();
