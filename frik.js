'use strict';
/* ---------- Station 4: Friktion och bromssträcka ---------- */
const SURF = [
  { name: 'Is', ms: 0.1, mk: 0.05, col: '#cfe6f3' },
  { name: 'Trä', ms: 0.5, mk: 0.3, col: '#d9b98a' },
  { name: 'Gummi', ms: 1.0, mk: 0.8, col: '#7d8a94' },
];
const ROAD = [{ name: 'Torr asfalt', mu: 0.8 }, { name: 'Våt asfalt', mu: 0.5 }, { name: 'Is', mu: 0.1 }];
const kmh = (v) => v / 3.6;

function blockSVG({ m, pull, fr, sliding, surf, tall, x = 0, label = true }) {
  const w = tall ? 46 : 92; const h = tall ? 92 : 46; const base = 150; const bx = ((((150 + x * 30) % 470) + 470) % 470) - 70;
  let s = `<svg class="msvg" viewBox="0 0 400 190" role="img" aria-label="En låda som dras med en dynamometer">`;
  s += `<rect x="0" y="${base}" width="400" height="40" fill="${surf.col}"/><line x1="0" y1="${base}" x2="400" y2="${base}" stroke="#5b6b78" stroke-width="2"/>`;
  s += `<rect x="${bx}" y="${base - h}" width="${w}" height="${h}" rx="5" fill="#c49058" stroke="#7a5420" stroke-width="3"/>`;
  s += `<text x="${bx + w / 2}" y="${base - h / 2 + 6}" text-anchor="middle" class="svg-lbl" fill="#4a2e0c">${m} kg</text>`;
  // the spring scale: a hook, a spring that stretches with the pull, a handle
  const sy = base - Math.min(h, 46) / 2; const sx = bx + w; const len = 44 + pull * 0.35; let coil = `M${sx} ${sy}`;
  for (let i = 1; i <= 10; i++) coil += ` L${sx + (len * i) / 10} ${sy + (i % 2 ? -7 : 7)}`;
  s += `<path d="${coil} L${sx + len + 6} ${sy}" fill="none" stroke="#33414d" stroke-width="2.5"/><rect x="${sx + len + 6}" y="${sy - 12}" width="54" height="24" rx="6" fill="#1f6fb2"/><text x="${sx + len + 33}" y="${sy + 6}" text-anchor="middle" class="svg-w">${N(pull)} N</text>`;
  if (label) {
    s += arrow(bx + w / 2, base - h - 14, bx + w / 2 + Math.min(150, pull * 0.8), base - h - 14, C.push, 5, pull ? `drag ${N(pull)} N` : '');
    s += arrow(bx + w / 2, base + 16, bx + w / 2 - Math.min(150, fr * 0.8), base + 16, C.fric, 5, fr ? `friktion ${N(fr)} N` : '', true);
    s += `<text x="8" y="22" class="svg-small" fill="#33414d">${sliding ? 'glider' : 'ligger still'}</text>`;
  }
  return s + '</svg>';
}
function roadSVG(v, mu) {
  const vs = kmh(v); const r = vs; const b = vs * vs / (2 * mu * G10); const tot = r + b; const step = tot > 400 ? 100 : tot > 160 ? 50 : tot > 60 ? 20 : 10; const max = Math.ceil(tot / step) * step || 10; const k = 330 / max;
  let s = `<svg class="msvg" viewBox="0 0 400 170" role="img" aria-label="Stoppsträcka för en bil">`;
  s += '<rect x="0" y="60" width="400" height="60" fill="#5b6b78"/>';
  for (let x = 0; x < 400; x += 30) s += `<rect x="${x}" y="88" width="16" height="4" fill="#fff"/>`;
  s += `<rect x="40" y="124" width="${r * k}" height="14" fill="#1f6fb2"/><rect x="${40 + r * k}" y="124" width="${b * k}" height="14" fill="#c4501f"/>`;
  for (let d = 0; d <= max; d += step) s += `<line x1="${40 + d * k}" y1="140" x2="${40 + d * k}" y2="146" stroke="#33414d"/><text x="${40 + d * k}" y="160" text-anchor="middle" class="svg-small">${d}</text>`;
  s += `<text x="${Math.min(398, 40 + tot * k + 4)}" y="${tot * k > 290 ? 116 : 135}" text-anchor="${tot * k > 290 ? 'end' : 'start'}" class="svg-small" fill="#fff">${tot * k > 290 ? N(tot, 0) + ' m' : ''}</text>`;
  s += `<g transform="translate(${40 + tot * k - 44} 66)"><rect x="0" y="6" width="44" height="18" rx="5" fill="#e0663a"/><rect x="8" y="0" width="24" height="10" rx="3" fill="#e0663a"/><circle cx="10" cy="25" r="5" fill="#222"/><circle cx="34" cy="25" r="5" fill="#222"/></g>`;
  s += '<line x1="40" y1="40" x2="40" y2="124" stroke="#fff" stroke-dasharray="4 3"/><text x="44" y="34" class="svg-small" fill="#33414d">faran syns här</text>';
  return s + `<text x="396" y="34" text-anchor="end" class="svg-small" fill="#33414d">meter</text></svg>`;
}

