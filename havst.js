'use strict';
/* ---------- Station 2: Hävstången – torque and the law of the lever (the Utmaning with many routes) ---------- */
const PEGS = [0.5, 1, 1.5, 2, 2.5]; const PX = 68; // pixels per metre on the beam
const dTxt = (d) => `${N(Math.abs(d))} m`;
const wSize = (m) => 26 + m * 0.75;

// a seesaw with pegs 0,5–2,5 m on each side. fixed: weights that cannot move; palette: [{m, count}] (count null = as many as you like)
function beamModel(host, { fixed = [], palette = [{ m: 5 }, { m: 10 }, { m: 20 }], onChange } = {}) {
  let placed = []; let locked = false; let selected = null;
  const card = el('div', 'card model-card beam'); host.append(card);
  card.innerHTML = `<svg class="msvg beam-svg" viewBox="0 6 400 209" role="img" aria-label="Gungbräda med vikter">
      <rect x="0" y="196" width="400" height="19" fill="#dfe8ec"/>
      <polygon points="200,128 176,196 224,196" fill="#5b6b78"/><text x="200" y="210" text-anchor="middle" class="svg-small">avstånd från vridpunkten i meter</text>
      <g class="beamg"></g></svg>
    <div class="palette" aria-label="Vikter att dra ut på gungbrädan"></div><p class="readout2" aria-live="polite"></p>`;
  const svg = card.querySelector('svg'); const g = card.querySelector('.beamg'); const pal = card.querySelector('.palette'); const ro = card.querySelector('.readout2');
  const all = () => [...fixed.map((w) => ({ ...w, fixed: true })), ...placed];
  const torque = () => { let L = 0; let R = 0; for (const w of all()) { const t = w.m * G10 * Math.abs(w.d); if (w.d < 0) L += t; else R += t; } return { L, R }; };
  const left = (m) => { const p = palette.find((x) => x.m === m); if (!p || p.count == null) return Infinity; return p.count - placed.filter((w) => w.m === m).length; };
  function drawPal() {
    pal.innerHTML = '';
    for (const p of palette) {
      const n = left(p.m); const b = el('button', 'chip', `<span class="wt" style="width:${wSize(p.m) * 0.9}px;height:${wSize(p.m) * 0.8}px">${p.m}</span> kg${n !== Infinity ? ` <small>× ${n}</small>` : ''}`);
      b.type = 'button'; b.dataset.m = p.m; b.disabled = locked || n <= 0; b.setAttribute('aria-pressed', String(selected === p.m));
      b.setAttribute('aria-label', `Vikt ${p.m} kg${n !== Infinity ? `, ${n} kvar` : ''}. Dra ut den på gungbrädan, eller tryck och sedan på en plats.`);
      b.addEventListener('pointerdown', (e) => startDrag(e, { m: p.m }, b));
      pal.append(b);
    }
    if (!fixed.length || placed.length) { const c = el('button', 'chip clear', 'Töm'); c.type = 'button'; c.disabled = locked || !placed.length; c.onclick = () => { placed = []; draw(); }; pal.append(c); }
  }
  function draw() {
    const { L, R } = torque(); const net = R - L; const ang = clamp(net / 25, -11, 11);
    let s = '<rect x="22" y="118" width="356" height="10" rx="5" fill="#8a5a1e"/>';
    for (const sd of [-1, 1]) for (const d of PEGS) { const x = 200 + sd * d * PX; s += `<line x1="${x}" y1="128" x2="${x}" y2="134" stroke="#5b4020" stroke-width="2"/><text x="${x}" y="148" text-anchor="middle" class="svg-small">${N(d)}</text>`; }
    const stacks = {};
    for (const w of all()) {
      const key = w.d; const y = (stacks[key] || 118); const sz = wSize(w.m); const x = 200 + w.d * PX;
      s += `<g class="wt-g${w.fixed ? ' fixed' : ''}" data-idx="${w.fixed ? '' : placed.indexOf(w)}"><rect x="${x - sz / 2}" y="${y - sz * 0.8}" width="${sz}" height="${sz * 0.8}" rx="4" fill="${w.fixed ? '#4f5d6a' : '#1f6fb2'}" stroke="#fff" stroke-width="1.5"/>`;
      s += `<text x="${x}" y="${y - sz * 0.4 + 5}" text-anchor="middle" class="svg-w">${w.m}</text></g>`;
      stacks[key] = y - sz * 0.8 - 1;
    }
    for (const d of PEGS) for (const sd of [-1, 1]) s += `<rect class="peg-hit" x="${200 + sd * d * PX - 17}" y="20" width="34" height="130" fill="transparent" data-d="${sd * d}"/>`;
    g.innerHTML = s; g.style.transform = `rotate(${ang}deg)`;
    g.querySelectorAll('.wt-g:not(.fixed)').forEach((wg) => wg.addEventListener('pointerdown', (e) => { if (locked) return; const i = Number(wg.dataset.idx); const w = placed[i]; startDrag(e, { m: w.m, from: i }); }));
    const part = (sd) => all().filter((w) => Math.sign(w.d) === sd).map((w) => `${w.m * G10}·${N(Math.abs(w.d))}`).join(' + ') || '0';
    ro.innerHTML = `Vänster: ${part(-1)} = <b>${N(L)} N·m</b> · Höger: ${part(1)} = <b>${N(R)} N·m</b><br>${Math.abs(net) < 1e-9 ? '<b class="ok-t">⚖ I balans</b>' : `<b>${net > 0 ? 'Höger' : 'Vänster'} sida vrider mer</b> (${N(Math.abs(net))} N·m mer) och går ned`}`;
    drawPal(); onChange?.();
  }
  const pegAt = (e) => {
    const r = svg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return null;
    const p = svgPoint(svg, e); const off = (p.x - 200) / PX; if (Math.abs(off) < 0.25) return null;
    const d = clamp(Math.round(Math.abs(off) * 2) / 2, 0.5, 2.5); return Math.sign(off) * d;
  };
  function startDrag(e, w, chip) {
    if (locked) return; e.preventDefault();
    const x0 = e.clientX; const y0 = e.clientY; let moved = false; let ghost = null;
    const mv = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      if (!moved) { moved = true; if (w.from != null) { placed.splice(w.from, 1); draw(); } ghost = el('div', 'ghost', `${w.m} kg`); document.body.append(ghost); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
    };
    const up = (ev) => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); ghost?.remove();
      if (!moved) { // a tap: a chip is chosen, a placed weight goes back
        if (w.from != null) { placed.splice(w.from, 1); draw(); } else { selected = selected === w.m ? null : w.m; drawPal(); }
        return;
      }
      const d = pegAt(ev); if (d != null && left(w.m) > 0) placed.push({ m: w.m, d }); selected = null; draw();
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  svg.addEventListener('pointerdown', (e) => { if (locked || selected == null || e.target.closest('.wt-g')) return; const d = pegAt(e); if (d != null && left(selected) > 0) { placed.push({ m: selected, d }); if (left(selected) <= 0) selected = null; draw(); } });
  draw();
  return {
    torque, get placed() { return placed; },
    set(list) { placed = list.map((w) => ({ ...w })); draw(); },
    lock() { locked = true; selected = null; draw(); },
  };
}

