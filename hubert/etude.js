/* ============================================================
   Hubert : les outils d'étude qui marchent sans IA.
   Tout se passe dans le navigateur, à partir du texte des sources :
   retrouver un passage, faire un quiz, des flashcards, une fiche
   ou une carte mentale. Rien n'est inventé : chaque question
   reprend une phrase du cours.

   Une source = { id, nom, pages: ["texte de la page 1", ...] }
   ============================================================ */
(function (racine) {
'use strict';

const REPRISE = /^(il|elle|ils|elles|cela|ceci|celui|celle|ceux|celles|ce|c'|ces|cet|cette|leurs?|ses|sa|son|on y)( |')/;
const VIDES = new Set(('le la les un une des du de au aux ce cet cette ces son sa ses leur leurs mon ma mes ton ta tes notre nos votre vos il elle ils elles on nous vous je tu me te se lui y en ' +
  'et ou mais donc or ni car que qui quoi dont quand comme si ne pas plus moins tres trop peu aussi ainsi alors puis entre dans par pour sur sous vers avec sans chez avant apres pendant depuis selon contre ' +
  'est sont etait etaient ete etre sera seront soit a ont avait avaient avoir aura fait font faire peut peuvent pouvoir doit doivent permet permettent tout tous toute toutes autre autres meme memes chaque plusieurs certains certaines ' +
  'cela ceci celui celle ceux celles ici la bien encore toujours jamais deja lors lorsque afin tandis cependant ensuite enfin notamment exemple quel quelle quels quelles comment pourquoi combien ' +
  'explique expliquer moi dis donne parle cours quiz qcm fiche flashcards carte mentale resume resumer question questions cree creer').split(' '));
const PAS_UN_TERME = /^(exemples?|remarques?|attention|conclusion|sources?|notes?|questions?|exercices?|introduction|bilan|objectifs?|consignes?|reponses?|corrige|rappels?|definitions?|proprietes?|methode|chapitre.*|partie.*|document.*|doc.*|figure.*|page.*|nom|prenom|date|classe|problematique|plan|titre)$/;
const PRONOMS = /^(il|elle|ils|elles|on|ce|c'|cela|ceci|cet|cette|ces|celui|celle|ceux|celles|son|sa|ses|leur|leurs|qui|que|dont|si|mais|donc|or|car|et|ou|en|dans|pour|par|avec|sur|a|au|aux|quand|lorsque|comme|je|tu|nous|vous|notre|votre|chaque|tout|tous|toutes|le but|l'objectif|le resultat|la question|l'un|l'une|l'autre|le premier|la premiere|le second|la seconde)( |$|')/;

const plat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").replace(/œ/g, 'oe');
const mots = s => plat(s).split(/[^a-z0-9]+/).filter(m => m.length > 1 && !VIDES.has(m));
const racines = s => mots(s).map(m => m.replace(/(es|s|x|e)$/, '').slice(0, 7));
const nbMots = s => s.trim().split(/\s+/).length;
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const couper = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';
const net = s => s.replace(/\s+/g, ' ').trim();
const sansPoint = s => net(s).replace(/[.;,\s]+$/, '');
function melange(a, hasard) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---- découper le texte ---- */
const NUMERO = /^(\d+(\.\d+)*\s*[.)\-–]|[IVX]+\s*[.)\-–]|[A-H]\s*[.)]|chapitre\b|partie\b)\s*/i;
function estTitre(l, avant, apres, large) {
  if (l.length < 3 || l.length > 90 || nbMots(l) > 12 || /[.,;:!…]$/.test(l) || !/[a-zà-ÿ]/i.test(l)) return false;
  if (NUMERO.test(l) && l.replace(NUMERO, '').length > 2) return true;
  // une ligne aussi longue que le paragraphe, ou qui s'arrête sur un petit mot, est une phrase coupée
  if (!apres || large > 45 && l.length > large * .8 || VIDES.has(plat(l).split(/[\s']+/).pop())) return false;
  if (!/^[A-ZÀ-Ý0-9«]/.test(l) || /^([a-zà-ÿ(]|\d+[.,]?$)/.test(apres)) return false;
  return !avant || /[.!?:…]$/.test(avant);
}
function blocs(source) {
  const out = [], vus = {};
  source.pages.forEach(p => new Set(p.split('\n').map(net)).forEach(l => { if (l) vus[l] = (vus[l] || 0) + 1; }));
  const repete = l => source.pages.length > 3 && vus[l] > Math.max(2, source.pages.length / 2); // en-têtes et pieds de page
  let titre = '', tas = '', page = 1;
  const fini = () => /[.!?:…]["»)]?$/.test(tas), vide = () => { if (tas) out.push({ texte: tas, titre, page, id: source.id, nom: source.nom }); tas = ''; };
  source.pages.forEach((p, n) => {
    const ls = p.split('\n').map(net), large = Math.max(0, ...ls.map(l => l.length));
    if (tas && !/^[a-zà-ÿ]/.test(ls.find(l => l && !repete(l) && !/^\W*\d{1,4}\W*$/.test(l)) || '')) vide(); // sinon la phrase continue sur la page suivante
    ls.forEach((l, i) => {
      const suite = ls.slice(i + 1).find(Boolean);
      if (!l) { if (tas && (fini() || suite && !/^[a-zà-ÿ]/.test(suite))) vide(); return; }
      // un nombre seul est un numéro de page, sauf s'il termine une phrase coupée en fin de ligne
      if (repete(l) || /^\W*\d{1,4}\W*$/.test(l) && (!tas || fini() || !suite && !/\.$/.test(l))) return;
      if (estTitre(l, tas, suite, large)) { vide(); titre = l.replace(NUMERO, '').trim() || l; return; }
      if (/^[•▪●◦‣➢→*\-–—]\s*/.test(l)) { vide(); page = n + 1; tas = l.replace(/^[•▪●◦‣➢→*\-–—]\s*/, ''); return; }
      if (/^[A-ZÀ-Ý][^:.]{1,50}\s?:\s/.test(l) && (!tas || fini())) vide();
      if (!tas) page = n + 1;
      tas = tas ? (/[a-zà-ÿ]-$/i.test(tas) && /^[a-zà-ÿ]/.test(l) ? tas.slice(0, -1) + l : tas + ' ' + l) : l;
    });
    if (fini()) vide();
  });
  vide(); return out;
}
function phrases(bs) {
  const out = [];
  bs.forEach(b => {
    let garde = '';
    b.texte.replace(/([.!?…])\s+(?=[A-ZÀ-Ý«"0-9])/g, '$1\u0001').split('\u0001').forEach(s => {
      s = garde + s; garde = '';
      if (/(^|[\s(])(M|MM|Mme|Dr|av|apr|J\.-C|ex|p|art|cf|fig|St|vol|n)\.$/i.test(s)) { garde = s + ' '; return; }
      out.push(Object.assign({}, b, { texte: net(s) }));
    });
    if (garde) out.push(Object.assign({}, b, { texte: net(garde) }));
  });
  return out;
}

/* ---- repérer ce qui compte ---- */
function definitions(ps) {
  const out = [], vus = new Set();
  const ajoute = (terme, def, p) => {
    terme = sansPoint(terme).replace(/^[«"\s]+|[»"\s]+$/g, ''); def = sansPoint(def);
    const c = plat(terme);
    if (terme.length < 2 || nbMots(terme) > 6 || nbMots(def) < 3 || def.length > 280 || PAS_UN_TERME.test(c) || PRONOMS.test(c) || /\b(qui|que|dont|est|sont)\b/.test(c) || vus.has(c)) return;
    vus.add(c); out.push({ terme: maj(terme), def: maj(def), p });
  };
  ps.forEach(p => {
    const s = p.texte; let m;
    if ((m = s.match(/^([^:.]{2,60}?)\s*:\s+(.{12,280})$/))) return ajoute(m[1], m[2], p);
    if ((m = s.match(/^On (?:appelle|nomme)\s+(.{2,50}?),?\s+((?:le|la|les|un|une|des|l['’]|tout|toute|ce)\s?.{12,260})$/i))) return ajoute(m[1].replace(/^(une?|les?|la|l['’]|des)\s*/i, ''), m[2], p);
    if ((m = s.match(/^(?:(?:Les?|La|Une?|Des)\s+|L['’])?(.{2,55}?)\s+(?:(?:est|sont)\s+(?=(?:une?|les?|la|l['’]|des|du)[\s\S])|(?:désignent?|correspond(?:ent)? à|signifient?|se définit comme|consistent? à)\s+)(.{12,260})$/))) {
      if (!PRONOMS.test(plat(s))) ajoute(m[1], m[2], p);
    }
  });
  return out;
}
function termesCles(ps) {
  const n = {}, forme = {}, noms = new Set(); // on ne garde que les mots vus après un déterminant : des noms, pas des verbes
  ps.forEach(p => { for (const m of p.texte.matchAll(/(?:(?:^|[\s(«])(?:les?|la|une?|des|du|aux?|ce|cette|ces|sa|son|ses|leurs?)\s+|[ld]['’])([A-Za-zÀ-ÿœŒ]{5,})/gi)) noms.add(plat(m[1])); });
  ps.forEach(p => (p.texte.match(/[A-Za-zÀ-ÿœŒ]{5,}/g) || []).forEach(m => {
    const c = plat(m); if (!noms.has(c) || VIDES.has(c) || c.length < 5 || /(ment|aient|erent)$/.test(c)) return;
    n[c] = (n[c] || 0) + 1; if (!forme[c] || m === m.toLowerCase()) forme[c] = m;
  }));
  return Object.keys(n).filter(c => n[c] > 1).sort((a, b) => n[b] - n[a] || b.length - a.length).slice(0, 40).map(c => forme[c]);
}
const poids = ps => { const f = {}; ps.forEach(p => new Set(racines(p.texte)).forEach(r => { f[r] = (f[r] || 0) + 1; })); return f; };

/* ---- chercher dans les sources ---- */
function chercher(sources, question, max) {
  const q = Array.from(new Set(racines(question))); if (!q.length) return [];
  const morceaux = [];
  sources.forEach(s => blocs(s).forEach(b => {
    let t = ''; phrases([b]).forEach(p => { if (t && (t + p.texte).length > 460) { morceaux.push(Object.assign({}, b, { texte: t })); t = ''; } t += (t ? ' ' : '') + p.texte; });
    if (t) morceaux.push(Object.assign({}, b, { texte: t }));
  }));
  const dans = morceaux.map(m => racines(m.titre + ' ' + m.texte)), N = morceaux.length, df = {};
  q.forEach(r => { df[r] = dans.filter(d => d.includes(r)).length; });
  return morceaux.map((m, i) => {
    let s = 0; q.forEach(r => { const tf = dans[i].filter(x => x === r).length; if (tf) s += Math.log(1 + (N - df[r] + .5) / (df[r] + .5)) * tf * 2.2 / (tf + 1.2 * (.4 + .6 * dans[i].length / 50)); });
    return Object.assign(m, { score: s });
  }).filter(m => m.score > 0).sort((a, b) => b.score - a.score).slice(0, max || 3);
}

/* ---- matière commune aux quatre créations ---- */
function matiere(sources, sujet) {
  let bs = []; sources.forEach(s => { bs = bs.concat(blocs(s)); });
  if (sujet) { const r = racines(sujet), ok = bs.filter(b => { const d = racines(b.titre + ' ' + b.texte); return r.some(x => d.includes(x)); }); if (ok.length) bs = ok; }
  const ps = phrases(bs);
  return { bs, ps, defs: definitions(ps), cles: termesCles(ps) };
}
const origine = p => ({ id: p.id, nom: p.nom, page: p.page });
function trou(phrase, mot) { const i = phrase.indexOf(mot); return i < 0 ? null : phrase.slice(0, i) + '_____' + phrase.slice(i + mot.length); }

function parAnnee(m, hasard) {
  const out = [];
  m.ps.forEach(p => {
    const a = p.texte.match(/(?:^|[^\d.,])((?:1[0-9]|20)\d{2})(?![\d%])/); if (!a || nbMots(p.texte) < 6 || p.texte.length > 260) return;
    const an = +a[1], faux = new Set(); let garde = 0;
    while (faux.size < 3 && garde++ < 60) { const f = an + Math.round((hasard() - .5) * 40); if (f !== an && f <= 2099 && !p.texte.includes(f)) faux.add(f); }
    out.push({ p, bon: String(an), faux: [...faux].map(String) });
  });
  return out;
}
function parMot(m, hasard) {
  const voyelle = s => /^[aeiouyh]/.test(plat(s)), pluriel = s => /[sx]$/.test(s), out = [], deja = {};
  melange(m.ps, hasard).forEach(p => {
    if (nbMots(p.texte) < 7 || p.texte.length > 240 || REPRISE.test(plat(p.texte))) return;
    const mot = m.cles.find(c => new RegExp('(^|[^A-Za-zÀ-ÿ])' + c + '($|[^A-Za-zÀ-ÿ])').test(p.texte) && !((deja[c] || 0) > 1)); if (!mot) return;
    const i = p.texte.indexOf(mot), elide = /['’]/.test(p.texte.charAt(i - 1));
    const faux = melange(m.cles.filter(c => c !== mot && pluriel(c) === pluriel(mot) && (!elide || voyelle(c)) && racines(c)[0] !== racines(mot)[0] && !plat(p.texte).includes(plat(c))), hasard).slice(0, 3);
    if (faux.length < 3) return;
    deja[mot] = (deja[mot] || 0) + 1; out.push({ p, bon: mot, faux });
  });
  return out;
}

/* ---- quiz et QCM : { titre, questions: [{ q, choix: [], bon, pourquoi, source }] } ---- */
function quiz(sources, opt) {
  opt = opt || {}; const hasard = opt.hasard || Math.random, max = opt.nombre || 10, m = matiere(sources, opt.sujet);
  const fait = (q, bon, faux, pourquoi, p) => { const choix = melange([bon].concat(faux), hasard); return { q, choix, bon: choix.indexOf(bon), pourquoi, source: origine(p) }; };
  const autres = (d, k) => melange(m.defs.filter(x => x !== d), hasard).slice(0, k);
  const A = [], B = [], V = [];
  if (m.defs.length > 3) melange(m.defs, hasard).forEach((d, i) => {
    if (i % 2) A.push(fait('Quelle est la bonne définition de « ' + d.terme + ' » ?', couper(d.def, 170), autres(d, 3).map(x => couper(x.def, 170)), d.p.texte, d.p));
    else if (!plat(d.def).includes(plat(d.terme))) A.push(fait('À quoi correspond cette définition : « ' + d.def + ' » ?', d.terme, autres(d, 3).map(x => x.terme), d.p.texte, d.p));
  });
  if (m.defs.length > 1) melange(m.defs, hasard).forEach(d => {
    const vrai = hasard() > .5, x = vrai ? d : autres(d, 1)[0];
    V.push({ q: 'Vrai ou faux ? « ' + d.terme + ' » : ' + x.def.charAt(0).toLowerCase() + x.def.slice(1) + '.', choix: ['Vrai', 'Faux'], bon: vrai ? 0 : 1, pourquoi: d.p.texte, source: origine(d.p) });
  });
  parAnnee(m, hasard).forEach(x => B.push(fait('Complète avec la bonne date : ' + trou(x.p.texte, x.bon), x.bon, x.faux, x.p.texte, x.p)));
  const C = parMot(m, hasard).map(x => fait('Complète la phrase : ' + trou(x.p.texte, x.bon), x.bon, x.faux, x.p.texte, x.p));
  const listes = opt.genre === 'vf' ? [V] : opt.genre === 'qcm' ? [A, B, C] : opt.genre === 'trous' ? [B, C] : [A, C, B, V];
  const out = [], pris = new Set();
  for (let i = 0; out.length < max && listes.some(l => l.length > i); i++) for (const l of listes) {
    const x = l[i]; if (!x || out.length >= max) continue;
    const c = x.pourquoi; if (pris.has(c)) continue; pris.add(c); out.push(x);
  }
  return { questions: out };
}

/* ---- flashcards : { cartes: [{ q, r, source }] } ---- */
function flashcards(sources, opt) {
  opt = opt || {}; const hasard = opt.hasard || Math.random, max = opt.nombre || 12, m = matiere(sources, opt.sujet), pris = new Set();
  const out = m.defs.slice(0, max).map(d => { pris.add(d.p.texte); return { q: d.terme, r: d.def, source: origine(d.p) }; });
  parAnnee(m, hasard).concat(parMot(m, hasard)).forEach(x => {
    if (out.length >= max || pris.has(x.p.texte)) return; pris.add(x.p.texte);
    const d = x.p.texte.match(/^En (\d{4}),?\s+(.{10,})$/);
    out.push(d ? { q: 'Que se passe-t-il en ' + d[1] + ' ?', r: maj(sansPoint(d[2])), source: origine(x.p) } : { q: trou(x.p.texte, x.bon), r: x.bon, source: origine(x.p) });
  });
  return { cartes: out };
}

/* ---- parties du cours, avec leurs phrases les plus importantes ---- */
function parties(m, parPartie) {
  const f = poids(m.ps), g = new Map();
  m.ps.forEach((p, i) => { const k = p.titre || ''; if (!g.has(k)) g.set(k, []); g.get(k).push({ p, i }); });
  const note = p => { const r = racines(p.texte); return r.length < 3 ? 0 : r.reduce((s, x) => s + Math.log(1 + f[x]), 0) / Math.sqrt(r.length) + (/\d{4}/.test(p.texte) ? .8 : 0); };
  return Array.from(g, ([titre, l]) => ({ titre, phrases: l.filter(x => nbMots(x.p.texte) > 4 && x.p.texte.length < 330 && !REPRISE.test(plat(x.p.texte))).sort((a, b) => note(b.p) - note(a.p)).slice(0, parPartie).sort((a, b) => a.i - b.i).map(x => x.p) })).filter(x => x.phrases.length);
}
/* ---- fiche : { texte: "du texte avec ## titres et - listes" } ---- */
function fiche(sources, opt) {
  const m = matiere(sources, opt && opt.sujet), P = parties(m, 3).slice(0, 10), out = [];
  if (!P.length) return { texte: '' };
  if (m.defs.length) out.push('## Les mots à connaître', ...m.defs.slice(0, 8).map(d => '- **' + d.terme + '** : ' + d.def.charAt(0).toLowerCase() + d.def.slice(1) + '.'), '');
  const dit = new Set(m.defs.slice(0, 8).map(d => d.p.texte));
  P.forEach(x => { const l = x.phrases.filter(p => !dit.has(p.texte)); if (l.length) out.push('## ' + (x.titre || 'L’essentiel'), ...l.map(p => '- ' + p.texte), ''); });
  return { texte: out.join('\n').trim() };
}
/* ---- carte mentale : { titre, branches: [{ titre, points: [] }] } ---- */
function carte(sources, opt) {
  const m = matiere(sources, opt && opt.sujet); let P = parties(m, 4);
  if (P.filter(x => x.titre).length > 1) P = P.filter(x => x.titre);
  else P = m.cles.slice(0, 6).map(c => ({ titre: maj(c), phrases: m.ps.filter(p => plat(p.texte).includes(plat(c)) && p.texte.length < 200).slice(0, 3) })).filter(x => x.phrases.length);
  const branches = P.slice(0, 8).map(x => {
    const textes = new Set(x.phrases.map(p => p.texte)), ici = m.defs.filter(d => d.p.titre === x.titre).map(d => d.terme);
    return { titre: couper(x.titre, 48), points: (ici.length > 1 ? ici : Array.from(textes, t => couper(sansPoint(t), 80))).slice(0, 4) };
  });
  return { titre: opt && opt.sujet ? maj(opt.sujet) : sources.length === 1 ? sources[0].nom.replace(/\.\w{2,4}$/, '') : 'Mes sources', branches };
}

/* ---- comprendre « fais-moi un quiz sur… » ---- */
function intention(t) {
  const p = plat(t), type = /\b(qcm|quiz+|vrai ou faux|interro\w*)\b/.test(p) ? 'quiz' : /\b(flash ?-?cards?|cartes? memoire|cartes? de revision)\b/.test(p) ? 'flashcards' : /\bcartes? mentales?\b|\bmind ?map\b/.test(p) ? 'carte' : /\bfiches?\b/.test(p) ? 'fiche' : null;
  if (!type || !/\b(fais|faire|cree|creer|genere|generer|prepare|donne|veux|voudrais|aimerais|peux|lance|transforme|interroge)\b/.test(p) && nbMots(p) > 5) return null;
  const n = p.match(/\b(\d{1,2})\b/), s = t.match(/\b(?:sur|à propos d[eu]s?)\s+(.{3,80}?)[\s.!?]*$/i);
  const sujet = s && s[1].replace(/^(les?|la|l['’]|mon|ma|mes|ce|cette|un|une|des)\s*/i, '');
  return { type, nombre: n ? Math.min(30, Math.max(3, +n[1])) : undefined, sujet: sujet && !/^(cours|sources?|pdf|document|notebook|texte|chapitre)\b/i.test(sujet) ? sujet : '' };
}

const api = { blocs, phrases, definitions, chercher, quiz, flashcards, fiche, carte, intention, racines, plat };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Etude = api;
})(this);