function frikModel(host) {
  const st = { tab: 0, s: 1, m: 10, pull: 20, tall: false, v: 0, x: 0, kmh: 50, road: 0 }; let raf = 0; let last = 0;
  const card = el('div', 'card model-card'); host.append(card);
  const tabs = segs(card, ['📦 Dra lådan', '🚗 Bromssträcka'], 0, (k) => { st.tab = k; if (k) stopRun(); draw(); }, 'Välj modell');
  const svgBox = el('div', 'stage-svg'); const ro = el('p', 'readout2'); ro.setAttribute('aria-live', 'polite'); const A = el('div', 'sliders'); const B = el('div', 'sliders');
  card.append(svgBox, ro, A, B);
  const ss = segs(A, SURF.map((x) => x.name), st.s, (k) => { st.s = k; st.v = 0; draw(); }, 'Underlag');
  const or = segs(A, ['Liggande', 'På högkant'], 0, (k) => { st.tall = k === 1; draw(); }, 'Hur lådan står');
  const sm = slider(A, { label: 'Massa', min: 2, max: 20, step: 1, value: st.m, show: (v) => `${v} kg`, onInput: (v) => { st.m = v; kick(); } });
  const sp = slider(A, { label: 'Dragkraft', min: 0, max: 200, step: 2, value: st.pull, show: (v) => `${v} N`, onInput: (v) => { st.pull = v; kick(); } });
  const rs = segs(B, ROAD.map((x) => x.name), 0, (k) => { st.road = k; draw(); }, 'Väglag');
  const sv = slider(B, { label: 'Fart', min: 30, max: 130, step: 10, value: st.kmh, show: (v) => `${v} km/h`, onInput: (v) => { st.kmh = v; draw(); } });
  const phys = () => { const S = SURF[st.s]; const Nn = st.m * G10; const max = S.ms * Nn; const fk = S.mk * Nn; const sliding = st.v > 1e-6 || st.pull > max + 1e-9; return { S, Nn, max, fk, sliding, fr: sliding ? fk : st.pull }; };
  function draw() {
    A.hidden = st.tab !== 0; B.hidden = st.tab !== 1;
    if (st.tab === 0) {
      const p = phys();
      svgBox.innerHTML = blockSVG({ m: st.m, pull: st.pull, fr: p.fr, sliding: p.sliding, surf: p.S, tall: st.tall, x: st.x });
      ro.innerHTML = `Normalkraft N = ${st.m} · 10 = <b>${p.Nn} N</b> · största vilofriktion μ<sub>vila</sub> · N = ${N(p.S.ms)} · ${p.Nn} = <b>${N(p.max)} N</b><br>`
        + (p.sliding ? `Glider: friktionen är μ<sub>glid</sub> · N = ${N(p.S.mk)} · ${p.Nn} = <b>${N(p.fk)} N</b> · resulterande kraft ${N(st.pull - p.fk)} N ${st.pull > p.fk + 1e-9 ? '– farten ökar' : st.pull < p.fk - 1e-9 ? '– farten minskar' : '– konstant fart'}`
          : `Ligger still: friktionen är lika stor som draget, <b>${N(st.pull)} N</b>`);
    } else {
      const R = ROAD[st.road]; const v = kmh(st.kmh); const b = v * v / (2 * R.mu * G10);
      svgBox.innerHTML = roadSVG(st.kmh, R.mu);
      ro.innerHTML = `<span class="key k1"></span> Reaktionssträcka: ${N(v, 1)} m/s · 1 s = <b>${N(v, 0)} m</b> · <span class="key k2"></span> Bromssträcka: v²/(2 · μ · g) = ${N(v * v, 0)}/(2 · ${N(R.mu)} · 10) = <b>${N(b, 1)} m</b><br>Stoppsträcka: <b>${N(v + b, 1)} m</b> (reaktionstid 1 s, μ = ${N(R.mu)})`;
    }
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; const p = phys();
    if (p.sliding) { st.v = Math.max(0, st.v + ((st.pull - p.fk) / st.m) * dt); st.v = Math.min(st.v, 8); st.x += st.v * dt; }
    draw(); if (st.v > 1e-6 && st.tab === 0) raf = requestAnimationFrame(tick); else { st.v = 0; raf = 0; draw(); }
  }
  function kick() { const p = phys(); if (p.sliding && !raf) { st.v = Math.max(st.v, 1e-3); last = performance.now(); raf = requestAnimationFrame(tick); } draw(); }
  function stopRun() { cancelAnimationFrame(raf); raf = 0; st.v = 0; }
  draw();
  return { set(o) { stopRun(); Object.assign(st, o); tabs.set(st.tab); ss.set(st.s); or.set(st.tall ? 1 : 0); sm.value = st.m; sp.value = st.pull; rs.set(st.road); sv.value = st.kmh; kick(); }, stop: stopRun };
}