// every way to reach a torque (in kg·m) with at most k weights from a palette on one side
function waysTo(target, palette, k) {
  const opts = []; for (const p of palette) for (const d of PEGS) opts.push({ m: p.m, d });
  const out = [];
  const rec = (start, sum, used) => {
    if (Math.abs(sum - target) < 1e-9 && used.length) { out.push([...used]); return; }
    if (used.length >= k || sum > target) return;
    for (let i = start; i < opts.length; i++) {
      const o = opts[i]; const cnt = used.filter((u) => u.m === o.m).length; const p = palette.find((x) => x.m === o.m);
      if (p.count != null && cnt >= p.count) continue; used.push(o); rec(i, sum + o.m * o.d, used); used.pop();
    }
  };
  rec(0, 0, []); return out;
}
const wayTxt = (w) => w.map((o) => `${o.m} kg på ${N(o.d)} m`).join(' + ');

let BM = null;
const HAVST = { n: 6, num: 2, learned: 'räkna med vridmoment (kraft · arm) och hävstångslagen, och använda dem för att balansera, lyfta och förutsäga när något tippar (FY.7-9.1.9, FY.7-9.1.10).',
  explore() {
    if (BM) return;
    BM = beamModel($('havst-model'));
    predictCard($('havst-predict'), [
      { q: '20 kg sitter 1 m till vänster. Var på höger sida ska 10 kg sitta för att gungbrädan ska väga jämnt?', options: ['2 m från mitten', '1 m från mitten', '0,5 m från mitten'],
        apply: () => BM.set([{ m: 20, d: -1 }, { m: 10, d: 2 }]),
        why: 'Hälften så tung vikt behöver dubbelt så lång arm: 200 N · 1 m = 100 N · 2 m = 200 N·m. Det är hävstångslagen: F₁ · a₁ = F₂ · a₂.' },
      { q: 'Vilken vrider mest: 5 kg längst ut (2,5 m) eller 10 kg på 1 m?', options: ['5 kg på 2,5 m', '10 kg på 1 m', 'Lika mycket'],
        apply: () => BM.set([{ m: 5, d: -2.5 }, { m: 10, d: 1 }]),
        why: 'Vridmoment = kraft · arm: 50 N · 2,5 m = 125 N·m mot 100 N · 1 m = 100 N·m. En lätt vikt långt ut kan vinna över en tung nära mitten.' },
      { q: 'Två vikter på 10 kg sitter 1 m och 2 m till höger. Kan en enda 20 kg-vikt på vänster sida balansera dem?', options: ['Ja, på 1,5 m', 'Nej, det går inte', 'Ja, på 3 m'],
        apply: () => BM.set([{ m: 10, d: 1 }, { m: 10, d: 2 }, { m: 20, d: -1.5 }]),
        why: 'Höger: 100 · 1 + 100 · 2 = 300 N·m. Vänster: 200 N · a = 300 N·m ger a = 1,5 m. Vridmomenten på en sida läggs ihop.' },
    ]);
  },
  make(level, S) {
    const kinds = { 1: ['place1', 'place1', 'moment', 'door'], 2: ['utm', 'unknownM', 'kofot', 'utm'], 3: ['utm3', 'planka', 'skottkarra'] }[level];
    const kind = fresh(S, kinds, (k) => 'h' + k); const t = { level };
    if (kind === 'place1') {
      let m1; let d1; let m2; let d2;
      do { m1 = pick([10, 20]); d1 = pick(PEGS); m2 = pick([5, 10, 20].filter((m) => m !== m1)); d2 = (m1 * d1) / m2; } while (!PEGS.includes(d2));
      t.hints = ['Vikten som är lättare/tyngre behöver en längre/kortare arm. Vilken?', 'Hävstångslagen: vänster kraft · arm = höger kraft · arm.', `${m1 * G10} N · ${N(d1)} m = ${N(m1 * G10 * d1)} N·m. Vilken arm ger ${m2 * G10} N samma vridmoment?`];
      t.why = `${m1 * G10} N · ${N(d1)} m = ${m2 * G10} N · ${N(d2)} m = ${N(m1 * G10 * d1)} N·m. ${m2 < m1 ? 'Lättare vikt – längre arm.' : 'Tyngre vikt – kortare arm.'}`;
      return beamTask(t, { q: `Dra ut ${m2} kg-vikten på höger sida så att gungbrädan väger jämnt.`, fixed: [{ m: m1, d: -d1 }], palette: [{ m: m2, count: 1 }], need: 1, sol: [{ m: m2, d: d2 }] });
    }
    if (kind === 'moment') {
      const F = pick([40, 60, 80, 120, 150]); const d = pick([0.2, 0.25, 0.3, 0.4]);
      t.hints = ['Vridmoment säger hur mycket en kraft vrider runt en punkt.', 'Vridmoment = kraft · arm (vinkelrätt avstånd till vridpunkten), med armen i meter. Enheten är N·m.', `${N(d * 100)} cm = ${N(d)} m. ${F} · ${N(d)} = ?`];
      t.why = `Vridmoment = F · a = ${F} N · ${N(d)} m = ${N(F * d)} N·m. En längre nyckel ger mer vridmoment för samma kraft.`;
      return numTask(t, { q: `Du drar med ${F} N i en skiftnyckel, ${N(d * 100)} cm från muttern. Hur stort vridmoment ger det? (Dra vinkelrätt mot skaftet.)`, answer: F * d, unit: 'N·m',
        wrongs: [[F / d, 'Du delade. Vridmoment = kraft · arm.'], [F * d * 100, 'Armen ska vara i meter, inte centimeter.']] });
    }
    if (kind === 'door') {
      t.hints = ['Vad är vridpunkten när en dörr öppnas?', 'Vridmoment = kraft · arm. Samma vridmoment behövs – vilken arm är längst?', 'Gångjärnen är vridpunkten.'];
      t.why = 'Gångjärnen är vridpunkten. Längst ifrån dem är armen längst, så samma vridmoment kräver minst kraft. Därför sitter handtaget där.';
      return choice(t, { q: 'Var är det lättast att trycka upp en tung dörr?', answers: ['Längst ut, vid handtaget', ['Nära gångjärnen', 'Där är armen kortast – det kräver störst kraft.'], ['Mitt på dörren', 'Bättre än vid gångjärnen, men armen är längre vid kanten.'], ['Det spelar ingen roll var', 'Vridmomentet beror på armen. Prova själv på en dörr!']] });
    }
    if (kind === 'utm' || kind === 'utm3') {
      const three = kind === 'utm3'; const palette = three ? [{ m: 5, count: 3 }, { m: 10, count: 3 }] : [{ m: 5, count: 2 }, { m: 10, count: 2 }, { m: 20, count: 1 }];
      let fixed; let target; let ways; let tries = 0;
      do {
        if (three) { // three weights from the palette make the target; the fixed side is one heavy weight
          const ws = [pick([5, 10]), pick([5, 10]), pick([5, 10])]; target = ws.reduce((a, m) => a + m * pick(PEGS), 0);
          const opts = []; for (const m of [15, 20, 25, 30, 40, 50]) for (const d of PEGS) if (Math.abs(m * d - target) < 1e-9) opts.push({ m, d: -d });
          fixed = opts.length ? [pick(opts)] : null;
        } else { const a = { m: pick([10, 20]), d: -pick(PEGS) }; const b = { m: pick([5, 10]), d: -pick(PEGS) }; fixed = a.d === b.d ? null : [a, b]; target = fixed ? -(a.m * a.d + b.m * b.d) : 0; }
        ways = fixed ? waysTo(target, palette, 3).filter((w) => !three || w.length === 3) : [];
      } while ((!fixed || ways.length < (three ? 2 : 3)) && ++tries < 400);
      t.tag = 'Utmaning – flera vägar';
      const tq = target * G10;
      t.hints = ['Räkna först ut hur mycket vänster sida vrider.', `Vänster sida: ${fixed.map((w) => `${w.m * G10} · ${N(-w.d)}`).join(' + ')} = ${N(tq)} N·m. Höger sida ska ge lika mycket.`, `Ett sätt att börja: ${wayTxt([ways[0][0]])} ger ${N(ways[0][0].m * G10 * ways[0][0].d)} N·m. Vad saknas?`];
      t.why = `Vänster vrider ${N(tq)} N·m, så höger ska vrida lika mycket. Det finns ${ways.length} sätt med vikterna${three ? ' (tre vikter)' : ''}, till exempel: ${ways.slice(0, 3).map(wayTxt).join('; ')}.`;
      return beamTask(t, { q: three ? 'Balansera gungbrädan med <b>exakt tre</b> vikter på höger sida. Det finns flera lösningar – hitta en.' : 'Balansera gungbrädan med vikterna på höger sida. Det finns flera sätt – hitta ett.', fixed, palette, need: three ? 3 : 0, others: ways });
    }
    if (kind === 'unknownM') {
      let m1; let d1; let d2; let m2;
      do { m1 = pick([20, 30, 40, 60]); d1 = pick([1, 1.5, 2]); d2 = pick([0.5, 1, 1.5, 2, 2.5, 3].filter((d) => d !== d1)); m2 = (m1 * d1) / d2; } while (!Number.isInteger(m2));
      t.hints = ['Gungbrädan väger jämnt: vridmomenten är lika stora.', 'm₁ · a₁ = m₂ · a₂ (g tar ut sig själv – det står på båda sidor).', `${m1} · ${N(d1)} = m · ${N(d2)}. Dela med ${N(d2)}.`];
      t.why = `${m1} kg · ${N(d1)} m = ${N(m1 * d1)} kg·m. ${N(m1 * d1)} / ${N(d2)} = ${m2} kg. ${d2 > d1 ? 'Längre arm – mindre massa behövs.' : 'Kortare arm – större massa behövs.'}`;
      const who = d2 > d1 ? 'lillebror' : 'storebror';
      return numTask(t, { q: `Ada (${m1} kg) sitter ${N(d1)} m från mitten på en gungbräda. Hennes ${who} sitter ${N(d2)} m från mitten på andra sidan, och gungbrädan väger jämnt. Hur mycket väger ${who}?`,
        answer: m2, unit: 'kg', wrongs: [[(m1 * d2) / d1, 'Du vände på förhållandet. Den som sitter längre ut ska väga mindre.'], [m1, 'Lika tunga väger bara jämnt på lika långa armar.']] });
    }
    if (kind === 'kofot') {
      const [F, a1, a2] = pick([[200, 1.2, 0.3], [150, 1.5, 0.3], [100, 1.2, 0.2], [250, 1, 0.25], [300, 1.6, 0.4]]); const out = (F * a1) / a2;
      t.hints = ['En spett är en hävstång. Var är vridpunkten?', 'Hävstångslagen: din kraft · din arm = kraften på stenen · stenens arm.', `${F} · ${N(a1)} = F · ${N(a2)}`];
      t.why = `${F} N · ${N(a1)} m = ${N(F * a1)} N·m. Stenens arm är ${N(a2)} m: ${N(F * a1)} / ${N(a2)} = ${N(out)} N. Armen är ${N(a1 / a2)} gånger längre, så kraften blir ${N(a1 / a2)} gånger större.`;
      return numTask(t, { q: `Du bänder upp en sten med ett spett. Du trycker med ${F} N ${N(a1)} m från stödpunkten, och stenen ligger ${N(a2 * 100)} cm från stödpunkten på andra sidan. Hur stor kraft får stenen?`, answer: out, unit: 'N',
        pre: levSVG(a1, a2), wrongs: [[(F * a2) / a1, 'Du vände på förhållandet. Den långa armen är din – då blir kraften på stenen större än din.'], [F * a1 * a2, 'Ställ upp lagen: F₁ · a₁ = F₂ · a₂ och lös ut F₂.']] });
    }
    if (kind === 'planka') {
      const [L, a] = pick([[4, 1], [6, 1], [4, 0.5], [6, 2], [3, 0.5]]); const mp = pick([20, 30, 40]); const M = (mp * (L / 2 - a)) / a;
      t.hints = ['Plankans egen tyngd verkar som om all massa satt i dess mitt (tyngdpunkten).', `Stödet är vridpunkten. Plankans mitt ligger ${N(L / 2 - a)} m från stödet, på långa sidan. Lådan sitter ${N(a)} m ut på den korta.`, `${mp} · ${N(L / 2 - a)} = M · ${N(a)}`];
      t.why = `Tyngdpunkten är ${N(L / 2)} m från änden, alltså ${N(L / 2 - a)} m från stödet. Balans: ${mp} kg · ${N(L / 2 - a)} m = M · ${N(a)} m ger M = ${N(M)} kg. En tyngre låda tippar plankan.`;
      return numTask(t, { q: `En planka är ${L} m lång och väger ${mp} kg. Den ligger på en bock ${N(a)} m från ena änden. Hur tung låda kan stå längst ut på den korta änden innan plankan tippar?`, answer: M, unit: 'kg',
        pre: plankSVG(L, a), wrongs: [[mp, 'Det stämmer bara om plankans mitt och lådan är lika långt från stödet.'], [(mp * a) / (L / 2 - a), 'Du vände på förhållandet. Mät avstånden från stödet: lådan och plankans mitt.'], [(mp * (L - a)) / a, 'Plankans tyngd verkar i dess mitt, inte i den bortre änden.']] });
    }
    // skottkarra
    const [m, d1, d2] = pick([[60, 0.4, 1.2], [90, 0.4, 1.2], [120, 0.4, 1.2], [60, 0.3, 1.2], [100, 0.3, 1.5], [80, 0.5, 1.6]]); const F = (m * G10 * d1) / d2;
    t.hints = ['En skottkärra är en hävstång. Var är vridpunkten?', 'Hjulets axel är vridpunkten. Lastens vridmoment = ditt vridmoment.', `${m * G10} N · ${N(d1)} m = F · ${N(d2)} m`];
    t.why = `Axeln är vridpunkten. Lasten: ${m * G10} N · ${N(d1)} m = ${N(m * G10 * d1)} N·m. Du lyfter ${N(d2)} m från axeln: ${N(m * G10 * d1)} / ${N(d2)} = ${N(F)} N – mindre än tyngden ${m * G10} N.`;
    return numTask(t, { q: `I en skottkärra ligger ${m} kg jord, ${N(d1 * 100)} cm från hjulets axel. Du lyfter i handtagen ${N(d2)} m från axeln. Hur stor kraft behövs för att lyfta? Räkna med g ≈ 10 N/kg och bortse från kärrans vikt.`, answer: F, unit: 'N',
      pre: barrowSVG(d1, d2), wrongs: [[m * G10, 'Det är hela tyngden. Hjulet bär en del – handtagen har längre arm.'], [m * d1 / d2, 'Det är i kg. Kraften ska vara i newton: gånger 10.'], [(m * G10 * d2) / d1, 'Du vände på förhållandet. Handtagen har den långa armen.']] });
  } };

