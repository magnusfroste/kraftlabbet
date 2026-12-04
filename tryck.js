'use strict';
/* ---------- Station 3: Tryck – pressure on snow and under water ---------- */
const SHOES = [
  { name: 'Kängor', each: 200, n: 2, foot: 34 },
  { name: 'Snöskor', each: 1000, n: 2, foot: 74 },
  { name: 'Skidor', each: 1500, n: 2, foot: 170 },
  { name: 'Klackar', each: 1, n: 2, foot: 6 },
];
const kPa = (Pa) => Pa / 1000;

function personSVG(shoe, m, depth) {
  const y = 150 + depth; const cx = 200; const sc = 0.8 + m / 400;
  let s = `<svg class="msvg" viewBox="0 0 400 220" role="img" aria-label="En person som står i snö">`;
  s += '<rect x="0" y="0" width="400" height="150" fill="#d6e8f3"/><rect x="0" y="150" width="400" height="70" fill="#ffffff"/><line x1="0" y1="150" x2="400" y2="150" stroke="#9fbccd" stroke-width="2"/>';
  for (let i = 0; i < 46; i++) s += `<circle cx="${(i * 89) % 400}" cy="${158 + ((i * 37) % 60)}" r="1.6" fill="#b9cfdc"/>`;
  const fw = shoe.foot; const hole = shoe.name === 'Skidor' ? fw : fw * 2 + 12;
  if (depth > 1) s += `<rect x="${cx - hole / 2 - 3}" y="150" width="${hole + 6}" height="${depth}" fill="#d6e8f3"/><line x1="${cx - hole / 2 - 3}" y1="150" x2="${cx - hole / 2 - 3}" y2="${150 + depth}" stroke="#9fbccd" stroke-width="2"/><line x1="${cx + hole / 2 + 3}" y1="150" x2="${cx + hole / 2 + 3}" y2="${150 + depth}" stroke="#9fbccd" stroke-width="2"/>`;
  // feet / skis
  if (shoe.name === 'Skidor') s += `<rect x="${cx - fw / 2}" y="${y - 5}" width="${fw}" height="5" rx="2" fill="#c4501f"/>`;
  else for (const sd of [-1, 1]) { const fx = cx + sd * (fw / 2 + 6); s += shoe.name === 'Klackar' ? `<path d="M${fx - 12} ${y - 12} L${fx + 10} ${y - 12} L${fx + 10} ${y - 8} L${fx + 3} ${y - 8} L${fx + 2} ${y} L${fx} ${y} L${fx - 1} ${y - 8} L${fx - 12} ${y - 8} Z" fill="#7a3fb0"/>` : `<rect x="${fx - fw / 2}" y="${y - (shoe.name === 'Snöskor' ? 5 : 9)}" width="${fw}" height="${shoe.name === 'Snöskor' ? 5 : 9}" rx="3" fill="${shoe.name === 'Snöskor' ? '#2c7a4b' : '#5b4020'}"/>`; }
  const hip = y - 12 - 46 * sc; const neck = hip - 44 * sc;
  s += `<g stroke="#33414d" stroke-width="${5 * sc}" stroke-linecap="round" fill="none"><line x1="${cx - 7}" y1="${y - 10}" x2="${cx}" y2="${hip}"/><line x1="${cx + 7}" y1="${y - 10}" x2="${cx}" y2="${hip}"/><line x1="${cx}" y1="${hip}" x2="${cx}" y2="${neck}"/><line x1="${cx}" y1="${neck + 8}" x2="${cx - 22 * sc}" y2="${neck + 34 * sc}"/><line x1="${cx}" y1="${neck + 8}" x2="${cx + 22 * sc}" y2="${neck + 34 * sc}"/></g>`;
  if (m > 75) s += `<rect x="${cx - 4 - 22 * sc}" y="${neck + 6}" width="${20 * sc}" height="${30 * sc}" rx="5" fill="#1f6fb2"/>`;
  s += `<circle cx="${cx}" cy="${neck - 12 * sc}" r="${12 * sc}" fill="#33414d"/>`;
  return s + '</svg>';
}
function waterSVG(h) {
  const k = 4.2; const y = 30 + h * k; const pTot = 100 + 10 * h; const r = 18 * Math.cbrt(100 / pTot);
  let s = `<svg class="msvg" viewBox="0 0 400 220" role="img" aria-label="En dykare på ${h} meters djup">`;
  s += '<rect x="0" y="0" width="400" height="30" fill="#eaf3f8"/><rect x="0" y="30" width="400" height="190" fill="#cfe6f3"/><rect x="0" y="120" width="400" height="100" fill="#b6d8ec" opacity=".7"/>';
  for (let d = 0; d <= 40; d += 10) s += `<line x1="0" y1="${30 + d * k}" x2="26" y2="${30 + d * k}" stroke="#2a6f97" stroke-width="2"/><text x="30" y="${34 + d * k}" class="svg-small" fill="#20506e">${d} m</text>`;
  s += `<ellipse cx="200" cy="${y}" rx="26" ry="10" fill="#33414d"/><circle cx="230" cy="${y - 4}" r="8" fill="#33414d"/><rect x="186" y="${y - 16}" width="22" height="8" rx="3" fill="#c98a00"/>`;
  s += `<circle cx="300" cy="${y}" r="${r}" fill="#e0663a" opacity=".9"/><line x1="300" y1="${y + r}" x2="300" y2="${y + r + 10}" stroke="#e0663a" stroke-width="2"/><text x="300" y="${y - r - 6}" text-anchor="middle" class="svg-small">ballong</text>`;
  return s + '</svg>';
}