let FM = null;
const FRIK = { n: 6, num: 4, learned: 'förklara vilofriktion och glidfriktion, räkna med F = μ · N och använda att bromssträckan växer med farten i kvadrat – en fråga om trafiksäkerhet (FY.7-9.1.9).',
  explore() {
    if (FM) return;
    FM = frikModel($('frik-model'));
    predictCard($('frik-predict'), [
      { q: 'En låda på 10 kg ligger på ett trägolv. Du drar med 20 N men den rör sig inte. Hur stor är friktionskraften just då?', options: ['20 N – lika stor som draget', '0 N – lådan rör sig ju inte', '50 N – den största vilofriktionen'],
        apply: () => FM.set({ tab: 0, s: 1, m: 10, pull: 20, tall: false, x: 0 }),
        why: 'Lådan står still, så den resulterande kraften är 0: friktionen är exakt lika stor som draget. Vilofriktionen ”anpassar sig” upp till sitt största värde (här 50 N). Dra över 50 N så släpper den.' },
      { q: 'Du ställer lådan på högkant så att den har mindre yta mot golvet. Glider den lättare?', options: ['Nej, friktionen blir ungefär lika stor', 'Ja, mindre yta ger mindre friktion', 'Nej, den glider sämre – trycket blir större'],
        apply: () => FM.set({ tab: 0, s: 1, m: 10, pull: 52, tall: true, x: 0 }),
        why: 'Friktionen beror (nästan) bara på hur hårt ytorna pressas mot varandra och vilka material det är – inte på hur stor ytan är. Mindre yta ger större tryck, och det tar ut varandra. Prova liggande och på högkant med 52 N.' },
      { q: 'En bil bromsar från 100 km/h i stället för 50 km/h. Hur mycket längre blir bromssträckan?', options: ['4 gånger längre', '2 gånger längre', 'Lika lång – bromsarna är desamma'],
        apply: () => FM.set({ tab: 1, kmh: 100, road: 0 }),
        why: 'Bromssträckan växer med farten i kvadrat: dubbla farten ger 2² = 4 gånger längre bromssträcka (12 m blir 48 m). Rörelseenergin är 4 gånger större och ska bromsas bort. Sätt farten till 50 och jämför.' },
    ]);
  },
  leave() { FM?.stop(); },
  make(level, S) {
    const kinds = { 1: ['konst', 'stilla', 'yta', 'react'], 2: ['muN', 'react2', 'double', 'setPull'], 3: ['brake4', 'stop', 'static', 'ice'] }[level];
    const kind = fresh(S, kinds, (k) => 'f' + k); const t = { level };
    if (kind === 'konst') {
      const F = pick([12, 18, 24, 35, 42]);
      t.hints = ['Konstant fart – vad säger det om den resulterande kraften?', 'Resulterande kraft 0: draget framåt är lika stort som friktionen bakåt.', `Dynamometern visar draget: ${F} N.`];
      t.why = `Konstant fart betyder att krafterna tar ut varandra: friktionen är lika stor som draget, ${F} N. Så mäter man friktion med en dynamometer.`;
      return numTask(t, { q: `Du drar en låda längs golvet med <b>konstant fart</b>, och dynamometern visar ${F} N. Hur stor är friktionskraften?`, answer: F, unit: 'N', pre: blockSVG({ m: 5, pull: F, fr: F, sliding: true, surf: SURF[1], tall: false, label: false }),
        wrongs: [[0, 'Lådan rör sig – då finns det friktion. Den tar ut draget.']] });
    }
    if (kind === 'stilla') {
      t.hints = ['Lådan ligger still. Vad är den resulterande kraften?', 'Resulterande kraft 0 ⇒ friktionen är lika stor som draget.', 'Vilofriktionen är bara så stor som den behöver vara – upp till ett största värde.'];
      t.why = 'Lådan står still, så friktionen tar exakt ut draget: 15 N. Vilofriktionen kan bli högst 40 N här – drar du hårdare än så börjar lådan glida.';
      return choice(t, { q: 'En låda kräver 40 N för att börja glida. Du drar med 15 N och den ligger still. Hur stor är friktionen?', answers: ['15 N', ['40 N', '40 N är den största vilofriktionen. Med 40 N bakåt och 15 N framåt skulle lådan röra sig bakåt – det gör den inte.'], ['0 N', 'Utan friktion skulle 15 N få lådan att röra sig.'], ['25 N', '40 − 15 räknar ut hur mycket som saknas, inte friktionen.']] });
    }
    if (kind === 'yta') {
      t.hints = ['Vad pressar ytorna mot varandra?', 'Friktionen beror på materialen och på normalkraften (hur hårt ytorna pressas ihop).', 'Vilket alternativ ändrar normalkraften?'];
      t.why = 'Friktionen är ungefär F = μ · N: den beror på materialen (μ) och på normalkraften N. En tyngre låda pressas hårdare mot golvet. Ytans storlek spelar nästan ingen roll.';
      return choice(t, { q: 'Vad gör att det krävs större kraft för att dra en låda med konstant fart?', answers: ['Att lägga något tungt i lådan', ['Att vända lådan så att en större sida ligger mot golvet', 'Större yta ger mindre tryck – friktionen blir nästan densamma.'], ['Att dra lite fortare (men fortfarande med konstant fart)', 'Glidfriktionen beror nästan inte på farten.'], ['Att dra med en längre lina', 'Linan ändrar inte hur hårt lådan pressas mot golvet.']] });
    }
    if (kind === 'react') {
      const v = pick([10, 15, 20, 25]); const rt = pick([1, 2]);
      t.hints = ['Under reaktionstiden har föraren inte hunnit bromsa. Hur rör sig bilen då?', 'Med oförändrad fart: sträcka = fart · tid.', `${v} · ${rt} = ?`];
      t.why = `Under reaktionstiden kör bilen med samma fart: ${v} m/s · ${rt} s = ${v * rt} m – innan bromsningen ens har börjat.${rt === 2 ? ' Med mobilen i handen kan reaktionstiden bli så lång.' : ''}`;
      return numTask(t, { q: `En bil kör ${v} m/s. Föraren behöver ${rt} s för att reagera och trampa på bromsen. Hur långt kör bilen innan den börjar bromsa?`, answer: v * rt, unit: 'm',
        wrongs: [[v / rt, 'Sträcka = fart · tid.']] });
    }
    if (kind === 'muN') {
      const mu = pick([0.2, 0.3, 0.4, 0.5]); const m = pick([10, 20, 25, 40]);
      t.hints = ['Friktionen beror på materialen och på normalkraften.', 'F = μ · N, och N = m · g när lådan står på ett vågrätt golv.', `N = ${m} · 10 = ${m * 10} N. F = ${N(mu)} · ${m * 10}.`];
      t.why = `N = m · g = ${m * 10} N. F = μ · N = ${N(mu)} · ${m * 10} = ${N(mu * m * 10)} N.`;
      return numTask(t, { q: `En låda på ${m} kg glider på ett golv. Friktionstalet (glidfriktion) är μ = ${N(mu)}. Hur stor är friktionskraften? (g ≈ 10 N/kg)`, answer: mu * m * 10, unit: 'N',
        wrongs: [[mu * m, 'Det blev i kg. Normalkraften är m · g = ' + m * 10 + ' N.'], [m * 10, 'Det är normalkraften. Friktionen är μ gånger den.']] });
    }
    if (kind === 'react2') {
      const v = pick([36, 54, 72, 90, 108]); const rt = 1.5; const d = kmh(v) * rt;
      t.hints = ['Två steg: gör om farten till m/s, sedan sträcka = fart · tid.', 'km/h → m/s: dela med 3,6 (1 km/h = 1 000 m / 3 600 s).', `${v} / 3,6 = ${N(kmh(v))} m/s. Gånger ${N(rt)} s.`];
      t.why = `${v} km/h = ${v} / 3,6 = ${N(kmh(v))} m/s. Under ${N(rt)} s: ${N(kmh(v))} · ${N(rt)} = ${N(d)} m.`;
      return numTask(t, { q: `En trött förare har reaktionstiden ${N(rt)} s. Bilen kör ${v} km/h. Hur långt hinner bilen innan bromsningen börjar?`, answer: d, unit: 'm',
        wrongs: [[v * rt, 'Farten är i km/h. Gör om den till m/s först (dela med 3,6).'], [kmh(v), 'Det är sträckan på 1 s. Reaktionstiden är ' + N(rt) + ' s.']] });
    }
    if (kind === 'double') {
      const F = pick([18, 24, 30, 45]);
      t.hints = ['Vad händer med normalkraften när du lägger en likadan låda ovanpå?', 'Friktionen är proportionell mot normalkraften: dubbla N ger dubbla F.', `${F} · 2 = ?`];
      t.why = `Normalkraften fördubblas, och då fördubblas friktionen: 2 · ${F} = ${2 * F} N. För konstant fart ska draget vara lika stort.`;
      return numTask(t, { q: `Det krävs ${F} N för att dra en låda med konstant fart. Du ställer en likadan låda ovanpå. Hur stor kraft krävs nu för konstant fart?`, answer: 2 * F, unit: 'N',
        wrongs: [[F, 'Den översta lådan pressar ner den undre hårdare – friktionen ökar.'], [4 * F, 'Normalkraften fördubblas – inte mer.']] });
    }
    if (kind === 'setPull') {
      const m = pick([10, 20, 25, 30]); const mu = pick([0.2, 0.3, 0.4, 0.6]); const need = Math.round(mu * m * 10);
      const surf = { name: '', col: '#e3d3b4' };
      t.hints = ['Konstant fart – vilka krafter ska ta ut varandra?', 'Draget = glidfriktionen = μ · m · g.', `${N(mu)} · ${m} · 10 = ?`];
      t.why = `Glidfriktionen är μ · m · g = ${N(mu)} · ${m} · 10 = ${N(need)} N. Lika stort drag ger resulterande kraft 0 och konstant fart.`;
      t.checkLabel = 'Kontrollera';
      t.render = (h) => {
        h.insertAdjacentHTML('beforeend', `<p class="question">Lådan (${m} kg) glider redan. Friktionstalet är μ = ${N(mu)}. Ställ in dragkraften så att den glider med <b>konstant fart</b>.</p><div class="stage-svg"></div>`);
        const box = h.querySelector('.stage-svg'); const draw = (v) => { box.innerHTML = blockSVG({ m, pull: v, fr: 0, sliding: true, surf, tall: false }); };
        t.sl = slider(h, { label: 'Dragkraft', min: 0, max: 200, step: 5, value: 0, show: (v) => `${v} N`, onInput: draw }); draw(0);
      };
      t.check = () => { const v = t.sl.value; if (Math.abs(v - need) < 1e-6) return { ok: true }; return { ok: false, msg: `Med ${v} N ${v > need ? 'ökar' : 'minskar'} farten, för friktionen är inte ${v} N.` }; };
      t.done = () => t.sl.lock();
      return t;
    }
    if (kind === 'brake4') {
      const [v1, s1, v2] = pick([[50, 12, 100], [40, 8, 80], [30, 4, 90], [60, 18, 30], [50, 12, 150]]); const k = v2 / v1; const s2 = s1 * k * k;
      t.hints = ['Rörelseenergin ska bromsas bort. Hur beror den på farten?', 'Ek = mv²/2: bromssträckan växer med farten i kvadrat.', `Farten blir ${N(k)} gånger ${k > 1 ? 'större' : 'så stor'}. Bromssträckan: ${N(k)}² = ${N(k * k)} gånger.`];
      t.why = `Farten ändras ${N(k)} gånger, och bromssträckan med ${N(k)}² = ${N(k * k)}: ${s1} · ${N(k * k)} = ${N(s2)} m. Därför betyder lite högre fart mycket längre bromssträcka.`;
      return numTask(t, { q: `På torr asfalt är bromssträckan ${s1} m från ${v1} km/h. Hur lång blir bromssträckan från ${v2} km/h på samma väg?`, answer: s2, unit: 'm',
        wrongs: [[s1 * k, `Det vore rätt om sträckan växte i samma takt som farten. Men rörelseenergin växer med farten i kvadrat: ${N(k)}² gånger.`]] });
    }
    if (kind === 'stop') {
      const [v, mu] = pick([[20, 0.8], [20, 0.5], [30, 0.5], [10, 0.1], [25, 0.5], [30, 0.8]]); const r = v; const b = v * v / (2 * mu * G10);
      t.hints = ['Stoppsträckan = reaktionssträckan + bromssträckan.', `Reaktion: ${v} m/s · 1 s. Bromsning: s = v² / (2 · μ · g).`, `${v}² / (2 · ${N(mu)} · 10) = ${v * v} / ${N(2 * mu * 10)}`];
      t.why = `Reaktionssträcka ${v} · 1 = ${v} m. Bromssträcka ${v * v} / (2 · ${N(mu)} · 10) = ${N(b)} m. Stoppsträcka ${N(r + b)} m.`;
      return numTask(t, { q: `En bil kör ${v} m/s (${N(v * 3.6)} km/h). Föraren reagerar på 1 s, och bromssträckan är s = v²/(2 · μ · g) med μ = ${N(mu)} och g = 10 N/kg. Hur lång är hela stoppsträckan?`, answer: r + b, unit: 'm',
        wrongs: [[b, 'Det är bara bromssträckan. Under reaktionstiden kör bilen ' + v + ' m till.'], [r + v / (2 * mu * G10), 'Farten ska stå i kvadrat: v².']] });
    }
    if (kind === 'static') {
      t.hints = ['Hur stor kraft behövs för att lådan ska <i>börja</i> glida?', 'Vilofriktionen kan bli högst 60 N. Är 50 N tillräckligt?', 'Ligger den still blir friktionen lika stor som draget.'];
      t.why = 'Vilofriktionen kan bli upp till 60 N, så 50 N räcker inte för att få lådan att börja glida. Den ligger still och friktionen är 50 N. Glidfriktionen (40 N) gäller först när lådan redan glider.';
      return choice(t, { q: 'Det krävs 60 N för att få en låda att börja glida, men bara 40 N för att hålla den i rörelse. Lådan står still och du drar med 50 N. Vad händer?', answers: ['Den ligger still, och friktionen är 50 N', ['Den glider och ökar farten, eftersom 50 N är mer än 40 N', '40 N gäller för en låda som redan glider. Från stillastående krävs 60 N.'], ['Den ligger still, och friktionen är 60 N', 'Då skulle friktionen vara större än draget och dra lådan bakåt.'], ['Den glider med konstant fart', 'Den kommer aldrig igång: 50 N är mindre än 60 N.']] });
    }
    // ice
    const [s1, mu1, mu2] = pick([[25, 0.8, 0.1], [40, 0.5, 0.1], [24, 0.8, 0.2], [20, 0.8, 0.4]]); const s2 = s1 * mu1 / mu2;
    t.hints = ['Friktionen är det som bromsar. Hur mycket mindre är den?', 'Bromssträckan s = v²/(2 · μ · g): halva μ ger dubbla sträckan.', `μ blir ${N(mu1 / mu2)} gånger mindre. Bromssträckan blir ${N(mu1 / mu2)} gånger längre.`];
    t.why = `Friktionskraften blir ${N(mu1 / mu2)} gånger mindre, så det tar ${N(mu1 / mu2)} gånger längre sträcka att bromsa bort samma rörelseenergi: ${s1} · ${N(mu1 / mu2)} = ${N(s2)} m.`;
    return numTask(t, { q: `På ett underlag med μ = ${N(mu1)} är bromssträckan ${s1} m. Hur lång blir den från samma fart när μ = ${N(mu2)}?`, answer: s2, unit: 'm',
      wrongs: [[s1 * mu2 / mu1, 'Mindre friktion ger <i>längre</i> bromssträcka, inte kortare.'], [s1 * (mu1 / mu2) ** 2, 'Det är farten som står i kvadrat – inte μ.']] });
  } };