function beamTask(t, { q, fixed, palette, need, others, sol }) {
  t.checkLabel = 'Kontrollera'; t.sol = sol || others[0];
  t.render = (h) => { h.insertAdjacentHTML('beforeend', `<p class="question">${q}</p><p class="small-note">Dra en vikt till en plats – eller tryck på vikten och sedan på platsen. Tryck på en utlagd vikt för att ta bort den.</p>`); t.bm = beamModel(h, { fixed, palette }); };
  t.check = () => {
    const ws = t.bm.placed; if (!ws.length) return { msg: 'Lägg ut minst en vikt först.' };
    if (ws.some((w) => w.d < 0)) return { msg: 'Lägg vikterna på höger sida.' };
    if (need && ws.length !== need) return { msg: `Använd exakt ${need} ${need === 1 ? 'vikt' : 'vikter'} (nu ${ws.length}).` };
    const { L, R } = t.bm.torque();
    if (Math.abs(L - R) < 1e-9) {
      if (others) { const mine = ws.map((w) => `${w.m}@${w.d}`).sort().join(); const rest = others.filter((o) => o.map((w) => `${w.m}@${w.d}`).sort().join() !== mine); return { ok: true, msg: `Din lösning: ${wayTxt(ws)}.${rest.length ? ` Andra sätt: ${rest.slice(0, 2).map(wayTxt).join('; ')}.` : ''}` }; }
      return { ok: true };
    }
    return { ok: false, msg: `Vänster vrider ${N(L)} N·m och höger ${N(R)} N·m – ${R > L ? 'höger' : 'vänster'} går ned. ${R > L ? 'Minska' : 'Öka'} vridmomentet på höger sida: flytta ${R > L ? 'in' : 'ut'} eller byt vikt.` };
  };
  t.done = () => t.bm.lock();
  return t;
}