function tryckModel(host) {
  const st = { tab: 0, shoe: 0, m: 60, h: 10 };
  const card = el('div', 'card model-card'); host.append(card);
  const tabs = segs(card, ['❄ I snön', '🌊 Under vatten'], 0, (k) => { st.tab = k; draw(); }, 'Välj modell');
  const svgBox = el('div', 'stage-svg'); const ro = el('p', 'readout2'); ro.setAttribute('aria-live', 'polite'); const snow = el('div', 'sliders'); const water = el('div', 'sliders');
  card.append(svgBox, ro, snow, water);
  const sh = segs(snow, SHOES.map((x) => x.name), 0, (k) => { st.shoe = k; draw(); }, 'Välj skor');
  const sm = slider(snow, { label: 'Massa (du + packning)', min: 30, max: 120, step: 5, value: st.m, show: (v) => `${v} kg`, onInput: (v) => { st.m = v; draw(); } });
  const sw = slider(water, { label: 'Djup', min: 0, max: 40, step: 1, value: st.h, show: (v) => `${v} m`, onInput: (v) => { st.h = v; draw(); } });
  function draw() {
    snow.hidden = st.tab !== 0; water.hidden = st.tab !== 1;
    if (st.tab === 0) {
      const s = SHOES[st.shoe]; const A = s.each * s.n; const F = st.m * G10; const p = F / (A / 10000);
      const depth = Math.min(66, 3.4 * kPa(p));
      svgBox.innerHTML = personSVG(s, st.m, depth);
      ro.innerHTML = `F = m · g = ${st.m} · 10 = <b>${N(F)} N</b> · A = ${s.n} · ${N(s.each)} cm² = ${N(A)} cm² = <b>${N(A / 10000, 4)} m²</b><br>p = F/A = <b>${N(p, 0)} Pa ≈ ${N(kPa(p), 1)} kPa</b>${kPa(p) > 500 ? ' – du sjunker rakt igenom' : ''}`;
    } else {
      svgBox.innerHTML = waterSVG(st.h);
      ro.innerHTML = `Vattnets tryck ≈ 10 kPa per meter: ${st.h} · 10 = <b>${st.h * 10} kPa</b> · lufttrycket ovanför ≈ 100 kPa<br>Totalt tryck ≈ <b>${100 + st.h * 10} kPa</b>${st.h ? ` – ballongens volym är ${N(100 / (100 + st.h * 10), 2)} av den vid ytan` : ''}`;
    }
  }
  draw();
  return { set(o) { Object.assign(st, o); tabs.set(st.tab); sh.set(st.shoe); sm.value = st.m; sw.value = st.h; draw(); } };
}

