'use strict';
// Kraftlabbet – shared helpers: numbers, answer pad, sliders, "predict first" cards, SVG arrows and the round
// (level ladder, hints in three steps, retries, mastery). core.js is Skolappar's engine and stays as it is.

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// a number the Swedish way: decimal comma, a space between thousands, a real minus sign
const N = (x, d = 2) => { const r = Math.round(x * 10 ** d) / 10 ** d; return fmt(r, Number.isInteger(r) ? 0 : d).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '').replace('-', '−'); };
const parseNum = (s) => { const t = String(s).replace(/\s/g, '').replace('−', '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * rel);
const LV = { 1: ['Nivå 1', 'åk 7–8'], 2: ['Nivå 2', 'åk 9'], 3: ['Kluring', 'gymnasiesmak'] };
const G10 = 10; // the app reckons with g ≈ 10 N/kg (really 9,8)
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
// pick from a pool, avoiding what this round has used when possible
const fresh = (S, pool, key = (x) => x) => { const left = pool.filter((x) => !S.seen.has(key(x))); const c = pick(left.length ? left : pool); S.seen.add(key(c)); return c; };

/* ---------- SVG bits ---------- */
// an arrow from (x1,y1) to (x2,y2); nothing when it is shorter than a few pixels
function arrow(x1, y1, x2, y2, color, w = 5, label = '', below = false) {
  const dx = x2 - x1; const dy = y2 - y1; const L = Math.hypot(dx, dy); if (L < 3) return '';
  const ux = dx / L; const uy = dy / L; const hl = Math.min(14, L * 0.6); const hw = w * 1.6 + 3;
  const bx = x2 - ux * hl; const by = y2 - uy * hl;
  let s = `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  s += `<polygon points="${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}" fill="${color}"/>`;
  if (label) { const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2 + (below ? 22 : -10); s += `<text x="${mx}" y="${my}" text-anchor="middle" class="svg-lbl" fill="${color}">${label}</text>`; }
  return s;
}
const svgPoint = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };

/* ---------- Sliders ---------- */
function slider(host, { label, min, max, step = 1, value, show, onInput, id }) {
  const box = el('label', 'sl');
  box.innerHTML = `<span class="sl-top"><span>${label}</span><output></output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"${id ? ` id="${id}"` : ''}>`;
  const inp = box.querySelector('input'); const out = box.querySelector('output');
  const upd = () => { out.innerHTML = show(Number(inp.value)); inp.setAttribute('aria-valuetext', out.textContent); };
  inp.addEventListener('input', () => { upd(); onInput?.(Number(inp.value)); });
  upd(); host.append(box);
  return { get value() { return Number(inp.value); }, set value(v) { inp.value = v; upd(); }, input: inp, box, lock(on = true) { inp.disabled = on; } };
}

/* ---------- Segmented buttons (choose a surface, a pair of shoes …) ---------- */
function segs(host, items, cur, onPick, label) {
  const box = el('div', 'segs'); box.setAttribute('role', 'group'); if (label) box.setAttribute('aria-label', label);
  items.forEach((it, k) => { const b = el('button', '', it); b.type = 'button'; b.onclick = () => { set(k); onPick(k); }; box.append(b); });
  const set = (k) => box.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
  set(cur); host.append(box); return { set, box };
}

/* ---------- Predict first, then test it in the model ---------- */
// items: { q, options: [right, ...wrong], apply(), why }
function predictCard(host, items) {
  let k = 0; const card = el('div', 'card predict'); host.append(card);
  const show = () => {
    const it = items[k];
    card.innerHTML = `<p class="lbl-top">Förutsäg först (${k + 1}/${items.length})</p><p class="question">${it.q}</p><div class="choices"></div><p class="feedback" aria-live="polite"></p><div class="row"></div>`;
    const box = card.querySelector('.choices'); const fb = card.querySelector('.feedback'); const row = card.querySelector('.row');
    for (const o of shuffle(it.options.map((t, j) => ({ t, ok: j === 0 })))) {
      const b = el('button', '', o.t); b.type = 'button';
      b.onclick = () => {
        if (box.classList.contains('locked')) return; box.classList.add('locked');
        b.classList.add(o.ok ? 'right' : 'wrong'); b.innerHTML = (o.ok ? '✓ ' : '✗ ') + o.t;
        it.apply?.();
        fb.className = 'feedback ' + (o.ok ? 'ok' : 'no');
        fb.innerHTML = `<b>${o.ok ? '✓ Det stämmer' : '✗ Inte det modellen visar'}</b> – titta i modellen. <span class="why">${it.why}</span>`;
        const nb = el('button', 'secondary', k < items.length - 1 ? 'Nästa förutsägelse' : 'Börja om'); nb.type = 'button';
        nb.onclick = () => { k = (k + 1) % items.length; show(); }; row.append(nb);
        if (!o.ok) { const r = [...box.children].find((x) => x.dataset.ok === '1'); if (r) { r.classList.add('right'); r.innerHTML = '✓ ' + r.innerHTML; } }
      };
      b.dataset.ok = o.ok ? '1' : '0'; box.append(b);
    }
  };
  show(); return { reset() { k = 0; show(); } };
}

/* ---------- Number pad (no phone keyboard covering the task) ---------- */
let KEYS = null;
document.addEventListener('keydown', (e) => { if (KEYS && !e.ctrlKey && !e.metaKey && !e.altKey) KEYS(e); });
function pad(host, { label, unit = '', onEnter, neg = false }) {
  const box = el('div', 'answer');
  const keys = ['1', '2', '3', '4', '5', '6', '⌫', '7', '8', '9', '0', ',', neg ? '−' : '00', 'C'];
  box.innerHTML = `<div class="readout"><span class="lbl">${label}</span><output class="display" aria-live="polite"></output><span class="unit">${unit}</span></div><div class="keys"></div>`;
  const out = box.querySelector('output'); let v = ''; let locked = false;
  const show = () => { out.textContent = v || '?'; out.classList.toggle('empty', !v); };
  const press = (k) => { if (locked) return; if (k === '⌫') v = v.slice(0, -1); else if (k === 'C') v = ''; else if (v.length < 12) v += k; show(); };
  for (const k of keys) {
    const b = el('button', k === 'C' || k === '⌫' ? 'k-fn' : '', k); b.type = 'button';
    b.setAttribute('aria-label', { '⌫': 'Sudda', C: 'Rensa', '−': 'minus', ',': 'komma', '00': 'noll noll' }[k] || k);
    b.onclick = () => press(k); box.querySelector('.keys').append(b);
  }
  show(); host.append(box);
  const map = { '-': '−', '.': ',' };
  KEYS = (e) => {
    if (e.key === 'Enter') { if (!(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); onEnter?.(); } return; }
    if (e.key === 'Backspace') { e.preventDefault(); press('⌫'); return; }
    const k = map[e.key] || e.key; if (keys.includes(k) && k.length === 1) { e.preventDefault(); press(k); }
  };
  return { get value() { return v; }, set value(s) { v = s; show(); }, lock() { locked = true; box.classList.add('locked'); } };
}
// a numeric task: ask, read the pad, compare; wrongs = [[value, why this mistake], …]
function numTask(t, { q, answer, unit, label = 'Svar:', wrongs = [], rel = 1e-6, pre = '' }) {
  t.answer = answer;
  t.render = (h, api) => { h.insertAdjacentHTML('beforeend', `${pre}<p class="question">${q}</p>`); t.pre?.(h); t.pad = pad(h, { label, unit, onEnter: api.check }); };
  t.check = () => {
    const a = parseNum(t.pad.value); if (Number.isNaN(a)) return { msg: 'Skriv ett tal med knapparna.' };
    if (near(a, answer, rel)) return { ok: true };
    for (const [w, why] of wrongs) if (near(a, w, rel)) return { ok: false, msg: why };
    if (answer !== 0 && (near(a, answer * 1000) || near(a, answer / 1000))) return { ok: false, msg: `Siffrorna stämmer men inte enheten: svaret ska vara i ${unit}. Kolla omvandlingen (1 000 gånger fel).` };
    return { ok: false, msg: 'Kontrollera stegen en gång till.' };
  };
  t.done = () => t.pad.lock();
  return t;
}

/* ---------- Choice buttons: answers[0] is right; the others are [text, why it is wrong] ---------- */
function choiceTask(host, answers, submit) {
  const box = el('div', 'choices');
  const all = shuffle(answers.map((a, k) => (k === 0 ? { t: a, ok: true } : { t: a[0], why: a[1] })));
  for (const a of all) {
    const b = el('button', '', a.t); b.type = 'button'; a.b = b;
    b.onclick = () => { if (b.classList.contains('wrong') || box.classList.contains('locked')) return;
      if (a.ok) { b.classList.add('right'); b.innerHTML = '✓ ' + a.t; submit({ ok: true }); } else { b.classList.add('wrong'); b.innerHTML = '✗ ' + a.t; submit({ ok: false, msg: a.why }); } };
    box.append(b);
  }
  host.append(box);
  return { lock(showRight) { box.classList.add('locked'); const r = all.find((a) => a.ok); if (showRight && !r.b.classList.contains('right')) { r.b.classList.add('right'); r.b.innerHTML = '✓ ' + r.t; } } };
}
function choice(t, { q, answers, pre = '' }) {
  t.right = answers[0];
  t.render = (h, api) => { h.insertAdjacentHTML('beforeend', `${pre}<p class="question">${q}</p>`); t.pre?.(h); t.ch = choiceTask(h, answers, api.submit); };
  t.done = (ok) => t.ch.lock(!ok);
  return t;
}

/* ---------- The round: levels, hints in steps, retries, mastery ---------- */
const AGAIN = {};
const MASTER = 4; // right on the first try this many in a row = the station is "klar"
let G = null; let levels = {}; let mastered = {};
function showLevels() {
  for (const sid of Object.keys(levels)) { const e = $('lvl-' + sid); if (e) e.textContent = `Nådde: ${LV[levels[sid]][0]}${mastered[sid] ? ' · ✓ Klar' : ''}`; }
}
function open(sid, cfg) {
  const intro = $(sid + '-intro'); const play = $(sid + '-play'); $(sid + '-result').innerHTML = '';
  const begin = () => { intro.hidden = true; play.hidden = false; cfg.leave?.(); round(sid, cfg); };
  if (AGAIN[sid] || cfg.noIntro) { AGAIN[sid] = false; begin(); return; }
  intro.hidden = false; play.hidden = true; $(sid + '-count').textContent = '';
  cfg.explore?.(); $(sid + '-go').onclick = () => { G.audio(); begin(); };
}
function round(sid, cfg) {
  const S = { level: levels[sid] === 3 ? 2 : 1, i: 0, got: 0, streak: 0, run: 0, bestRun: 0, reached: 0, retries: [], marks: [], seen: new Set() };
  const host = $(sid + '-task'); const fb = $(sid + '-fb'); const hintBtn = $(sid + '-hint'); const checkBtn = $(sid + '-check'); const nextBtn = $(sid + '-next'); const hintsBox = $(sid + '-hints');
  let task; let misses; let hints; let closed;
  const ladder = () => {
    const rung = (l) => `<span class="rung${l === S.level ? ' on' : ''}${l === 3 ? ' k' : ''}" aria-hidden="true">${l === 3 ? 'K' : l}</span>`;
    const dots = Array.from({ length: cfg.n }, (_, k) => (S.marks[k] === 'ok' ? '✓' : S.marks[k] === 'late' ? '◐' : S.marks[k] === 'miss' ? '✗' : k === S.i ? '●' : '○')).join(' ');
    const m = mastered[sid] || S.bestRun >= MASTER ? '✓ Klar' : `I rad: ${S.run}/${MASTER}`;
    $(sid + '-ladder').innerHTML = `${rung(1)}${rung(2)}${rung(3)}<b>${LV[S.level][0]} · ${LV[S.level][1]}</b><span class="run">${m}</span><span class="dots" aria-label="Uppgift ${S.i + 1} av ${cfg.n}">${dots}</span>`;
  };
  const setHintBtn = () => { const k = task.hints.length; hintBtn.textContent = hints < k ? `Ledtråd ${hints + 1}/${k}` : 'Inga fler ledtrådar'; hintBtn.disabled = hints >= k; };
  function show() {
    KEYS = null; cfg.stop?.();
    const due = S.retries.findIndex((r) => r.at <= S.i);
    if (due >= 0) { task = S.retries.splice(due, 1)[0].task; task.again = true; } else task = cfg.make(S.level, S);
    window.__task = task; // read by the automated play-through test
    misses = 0; hints = 0; closed = false;
    host.innerHTML = `<p class="tag">${task.again ? 'Igen – en uppgift du missade tidigare i omgången' : LV[task.level][0] === 'Kluring' ? 'Kluring' : task.tag || ''}</p>`;
    if (!host.firstChild.textContent) host.innerHTML = '';
    fb.className = 'feedback'; fb.innerHTML = ''; hintsBox.innerHTML = '';
    task.render(host, { submit, check: () => checkBtn.click() });
    checkBtn.hidden = !task.check; checkBtn.textContent = task.checkLabel || 'Svara';
    nextBtn.hidden = true; hintBtn.hidden = false; setHintBtn(); ladder();
    $(sid + '-count').textContent = `${S.i + 1}/${cfg.n}`;
  }
  function submit(res) {
    if (closed || !res) return;
    if (res.ok === undefined) { fb.className = 'feedback'; fb.innerHTML = res.msg; return; }
    if (res.ok) {
      closed = true; const first = misses === 0; const pts = (first ? 1 : 0) + (first && hints === 0 ? 1 : 0);
      S.got += pts; S.reached = Math.max(S.reached, task.level); S.marks[S.i] = first ? 'ok' : 'late';
      let up = '';
      if (first) { S.streak++; S.run++; S.bestRun = Math.max(S.bestRun, S.run); if (S.streak >= 2 && S.level < 3) { S.level++; S.streak = 0; up = `<br><b class="up">▲ Nivå upp: ${LV[S.level][0]} (${LV[S.level][1]})</b>`; } } else { S.streak = 0; S.run = 0; }
      const stars = pts ? ` <span class="pts">${'⭐'.repeat(pts)}</span>` : '';
      feedback(fb, true, `<b>✓ Rätt!</b>${stars} ${res.msg || ''} <span class="why"><b>Varför:</b> ${task.why}</span>${up}`);
      task.done?.(true); end();
    } else {
      misses++; sk('hint'); S.streak = 0; S.run = 0;
      if (misses < 2) { feedback(fb, false, `<b>✗ Inte riktigt.</b> ${res.msg || ''} Prova igen – eller ta en ledtråd.`); ladder(); }
      else {
        closed = true; S.marks[S.i] = 'miss'; let down = '';
        if (S.level > 1) { S.level--; down = `<br><b>▼ Vi tar ett steg ner: ${LV[S.level][0]}.</b>`; }
        const back = !task.again && S.i < cfg.n - 1; if (back) S.retries.push({ task, at: Math.min(S.i + 2, cfg.n - 1) });
        feedback(fb, false, `<b>✗ ${res.msg || 'Inte riktigt.'}</b><br><b>Så här:</b> <span class="why">${task.why}</span>${down}${back ? '<br><i>Uppgiften kommer tillbaka senare i omgången.</i>' : ''}`);
        task.done?.(false); end();
      }
    }
    (closed ? nextBtn : fb).scrollIntoView?.({ block: 'nearest' });
  }
  function end() { KEYS = null; checkBtn.hidden = true; hintBtn.hidden = true; nextBtn.hidden = false; nextBtn.textContent = S.i < cfg.n - 1 ? 'Nästa' : 'Se resultatet'; ladder(); }
  checkBtn.onclick = () => { if (!closed && task.check) submit(task.check()); };
  hintBtn.onclick = () => {
    if (closed || hints >= task.hints.length) return; hints++; sk('hint');
    hintsBox.insertAdjacentHTML('beforeend', `<p class="hint"><b>${['Knuff', 'Metod', 'Ett steg på vägen'][hints - 1]}:</b> ${task.hints[hints - 1]}</p>`);
    setHintBtn(); task.onHint?.(hints);
  };
  nextBtn.onclick = () => {
    S.i++; if (S.i < cfg.n) { show(); window.scrollTo(0, 0); return; }
    KEYS = null; cfg.stop?.(); $(sid + '-play').hidden = true; $(sid + '-count').textContent = '';
    if (S.reached && S.reached > (levels[sid] || 0)) { levels[sid] = S.reached; G.store.set('levels', levels); }
    const nowKlar = S.bestRun >= MASTER && !mastered[sid];
    if (S.bestRun >= MASTER) { mastered[sid] = true; G.store.set('mastered', mastered); if (!levels[sid]) { levels[sid] = S.reached || 1; G.store.set('levels', levels); } }
    showLevels();
    AGAIN[sid] = true; const max = cfg.n * 2;
    const lv = S.reached ? `Högsta nivå du klarade: <b>${LV[S.reached][0]}</b> (${LV[S.reached][1]}).` : 'Kör igen – ledtrådarna hjälper dig in.';
    const kl = nowKlar ? ` <b>✓ Stationen är klar</b> – ${MASTER} rätt i rad på första försöket.` : mastered[sid] ? ' ✓ Stationen är klar sedan tidigare.' : ` Stationen blir klar när du har ${MASTER} rätt i rad på första försöket (bäst nu: ${S.bestRun}).`;
    finish(sid, S.got, max, $(sid + '-result'), `stjärnor. ${lv}${kl}<p class="learned"><b>Det här kan du nu:</b> ${cfg.learned}</p>`);
    window.scrollTo(0, 0);
  };
  show();
}
const feedback = (...a) => G.feedback(...a);
const finish = (...a) => G.finish(...a);