function levSVG(a1, a2) {
  const k = 300 / (a1 + a2); const px = 50 + a2 * k; const tilt = -6;
  return `<svg class="msvg small-svg" viewBox="0 0 400 140" role="img" aria-label="Ett spett som bänder upp en sten">
    <rect x="0" y="118" width="400" height="22" fill="#dfe8ec"/><path d="M14 118 Q16 78 48 74 Q80 72 86 118 Z" fill="#8f9aa4"/>
    <polygon points="${px},104 ${px - 16},118 ${px + 16},118" fill="#5b6b78"/>
    <g transform="rotate(${tilt} ${px} 104)"><rect x="40" y="99" width="330" height="7" rx="3" fill="#4f5d6a"/></g>
    ${arrow(352, 40, 352, 76, C.push, 5, '')}<text x="352" y="32" text-anchor="middle" class="svg-small">du trycker</text>
    <text x="${(50 + px) / 2}" y="136" text-anchor="middle" class="svg-small">${N(a2)} m</text><text x="${(px + 360) / 2}" y="136" text-anchor="middle" class="svg-small">${N(a1)} m</text></svg>`;
}
function plankSVG(L, a) {
  const k = 340 / L; const x0 = 30; const sx = x0 + (L - a) * k; const mid = x0 + (L / 2) * k;
  return `<svg class="msvg small-svg" viewBox="0 0 400 130" role="img" aria-label="En planka på en bock">
    <rect x="0" y="112" width="400" height="18" fill="#dfe8ec"/><polygon points="${sx},70 ${sx - 18},112 ${sx + 18},112" fill="#5b6b78"/>
    <rect x="${x0}" y="60" width="340" height="10" rx="3" fill="#c49058"/>
    <rect x="${x0 + 340 - 30}" y="30" width="30" height="30" rx="3" fill="#1f6fb2"/><text x="${x0 + 325}" y="50" text-anchor="middle" class="svg-w">?</text>
    <circle cx="${mid}" cy="65" r="5" fill="#2c7a4b"/>${arrow(mid, 70, mid, 104, C.grav, 4, '')}<text x="${mid}" y="24" text-anchor="middle" class="svg-small">tyngdpunkt</text><line x1="${mid}" y1="28" x2="${mid}" y2="58" stroke="#2c7a4b" stroke-dasharray="3 3"/>
    <text x="${(x0 + 340 + sx) / 2}" y="92" text-anchor="middle" class="svg-small">${N(a)} m</text><text x="${(x0 + sx) / 2}" y="92" text-anchor="middle" class="svg-small">${N(L - a)} m</text></svg>`;
}
function barrowSVG(d1, d2) {
  const k = 300 / d2; const ax = 50; const lx = ax + d1 * k; const hx = ax + d2 * k;
  return `<svg class="msvg small-svg" viewBox="0 0 400 130" role="img" aria-label="En skottkärra">
    <rect x="0" y="116" width="400" height="14" fill="#dfe8ec"/><circle cx="${ax}" cy="96" r="20" fill="#33414d"/><circle cx="${ax}" cy="96" r="5" fill="#fff"/>
    <line x1="${ax}" y1="90" x2="${hx}" y2="64" stroke="#4f5d6a" stroke-width="6" stroke-linecap="round"/>
    <path d="M${ax + 10} 86 L${lx + 60} 72 L${lx + 50} 40 L${ax + 6} 52 Z" fill="#c4501f" opacity=".9"/><circle cx="${lx}" cy="62" r="5" fill="#2c7a4b"/>
    ${arrow(hx, 60, hx, 24, C.push, 5, '')}<text x="${hx - 6}" y="18" text-anchor="end" class="svg-small">du lyfter</text>
    <text x="${(ax + lx) / 2}" y="112" text-anchor="middle" class="svg-small">${N(d1)} m</text><text x="${(ax + hx) / 2 + 40}" y="100" text-anchor="middle" class="svg-small">${N(d2)} m till handtagen</text></svg>`;
}