let TM = null;
const TRYCK = { n: 6, num: 3, learned: 'räkna ut tryck med p = F/A, omvandla cm² till m² och Pa till kPa, och förklara tryck i snö, i hydrauliska maskiner och under vatten (FY.7-9.1.2, FY.7-9.1.10).',
  explore() {
    if (TM) return;
    TM = tryckModel($('tryck-model'));
    predictCard($('tryck-predict'), [
      { q: 'Du byter kängor (2 · 200 cm²) mot snöskor (2 · 1 000 cm²). Hur ändras trycket på snön?', options: ['Det blir 5 gånger mindre', 'Det blir lika stort – du väger ju lika mycket', 'Det blir 5 gånger större'],
        apply: () => TM.set({ tab: 0, shoe: 1, m: 60 }),
        why: 'Kraften (din tyngd) är densamma men fördelas på 5 gånger så stor yta: p = F/A blir en femtedel. Byt tillbaka till kängor och jämför.' },
      { q: 'Du tar en tung packning så att massan blir dubbelt så stor (60 → 120 kg). Vad händer med trycket under kängorna?', options: ['Det fördubblas', 'Det blir fyra gånger så stort', 'Det ändras inte – ytan är ju samma'],
        apply: () => TM.set({ tab: 0, shoe: 0, m: 120 }),
        why: 'p = F/A. Dubbla kraften på samma yta ger dubbla trycket: 15 kPa blir 30 kPa.' },
      { q: 'På vilket djup är vattnets tryck ungefär lika stort som hela luftens tryck vid ytan (100 kPa)?', options: ['Ungefär 10 m', 'Ungefär 100 m', 'Ungefär 1 m'],
        apply: () => TM.set({ tab: 1, h: 10 }),
        why: 'Trycket ökar med ungefär 10 kPa per meter vatten. På 10 m är vattnets tryck 100 kPa – lika mycket som hela luftlagret ovanför. Totalt 200 kPa, och ballongen har krympt till hälften.' },
    ]);
  },
  make(level, S) {
    const kinds = { 1: ['p1', 'which', 'knife', 'p1'], 2: ['cm2', 'setA', 'heel', 'cm2'], 3: ['hyd', 'depth', 'form', 'sub'] }[level];
    const kind = fresh(S, kinds, (k) => 't' + k); const t = { level };
    if (kind === 'p1') {
      const [F, A] = pick([[600, 2], [800, 4], [1200, 0.5], [2000, 4], [900, 3], [1500, 0.5]]); const p = F / A; const what = pick(['En låda', 'En byrå', 'En stor kruka']);
      t.hints = ['Tryck säger hur stor kraft som verkar på varje kvadratmeter.', 'p = F / A. Kraft i N, area i m² ger tryck i pascal (Pa).', `${F} / ${N(A)} = ?`];
      t.why = `p = F/A = ${F} N / ${N(A)} m² = ${N(p)} Pa. 1 Pa = 1 N per m².`;
      return numTask(t, { q: `${what} trycker med kraften ${F} N mot golvet och står på en yta av ${N(A)} m². Hur stort är trycket mot golvet?`, answer: p, unit: 'Pa',
        wrongs: [[F * A, 'Du multiplicerade. Tryck = kraft delat med area: p = F/A.'], [A / F, 'Du delade åt fel håll: p = F/A.']] });
    }
    if (kind === 'which') {
      t.hints = ['Alla väger lika mycket – kraften är densamma. Vad skiljer?', 'p = F/A: samma F, minst A ger störst p.', 'Vilken har minst yta mot golvet?'];
      t.why = 'Samma kraft på minst yta ger störst tryck. En klack på 1 cm² ger ungefär 400 gånger större tryck än en hel sko-sula på 400 cm² – därför går klackar sönder på mjuka golv.';
      return choice(t, { q: 'Fyra personer som väger lika mycket står på ett mjukt trägolv. Vem gör störst tryck mot golvet?', answers: ['Den som står på en klack (1 cm²)', ['Den som har stövlar (2 · 300 cm²)', 'Större yta ger mindre tryck.'], ['Den som står barfota (2 · 150 cm²)', 'Mindre yta än stövlarna, men mycket större än klacken.'], ['Alla lika – de väger ju lika mycket', 'Kraften är lika, men trycket beror också på ytan: p = F/A.']] });
    }
    if (kind === 'knife') {
      t.hints = ['Vad skiljer en vass egg från en slö?', 'Tänk på ytan där kniven trycker mot tomaten.', 'p = F/A. Samma F – vad händer med p när A blir liten?'];
      t.why = 'En vass egg har mycket liten yta. Samma kraft på en liten yta ger stort tryck, och då går kniven igenom. Samma tanke gäller spikar, nålar och sylar.';
      return choice(t, { q: 'Varför skär en vass kniv lättare än en slö, fast du trycker lika hårt?', answers: ['Eggen har mindre yta, så trycket blir större', ['Den vassa kniven är tyngre', 'Den väger lika mycket. Det är ytan som skiljer.'], ['Den vassa kniven ger större kraft', 'Kraften är din – den är lika. Trycket blir större.'], ['Den slöa kniven har för liten yta', 'Tvärtom: en slö egg är bredare och har större yta.']] });
    }
    if (kind === 'cm2') {
      const [m, A] = pick([[40, 100], [60, 100], [80, 200], [50, 125], [60, 250], [80, 250], [40, 200]]); const F = m * G10; const Am = (2 * A) / 10000; const p = F / Am;
      t.hints = ['Tre steg: kraften, ytan i m², sedan p = F/A.', `F = ${m} · 10 = ${F} N. Två skor: 2 · ${A} = ${2 * A} cm². 1 m² = 10 000 cm².`, `${2 * A} cm² = ${N(Am, 4)} m². p = ${F} / ${N(Am, 4)} Pa – svara i kPa.`];
      t.why = `F = ${F} N. A = ${2 * A} cm² = ${N(Am, 4)} m² (dela med 10 000, för 1 m² = 100 cm · 100 cm). p = ${F} / ${N(Am, 4)} = ${N(p)} Pa = ${N(kPa(p))} kPa.`;
      return numTask(t, { q: `En person på ${m} kg står på två skor. Varje sula har arean ${A} cm². Hur stort är trycket mot marken? Räkna med g ≈ 10 N/kg och svara i kPa.`, answer: kPa(p), unit: 'kPa',
        wrongs: [[kPa(p) * 2, 'Personen står på två skor – ytan är dubbelt så stor som en sula.'], [F / (2 * A), 'Det blev N per cm² – eller så saknas g. Kraften är m · 10 N, och arean ska vara i m²: 1 m² = 10 000 cm².'], [F / A, 'Det är N per cm² för en sko. Båda skorna bär, och arean ska vara i m².']] });
    }
    if (kind === 'setA') {
      const [F, pk] = pick([[800, 20], [600, 20], [1200, 30], [900, 18], [500, 25], [1000, 40]]); const A = F / (pk * 1000) * 10000; // cm²
      t.hints = ['Trycket ska bli ' + pk + ' kPa. Ska ytan bli större eller mindre för att trycket ska minska?', 'p = F/A ⇒ A = F/p. Räkna med pascal: ' + pk + ' kPa = ' + pk * 1000 + ' Pa.', `A = ${F} / ${pk * 1000} = ${N(A / 10000, 4)} m² = ? cm²`];
      t.why = `A = F/p = ${F} N / ${pk * 1000} Pa = ${N(A / 10000, 4)} m² = ${N(A)} cm². Kontroll: ${F} / ${N(A / 10000, 4)} = ${pk * 1000} Pa.`;
      t.checkLabel = 'Kontrollera';
      t.render = (h) => {
        h.insertAdjacentHTML('beforeend', `<p class="question">En stol med en person trycker med ${F} N. Ställ in den totala ytan under stolsbenen så att trycket blir <b>${pk} kPa</b>.</p><p class="readout2 live"></p>`);
        const out = h.querySelector('.live');
        const upd = (a) => { out.innerHTML = `p = ${F} N / ${N(a / 10000, 4)} m² = <b>${N(F / (a / 10000) / 1000, 1)} kPa</b>`; };
        t.sl = slider(h, { label: 'Yta under benen', min: 50, max: 1000, step: 10, value: 50, show: (v) => `${v} cm²`, onInput: upd }); upd(50);
      };
      t.check = () => { const a = t.sl.value; if (Math.abs(a - A) < 1e-6) return { ok: true }; const p = F / (a / 10000) / 1000;
        return { ok: false, msg: `Med ${a} cm² blir trycket ${N(p, 1)} kPa – ${p > pk ? 'för stort: större yta behövs' : 'för litet: mindre yta räcker'}.` }; };
      t.done = () => t.sl.lock();
      return t;
    }
    if (kind === 'heel') {
      const m = pick([50, 60, 70]); const ph = (m * G10) / 0.0001; const pe = 40000 / 0.4; const r = ph / pe;
      t.hints = ['Räkna ut båda trycken i pascal och jämför.', 'Klacken: 1 cm² = 0,0001 m². Elefanten: 4 fötter · 0,1 m² = 0,4 m², kraft 40 000 N.', `Klack: ${m * G10} / 0,0001 = ${N(ph)} Pa. Elefant: 40 000 / 0,4 = ${N(pe)} Pa.`];
      t.why = `Klacken: ${m * G10} N / 0,0001 m² = ${N(ph)} Pa. Elefanten: 40 000 N / 0,4 m² = ${N(pe)} Pa. ${N(ph)} / ${N(pe)} = ${N(r)}. Den lätta personen ger ${N(r)} gånger större tryck!`;
      return numTask(t, { q: `En person på ${m} kg står med all tyngd på en klack (1 cm²). En elefant på 4 000 kg står på fyra fötter på 0,1 m² var. Hur många gånger större är trycket under klacken? (g ≈ 10 N/kg)`, answer: r, unit: 'gånger', label: 'Svar:',
        wrongs: [[r / 4, 'Elefanten står på fyra fötter: ytan är 4 · 0,1 = 0,4 m².'], [r / 100, 'Kolla omvandlingen: 1 cm² = 0,0001 m².'], [r * 100, 'Kolla omvandlingen: 1 cm² = 0,0001 m².']] });
    }
    if (kind === 'hyd') {
      const [a1, a2, F1] = pick([[5, 500, 100], [2, 400, 50], [10, 800, 150], [4, 1000, 40], [5, 600, 80]]); const F2 = (F1 * a2) / a1;
      t.hints = ['I en hydraulisk domkraft är trycket i oljan lika stort överallt.', 'p = F₁/A₁ i lilla kolven = F₂/A₂ i stora. Areorna kan stå i cm² båda – förhållandet blir detsamma.', `Stora kolven är ${N(a2 / a1)} gånger större: F₂ = ${F1} · ${N(a2 / a1)}.`];
      t.why = `Trycket är lika i hela oljan: F₁/A₁ = F₂/A₂. Den stora kolven har ${N(a2 / a1)} gånger större yta, så kraften blir ${N(a2 / a1)} gånger större: ${F1} · ${N(a2 / a1)} = ${N(F2)} N. Men den lilla kolven måste röra sig ${N(a2 / a1)} gånger längre – arbetet är detsamma.`;
      return numTask(t, { q: `En hydraulisk domkraft har en liten kolv på ${a1} cm² och en stor på ${N(a2)} cm². Du trycker med ${F1} N på den lilla. Hur stor kraft ger den stora kolven?`, answer: F2, unit: 'N',
        pre: hydSVG(), wrongs: [[F1, 'Kraften är inte lika – trycket är det. Samma tryck på större yta ger större kraft.'], [(F1 * a1) / a2, 'Du vände på förhållandet. Den stora kolven ger den stora kraften.']] });
    }
    if (kind === 'depth') {
      const h = pick([15, 25, 30, 40, 12]);
      t.hints = ['Två tryck verkar på dykaren: vattnets och luftens ovanför vattnet.', 'Vattnets tryck ökar med ungefär 10 kPa per meter. Lufttrycket vid ytan är ungefär 100 kPa.', `Vattnet: ${h} · 10 = ${h * 10} kPa. Lägg till luften.`];
      t.why = `Vattnet: ${h} m · 10 kPa/m = ${h * 10} kPa. Luften ovanför trycker också: + 100 kPa. Totalt ${100 + h * 10} kPa – ${N((100 + h * 10) / 100, 1)} gånger trycket vid ytan.`;
      return numTask(t, { q: `Hur stort är det totala trycket på en dykare på ${h} m djup? Räkna med att vattnets tryck ökar med 10 kPa per meter och att lufttrycket vid ytan är 100 kPa.`, answer: 100 + 10 * h, unit: 'kPa',
        wrongs: [[10 * h, 'Det är bara vattnets tryck. Luften ovanför vattnet trycker också – lägg till 100 kPa.'], [100 * h, 'Vattnets tryck ökar med 10 kPa per meter, inte 100.']] });
    }
    if (kind === 'sub') {
      const [pk, extra] = pick([[3000, 0], [2000, 0], [5000, 0]]); const h = pk / 10 + extra;
      t.hints = ['Hur mycket ökar vattnets tryck per meter?', 'Ungefär 10 kPa per meter djup.', `${N(pk)} / 10 = ?`];
      t.why = `Vattnets tryck ökar med ungefär 10 kPa per meter: ${N(pk)} kPa / 10 kPa per meter = ${N(h)} m. (Det beror bara på djupet – inte på hur stort havet är.)`;
      return numTask(t, { q: `Skrovet på en undervattensfarkost tål ett vattentryck på ${N(pk)} kPa (utöver lufttrycket). Hur djupt kan den dyka? Räkna med 10 kPa per meter.`, answer: h, unit: 'm',
        wrongs: [[pk * 10, 'Dela – trycket ökar med 10 kPa för varje meter.'], [pk / 100, 'Trycket ökar med 10 kPa per meter, inte 100.']] });
    }
    // form
    t.hints = ['Vad bestämmer vätsketrycket i en punkt?', 'Vätsketrycket beror på djupet (och vätskans densitet) – inte på hur mycket vatten som finns bredvid.', 'Alla tre har samma vattendjup.'];
    t.why = 'Trycket i en vätska beror bara på djupet och vätskans densitet. Samma djup ger samma tryck i botten, hur kärlet än ser ut. (Den breda vasen har mer vatten, men det trycker också på de sneda väggarna.)';
    return choice(t, { q: 'Tre kärl med olika form fylls med vatten till samma höjd: en smal flaska, en bred hink och en vas som är smalast i botten. I vilket är trycket i botten störst?', answers: ['Lika stort i alla tre', ['I den breda hinken – den har mest vatten', 'Mer vatten betyder större total tyngd, men trycket i botten beror bara på djupet.'], ['I den smala flaskan', 'Djupet är lika – då är trycket lika.'], ['I vasen, eftersom den är smalast i botten', 'Formen spelar ingen roll för trycket – bara djupet.']] });
  } };

function hydSVG() {
  return `<svg class="msvg small-svg" viewBox="0 0 400 140" role="img" aria-label="En hydraulisk domkraft med en liten och en stor kolv">
    <path d="M60 40 L60 120 L340 120 L340 50 L250 50 L250 105 L90 105 L90 40 Z" fill="#c98a00" opacity=".55"/>
    <rect x="58" y="36" width="34" height="10" fill="#4f5d6a"/><rect x="248" y="44" width="94" height="10" fill="#4f5d6a"/>
    ${arrow(75, 0, 75, 32, C.push, 5, '')}${arrow(295, 40, 295, 6, C.net, 7, '')}
    <text x="110" y="24" class="svg-small">liten kolv</text><text x="232" y="16" text-anchor="end" class="svg-small">stor kolv</text><text x="200" y="135" text-anchor="middle" class="svg-small">olja – samma tryck överallt</text></svg>`;
}
