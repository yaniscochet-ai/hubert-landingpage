/* ============================================================
   Hubert : la plateforme (discussions, notebooks, créations, révisions).
   Tout ce que l'élève ajoute est gardé dans son navigateur, par compte.
   Aucun contenu n'est jamais inséré comme du HTML : seulement du texte.
   ============================================================ */
(function () {
'use strict';
const C = window.HUBERT, IA = !!C.apiUrl, E = window.Etude, $ = i => document.getElementById(i);
const JOUR = 864e5, PAS = [0, 1, 3, 7, 14, 30]; // révisions espacées, en jours
const COULEURS = [['Violet', '#6B3FE4'], ['Bleu', '#1C6FE8'], ['Vert', '#2F8A4D'], ['Rouge', '#D43D35'], ['Rose', '#C93C8B'], ['Jaune', '#FFC53D']];
const TYPES = {
  quiz: { nom: 'Quiz', un: 'un quiz', note: 'QCM, vrai ou faux, phrases à trous' },
  flashcards: { nom: 'Flashcards', un: 'des flashcards', note: 'À revoir au bon moment' },
  fiche: { nom: 'Fiche de révision', un: 'une fiche', note: 'L’essentiel de ton cours' },
  carte: { nom: 'Carte mentale', un: 'une carte mentale', note: 'Tout le cours d’un coup d’œil' }
};
const STYLES = [['normal', 'Normal', 'Une réponse claire et complète'], ['simple', 'Explique simplement', 'Mots faciles et exemples'], ['etapes', 'Étape par étape', 'Le raisonnement détaillé'], ['guide', 'Guide-moi', 'Des indices, sans donner la réponse']];
const NIVEAUX = [['college', 'Collège'], ['lycee', 'Lycée'], ['sup', 'Études supérieures']];

/* ---- petits outils ---- */
function h(t, p) {
  const e = document.createElement(t);
  for (const k in p || {}) { const v = p[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (let i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(c => { if (c != null && c !== false) e.append(c); });
  return e;
}
const vider = e => { e.textContent = ''; return e; };
const P = {
  plus: 'M12 5v14M5 12h14', bulle: 'M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z', livre: 'M5 4h11a3 3 0 0 1 3 3v13H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6', eclat: 'M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z',
  repete: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5', monte: 'M12 19V5M6 11l6-6 6 6', stop: 'M7 7h10v10H7z', x: 'M6 6l12 12M18 6L6 18', points: 'M5 12h.01M12 12h.01M19 12h.01', loupe: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  crayon: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', poubelle: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', epingle: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', dossier: 'M4 6h5l2 2h9v11H4z', copie: 'M9 9h11v11H9zM5 15H4V4h11v1', trombone: 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.500 8.500a1.700 1.700 0 0 1-2.400-2.400L14.500 7',
  texte: 'M5 6h14M5 11h14M5 16h8', reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', ok: 'M5 13l4 4L19 7', suite: 'M5 12h14M13 6l6 6-6 6', retour: 'M19 12H5M11 6l-6 6 6 6', plein: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', imprime: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', bas: 'M12 4v11M7 11l5 5 5-5M5 20h14', sortie: 'M14 4H5v16h9M10 12h10M17 8l4 4-4 4', colonne: 'M4 5h16v14H4zM15 5v14', compte: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0', melange: 'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3', horloge: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2'
};
const NS = 'http://www.w3.org/2000/svg';
function I(n) { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', P[n]); if (n === 'points') p.setAttribute('stroke-width', '3.500'); s.append(p); return s; }

/* Les objets en soft 3D. Une seule lumière, en haut à gauche. */
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  [['v', '#9C78FA', '#5A2FD0'], ['j', '#FFDC80', '#F3AC10'], ['b', '#6BAEFF', '#1763DC'], ['g', '#7ACB90', '#2C8348'], ['r', '#FF8B80', '#D2362E'], ['w', '#FFFFFF', '#E3D9FA'], ['p', '#F08CC4', '#B92E7C']].map(c => '<linearGradient id="g' + c[0] + '" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>').join('') + '</defs></svg>');
const ombre = '<ellipse cx="50" cy="91" rx="32" ry="5" fill="#3D2096" opacity=".16"/>', reflet = d => '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>';
const D3 = {
  quiz: ombre + '<path d="M50 9c24 0 40 14 40 34S74 77 50 77c-4 0-8-.4-12-1.300L22 86c-2 1.200-4-.4-3.500-2.600L21 68C14 62 10 53 10 43 10 23 26 9 50 9z" fill="url(#gv)"/>' + reflet('M20 35c3-9 11-15 21-17') + '<path d="M40 35c1-7 6-10 11-10 7 0 11 4 11 10 0 8-10 9-10 17" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="52" cy="64" r="5" fill="#fff"/><circle cx="80" cy="73" r="15" fill="url(#gj)"/><path d="M73 73l5 5 9-10" fill="none" stroke="#1D1140" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
  flashcards: ombre + '<rect x="28" y="12" width="50" height="66" rx="13" fill="url(#gr)" transform="rotate(14 53 45)"/><rect x="24" y="13" width="50" height="66" rx="13" fill="url(#gv)" transform="rotate(2 49 46)"/><rect x="17" y="17" width="50" height="66" rx="13" fill="url(#gj)" transform="rotate(-9 42 50)"/>' + reflet('M20 36l-1-8c0-3 2-5 5-6l10-2') + '<path d="M44 38l3.600 8 8.600 1-6.400 5.800 1.700 8.500-7.500-4.300-7.500 4.300 1.700-8.500-6.400-5.800 8.600-1z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round" transform="rotate(-9 44 50)"/>',
  fiche: ombre + '<path d="M22 21c0-7 5-12 12-12h28l20 20v46c0 7-5 12-12 12H34c-7 0-12-5-12-12z" fill="url(#gg)"/><path d="M62 9l20 20H70c-5 0-8-3-8-8z" fill="#CFF0D8"/>' + reflet('M29 30v-7c0-4 2-7 6-7h9') + '<path d="M36 44h32M36 57h32M36 70h19" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
  carte: ombre + '<path d="M50 48L21 25M50 48l30-22M50 48L23 74M50 48l28 25" stroke="#BBD5FA" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="48" r="22" fill="url(#gb)"/><circle cx="20" cy="24" r="13" fill="url(#gj)"/><circle cx="81" cy="25" r="12" fill="url(#gv)"/><circle cx="22" cy="75" r="12" fill="url(#gr)"/><circle cx="79" cy="74" r="13" fill="url(#gg)"/>' + reflet('M36 43c2-5 6-8 11-9') + reflet('M13 22c1-3 3-4 5-5'),
  notebook: ombre + '<path d="M24 14h48c6 0 11 5 11 11v48c0 6-5 11-11 11H24z" fill="url(#gw)"/><path d="M22 10h46c6 0 11 5 11 11v46c0 6-5 11-11 11H30c-6 0-11 3-11 7V13c0-2 1-3 3-3z" fill="url(#gj)"/><path d="M19 85c0-5 5-8 11-8h42" fill="none" stroke="#1D1140" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/><path d="M31 10v67" stroke="#1D1140" stroke-opacity=".16" stroke-width="4"/><rect x="41" y="26" width="28" height="19" rx="7" fill="#fff"/>' + reflet('M25 18v20'),
  pdf: ombre + '<path d="M22 21c0-7 5-12 12-12h28l20 20v46c0 7-5 12-12 12H34c-7 0-12-5-12-12z" fill="url(#gr)"/><path d="M62 9l20 20H70c-5 0-8-3-8-8z" fill="#FFD2CD"/><path d="M36 47h32M36 63h20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
  texte: ombre + '<path d="M22 21c0-7 5-12 12-12h28l20 20v46c0 7-5 12-12 12H34c-7 0-12-5-12-12z" fill="url(#gb)"/><path d="M62 9l20 20H70c-5 0-8-3-8-8z" fill="#CFE2FF"/><path d="M36 47h32M36 63h20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
  reviser: ombre + '<circle cx="50" cy="49" r="38" fill="url(#gv)"/><circle cx="50" cy="49" r="27" fill="url(#gw)"/>' + reflet('M18 40c3-10 9-17 18-21') + '<path d="M50 32v18l12 8" fill="none" stroke="#1D1140" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="20" r="11" fill="url(#gr)"/>'
};
function d3(n) { const t = document.createElement('template'); t.innerHTML = '<svg class="d3" viewBox="0 0 100 100" aria-hidden="true">' + D3[n] + '</svg>'; return t.content.firstChild; }
const logo = () => $('tl').content.firstElementChild.cloneNode(true);
const rond = (ic, titre, f, c) => h('button', { type: 'button', class: 'rd ' + (c || ''), 'aria-label': titre, title: titre, onclick: f }, I(ic));
const bt = (t, c, f, ic) => h('button', { type: 'button', class: 'bt ' + (c || ''), onclick: f }, ic && I(ic), t);
const pl = (n, s, p) => n + ' ' + (n > 1 ? p || s + 's' : s);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const script = u => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = ko; document.head.append(s); });
let toastT;
function toast(t, action, f) { document.querySelectorAll('.toast').forEach(x => x.remove()); const b = h('div', { class: 'toast', role: 'status' }, h('span', {}, t)); if (action) b.append(h('button', { type: 'button', onclick: () => { b.remove(); f(); } }, action)); ($('dlg').open ? $('dlg') : document.body).append(b); clearTimeout(toastT); toastT = setTimeout(() => b.remove(), action ? 8000 : 5000); }
async function copier(t) { try { await navigator.clipboard.writeText(t); toast('Copié.'); } catch (e) { toast('Ton navigateur bloque la copie.'); } }
function telecharger(nom, texte, type) { const a = h('a', { href: URL.createObjectURL(new Blob([texte], { type })), download: nom }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

/* ---- texte mis en forme : un petit Markdown, construit nœud par nœud ---- */
function ligne(box, t, refs) {
  String(t).split(/(\*\*.+?\*\*|`[^`]+`|\[\d+\])/g).forEach(p => {
    let m; if (!p) return;
    if ((m = p.match(/^\*\*(.+)\*\*$/))) box.append(h('strong', {}, m[1]));
    else if ((m = p.match(/^`(.+)`$/))) box.append(h('code', {}, m[1]));
    else if (refs && (m = p.match(/^\[(\d+)\]$/)) && refs[m[1] - 1]) { const r = refs[m[1] - 1]; box.append(h('button', { type: 'button', class: 'ref', title: r.nom + ', page ' + r.page, onclick: () => lire(r.id, r.page, r.texte) }, m[1])); }
    else box.append(p);
  });
  return box;
}
function riche(t, refs) {
  const box = h('div', { class: 'txt' }), ls = String(t).split('\n'); let i = 0;
  while (i < ls.length) {
    const l = ls[i]; let m;
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) { const c = []; i++; while (i < ls.length && !/^```/.test(ls[i])) c.push(ls[i++]); i++; box.append(h('pre', {}, h('code', {}, c.join('\n')))); continue; }
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { box.append(ligne(h(m[1].length < 3 ? 'h3' : 'h4'), m[2], refs)); i++; continue; }
    if (/^\s*[-*•]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) { const num = /^\s*\d/.test(l), re = num ? /^\s*\d+[.)]\s+/ : /^\s*[-*•]\s+/, u = h(num ? 'ol' : 'ul'); while (i < ls.length && re.test(ls[i])) u.append(ligne(h('li'), ls[i++].replace(re, ''), refs)); box.append(u); continue; }
    if (/^>\s?/.test(l)) { const q = h('blockquote'); while (i < ls.length && /^>\s?/.test(ls[i])) { if (q.firstChild) q.append(h('br')); ligne(q, ls[i++].replace(/^>\s?/, ''), refs); } box.append(q); continue; }
    if (/^\|.*\|\s*$/.test(l) && /^\|[\s:|-]+\|\s*$/.test(ls[i + 1] || '')) { const cel = x => x.trim().slice(1, -1).split('|'), tb = h('table'); tb.append(h('tr', {}, cel(l).map(c => ligne(h('th'), c.trim(), refs)))); i += 2; while (i < ls.length && /^\|.*\|\s*$/.test(ls[i])) tb.append(h('tr', {}, cel(ls[i++]).map(c => ligne(h('td'), c.trim(), refs)))); box.append(h('div', { class: 'tab' }, tb)); continue; }
    const p = h('p'); do { if (p.firstChild) p.append(h('br')); ligne(p, ls[i++], refs); } while (i < ls.length && ls[i].trim() && !/^(#{1,4}\s|\s*[-*•]\s|\s*\d+[.)]\s|>|```|\|)/.test(ls[i])); box.append(p);
  }
  return box;
}

/* ---- ce qui est gardé dans le navigateur : IndexedDB, un enregistrement par objet ---- */
let D, base = null, moi = null;
const neuve = () => ({ conv: new Map(), nb: new Map(), src: new Map(), art: new Map() });
D = neuve();
const ouvreBase = new Promise(ok => { try { const r = indexedDB.open('hubert', 1); r.onupgradeneeded = () => r.result.createObjectStore('objets', { keyPath: 'k' }).createIndex('u', 'u'); r.onsuccess = () => { base = r.result; ok(); }; r.onerror = r.onblocked = () => ok(); } catch (e) { ok(); } });
const ecrit = f => { if (!base) return; try { const t = base.transaction('objets', 'readwrite'); t.onabort = () => toast('Ton navigateur n’a plus de place : ce changement n’est pas gardé.'); f(t.objectStore('objets')); } catch (e) { toast('Ce changement n’a pas pu être gardé.'); } };
function garde(t, o) { D[t].set(o.id, o); const u = moi.id; ecrit(s => s.put({ k: u + ':' + t + ':' + o.id, u, t, o })); return o; }
function jette(t, i) { D[t].delete(i); const k = moi.id + ':' + t + ':' + i; ecrit(s => s.delete(k)); }
function charge(u) {
  return ouvreBase.then(() => new Promise(ok => { const d = neuve(); if (!base) return ok(d); const r = base.transaction('objets').objectStore('objets').index('u').getAll(u); r.onsuccess = () => { r.result.forEach(x => d[x.t] && d[x.t].set(x.o.id, x.o)); ok(d); }; r.onerror = () => ok(d); }));
}
const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('hubert.' + k); localStorage.setItem('hubert.' + k, v); } catch (e) { return null; } };
const tri = (m, f) => Array.from(m.values()).filter(f || (() => true)).sort((a, b) => b.at - a.at);
/* les discussions de l'ancienne page, gardées dans localStorage */
function reprise() {
  if (!base || pref('repris.' + moi.id)) return;
  try {
    JSON.parse(pref('conv.' + moi.id) || '[]').forEach(c => {
      const at = +c.id || Date.now(), i = 'a' + c.id;
      garde('conv', { id: i, titre: c.titre || 'Discussion', at, srcs: [], messages: c.messages.map(m => {
        if (m.role === 'cours') return { role: 'user', content: '', fichiers: [m.content] };
        if (m.carte && !m.exemple) { const a = garde('art', { id: id(), type: 'carte', titre: m.carte.titre, conv: i, at, data: m.carte }); return { role: 'assistant', content: 'Voici ta carte mentale.', art: a.id }; }
        return { role: m.role, content: m.content || 'Exemple de carte mentale.' };
      }) });
    });
    pref('repris.' + moi.id, '1');
  } catch (e) {}
}

/* ============================================================
   Connexion : compte HUB CORP (même fonctionnement que sur LE HUB)
   ============================================================ */
let sb = null, up = false; const jeton = {}, cap = {}, capKo = {};
/* Vague de points HUB CORP. Elle ne tourne que lorsqu'elle est visible, et reste fixe si l'appareil demande moins d'animations. */
function hubDotWave(cv) {
  const ctx = cv && cv.getContext('2d'); if (!ctx) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, ROWS = 46;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',');
  let W = 0, H = 0, cols = 0, colors = [], raf = 0;
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const k = Math.min(1, H / 850);
    for (let r = 0; r < ROWS; r++) {
      const d = r / (ROWS - 1), y0 = H * (.38 + d * d * .5), amp = (18 + d * 70) * k, s = .6 + d * 1.5;
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const x = (u - .5) * W * (1.05 + d * .5) + W / 2;
        const y = y0 + Math.sin(u * 5 + t * .0004 + d * 3) * amp + Math.sin(u * 11 - t * .0006 + d * 7) * amp * .3 - u * H * .12 * (1 - d * .4);
        ctx.globalAlpha = Math.max(0, (.12 + d * .75) * Math.min(1, y / (H * .35)));
        ctx.fillStyle = colors[c];
        ctx.fillRect(x, y, s, s);
      }
    }
  }
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new ResizeObserver(() => {
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(40, Math.round(W / 9));
    colors = Array.from({ length: cols }, (_, c) => { const u = c / (cols - 1); return 'rgb(' + (u < .5 ? mix([5, 174, 228], [113, 36, 185], u * 2) : mix([203, 250, 38], [243, 49, 31], (u - .5) * 2)) + ')'; });
    draw(performance.now());
  }).observe(cv);
  if (!still) new IntersectionObserver(es => { const on = es[es.length - 1].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); else if (!on) stop(); }).observe(cv);
}
hubDotWave($('gwave'));
function enter(ok) { document.body.classList.toggle('out', !ok); $('gate').hidden = ok; $('gate').classList.remove('wait'); if (!ok) antiRobot(); }
function msg(t, c) { $('gm').textContent = t || ''; $('gm').className = 'hub-auth-note ' + (c || ''); }
/* le profil HUB CORP : le même que sur LE HUB (table profiles). Sans profil LE HUB, on prend le nom donné à l'inscription. */
let profil = {};
const nom = () => String(profil.username || moi && moi.user_metadata && moi.user_metadata.username || '').slice(0, 30);
const photo = () => String(profil.avatar_url || moi && moi.user_metadata && moi.user_metadata.avatar_url || '');
const niveau = () => pref('niveau') || (/^[543]e$/.test(profil.school_level || '') ? 'college' : 'lycee');
function visage(e) { const p = photo(); e.style.backgroundImage = p ? 'url("' + p.replace(/["\\]/g, '') + '")' : ''; e.textContent = p ? '' : (nom() || moi.email || 'H').charAt(0).toUpperCase(); return e; }
async function chargeProfil() {
  const u = moi && moi.id; if (!u || !sb) return;
  try {
    const r = await sb.from('profiles').select('username,avatar_url,school_level').eq('id', u).maybeSingle(); if (r.error || !moi || moi.id !== u) return;
    const avant = nom() + photo(); profil = r.data || {}; pref('profil.' + u, JSON.stringify(profil));
    if (nom() + photo() !== avant) nomChange();
  } catch (e) {}
}
function nomChange() { gauche(); if (R.page === 'accueil' && $('q') && !$('q').value && !attente.length) centre(); espace(); }
/* une seule porte d'entrée : tout changement de compte passe ici */
let demande = 0;
async function compte(u) {
  const n = ++demande, avant = moi && moi.id;
  if (!u) { moi = null; profil = {}; $('espace').hidden = true; $('ecPasse').reset(); D = neuve(); attente = []; occupe.clear(); fermeMenu(); if ($('dlg').open) $('dlg').close(); vider($('vue')); vider($('art')); vider($('droite')); enter(false); return; }
  if (avant === u.id) { moi = u; return; }
  const d = await charge(u.id); if (n !== demande) return;
  moi = u; D = d; attente = []; occupe.clear(); reprise(); try { profil = JSON.parse(pref('profil.' + u.id)) || {}; } catch (e) { profil = {}; } enter(true); rend(); chargeProfil();
}
function mode(v) {
  up = v; $('fin').hidden = v; $('fup').hidden = !v; $('tabIn').classList.toggle('active', !v); $('tabUp').classList.toggle('active', v); $('tabIn').setAttribute('aria-pressed', !v); $('tabUp').setAttribute('aria-pressed', v);
  $('gt').textContent = v ? 'Crée ton compte' : 'Connecte-toi'; $('gi').textContent = v ? 'Trois informations suffisent, et c’est gratuit.' : 'Avec ton compte HUB CORP, révise gratuitement avec Hubert.'; msg(''); antiRobot();
}
$('tabIn').onclick = () => mode(false); $('tabUp').onclick = () => mode(true);
/* anti-robot Cloudflare, comme sur LE HUB */
function antiRobot(ou) {
  const k = ou === 'mdp' ? ou : up ? 'up' : 'in'; if (!C.compte.antiRobot || cap[k] !== undefined) return;
  if (!window.turnstile) { if (!antiRobot.p) antiRobot.p = script('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'); antiRobot.p.then(() => window.turnstile && antiRobot(ou), () => {}); return; }
  const vide = () => { jeton[k] = ''; };
  cap[k] = turnstile.render($({ in: 'capIn', up: 'capUp', mdp: 'capMdp' }[k]), { sitekey: C.compte.antiRobot, theme: 'dark', language: 'fr', callback: t => { jeton[k] = t; capKo[k] = false; }, 'expired-callback': vide, 'timeout-callback': vide, 'error-callback': () => { vide(); capKo[k] = true; return true; } });
}
function prends(k) {
  if (!window.turnstile || cap[k] === undefined || capKo[k]) return undefined;
  if (!jeton[k]) throw new Error('attente'); const t = jeton[k]; jeton[k] = ''; setTimeout(() => { try { turnstile.reset(cap[k]); } catch (e) {} }, 0); return t;
}
function erreur(e) {
  const m = String(e && e.message || ''), c = String(e && e.code || '');
  if (m === 'attente') return 'Vérification anti-robot en cours. Patiente une seconde, puis réessaie.';
  if (/captcha/i.test(c + m)) return 'La vérification anti-robot a échoué. Recharge la page, puis réessaie.';
  if (/invalid_credentials|invalid login/i.test(c + m)) return 'E-mail ou mot de passe incorrect.';
  if (/not_confirmed|not confirmed/i.test(c + m)) return 'Confirme d’abord ton adresse avec le lien reçu par e-mail.';
  if (/already/i.test(c + m)) return 'Un compte existe déjà avec cet e-mail. Connecte-toi.';
  if (/weak_password|password/i.test(c + m)) return 'Choisis un mot de passe plus solide, avec 8 caractères minimum.';
  if (/rate|429/i.test(c + m)) return 'Trop d’essais. Attends quelques minutes, puis réessaie.';
  return 'Connexion impossible pour le moment. Vérifie ton réseau, puis réessaie.';
}
async function envoi(e, k, f) {
  e.preventDefault(); const b = e.target.querySelector('[type=submit]'); b.disabled = true; msg(k === 'up' ? 'Création du compte…' : 'Connexion…');
  try { if (!sb) await demarre(); if (!sb) throw new Error('reseau'); await f(prends(k)); } catch (x) { msg(erreur(x), 'error'); } finally { b.disabled = false; }
}
$('fin').onsubmit = e => envoi(e, 'in', async t => {
  const r = await sb.auth.signInWithPassword({ email: $('inMail').value.trim(), password: $('inPass').value, options: { captchaToken: t } }); if (r.error) throw r.error; $('inPass').value = ''; msg(''); await compte(r.data.user);
});
$('fup').onsubmit = e => envoi(e, 'up', async t => {
  const n = $('upName').value.trim().slice(0, 30); if (!n) { msg('Indique ton prénom ou ton pseudo.', 'error'); return; }
  const r = await sb.auth.signUp({ email: $('upMail').value.trim(), password: $('upPass').value, options: { data: { username: n }, captchaToken: t, emailRedirectTo: location.origin + location.pathname } }); if (r.error) throw r.error;
  $('upPass').value = ''; if (r.data.session) { msg(''); await compte(r.data.user); return; }
  $('inMail').value = $('upMail').value; mode(false); msg('Compte créé. Ouvre le lien reçu par e-mail pour confirmer ton adresse, puis connecte-toi.', 'success');
});
async function demarre() {
  try {
    if (!window.supabase) await script('lib/supabase.js');
    const s = supabase.createClient(C.compte.url, C.compte.cle), r = await s.auth.getSession(); sb = s;
    s.auth.onAuthStateChange((ev, ss) => { if (ev === 'SIGNED_OUT') compte(null); else if (ss && (!moi || moi.id !== ss.user.id)) compte(ss.user); });
    await compte(r.data.session && r.data.session.user);
  } catch (e) { enter(false); msg(erreur(e), 'error'); }
}
async function sortir(partout) { try { await sb.auth.signOut({ scope: partout === true ? 'global' : 'local' }); } catch (e) {} history.replaceState(null, '', '#/'); compte(null); }

/* ============================================================
   Navigation : l'adresse dit ce qui est affiché, le bouton Retour marche.
   #/  #/c/<discussion>  #/notebooks  #/n/<notebook>  #/creations  #/reviser  #/compte/<page>
   Une création s'ouvre à droite avec /a/<création> à la fin.
   ============================================================ */
let attente = [], cible = null, R = { page: 'accueil' }; const occupe = new Map();
function lisRoute() {
  const h0 = location.hash.startsWith('#/') ? location.hash.slice(2) : '', m = h0.match(/^(.*?)\/?(?:a\/([\w-]+))?$/), p = m[1].split('/');
  const r = { art: m[2] || null, base: m[1] };
  if (p[0] === 'c' && D.conv.has(p[1])) { r.page = 'conv'; r.conv = D.conv.get(p[1]); if (r.conv.nb) r.nb = D.nb.get(r.conv.nb); }
  else if (p[0] === 'n' && D.nb.has(p[1])) { r.page = 'nb'; r.nb = D.nb.get(p[1]); }
  else if (['notebooks', 'creations', 'reviser'].includes(p[0])) r.page = p[0];
  else { r.page = 'accueil'; r.base = ''; }
  if (r.art && r.art !== 'revision' && !D.art.has(r.art)) r.art = null;
  return r;
}
function va(b) { const n = '#/' + b; if (location.hash === n) rend(); else location.hash = n; }
const ouvreArt = a => va((R.base ? R.base + '/' : '') + 'a/' + a);
const fermeArt = () => va(R.base || '');
addEventListener('hashchange', () => { if (moi && (!location.hash || location.hash.startsWith('#/'))) rend(); });

function rend() {
  if (!moi) return; fermeMenu(); if (espace()) return;
  const avant = R; R = lisRoute(); $('app').classList.remove('tiroir');
  if (avant.base !== R.base) { attente = []; const q = $('q'); if (q) q.value = ''; }
  gauche(); droite(); haut();
  const memeConv = avant.conv && R.conv && avant.conv.id === R.conv.id && $('fil');
  if (!memeConv) centre();
  if (avant.art !== R.art || avant.base !== R.base || !$('art').firstChild) panneau();
  disposition();
}
function disposition() { const a = !!R.art; $('art').hidden = !a; $('app').classList.toggle('avecart', a); $('app').classList.toggle('sansdroite', a || pref('droite') === 'non'); if (!a) $('art').classList.remove('plein'); }
function bascule() { const large = matchMedia('(min-width:1181px)').matches; if (!large) { $('app').classList.toggle('tiroir'); if ($('app').classList.contains('tiroir')) $('droite').querySelector('input').focus(); } else if (R.art) { pref('droite', 'oui'); $('app').classList.remove('sansdroite', 'avecart'); fermeArt(); } else { pref('droite', pref('droite') === 'non' ? 'oui' : 'non'); disposition(); } }
$('voile').onclick = () => $('app').classList.remove('tiroir');

/* ---- menu de gauche ---- */
const aRevoir = () => { const t = Date.now(), l = []; D.art.forEach(a => { if (a.type === 'flashcards') a.data.cartes.forEach((c, i) => { if (!c.d || c.d <= t) l.push({ a, i }); }); }); return l; };
function gauche() {
  const g = vider($('gauche')), n = aRevoir().length, ici = { accueil: 'accueil', conv: R.nb ? 'notebooks' : 'accueil', nb: 'notebooks' }[R.page] || R.page;
  const lien = (cle, href, ic, t, nb) => h('a', { class: 'nav', href: '#/' + href, title: t, 'aria-label': t + (nb ? ', ' + nb + ' cartes à revoir' : ''), 'aria-current': ici === cle && 'page' }, I(ic), h('span', {}, t), nb ? h('b', { class: 'nb' }, nb > 99 ? '99+' : nb) : null);
  g.append(h('a', { class: 'marque', href: 'index.html', 'aria-label': 'Présentation de Hubert' }, logo(), h('span', {}, 'Hubert')),
    h('button', { type: 'button', class: 'bt j neuf', title: 'Nouvelle discussion', 'aria-label': 'Nouvelle discussion', onclick: nouvelle }, I('plus'), h('span', {}, 'Nouvelle discussion')),
    lien('accueil', '', 'bulle', 'Discuter'), lien('notebooks', 'notebooks', 'livre', 'Notebooks'), lien('creations', 'creations', 'eclat', 'Créations'), lien('reviser', 'reviser', 'repete', 'Réviser', n),
    h('div', { class: 'bas' }, h('a', { class: 'nav', href: 'https://yaniscochet-ai.github.io/lehub-landingpage/#/', title: 'LE HUB', 'aria-label': 'Aller sur LE HUB' }, h('img', { src: 'hubert/le-hub.svg', alt: '' }), h('span', {}, 'LE HUB')),
      h('button', { type: 'button', class: 'compte', 'aria-label': 'Mon compte', onclick: () => va('compte') }, visage(h('div', { class: 'pp' })), h('div', {}, h('b', {}, nom() || 'Mon compte'), h('small', {}, 'Compte HUB CORP')))));
}
function nouvelle() { va(''); setTimeout(() => { const q = $('q'); if (q && matchMedia('(hover:hover)').matches) q.focus(); }, 0); }
/* ---- espace compte HUB CORP. : la même page que dans LE HUB (discuter.html, hubert/compte.css) ---- */
let ecPage = '', ecVient = '#/';
function espace() {
  const m = location.hash.match(/^#\/compte(?:\/(\w+))?$/), e = $('espace');
  if (!m || !moi) { if (!m) ecVient = location.hash || '#/'; e.hidden = true; ecPage = ''; return false; }
  const t = e.querySelector('[data-panel="' + m[1] + '"]') ? m[1] : 'accueil', neuf = ecPage !== t;
  e.hidden = false; e.dataset.tab = ecPage = t;
  e.querySelectorAll('.hcc-panel').forEach(p => p.classList.toggle('on', p.dataset.panel === t));
  e.querySelectorAll('.hcc-item[data-tab]').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const st = pref('style') || 'normal', nv = niveau(), n = D.conv.size + D.nb.size + D.src.size + D.art.size;
  const v = { nom: nom() || 'Mon compte', mail: moi.email || '', style: STYLES.find(s => s[0] === st)[1], niveau: NIVEAUX.find(s => s[0] === nv)[1], nb: n ? pl(n, 'élément') : 'Rien pour l’instant' };
  e.querySelectorAll('[data-ec]').forEach(x => { x.textContent = v[x.dataset.ec]; });
  e.querySelectorAll('[data-ec-av]').forEach(x => { if (x.id !== 'ecAv' || neuf || !$('ecPhoto').files.length) visage(x); });
  const choix = (box, l, ici, cle) => vider($(box)).append(...l.map(s => h('button', { type: 'button', class: 'hcc-choice', role: 'radio', 'aria-checked': String(s[0] === ici), onclick: () => { pref(cle, s[0]); refaitSaisie(); espace(); const b = $(box).querySelector('[aria-checked=true]'); if (b) b.focus(); } }, h('b', {}, s[1]), s[2] ? h('small', {}, s[2]) : null)));
  choix('ecStyle', STYLES, st, 'style'); choix('ecNiveau', NIVEAUX, nv, 'niveau');
  if (!IA) $('ecIA').textContent = 'Comment Hubert te répondra et t’expliquera ton cours. Ces choix serviront dès que l’IA sera branchée.';
  vider($('ecNb')).append(...[['Discussions', D.conv.size], ['Notebooks', D.nb.size], ['Cours', D.src.size], ['Créations', D.art.size]].map(x => h('div', { class: 'hcc-row' }, h('span', {}, x[0]), h('em', {}, String(x[1])))));
  if (neuf) { e.querySelectorAll('.hcc-main,.hcc-body').forEach(x => { x.scrollTop = 0; }); if (t === 'profil') { $('ecNom').value = nom(); $('ecPhoto').value = ''; ecDit('ecMsg', ''); } if (t === 'securite') antiRobot('mdp'); }
  return true;
}
const ecDit = (i, t, c) => { $(i).textContent = t; $(i).className = 'hcc-note' + (c ? ' ' + c : ''); };
const ecRetour = () => { location.hash = ecVient; };
$('espace').addEventListener('click', e => {
  const b = e.target.closest('[data-va],[data-sortir]'); if (!b) return;
  if (b.dataset.va) return va(b.dataset.va);
  if (b.dataset.sortir === 'global') confirme('Te déconnecter partout ?', 'LE HUB et Hubert se fermeront sur tous tes appareils.', 'Déconnecter partout', () => sortir(true)); else sortir();
});
$('ecRetour').onclick = ecRetour; $('ecEfface').onclick = effaceTout; $('ecEtat').onclick = etat;
$('ecPhoto').onchange = function () { const f = this.files[0]; if (!f) return; if (!f.type.startsWith('image/') || f.size > 4194304) { this.value = ''; ecDit('ecMsg', 'Choisis une image de 4 Mo maximum.', 'error'); return; } ecDit('ecMsg', ''); $('ecAv').textContent = ''; $('ecAv').style.backgroundImage = 'url("' + URL.createObjectURL(f) + '")'; };
$('ecProfil').onsubmit = async e => {
  e.preventDefault(); const n = $('ecNom').value.trim(), f = $('ecPhoto').files[0], b = e.target.querySelector('[type=submit]'), u = moi.id; if (!n) return ecDit('ecMsg', 'Indique ton pseudo.', 'error');
  b.disabled = true; ecDit('ecMsg', 'Enregistrement…');
  try {
    const x = { username: n };
    if (f) { const c = u + '/avatar-' + Date.now() + '.' + ((f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'), r = await sb.storage.from('profile-photos').upload(c, f, { upsert: true, contentType: f.type }); if (r.error) throw r.error; x.avatar_url = sb.storage.from('profile-photos').getPublicUrl(c).data.publicUrl; }
    /* le profil LE HUB s'il existe, et le compte lui-même pour ceux qui n'utilisent que Hubert */
    const p = await sb.from('profiles').update(x).eq('id', u).select('username,avatar_url,school_level').maybeSingle(); if (p.error) throw p.error;
    const c = await sb.auth.updateUser({ data: x }); if (c.error && !p.data) throw c.error;
    if (!moi || moi.id !== u) return; if (c.data && c.data.user) moi = c.data.user;
    profil = p.data || {}; pref('profil.' + u, JSON.stringify(profil)); $('ecPhoto').value = ''; nomChange(); ecDit('ecMsg', 'Enregistré.', 'success');
  } catch (z) { ecDit('ecMsg', 'Enregistrement impossible. Vérifie ton réseau, puis réessaie.', 'error'); } finally { b.disabled = false; }
};
$('ecPasse').onsubmit = async e => {
  e.preventDefault(); const b = e.target.querySelector('[type=submit]'), dit = (t, c) => ecDit('ecPasseMsg', t, c); b.disabled = true; dit('Vérification…');
  try {
    const r = await sb.auth.signInWithPassword({ email: moi.email, password: $('ecAncien').value, options: { captchaToken: prends('mdp') } });
    if (r.error) { dit(/invalid/i.test((r.error.code || '') + r.error.message) ? 'Mot de passe actuel incorrect.' : erreur(r.error), 'error'); return; }
    const n = await sb.auth.updateUser({ password: $('ecNeuf').value });
    if (n.error) { dit(/same/i.test((n.error.code || '') + n.error.message) ? 'Choisis un mot de passe différent de l’actuel.' : erreur(n.error), 'error'); return; }
    e.target.reset(); dit('Mot de passe changé, pour Hubert et pour LE HUB.', 'success');
  } catch (z) { dit(erreur(z), 'error'); } finally { b.disabled = false; }
};
hubDotWave($('ecVague'));
function effaceTout() {
  confirme('Effacer toutes tes données Hubert sur cet appareil ?', 'Tes discussions, notebooks, sources et créations seront supprimés pour de bon. Ton compte HUB CORP reste ouvert.', 'Tout effacer', () => {
    ['conv', 'nb', 'src', 'art'].forEach(t => Array.from(D[t].keys()).forEach(k => jette(t, k)));
    try { localStorage.removeItem('hubert.conv.' + moi.id); } catch (e) {} R = {}; va(''); toast('Tes données sont effacées de cet appareil.');
  });
}

/* ---- discussions, à droite ---- */
let filtre = '';
function droite() {
  const d = vider($('droite')), nb = R.page === 'nb' || R.page === 'conv' ? R.nb : null;
  const ch = h('input', { id: 'cherche', type: 'search', placeholder: 'Rechercher', 'aria-label': 'Rechercher dans mes discussions', value: filtre, oninput: e => { filtre = e.target.value; remplir(); } }), l = h('div', { class: 'liste' });
  d.append(h('div', { class: 'titre' }, nb ? 'Dans ce notebook' : 'Discussions', rond('plus', nb ? 'Nouvelle discussion dans ce notebook' : 'Nouvelle discussion', () => nb ? va('n/' + nb.id) : nouvelle()), rond('colonne', 'Masquer les discussions', bascule)), h('div', { class: 'cherche' }, I('loupe'), ch), l);
  function remplir() {
    vider(l); const q = E.plat(filtre.trim()), cs = tri(D.conv, c => (!nb || q || c.nb === nb.id) && (!q || E.plat(c.titre + ' ' + c.messages.map(m => m.content).join(' ')).includes(q)));
    if (!cs.length) { l.append(h('p', { class: 'rien' }, q ? 'Aucune discussion ne contient « ' + filtre.trim() + ' ».' : nb ? 'Pose une question sur tes sources : la discussion sera gardée ici.' : 'Tes discussions seront gardées ici dès ta première question.')); return; }
    const t0 = new Date().setHours(0, 0, 0, 0); let g = '';
    cs.sort((a, b) => !!b.epingle - !!a.epingle).forEach(c => {
      const k = c.epingle ? 'Épinglées' : c.at >= t0 ? 'Aujourd’hui' : c.at >= t0 - JOUR ? 'Hier' : c.at >= t0 - 7 * JOUR ? 'Ces 7 derniers jours' : 'Plus ancien'; if (k !== g) l.append(h('h3', {}, g = k));
      const n = c.nb && D.nb.get(c.nb);
      l.append(h('div', { class: 'ligne' + (R.conv && R.conv.id === c.id ? ' ici' : '') }, h('a', { href: '#/c/' + c.id, 'aria-current': R.conv && R.conv.id === c.id && 'page' }, h('span', {}, c.titre), n && !nb ? h('small', {}, n.titre) : null), rond('points', 'Options de « ' + c.titre + ' »', e => menuConv(e.currentTarget, c))));
    });
  }
  remplir();
}
function menuConv(b, c) {
  menu(b, [{ ic: 'epingle', t: c.epingle ? 'Désépingler' : 'Épingler', f: () => { c.epingle = !c.epingle; garde('conv', c); droite(); } }, { ic: 'crayon', t: 'Renommer', f: () => renomme(c, 'conv') }, { ic: 'dossier', t: 'Ranger dans un notebook', f: () => ranger(c) }, { ic: 'poubelle', t: 'Supprimer', danger: true, f: () => confirme('Supprimer cette discussion ?', '« ' + c.titre + ' » sera supprimée. Les créations qui en viennent restent dans « Créations ».', 'Supprimer', () => {
    c.srcs.forEach(s => { const x = D.src.get(s); if (x && !x.nb && !tri(D.conv, y => y !== c && y.srcs.includes(s)).length) jette('src', s); });
    const ici = R.conv === c; occupe.delete(c.id); jette('conv', c.id); if (ici) va(''); else rend();
  }) }]);
}
function ranger(c) {
  const l = tri(D.nb); if (!l.length) return editeNb(null, n => { range(c, n); });
  fenetre('Ranger dans un notebook', (b, f) => { b.append(h('div', { class: 'sources' }, l.map(n => h('button', { type: 'button', class: 'nav', onclick: () => { f(); range(c, n); } }, d3('notebook'), h('span', {}, n.titre))).map(x => { x.firstChild.setAttribute('width', 30); return x; })), h('div', { class: 'suite' }, bt('Nouveau notebook', '', () => { f(); editeNb(null, n => range(c, n)); }, 'plus'), c.nb ? bt('Sortir du notebook', '', () => { f(); c.nb = null; garde('conv', c); centre(); rend(); }) : null)); });
}
function range(c, n) { c.nb = n.id; c.srcs.forEach(s => { const x = D.src.get(s); if (x && !x.nb) { x.nb = n.id; garde('src', x); } }); c.srcs = []; garde('conv', c); toast('Rangée dans « ' + n.titre + ' ».'); rend(); haut(); }
function renomme(o, t) {
  fenetre('Renommer', (b, f) => { const i = h('input', { class: 'champ', id: 'rn', value: o.titre, maxlength: '90', 'aria-label': 'Nouveau nom' }); b.append(h('form', { onsubmit: e => { e.preventDefault(); const v = i.value.trim(); if (!v) return; o.titre = v; garde(t, o); f(); rend(); if (t !== 'conv') centre(); if (R.art) panneau(); } }, i, h('div', { class: 'suite' }, h('button', { class: 'bt v' }, 'Renommer')))); setTimeout(() => i.select(), 0); });
}

/* ---- barre du haut ---- */
function haut() {
  const x = vider($('haut')), t = { accueil: '', conv: R.conv && R.conv.titre, nb: 'Notebook', notebooks: 'Notebooks', creations: 'Créations', reviser: 'Réviser' }[R.page];
  if (R.page === 'nb') x.append(rond('retour', 'Tous les notebooks', () => va('notebooks')));
  if (R.page === 'conv' && R.nb) x.append(h('a', { class: 'puce nbk', href: '#/n/' + R.nb.id }, d3('notebook'), h('span', {}, R.nb.titre)));
  x.append(h('h1', {}, t || 'Hubert'), h('span', { class: 'pousse' }));
  if (!IA) x.append(h('button', { type: 'button', class: 'puce demo', onclick: etat }, 'Version test'));
  if (R.page === 'conv') x.append(rond('points', 'Options de la discussion', e => menuConv(e.currentTarget, R.conv)));
  x.append(rond('compte', 'Mon compte', () => va('compte'), 'mobile'), rond('colonne', 'Afficher ou masquer les discussions', bascule));
}
function etat() {
  const l = (ok, t) => h('li', { class: ok ? '' : 'non' }, I(ok ? 'ok' : 'horloge'), h('span', {}, t));
  fenetre('Ce que Hubert sait faire aujourd’hui', b => b.append(h('p', {}, 'L’intelligence artificielle n’est pas encore branchée. Hubert travaille déjà avec le texte de tes cours, directement dans ton navigateur.'),
    h('span', { class: 'lab' }, 'Ça marche déjà'), h('ul', { class: 'etat' }, l(1, 'Lire tes cours en PDF, Word ou texte et les ranger par notebook'), l(1, 'Retrouver le bon passage, avec le numéro de page'), l(1, 'Faire des quiz, flashcards, fiches et cartes mentales avec les phrases de ton cours'), l(1, 'Te dire quelles flashcards revoir chaque jour')),
    h('span', { class: 'lab' }, 'Ça arrive avec l’IA'), h('ul', { class: 'etat' }, l(0, 'Des réponses rédigées et des explications à ton niveau'), l(0, 'Des quiz sur n’importe quel sujet, même sans cours'), l(0, 'Lire les photos et les PDF scannés'))));
}

/* ============================================================
   Saisie
   ============================================================ */
function saisie(ph) {
  const c = h('form', { class: 'saisie', id: 'form', onsubmit: e => { e.preventDefault(); envoyer(); } });
  const q = h('textarea', { id: 'q', rows: '1', placeholder: ph, 'aria-label': 'Ta question', oninput: taille, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); envoyer(); } } });
  const st = pref('style') || 'normal';
  c.append(h('div', { class: 'joints', id: 'joints' }), q, h('div', { class: 'outils' }, rond('plus', 'Ajouter un cours', e => menuAjout(e.currentTarget)),
    h('button', { type: 'button', class: 'choix', 'aria-label': 'Créer un quiz, des flashcards, une fiche ou une carte mentale', onclick: e => menu(e.currentTarget, Object.keys(TYPES).map(t => ({ d3: t, t: TYPES[t].nom, s: TYPES[t].note, f: () => creer(t) }))) }, I('eclat'), h('span', {}, 'Créer')),
    h('button', { type: 'button', class: 'choix' + (st !== 'normal' ? ' act' : ''), 'aria-label': 'Style des réponses', onclick: e => menuStyle(e.currentTarget) }, I('reglages'), h('span', {}, STYLES.find(s => s[0] === st)[1])),
    h('button', { class: 'rd envoi', id: 'go', 'aria-label': 'Envoyer', disabled: true }, I('monte'))));
  setTimeout(() => { joints(); taille(); }, 0); return c;
}
function taille() {
  const q = $('q'); if (!q) return; q.style.height = '44px'; q.style.height = Math.min(190, Math.max(44, q.scrollHeight)) + 'px';
  const on = R.conv && occupe.has(R.conv.id), g = $('go'); g.disabled = on ? false : !q.value.trim() || attente.some(a => a.lit); g.setAttribute('aria-label', on ? 'Arrêter' : 'Envoyer'); vider(g).append(I(on ? 'stop' : 'monte'));
}
function joints() { const j = $('joints'); if (!j) return; vider(j); attente.forEach(a => j.append(h('div', { class: 'joint' + (a.lit ? ' lit' : '') }, d3(a.type === 'pdf' ? 'pdf' : 'texte'), h('span', {}, a.lit ? 'Lecture de ' + a.nom + '…' : a.nom), a.lit ? null : h('button', { type: 'button', 'aria-label': 'Retirer ' + a.nom, onclick: () => { attente = attente.filter(x => x !== a); if (!a.nb && !tri(D.conv, c => c.srcs.includes(a.id)).length) jette('src', a.id); joints(); taille(); } }, I('x'))))); }
function menuAjout(b) {
  const ns = R.page === 'nb' ? [] : tri(D.nb).filter(n => sourcesNb(n).length).slice(0, 5);
  menu(b, [{ ic: 'trombone', t: 'Joindre un cours', s: 'PDF, Word ou texte, 20 Mo maximum', f: () => { cible = null; $('file').click(); } }, { ic: 'texte', t: 'Coller du texte', f: () => coller() }]
    .concat(ns.length && !(R.conv && R.conv.nb) ? [{ h: 'Discuter avec un notebook' }] : [], ns.length && !(R.conv && R.conv.nb) ? ns.map(n => ({ d3: 'notebook', t: n.titre, f: () => va('n/' + n.id) })) : [], [{ ic: 'bulle', t: 'Un cours de LE HUB', s: 'Bientôt', off: true }]));
}
function menuStyle(b) {
  const st = pref('style') || 'normal', nv = niveau();
  menu(b, [{ h: 'Style des réponses' }].concat(STYLES.map(s => ({ t: s[1], s: s[2], sel: s[0] === st, f: () => { pref('style', s[0]); refaitSaisie(); } })), [{ h: 'Mon niveau' }], NIVEAUX.map(s => ({ t: s[1], sel: s[0] === nv, f: () => pref('niveau', s[0]) })), IA ? [] : [{ p: 'Ces choix serviront dès que l’IA sera branchée.' }]));
}
function refaitSaisie() { const f = $('form'); if (!f) return; const v = $('q').value, n = saisie($('q').placeholder); f.replaceWith(n); $('q').value = v; }

/* ============================================================
   Pages
   ============================================================ */
const tuiles = f => h('div', { class: 'tuiles' }, Object.keys(TYPES).map(t => h('button', { type: 'button', class: 'tuile t-' + t, onclick: () => f(t) }, d3(t), h('b', {}, TYPES[t].nom), h('span', {}, TYPES[t].note))));
const mention = () => h('p', { class: 'mention' }, IA ? 'Hubert peut se tromper : vérifie toujours avec ton cours.' : 'Tes cours restent dans ce navigateur. Relis ce que Hubert prépare.');
function centre() {
  const v = vider($('vue')), d = vider($('dock')); v.scrollTop = 0;
  ({ accueil, conv: fil, nb: pageNb, notebooks: pageNbs, creations: pageArts, reviser: pageReviser })[R.page](v, d);
  d.hidden = !d.firstChild;
}
function accueil(v, d) {
  const H = new Date().getHours(), rec = tri(D.nb).slice(0, 3);
  v.append(h('div', { class: 'accueil' }, (() => { const l = logo(); return l; })(), h('h2', {}, (H < 5 || H >= 18 ? 'Bonsoir' : 'Bonjour') + (nom() ? ' ' + nom() : '') + ', on révise quoi ?'),
    h('p', {}, IA ? 'Pose ta question, ou ajoute ton cours pour travailler dessus.' : 'Ajoute ton cours, cherche dedans, puis teste-toi.'), saisie(IA ? 'Demande à Hubert…' : 'Ajoute un cours, puis demande…'), tuiles(creer),
    h('div', { class: 'boutons', style: 'justify-content:center;margin-top:22px' }, rec.length ? rec.map(n => h('a', { class: 'puce', href: '#/n/' + n.id }, d3('notebook'), h('span', {}, n.titre))) : h('button', { type: 'button', class: 'puce', onclick: exemple }, d3('notebook'), h('span', {}, 'Essayer avec un exemple')))));
  d.append(mention());
}
/* le notebook d'exemple, créé seulement si on le demande */
function exemple() {
  const deja = tri(D.nb, n => n.exemple)[0]; if (deja) return va('n/' + deja.id);
  const X = window.HUBERT_EXEMPLE, t = Date.now(), n = garde('nb', { id: id(), titre: X.titre, couleur: X.couleur, exemple: true, at: t }), s = garde('src', { id: id(), nb: n.id, nom: X.source.nom, type: 'texte', pages: X.source.pages, at: t });
  ['carte', 'fiche', 'flashcards', 'quiz'].forEach((ty, i) => {
    const x = JSON.parse(JSON.stringify(X[ty])), titre = ty === 'carte' ? 'Carte mentale : la photosynthèse' : x.titre; (x.questions || []).forEach(q => { q.source = { id: s.id, nom: s.nom, page: q.page }; });
    garde('art', { id: id(), type: ty, titre, nb: n.id, at: t + i, data: x, par: 'exemple' });
  });
  va('n/' + n.id);
}

/* ---- une discussion ---- */
function fil(v, d) { v.append(h('div', { class: 'fil', id: 'fil', role: 'log', 'aria-live': 'polite' }, R.conv.messages.map((m, i) => bulle(m, R.conv, i)))); if (occupe.has(R.conv.id)) reflechit(); d.append(saisie(R.nb ? 'Demande à tes sources…' : 'Demande à Hubert…'), mention()); bas(); }
const bas = () => { const v = $('vue'); requestAnimationFrame(() => { v.scrollTop = v.scrollHeight; }); };
function reflechit() { $('fil').append(h('div', { class: 'm lui vite', id: 'pense' }, logo(), h('div', { class: 'corps' }, h('div', { class: 'points', 'aria-label': 'Hubert réfléchit' }, h('i'), h('i'), h('i'))))); }
function surligne(t, q) { const r = new Set(E.racines(q || '')), p = h('p'); t.split(/([A-Za-zÀ-ÿœŒ0-9]+)/).forEach((x, i) => p.append(i % 2 && r.has(E.racines(x)[0]) ? h('mark', {}, x) : x)); return p; }
function bulle(m, c, i) {
  if (m.role === 'user') return h('div', { class: 'm moi' }, (m.fichiers || []).map(f => h('div', { class: 'joint' }, d3(/\.pdf$/i.test(f) ? 'pdf' : 'texte'), h('span', { style: 'padding-right:8px' }, f))), m.content ? h('div', { class: 'dit' }, m.content) : null);
  const k = h('div', { class: 'corps' }), a = m.art && D.art.get(m.art);
  if (m.content) k.append(riche(m.content, m.refs));
  if (m.extraits) k.append(h('div', { class: 'extraits' }, m.extraits.map(x => h('div', { class: 'extrait' }, surligne(x.texte, m.question), h('button', { type: 'button', onclick: () => lire(x.id, x.page, x.texte) }, d3('texte'), h('span', {}, x.nom + ', page ' + x.page))))));
  if (a) k.append(h('button', { type: 'button', class: 'tuile cree t-' + a.type, onclick: () => ouvreArt(a.id) }, d3(a.type), h('span', {}, h('b', {}, a.titre), h('small', {}, resume(a))), I('suite')));
  else if (m.art) k.append(h('p', { class: 'mention', style: 'text-align:left' }, 'Cette création a été supprimée.'));
  if (m.aide) k.append(h('div', { class: 'boutons' }, bt('Ajouter un cours', 'j', () => { cible = null; $('file').click(); }, 'trombone'), bt('Coller du texte', '', () => coller()), bt('Essayer avec un exemple', '', exemple)));
  if (m.echec) k.append(h('div', { class: 'boutons' }, bt('Réessayer', '', () => refaire(c, i), 'repete')));
  else if (!m.aide) {
    const t = m.content + (m.extraits ? '\n\n' + m.extraits.map(x => x.texte + ' (' + x.nom + ', page ' + x.page + ')').join('\n\n') : ''), o = h('div', { class: 'agir' });
    if (!a) o.append(h('button', { type: 'button', onclick: () => copier(t) }, I('copie'), 'Copier'));
    if (i === c.messages.length - 1) o.append(h('button', { type: 'button', onclick: () => refaire(c, i) }, I('repete'), 'Refaire'));
    if (!a && sourcesConv(c).length) o.append(h('button', { type: 'button', onclick: () => creer('quiz', m.question) }, I('eclat'), 'M’interroger dessus'));
    k.append(o);
  }
  return h('div', { class: 'm lui' }, logo(), k);
}
function refaire(c, i) { if (occupe.has(c.id)) return; let j = i; while (j >= 0 && c.messages[j].role !== 'user') j--; if (j < 0) return; c.messages.length = j + 1; garde('conv', c); centre(); repond(c, c.messages[j].demande); }

/* ---- notebooks ---- */
const sourcesNb = n => tri(D.src, s => s.nb === n.id && !s.lit), sourcesConv = c => c.nb && D.nb.has(c.nb) ? sourcesNb(D.nb.get(c.nb)).filter(s => !s.off) : c.srcs.map(s => D.src.get(s)).filter(Boolean);
const clair = n => n.couleur === 5 ? ' clair' : '', couleur = n => '--c:' + (COULEURS[n.couleur] || COULEURS[0])[1];
function pageNbs(v) {
  const l = tri(D.nb);
  v.append(h('div', { class: 'large' }, h('div', { class: 'entete' }, h('div', {}, h('h2', {}, 'Un notebook par matière'), h('p', {}, 'Tu y ranges tes cours. Hubert cherche dedans et s’en sert pour préparer tes révisions.')), bt('Nouveau notebook', 'j', () => editeNb(), 'plus')),
    h('div', { class: 'grille' }, l.map(n => h('article', { class: 'livre' + clair(n), style: couleur(n) }, h('a', { href: '#/n/' + n.id }, d3('notebook'), h('b', {}, n.titre), h('small', {}, pl(sourcesNb(n).length, 'source') + ' · ' + pl(tri(D.art, a => a.nb === n.id).length, 'création'))), rond('points', 'Options de « ' + n.titre + ' »', e => menuNb(e.currentTarget, n)))),
      h('button', { type: 'button', class: 'livre plus', onclick: () => editeNb() }, h('i', {}, I('plus')), 'Nouveau notebook'), l.some(n => n.exemple) ? null : h('button', { type: 'button', class: 'livre plus', onclick: exemple }, d3('notebook'), h('span', { style: 'margin-top:86px' }, 'Ouvrir l’exemple : la photosynthèse')))));
}
function menuNb(b, n) {
  menu(b, [{ ic: 'crayon', t: 'Modifier', f: () => editeNb(n) }, { ic: 'poubelle', t: 'Supprimer', danger: true, f: () => confirme('Supprimer « ' + n.titre + ' » ?', 'Ses sources et ses créations seront supprimées. Ses discussions resteront dans ta liste.', 'Supprimer', () => {
    tri(D.src, s => s.nb === n.id).forEach(s => jette('src', s.id)); tri(D.art, a => a.nb === n.id).forEach(a => jette('art', a.id)); tri(D.conv, c => c.nb === n.id).forEach(c => { c.nb = null; garde('conv', c); }); jette('nb', n.id); if (R.page === 'nb') va('notebooks'); else { rend(); centre(); }
  }) }]);
}
function editeNb(n, apres) {
  let c = n ? n.couleur : D.nb.size % COULEURS.length;
  fenetre(n ? 'Modifier le notebook' : 'Nouveau notebook', (b, f) => {
    const i = h('input', { class: 'champ', id: 'nbt', placeholder: 'Par exemple : Histoire, chapitre 3', maxlength: '70', value: n ? n.titre : '' }), cs = h('div', { class: 'couleurs' }, COULEURS.map((x, k) => h('button', { type: 'button', 'aria-label': x[0], 'aria-pressed': String(k === c), style: '--c:' + x[1], onclick: e => { c = k; cs.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === e.currentTarget)); } })));
    b.append(h('form', { onsubmit: e => { e.preventDefault(); const t = i.value.trim(); if (!t) { i.focus(); return; } const o = garde('nb', Object.assign(n || { id: id(), at: Date.now() }, { titre: t, couleur: c })); f(); if (apres) apres(o); else if (n) { rend(); centre(); } else va('n/' + o.id); } }, h('label', { for: 'nbt' }, 'Nom'), i, h('span', { class: 'lab' }, 'Couleur'), cs, h('div', { class: 'suite' }, h('button', { class: 'bt v' }, n ? 'Enregistrer' : 'Créer le notebook'))));
    setTimeout(() => i.focus(), 0);
  });
}
function pageNb(v, d) {
  const n = R.nb, ss = tri(D.src, s => s.nb === n.id), as = tri(D.art, a => a.nb === n.id), ajoute = e => menu(e.currentTarget, [{ ic: 'trombone', t: 'Joindre un cours', s: 'PDF, Word ou texte, 20 Mo maximum', f: () => { cible = n.id; $('file').click(); } }, { ic: 'texte', t: 'Coller du texte', f: () => coller(n) }]);
  v.append(h('div', { class: 'large' }, h('div', { class: 'nbtete' + clair(n), style: couleur(n) }, d3('notebook'), h('div', {}, h('h2', {}, n.titre), h('p', {}, ss.length ? pl(ss.length, 'source') + ' et ' + pl(as.length, 'création') : 'Ajoute ton premier cours pour commencer.')), rond('points', 'Options du notebook', e => menuNb(e.currentTarget, n))),
    h('div', { class: 'deux' },
      h('section', { class: 'bloc' }, h('header', {}, h('h3', {}, 'Sources'), bt('Ajouter', 'p j', ajoute, 'plus')), ss.length ? ss.map(s => h('div', { class: 'objet' }, h('input', { type: 'checkbox', checked: !s.off, disabled: !!s.lit, 'aria-label': 'Utiliser ' + s.nom, title: 'Utiliser cette source', onchange: e => { s.off = !e.target.checked; garde('src', s); } }), d3(s.type === 'pdf' ? 'pdf' : 'texte'), h('button', { type: 'button', class: 't', disabled: !!s.lit, onclick: () => lire(s.id) }, h('b', {}, s.nom), h('small', {}, s.lit ? 'Lecture en cours…' : detail(s))), s.lit ? null : rond('points', 'Options de ' + s.nom, e => menu(e.currentTarget, [{ ic: 'texte', t: 'Lire', f: () => lire(s.id) }, { ic: 'poubelle', t: 'Supprimer', danger: true, f: () => confirme('Supprimer cette source ?', '« ' + s.nom + ' » sera retirée du notebook. Les créations déjà faites restent.', 'Supprimer', () => { jette('src', s.id); centre(); }) }])))) : h('div', { class: 'vide' }, d3('pdf'), h('p', {}, 'Glisse un PDF ici, ou clique sur « Ajouter ».'))),
      h('section', { class: 'bloc' }, h('header', {}, h('h3', {}, 'Créer')), tuiles(creer), as.length ? as.map(objetArt) : h('p', { class: 'vide' }, 'Tes quiz, flashcards, fiches et cartes mentales s’afficheront ici.')))));
  d.append(saisie('Demande à tes sources…'), mention());
}
const detail = s => { const m = s.pages.join(' ').split(/\s+/).filter(Boolean).length; return (s.type === 'pdf' ? pl(s.pages.length, 'page') + ' · ' : '') + m.toLocaleString('fr-FR') + ' mots'; };
const resume = a => a.type === 'quiz' ? pl(a.data.questions.length, 'question') + (a.score ? ' · dernier score ' + a.score.bon + '/' + a.score.sur : '') : a.type === 'flashcards' ? pl(a.data.cartes.length, 'carte') : a.type === 'carte' ? pl(a.data.branches.length, 'branche') : 'Fiche de révision';
function objetArt(a) { return h('div', { class: 'objet' }, d3(a.type), h('button', { type: 'button', class: 't', onclick: () => ouvreArt(a.id) }, h('b', {}, a.titre), h('small', {}, resume(a))), rond('points', 'Options de « ' + a.titre + ' »', e => menuArt(e.currentTarget, a))); }
function menuArt(b, a) {
  menu(b, [{ ic: 'crayon', t: 'Renommer', f: () => renomme(a, 'art') }, a.type === 'flashcards' && { ic: 'bas', t: 'Exporter', s: 'Fichier à importer dans Anki ou Quizlet', f: () => telecharger(a.titre.replace(/[^\wÀ-ÿ -]+/g, '') + '.txt', a.data.cartes.map(c => [c.q, c.r].map(x => x.replace(/\s+/g, ' ')).join('\t')).join('\n'), 'text/plain;charset=utf-8') }, a.type === 'fiche' && { ic: 'copie', t: 'Copier le texte', f: () => copier(a.data.texte) },
    { ic: 'poubelle', t: 'Supprimer', danger: true, f: () => confirme('Supprimer cette création ?', '« ' + a.titre + ' » sera supprimée pour de bon.', 'Supprimer', () => { jette('art', a.id); const o = R.art === a.id; if (o) fermeArt(); rend(); centre(); }) }].filter(Boolean));
}

/* ---- créations et révisions ---- */
let genre = '';
function pageArts(v) {
  const g = h('div', {}), f = [['', 'Tout']].concat(Object.keys(TYPES).map(t => [t, { quiz: 'Quiz', flashcards: 'Flashcards', fiche: 'Fiches', carte: 'Cartes mentales' }[t]])), o = h('div', { class: 'onglets' });
  const montre = () => { vider(o).append(...f.map(x => h('button', { type: 'button', 'aria-pressed': String(genre === x[0]), onclick: () => { genre = x[0]; montre(); } }, x[1]))); const l = tri(D.art, a => !genre || a.type === genre); vider(g); if (l.length) g.append(...l.map(objetArt)); else g.append(h('div', { class: 'vide' }, d3(genre || 'quiz'), h('p', {}, genre ? 'Rien ici pour le moment.' : 'Tes quiz, flashcards, fiches et cartes mentales seront gardés ici.'), h('div', { class: 'boutons', style: 'justify-content:center' }, bt('Créer', 'j', () => creer(genre || 'quiz'), 'eclat')))); };
  v.append(h('div', { class: 'large' }, h('div', { class: 'entete' }, h('div', {}, h('h2', {}, 'Tes créations'), h('p', {}, 'Tout ce que tu as préparé avec Hubert, au même endroit.')), bt('Créer', 'j', () => creer(genre || 'quiz'), 'plus')), o, g)); montre();
}
function pageReviser(v) {
  const n = aRevoir().length, ds = tri(D.art, a => a.type === 'flashcards'), qs = tri(D.art, a => a.type === 'quiz');
  const j = h('div', {}, h('h3', {}, n ? pl(n, 'carte') + ' à revoir' : ds.length ? 'Tout est à jour' : 'Commence par des flashcards'), h('p', {}, n ? 'Une carte sue revient plus tard, une carte ratée revient tout de suite.' : ds.length ? prochaine(ds) : 'Hubert te redonnera chaque carte au bon moment pour que tu t’en souviennes.'), n ? bt('Réviser maintenant', 'v', () => ouvreArt('revision'), 'suite') : bt('Créer des flashcards', 'v', () => creer('flashcards'), 'plus'));
  v.append(h('div', { class: 'large' }, h('div', { class: 'jour', style: 'margin-top:12px' }, d3('reviser'), j), h('div', { class: 'deux' },
    h('section', { class: 'bloc' }, h('header', {}, h('h3', {}, 'Mes flashcards')), ds.length ? ds.map(a => { const cs = a.data.cartes, s = cs.filter(c => c.b > 0).length, o = objetArt(a); o.querySelector('small').textContent = s + ' sur ' + pl(cs.length, 'carte sue', 'cartes sues'); o.querySelector('.t').after(h('div', { class: 'barre', 'aria-hidden': 'true' }, h('i', { style: 'width:' + Math.round(100 * s / (cs.length || 1)) + '%' }))); return o; }) : h('p', { class: 'vide' }, 'Pas encore de flashcards.')),
    h('section', { class: 'bloc' }, h('header', {}, h('h3', {}, 'Mes quiz')), qs.length ? qs.map(a => { const o = objetArt(a); if (a.score) o.querySelector('.t').after(h('div', { class: 'barre', 'aria-hidden': 'true' }, h('i', { style: 'width:' + Math.round(100 * a.score.bon / a.score.sur) + '%' }))); return o; }) : h('p', { class: 'vide' }, 'Pas encore de quiz.')))));
}
function prochaine(ds) { const t = Math.min(...ds.flatMap(a => a.data.cartes.map(c => c.d || Infinity))); return t === Infinity ? 'Ajoute des cartes pour continuer.' : 'Prochaine révision ' + new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'; }

/* ============================================================
   Sources : tout est lu dans le navigateur, rien n'est envoyé.
   ============================================================ */
async function lisPdf(f, dit) {
  if (!window.pdfjsLib) { await script('lib/pdf.worker.min.js'); await script('lib/pdf.min.js'); }
  const d = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, out = [], N = Math.min(d.numPages, 200);
  if (d.numPages > N) toast('Ce PDF est long : Hubert lit les 200 premières pages.');
  for (let i = 1; i <= N; i++) {
    const c = await (await d.getPage(i)).getTextContent(); let t = '', y = null, H = 0;
    c.items.forEach(x => { if (x.str === undefined) return; const y2 = x.transform[5], g = y === null ? 0 : Math.abs(y - y2); if (y !== null && g > 2 && !t.endsWith('\n')) t += '\n'; if (H && g > H * 1.9 && !t.endsWith('\n\n')) t += '\n'; t += x.str; if (x.hasEOL) t += '\n'; y = y2; H = x.height || H; });
    out.push(t); dit(i, N);
  }
  d.destroy(); return out;
}
/* un .docx est un zip : on y prend word/document.xml */
async function lisDocx(f) {
  const b = await f.arrayBuffer(), v = new DataView(b); let e = b.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip');
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) {
    const ln = v.getUint16(p + 28, true), nm = new TextDecoder().decode(new Uint8Array(b, p + 46, ln));
    if (nm === 'word/document.xml') {
      const o = v.getUint32(p + 42, true), deb = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), brut = new Blob([new Uint8Array(b, deb, v.getUint32(p + 20, true))]);
      const xml = await (v.getUint16(p + 10, true) ? new Response(brut.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : new Response(brut)).text(), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
      return [Array.from(new DOMParser().parseFromString(xml, 'application/xml').getElementsByTagNameNS(W, 'p'), g => Array.from(g.getElementsByTagNameNS(W, '*')).map(x => x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' ? ' ' : x.localName === 'br' ? '\n' : '').join('')).join('\n\n')];
    }
    p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  throw new Error('docx');
}
async function ajouter(fs) {
  const nb = cible || (R.page === 'nb' ? R.nb.id : null), conv = R.conv && !R.nb ? R.conv : null; cible = null;
  for (const f of Array.from(fs)) {
    const ext = (f.name.match(/\.(\w+)$/) || [])[1], ty = f.type === 'application/pdf' || /^pdf$/i.test(ext) ? 'pdf' : /^docx$/i.test(ext) ? 'docx' : /^(txt|md)$/i.test(ext) || f.type === 'text/plain' ? 'texte' : null;
    if (!ty) { toast('« ' + f.name + ' » ne peut pas être lu. Choisis un PDF, un fichier Word (.docx) ou du texte.'); continue; }
    if (f.size > 20 * 1048576) { toast('« ' + f.name + ' » dépasse 20 Mo. Essaie avec un fichier plus léger.'); continue; }
    const u = moi.id, s = { id: id(), nb: nb || (R.conv && R.nb ? R.nb.id : null), nom: f.name, type: ty, pages: [], at: Date.now(), lit: true };
    if (nb) { D.src.set(s.id, s); if (R.page === 'nb') centre(); } else { attente.push(s); joints(); taille(); }
    try {
      const pages = ty === 'pdf' ? await lisPdf(f, () => {}) : ty === 'docx' ? await lisDocx(f) : [await f.text()];
      if (!moi || moi.id !== u) return; if (!pages.join('').trim()) throw new Error('vide');
      s.pages = pages; delete s.lit; garde('src', s);
    } catch (e) {
      if (!moi || moi.id !== u) return; D.src.delete(s.id); attente = attente.filter(x => x !== s);
      toast(e.message === 'vide' ? '« ' + f.name + ' » ne contient pas de texte. C’est sûrement un scan ou une photo : Hubert ne sait pas encore les lire.' : 'Impossible de lire « ' + f.name + ' ». Le fichier est peut-être protégé ou abîmé.');
    }
    if (nb) { if (R.page === 'nb' && R.nb.id === nb) centre(); } else { joints(); taille(); }
  }
  if ($('q') && !nb && matchMedia('(hover:hover)').matches) $('q').focus();
}
function coller(n) {
  fenetre('Coller du texte', (b, f) => {
    const t = h('input', { class: 'champ', id: 'ct', placeholder: 'Mon cours', maxlength: '80' }), x = h('textarea', { class: 'champ', id: 'cx', placeholder: 'Colle ton cours ou tes notes ici' });
    b.append(h('form', { onsubmit: e => { e.preventDefault(); const v = x.value.trim(); if (!v) { x.focus(); return; } const cn = n || (R.nb || null), s = garde('src', { id: id(), nb: cn && cn.id, nom: t.value.trim() || couperMots(v), type: 'texte', pages: [v], at: Date.now() }); f(); if (R.page === 'nb') centre(); else { attente.push(s); joints(); taille(); } } }, h('label', { for: 'ct' }, 'Titre'), t, h('label', { for: 'cx' }, 'Texte'), x, h('div', { class: 'suite' }, h('button', { class: 'bt v' }, 'Ajouter'))));
    setTimeout(() => x.focus(), 0);
  });
}
const couperMots = t => t.split(/\s+/).slice(0, 6).join(' ').slice(0, 60);
function lire(i, page, extrait) {
  const s = D.src.get(i); if (!s) return toast('Cette source a été supprimée.');
  fenetre(s.nom, b => {
    const z = h('div', { class: 'lecture', tabindex: '0' }); let but = null; const net = x => x.replace(/\s+/g, ' ').trim(), cle = extrait && net(extrait).slice(0, 60);
    s.pages.forEach((p, k) => { if (s.pages.length > 1) z.append(h('h4', {}, 'Page ' + (k + 1))); const t = p.replace(/\n{3,}/g, '\n\n'); if (page === k + 1 && cle) { const re = new RegExp(cle.split(' ').map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')), m = t.match(re); if (m) { but = h('mark', {}, m[0]); z.append(t.slice(0, m.index), but, t.slice(m.index + m[0].length), '\n'); return; } } if (page === k + 1 && !but) but = z.lastChild; z.append(t + '\n'); });
    b.append(z); if (but) setTimeout(() => { z.scrollTop = but.offsetTop - z.offsetTop - 60; }, 30);
  }, true);
}
$('file').onchange = function () { const f = Array.from(this.files); this.value = ''; if (f.length) ajouter(f); };
{ const M = $('centre'); let g = 0; const fichiers = e => e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
  M.addEventListener('dragenter', e => { if (fichiers(e)) { e.preventDefault(); g++; M.classList.add('drag'); } }); M.addEventListener('dragleave', () => { if (--g <= 0) { g = 0; M.classList.remove('drag'); } }); M.addEventListener('dragover', e => { if (fichiers(e)) e.preventDefault(); });
  M.addEventListener('drop', e => { if (!fichiers(e)) return; e.preventDefault(); g = 0; M.classList.remove('drag'); if (['accueil', 'conv', 'nb'].includes(R.page)) ajouter(e.dataTransfer.files); else toast('Ouvre une discussion ou un notebook pour y déposer ton cours.'); }); }

/* ============================================================
   Répondre
   ============================================================ */
function envoyer(texte, demande) {
  const q = $('q'); if (R.conv && occupe.has(R.conv.id)) { occupe.delete(R.conv.id); const p = $('pense'); if (p) p.remove(); taille(); return; }
  const v = (texte || (q ? q.value : '')).trim(); if (!v || attente.some(a => a.lit)) return;
  let c = R.conv; const neuf = !c, js = attente; attente = [];
  if (neuf) c = { id: id(), titre: v.slice(0, 80), nb: R.nb ? R.nb.id : null, srcs: [], messages: [], at: 0 };
  js.forEach(s => { if (!s.nb && !c.srcs.includes(s.id)) c.srcs.push(s.id); });
  c.at = Date.now(); const m = { role: 'user', content: v, fichiers: js.length ? js.map(s => s.nom) : undefined, demande }; c.messages.push(m); garde('conv', c);
  if (q && !texte) q.value = '';
  if (neuf) va('c/' + c.id); else { $('fil').append(bulle(m, c, c.messages.length - 1)); $('fil').querySelectorAll('.agir button:nth-child(n+2)').forEach(b => { if (b.textContent === 'Refaire') b.remove(); }); joints(); droite(); bas(); }
  if (neuf && !$('fil')) { rend(); }
  repond(c, demande);
}
async function repond(c, demande) {
  const jet = {}, u = moi.id; occupe.set(c.id, jet); if (R.conv === c && $('fil')) { reflechit(); bas(); taille(); }
  const m = c.messages[c.messages.length - 1], q = m.content, veut = demande || E.intention(q); let r;
  try { r = veut ? await prepare(veut, c) : await discute(q, c); }
  catch (e) { r = e.message === '401' ? null : { role: 'assistant', echec: true, content: e.message === 'rien' ? 'Je n’ai pas trouvé assez de matière dans tes sources pour ça. Essaie avec un cours plus long, ou un autre type de création.' : 'Je n’arrive pas à répondre pour le moment. Vérifie ta connexion, puis réessaie.' }; }
  if (!moi || moi.id !== u || occupe.get(c.id) !== jet || !D.conv.has(c.id)) { if (r && r.art && moi && moi.id === u) jette('art', r.art); return; }
  occupe.delete(c.id); if (!r) return; c.messages.push(r); c.at = Date.now(); garde('conv', c);
  if (R.conv === c && $('fil')) { const p = $('pense'); if (p) p.remove(); const b = bulle(r, c, c.messages.length - 1); $('fil').append(b); requestAnimationFrame(() => { const V = $('vue'); V.scrollTop += b.getBoundingClientRect().top - V.getBoundingClientRect().top - Math.max(90, V.clientHeight - b.offsetHeight - 20); }); taille(); droite(); if (r.art) { ouvreArt(r.art); setTimeout(bas, 60); } }
}
const pause = t => new Promise(r => setTimeout(r, t));
async function discute(q, c) {
  const ss = sourcesConv(c);
  if (IA) { const x = extraits(ss, q), r = await serveur('discussion', c, x); if (!r.reponse) throw new Error('vide'); return { role: 'assistant', content: String(r.reponse), refs: x, question: q }; }
  await pause(500);
  if (!ss.length) return { role: 'assistant', aide: true, content: 'Je ne peux pas encore répondre à ça : mon IA n’est pas branchée.\n\nEn revanche, donne-moi ton cours et je sais déjà **retrouver un passage**, et en faire **un quiz, des flashcards, une fiche ou une carte mentale**.' };
  const x = E.chercher(ss, q, 3).map(e => ({ id: e.id, nom: e.nom, page: e.page, texte: e.texte }));
  return x.length ? { role: 'assistant', question: q, content: 'Voici ' + (x.length > 1 ? 'les passages' : 'le passage') + ' de ton cours qui en ' + (x.length > 1 ? 'parlent' : 'parle') + ' le plus. Je ne rédige pas encore de réponse moi-même.', extraits: x } : { role: 'assistant', question: q, content: 'Je n’ai rien trouvé là-dessus dans tes sources. Essaie avec un mot qui est dans ton cours.' };
}
/* ce qui part au serveur : seulement les passages utiles, numérotés pour que la réponse puisse les citer avec [1], [2]… */
function extraits(ss, q) {
  const tout = ss.flatMap(s => E.blocs(s).map(b => ({ id: b.id, nom: b.nom, page: b.page, texte: b.texte })));
  if (tout.reduce((n, b) => n + b.texte.length, 0) < 24000) return tout;
  let x = q ? E.chercher(ss, q, 24) : []; if (!x.length) { const pas = Math.ceil(tout.length / 60); x = tout.filter((b, i) => i % pas === 0); }
  let n = 0; return x.filter(b => (n += b.texte.length) < 24000).map(b => ({ id: b.id, nom: b.nom, page: b.page, texte: b.texte }));
}
/* seul endroit à toucher si le format change (il est décrit dans README.md) */
async function serveur(mode, c, x, opt) {
  const ses = (await sb.auth.getSession()).data.session; if (!ses) { compte(null); throw new Error('401'); }
  const ms = (c ? c.messages : []).filter(m => m.content && !m.echec).slice(-20).map(m => ({ role: m.role, content: m.content }));
  const r = await fetch(C.apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ses.access_token }, body: JSON.stringify({ mode, messages: ms, extraits: x.map((e, i) => ({ n: i + 1, source: e.nom, page: e.page, texte: e.texte })), options: Object.assign({ style: pref('style') || 'normal', niveau: niveau() }, opt) }) });
  if (r.status === 401) { await sortir(); msg('Ta session a expiré. Reconnecte-toi.', 'error'); throw new Error('401'); }
  if (!r.ok) throw new Error(r.status); return r.json();
}
const txt = (x, n) => typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, n || 600) : '';
/* on ne garde de la réponse du serveur que ce qui a la bonne forme */
function propre(type, r) {
  if (type === 'quiz') return { questions: (r.questions || []).map(q => ({ q: txt(q.q), choix: (q.choix || []).map(c => txt(c, 300)), bon: +q.bon, pourquoi: txt(q.pourquoi, 900) })).filter(q => q.q && q.choix.length > 1 && q.choix[q.bon]) };
  if (type === 'flashcards') return { cartes: (r.cartes || []).map(c => ({ q: txt(c.q), r: txt(c.r, 900) })).filter(c => c.q && c.r) };
  if (type === 'fiche') return { texte: txt(r.texte, 20000) };
  const k = r.carte || r; return { titre: txt(k.titre, 90), branches: (k.branches || []).slice(0, 10).map(b => ({ titre: txt(b.titre, 90), points: (b.points || []).slice(0, 6).map(p => txt(p, 140)) })).filter(b => b.titre) };
}
async function fabrique(v, ss, c, lien) {
  let data, x = [];
  if (IA) data = propre(v.type, await serveur(v.type, c, x = extraits(ss, v.sujet), { nombre: v.nombre || 10, genre: v.genre || 'mixte', sujet: v.sujet || '' }));
  else { await pause(600); data = E[v.type](ss, v); }
  if (!(data.questions || data.cartes || data.branches || data.texte || []).length) throw new Error('rien');
  const quoi = v.sujet || (ss.length === 1 ? ss[0].nom.replace(/\.\w{2,4}$/, '') : lien.nb && D.nb.has(lien.nb) ? D.nb.get(lien.nb).titre : 'mes sources');
  return garde('art', { id: id(), type: v.type, titre: ({ quiz: 'Quiz', flashcards: 'Flashcards', fiche: 'Fiche', carte: 'Carte mentale' })[v.type] + ' : ' + quoi, nb: lien.nb || null, conv: lien.conv || null, at: Date.now(), data, par: IA ? 'ia' : 'texte' });
}
async function prepare(v, c) {
  const ss = v.srcs ? v.srcs.map(s => D.src.get(s)).filter(Boolean) : sourcesConv(c);
  if (!ss.length && !IA) { await pause(400); return { role: 'assistant', aide: true, content: 'Pour préparer ' + TYPES[v.type].un + ', il me faut un cours. Ajoute-le ici et je m’en occupe.' }; }
  const a = await fabrique(v, ss, c, { nb: c.nb, conv: c.id });
  const n = a.data.questions || a.data.cartes, peu = !IA && n && v.nombre && n.length < v.nombre;
  return { role: 'assistant', art: a.id, content: (v.type === 'quiz' ? 'Ton quiz est prêt.' : v.type === 'flashcards' ? 'Tes flashcards sont prêtes.' : v.type === 'fiche' ? 'Ta fiche est prête.' : 'Ta carte mentale est prête.') + (peu ? ' Ton cours est court, j’ai pu en tirer ' + n.length + ' sur les ' + v.nombre + ' demandées.' : '') };
}
/* la fenêtre « Créer » */
function creer(type, sujet) {
  const ici = R.page === 'conv' ? sourcesConv(R.conv).concat(attente.filter(s => !s.lit)) : R.page === 'nb' ? sourcesNb(R.nb).filter(s => !s.off) : attente.filter(s => !s.lit);
  const dispo = ici.length || R.page === 'nb' ? (R.nb ? sourcesNb(R.nb).concat(ici.filter(s => !s.nb)) : ici) : tri(D.src, s => !s.lit), pris = new Set((ici.length ? ici : dispo.slice(0, 1)).map(s => s.id));
  if (!dispo.length && !IA) return fenetre('Il me faut un cours', (b, f) => { const n = R.page === 'nb' ? R.nb : null; b.append(h('p', {}, 'Ajoute un cours, puis je prépare ' + TYPES[type].un + ' à partir de son texte.'), h('div', { class: 'suite' }, n ? null : bt('Essayer avec un exemple', '', () => { f(); exemple(); }), bt('Coller du texte', '', () => { f(); coller(n); }), bt('Joindre un cours', 'j', () => { f(); cible = n ? n.id : null; $('file').click(); }, 'trombone'))); });
  let nombre = 10, genreQ = 'mixte';
  fenetre('Créer', (b, f) => {
    const seg = (l, val, set, lab) => { const s = h('div', { class: 'seg' + (typeof l[0][0] === 'number' ? ' court' : ''), role: 'group', 'aria-label': lab }, l.map(x => h('button', { type: 'button', 'aria-pressed': String(x[0] === val), onclick: e => { set(x[0]); s.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === e.currentTarget)); } }, x[1]))); return s; };
    const suj = h('input', { class: 'champ', id: 'suj', placeholder: 'Tout le cours', maxlength: '80' }), opts = h('div', {}), ty = h('div', { class: 'types' });
    const go = h('button', { class: 'bt j' }, I('eclat'), 'Créer'), maj = () => { go.disabled = !pris.size && !IA; };
    const montre = () => {
      vider(ty).append(...Object.keys(TYPES).map(t => h('button', { type: 'button', class: 'tuile t-' + t, 'aria-pressed': String(t === type), onclick: () => { type = t; montre(); } }, d3(t), h('b', {}, TYPES[t].nom)))); vider(opts);
      if (type === 'quiz') opts.append(h('span', { class: 'lab' }, 'Questions'), seg([['mixte', 'Mélange'], ['qcm', 'QCM'], ['vf', 'Vrai ou faux'], ['trous', 'À trous']], genreQ, x => { genreQ = x; }, 'Type de questions'));
      if (type === 'quiz' || type === 'flashcards') opts.append(h('span', { class: 'lab' }, 'Combien ?'), seg([[5, '5'], [10, '10'], [15, '15'], [20, '20']], nombre, x => { nombre = x; }, 'Nombre'));
    };
    const li = h('div', { class: 'sources' }, dispo.map(s => h('label', {}, h('input', { type: 'checkbox', checked: pris.has(s.id), onchange: e => { if (e.target.checked) pris.add(s.id); else pris.delete(s.id); maj(); } }), h('span', {}, s.nom + (!R.nb && s.nb && D.nb.has(s.nb) ? ' (' + D.nb.get(s.nb).titre + ')' : '')))));
    b.append(h('form', { onsubmit: e => { e.preventDefault(); const v = { type, nombre: type === 'quiz' || type === 'flashcards' ? nombre : undefined, genre: genreQ, sujet: suj.value.trim(), srcs: Array.from(pris) }; f(); lancer(v); } }, ty, opts, dispo.length ? h('span', { class: 'lab' }, 'À partir de') : null, dispo.length ? li : null, h('label', { for: 'suj' }, 'Sur un point précis (facultatif)'), suj, h('div', { class: 'suite' }, go)));
    montre(); maj();
  });
}
async function lancer(v) {
  if (R.page === 'conv' || attente.length) return envoyer('Prépare ' + TYPES[v.type].un + (v.sujet ? ' sur ' + v.sujet : ' avec mon cours') + '.', v);
  const u = moi.id, ss = v.srcs.map(s => D.src.get(s)).filter(Boolean), nbs = new Set(ss.map(s => s.nb)), nb = R.page === 'nb' ? R.nb.id : nbs.size === 1 ? ss[0].nb : null, ou = R.base; toast('Hubert prépare ' + TYPES[v.type].un + '…');
  try { const a = await fabrique(v, ss, null, { nb }); if (!moi || moi.id !== u) return; document.querySelectorAll('.toast').forEach(x => x.remove()); if (R.base === ou) { centre(); ouvreArt(a.id); } else toast('« ' + a.titre + ' » est prêt.', 'Ouvrir', () => ouvreArt(a.id)); }
  catch (e) { toast(e.message === 'rien' ? 'Pas assez de matière dans ce cours pour ça. Essaie un autre type ou un cours plus long.' : 'La création a échoué. Vérifie ta connexion, puis réessaie.'); }
}

/* ============================================================
   Une création ouverte
   ============================================================ */
let touches = null;
function panneau() {
  const p = vider($('art')); touches = null; if (!R.art) return;
  const rev = R.art === 'revision', a = rev ? { type: 'flashcards', titre: 'Révision du jour' } : D.art.get(R.art), z = h('div', { class: 'artvue' });
  p.append(h('header', { class: 'arttete' }, d3(a.type), h('div', {}, h('h2', { tabindex: '-1', style: 'outline:0' }, a.titre), h('small', {}, rev ? 'Toutes tes flashcards' : TYPES[a.type].nom)), a.type === 'fiche' ? rond('imprime', 'Imprimer ou enregistrer en PDF', () => print()) : null, rond('plein', 'Plein écran', () => { $('art').classList.toggle('plein'); if (a.type === 'carte') traits(); }, 'artgrand'), rev ? null : rond('points', 'Options', e => menuArt(e.currentTarget, a)), rond('x', 'Fermer', fermeArt)), z);
  if (matchMedia('(max-width:1180px)').matches) setTimeout(() => { const t = p.querySelector('h2'); if (t) t.focus(); }, 0); // elle couvre la page : le clavier la suit
  ({ quiz: joueQuiz, flashcards: joueCartes, fiche: montreFiche, carte: montreCarte })[a.type](z, a, rev);
  if (!rev && a.par === 'texte') z.append(h('p', { class: 'note' }, 'Préparé sans IA, avec les phrases de ton cours. Relis avant de t’y fier.'));
}
const jauge = (n, t) => h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': n, 'aria-valuemax': t, 'aria-label': 'Avancement' }, h('i', { style: 'width:' + 100 * n / t + '%' }));
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function joueQuiz(z, a) {
  const J = h('div', { class: 'jeu' }); z.append(J); let qs, i, faux, bons;
  const debut = l => { qs = l; i = 0; bons = 0; faux = []; question(); };
  function question() {
    const q = qs[i]; vider(J).append(h('div', { class: 'avance' }, h('span', {}, 'Question ' + (i + 1) + ' sur ' + qs.length), jauge(i, qs.length)), h('h3', { class: 'q' }, q.q)); let fait = false;
    const rs = q.choix.map((c, k) => h('button', { type: 'button', class: 'rep', onclick: () => choisit(k) }, h('i', {}, 'ABCDEFGH'[k]), h('span', {}, c))); J.append(...rs);
    function choisit(k) {
      if (fait || !rs[k]) return; fait = true; const ok = k === q.bon; if (ok) bons++; else faux.push(q);
      rs.forEach((r, n) => { r.disabled = true; if (n === q.bon || n === k) { r.classList.add(n === q.bon ? 'bon' : 'faux'); vider(r.firstChild).append(I(n === q.bon ? 'ok' : 'x')); } });
      const s = q.source, suivant = bt(i + 1 < qs.length ? 'Question suivante' : 'Voir mon score', 'v pousse', () => { i++; if (i < qs.length) question(); else fin(); }, 'suite');
      J.append(h('div', { class: 'pourquoi', role: 'status' }, h('b', {}, ok ? 'Bonne réponse !' : 'Pas tout à fait.'), h('span', {}, q.pourquoi || 'La bonne réponse est « ' + q.choix[q.bon] + ' ».'), s ? h('button', { type: 'button', style: 'display:block', onclick: () => lire(s.id, s.page, a.par === 'texte' ? q.pourquoi : '') }, 'Revoir dans le cours : ' + s.nom + ', page ' + s.page) : null), h('div', { class: 'suite' }, suivant));
      if (matchMedia('(hover:hover)').matches) suivant.focus(); suivant.scrollIntoView({ block: 'nearest' });
    }
    touches = e => { const k = /^[1-8]$/.test(e.key) ? e.key - 1 : 'abcdefgh'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && k >= 0) choisit(k); };
  }
  function fin() {
    touches = null; const n = qs.length, p = Math.round(100 * bons / n), tour = 2 * Math.PI * 78, l = faux;
    if (qs === a.data.questions) { a.score = { bon: bons, sur: n, at: Date.now() }; garde('art', a); if (R.page !== 'conv' && R.page !== 'accueil') centre(); }
    const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 178 178"><circle cx="89" cy="89" r="78" fill="none" stroke="#E0D6F8" stroke-width="18"/><circle cx="89" cy="89" r="78" fill="none" stroke="' + (p > 69 ? '#3F9E5C' : p > 39 ? '#FFC53D' : '#E5443C') + '" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + (p ? tour * p / 100 : 0) + ' ' + tour + '"' + (p ? '' : ' opacity="0"') + '/></svg>';
    vider(J).append(h('div', { class: 'score' }, h('div', { class: 'rond' }, t.content, h('b', {}, bons + '/' + n)), h('h3', {}, p === 100 ? 'Sans faute !' : p > 69 ? 'Bien joué !' : p > 39 ? 'Tu y es presque' : 'On reprend le cours ?'), h('p', {}, l.length ? pl(l.length, 'question') + ' à revoir.' : 'Tu maîtrises ce quiz.'),
      h('div', { class: 'suite' }, l.length ? bt('Refaire mes erreurs', 'j', () => debut(l), 'repete') : null, bt('Recommencer', l.length ? '' : 'j', () => debut(a.data.questions)), l.length ? bt('En faire des flashcards', '', () => { const x = garde('art', { id: id(), type: 'flashcards', titre: 'Mes erreurs : ' + a.titre.replace(/^Quiz : /, ''), nb: a.nb, conv: a.conv, at: Date.now(), par: a.par, data: { cartes: l.map(q => ({ q: q.q.replace(/^Complète[^:]*: /, ''), r: q.choix[q.bon], source: q.source })) } }); ouvreArt(x.id); }) : null)));
  }
  debut(a.data.questions);
}

function joueCartes(z, a, rev) {
  const J = h('div', { class: 'jeu' }); z.append(J); let l, i, dos, su, rate;
  const toutes = () => rev ? aRevoir() : a.data.cartes.map((c, k) => ({ a, i: k }));
  const debut = x => { l = x; i = 0; su = 0; rate = []; if (!l.length) return vide(); carte(); };
  const vide = () => { touches = null; vider(J).append(h('div', { class: 'vide', style: 'margin:auto' }, d3('flashcards'), h('p', {}, rev ? 'Rien à revoir pour le moment.' : 'Ce paquet est vide.'), rev ? null : h('div', { class: 'boutons', style: 'justify-content:center' }, bt('Ajouter des cartes', 'j', edite, 'plus')))); };
  function carte() {
    const x = l[i], c = x.a.data.cartes[x.i]; dos = false; if (!c) { i++; return i < l.length ? carte() : fin(); }
    const face = h('button', { type: 'button', class: 'face2', 'aria-label': 'Question : ' + c.q + '. Retourner la carte' }), t = (s, n, aide) => h('span', { 'aria-hidden': 'true' }, h('small', {}, n), h('strong', { class: s.length > 90 ? 'long' : '' }, s), h('small', {}, aide));
    face.append(t(c.q, rev ? x.a.titre : 'Question', 'Touche la carte pour voir la réponse'), t(c.r, 'Réponse', 'Tu le savais ?'));
    const jg = h('div', { class: 'juge' }), tourne = () => { dos = !dos; face.classList.toggle('dos', dos); face.setAttribute('aria-label', dos ? 'Réponse : ' + c.r : 'Question : ' + c.q + '. Retourner la carte'); boutons(); };
    const boutons = () => vider(jg).append(...(dos ? [bt('À revoir', 'r', () => juge(false), 'repete'), bt('Je savais', 'v', () => juge(true), 'ok')] : [h('button', { type: 'button', class: 'bt j', style: 'grid-column:1/-1', onclick: tourne }, 'Voir la réponse')]));
    function juge(ok) { c.b = ok ? Math.min(5, (c.b || 0) + 1) : 0; c.d = ok ? new Date().setHours(4, 0, 0, 0) + PAS[c.b] * JOUR : Date.now(); garde('art', x.a); if (ok) su++; else rate.push(x); i++; if (i < l.length) carte(); else fin(); }
    face.onclick = tourne; boutons();
    vider(J).append(h('div', { class: 'avance' }, h('span', {}, 'Carte ' + (i + 1) + ' sur ' + l.length), jauge(i, l.length)), h('div', { class: 'pile' }, face), jg, rev ? '' : h('div', { class: 'suite' }, bt('Mélanger', 'p', () => debut(melange(toutes())), 'melange'), bt('Modifier les cartes', 'p', edite, 'crayon')));
    touches = e => { if (e.key === ' ' || e.key === 'Enter' && e.target.tagName !== "BUTTON") { if (e.target.closest && e.target.closest('button') && e.target !== face) return; e.preventDefault(); tourne(); } else if (dos && e.key === 'ArrowRight') juge(true); else if (dos && e.key === 'ArrowLeft') juge(false); };
    if (document.activeElement === document.body && matchMedia('(hover:hover)').matches) face.focus({ preventScroll: true });
  }
  function fin() {
    touches = null; const r = rate; gauche(); if (R.page !== 'conv' && R.page !== 'accueil') centre();
    vider(J).append(h('div', { class: 'score' }, (() => { const x = d3('flashcards'); x.setAttribute('width', 130); x.style.margin = '0 auto 14px'; return x; })(), h('h3', {}, r.length ? pl(su, 'carte sue', 'cartes sues') + ' sur ' + l.length : 'Tout est su !'), h('p', {}, r.length ? 'Reprends celles que tu as ratées pendant qu’elles sont fraîches.' : 'Hubert te les redonnera au bon moment.'), h('div', { class: 'suite' }, r.length ? bt('Revoir mes ' + pl(r.length, 'erreur'), 'j', () => debut(r), 'repete') : null, rev ? bt('Terminer', r.length ? '' : 'j', fermeArt) : bt('Recommencer', r.length ? '' : 'j', () => debut(toutes())))));
  }
  function edite() {
    touches = null; const u = h('ul', { class: 'edit' }), rang = c => { const li = h('li', {}, h('textarea', { 'aria-label': 'Question', placeholder: 'Question' }), h('textarea', { 'aria-label': 'Réponse', placeholder: 'Réponse' }), rond('poubelle', 'Supprimer cette carte', () => li.remove())); li.c = c; li.children[0].value = c.q || ''; li.children[1].value = c.r || ''; return li; };
    a.data.cartes.forEach(c => u.append(rang(c))); if (!a.data.cartes.length) u.append(rang({}));
    const fini = () => { a.data.cartes = Array.from(u.children).map(li => { const q = li.children[0].value.trim(), r = li.children[1].value.trim(); return q === li.c.q && r === li.c.r ? li.c : { q, r, source: li.c.source }; }).filter(c => c.q && c.r); garde('art', a); gauche(); if (R.page !== 'conv' && R.page !== 'accueil') centre(); debut(toutes()); };
    vider(J).append(u, h('div', { class: 'suite' }, bt('Ajouter une carte', '', () => { const r = rang({}); u.append(r); r.firstChild.focus(); }, 'plus'), bt('Terminé', 'v pousse', fini, 'ok')));
  }
  debut(toutes());
}

function montreFiche(z, a) {
  const J = h('div', { class: 'jeu' }); z.append(J);
  const lit = () => vider(J).append(riche(a.data.texte), h('div', { class: 'suite' }, bt('Modifier', 'p', edite, 'crayon'), bt('Copier', 'p', () => copier(a.data.texte), 'copie')));
  const edite = () => { const t = h('textarea', { class: 'champ', 'aria-label': 'Texte de la fiche' }); t.value = a.data.texte; vider(J).append(t, h('p', { class: 'note', style: 'margin-top:10px' }, 'Écris ## devant un titre, - devant un point, et **entre étoiles** pour du gras.'), h('div', { class: 'suite' }, bt('Annuler', '', lit), bt('Enregistrer', 'v pousse', () => { a.data.texte = t.value; garde('art', a); lit(); }, 'ok'))); t.focus(); };
  lit();
}

const TEINTES = [['#E6DBFF', '#6B3FE4'], ['#FFE9B0', '#E09C00'], ['#D2F0DA', '#3F9E5C'], ['#D3E6FF', '#2280FE'], ['#FFDDD9', '#E5443C'], ['#FBDCEE', '#C93C8B']];
let traits = () => {}, voitCarte = null;
function montreCarte(z, a) {
  const d = a.data, m = h('div', { class: 'mental' }), s = document.createElementNS(NS, 'svg'), co = h('div', { class: 'coeur' }, h('span', {}, d.titre)), g = h('div', { class: 'cote' }), r = h('div', { class: 'cote' }), bs = [];
  d.branches.forEach((b, i) => { const t = TEINTES[i % 6], e = h('div', { class: 'branche', style: '--c:' + t[0] + ';order:' + i }, h('b', {}, b.titre), b.points.length ? h('ul', {}, b.points.map(p => h('li', {}, p))) : null); bs.push([e, t[1], i % 2]); (i % 2 ? g : r).append(e); });
  m.append(s, g, co, r); z.append(m);
  traits = () => { const M = m.getBoundingClientRect(), c = co.getBoundingClientRect(); s.textContent = ''; bs.forEach(([e, col, gche]) => { const b = e.getBoundingClientRect(), x1 = (gche ? c.left + 6 : c.right - 6) - M.left, y1 = c.top + c.height / 2 - M.top, x2 = (gche ? b.right : b.left) - M.left, y2 = b.top + b.height / 2 - M.top, x = (x1 + x2) / 2, p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${x1} ${y1}C${x} ${y1} ${x} ${y2} ${x2} ${y2}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col); p.setAttribute('stroke-width', '5'); p.setAttribute('stroke-linecap', 'round'); s.append(p); }); };
  if (voitCarte) voitCarte.disconnect(); voitCarte = new ResizeObserver(() => traits()); voitCarte.observe(m);
}

/* ============================================================
   Menus, fenêtres, clavier
   ============================================================ */
let menuO = null;
function fermeMenu(rendre) { if (!menuO) return; const m = menuO; menuO = null; m.e.remove(); m.b.removeAttribute('aria-expanded'); if (rendre && m.b.isConnected) m.b.focus(); }
function menu(b, l) {
  const deja = menuO && menuO.b === b && menuO.l === l; fermeMenu(); if (deja) return;
  const r = b.getBoundingClientRect(), e = h('div', { class: 'menu', role: 'menu' }, l.map(x => x.h ? h('h4', {}, x.h) : x.p ? h('p', {}, x.p) : h('button', { type: 'button', role: x.sel === undefined ? 'menuitem' : 'menuitemradio', 'aria-checked': x.sel === undefined ? null : String(x.sel), class: x.danger ? 'danger' : '', disabled: !!x.off, onclick: () => { fermeMenu(true); x.f(); } }, x.d3 ? d3(x.d3) : x.ic ? I(x.ic) : null, h('span', {}, x.t, x.s ? h('small', {}, x.s) : null), x.sel ? h('span', { class: 'fin' }, I('ok')) : null)));
  document.body.append(e); const w = e.offsetWidth, H = e.offsetHeight;
  e.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + w > innerWidth - 10 ? r.right - w : r.left)) + 'px'; e.style.top = Math.max(10, r.bottom + 8 + H < innerHeight ? r.bottom + 8 : r.top - H - 8 > 0 ? r.top - H - 8 : innerHeight - H - 10) + 'px';
  menuO = { e, b, l }; b.setAttribute('aria-expanded', 'true'); const p = e.querySelector('button:not(:disabled)'); if (p) p.focus({ preventScroll: true });
}
document.addEventListener('pointerdown', e => { if (menuO && !menuO.e.contains(e.target)) { const b = menuO.b.contains(e.target); fermeMenu(); if (b) addEventListener('click', x => { x.stopPropagation(); x.preventDefault(); }, { capture: true, once: true }); } });
addEventListener('resize', () => fermeMenu());
function fenetre(t, f, grand) {
  const d = $('dlg'), b = h('div', {}); if (d.open) d.close(); const ferme = () => d.close();
  vider(d).append(h('div', { class: 'fen' }, h('header', {}, h('h2', { id: 'dt' }, t), rond('x', 'Fermer', ferme)), b)); d.className = grand ? 'grand' : ''; f(b, ferme); d.showModal();
}
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });
function confirme(t, p, ok, f) { fenetre(t, (b, x) => b.append(h('p', {}, p), h('div', { class: 'suite' }, bt('Annuler', '', x), bt(ok, 'r', () => { x(); f(); })))); }
document.addEventListener('keydown', e => {
  if (!moi) return;
  if (menuO) { const l = Array.from(menuO.e.querySelectorAll('button:not(:disabled)')), i = l.indexOf(document.activeElement); if (e.key === 'Escape') { e.preventDefault(); fermeMenu(true); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); } else if (e.key === 'Tab') fermeMenu(); return; }
  if ($('dlg').open) return;
  if (!$('espace').hidden) { if (e.key === 'Escape' && !/^(INPUT|SELECT)$/.test(e.target.tagName)) ecRetour(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (getComputedStyle($('droite')).display === 'none') bascule(); $('cherche').focus(); return; }
  if (e.key === 'Escape') { if ($('app').classList.contains('tiroir')) $('app').classList.remove('tiroir'); else if ($('art').classList.contains('plein')) { $('art').classList.remove('plein'); } else if (R.art && !($('art').contains(e.target) && e.target.tagName === 'TEXTAREA')) fermeArt(); return; }
  if (touches && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) touches(e);
});
demarre();
})();
