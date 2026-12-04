'use strict';
/* ---------- Station 5: Energibacken – work, potential and kinetic energy, heat ---------- */
const TL = 30; const TH = 20; const TK = 340 / (2 * TL); // half-width and height of the valley (m), pixels per metre
const ty = (x) => TH * (x / TL) ** 2;
const toPx = (x, y) => [200 + x * TK, 212 - y * TK];

function energiModel(host) {
  const st = { h0: 12, m: 100, fric: false, x: 0, v: 0, heat: 0, run: false, top: 0 }; let raf = 0; let last = 0; const MU = 0.03;
  const card = el('div', 'card model-card'); host.append(card);
  card.innerHTML = '<div class="stage-svg"></div><div class="ebars" aria-live="polite"></div><p class="readout2"></p><div class="row ctl"></div><div class="sliders"></div>';
  const svgBox = card.querySelector('.stage-svg'); const bars = card.querySelector('.ebars'); const ro = card.querySelector('.readout2'); const ctl = card.querySelector('.ctl'); const sl = card.querySelector('.sliders');
  const go = el('button', 'primary', '▶ Släpp'); go.type = 'button'; const re = el('button', 'secondary', '↺ Till start'); re.type = 'button'; ctl.append(go, re);
  const sh = slider(sl, { label: 'Starthöjd', min: 2, max: 20, step: 1, value: st.h0, show: (v) => `${v} m`, onInput: (v) => { st.h0 = v; reset(); } });
  const sm = slider(sl, { label: 'Vagnens massa', min: 50, max: 400, step: 50, value: st.m, show: (v) => `${v} kg`, onInput: (v) => { st.m = v; reset(); } });
  const sf = segs(sl, ['Utan friktion', 'Med friktion'], 0, (k) => { st.fric = k === 1; reset(); }, 'Friktion');
  let track = ''; for (let x = -TL; x <= TL + 0.01; x += 1) { const [px, py] = toPx(x, ty(x)); track += `${x === -TL ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)} `; }
  const E0 = () => st.m * G10 * st.h0;
  function reset() { play(false); st.x = -TL * Math.sqrt(st.h0 / TH); st.v = 0; st.heat = 0; st.top = st.h0; draw(); }
  function draw() {
    const y = ty(st.x); const [cx, cy] = toPx(st.x, y); const ang = (Math.atan(2 * TH * st.x / TL / TL) * 180) / Math.PI; const [, hy] = toPx(0, st.h0);
    let s = `<svg class="msvg" viewBox="0 0 400 230" role="img" aria-label="En vagn i en dal-formad bana">`;
    s += `<path d="${track} L370 228 L30 228 Z" fill="#e6eef2"/><path d="${track}" fill="none" stroke="#5b6b78" stroke-width="5"/>`;
    s += `<line x1="24" y1="${hy}" x2="376" y2="${hy}" stroke="#c4501f" stroke-dasharray="6 5" stroke-width="2"/><text x="376" y="${hy - 6}" text-anchor="end" class="svg-small" fill="#c4501f">starthöjd ${st.h0} m</text>`;
    for (const h of [0, 10, 20]) { const [, py] = toPx(0, h); s += `<text x="200" y="${py + (h ? 4 : 14)}" text-anchor="middle" class="svg-small" fill="#8796a5">${h ? h + ' m' : '0 m'}</text>`; }
    s += `<g transform="translate(${cx} ${cy}) rotate(${ang})"><rect x="-16" y="-22" width="32" height="16" rx="4" fill="#1f6fb2"/><circle cx="-9" cy="-5" r="5" fill="#33414d"/><circle cx="9" cy="-5" r="5" fill="#33414d"/></g>`;
    svgBox.innerHTML = s + '</svg>';
    const E = E0(); const Ep = st.m * G10 * y; const Ek = 0.5 * st.m * st.v * st.v; const Q = st.heat;
    const bar = (name, val, cls) => `<div class="ebar"><span>${name}</span><span class="track"><span class="fill ${cls}" style="width:${clamp(100 * val / E, 0, 100)}%"></span></span><b>${N(val / 1000, 1)} kJ</b></div>`;
    bars.innerHTML = bar('Lägesenergi', Ep, 'ep') + bar('Rörelseenergi', Ek, 'ek') + bar('Värme', Q, 'q');
    ro.innerHTML = `Höjd ${N(y, 1)} m · fart <b>${N(Math.abs(st.v), 1)} m/s</b> (${N(Math.abs(st.v) * 3.6, 0)} km/h) · summa ${N((Ep + Ek + Q) / 1000, 1)} kJ = mgh vid start`;
  }
  function step(dt) {
    const sl2 = 2 * TH * st.x / TL / TL; const cos = 1 / Math.sqrt(1 + sl2 * sl2); const sin = sl2 * cos;
    let a = -G10 * sin; if (st.fric && Math.abs(st.v) > 1e-4) a -= MU * G10 * cos * Math.sign(st.v);
    const vNew = st.v + a * dt; const xNew = st.x + vNew * cos * dt;
    if (st.fric) st.heat += MU * st.m * G10 * cos * Math.abs(vNew) * dt; // friction force times the path travelled
    const Emech = E0() - st.heat; const k2 = 2 * (Emech / st.m - G10 * ty(xNew));
    if (k2 <= 0) { st.v = 0; if (st.fric) st.heat = Math.min(st.heat, E0()); return; }
    st.x = xNew; st.v = Math.sign(vNew || a) * Math.sqrt(k2);
    if (st.fric && Emech / st.m / G10 < 0.02) { st.v = 0; st.x = 0; st.heat = E0(); st.run = false; }
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    for (let i = 0; i < 10; i++) step(dt / 10);
    draw(); if (st.run) raf = requestAnimationFrame(tick); else play(false);
  }
  function play(on) { st.run = on; go.textContent = on ? '⏸ Stoppa' : '▶ Släpp'; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  go.onclick = () => play(!st.run); re.onclick = reset;
  reset();
  return { set(o) { Object.assign(st, o); sh.value = st.h0; sm.value = st.m; sf.set(st.fric ? 1 : 0); reset(); if (o.run) play(true); }, stop: () => play(false) };
}

let EM = null;
const ENERGI = { n: 6, num: 5, learned: 'räkna med arbete (W = F · s), lägesenergi (mgh) och rörelseenergi (mv²/2), och förklara att energin inte försvinner utan omvandlas – till sist ofta till värme (FY.7-9.1.4, FY.7-9.1.9).',
  explore() {
    if (EM) return;
    EM = energiModel($('energi-model'));
    predictCard($('energi-predict'), [
      { q: 'Vagnen släpps från 10 m utan friktion. Hur högt kommer den upp på andra sidan?', options: ['10 m – lika högt', 'Högre, för den har fått fart', 'Lägre, för den tappar energi i botten'],
        apply: () => EM.set({ h0: 10, m: 100, fric: false, run: true }),
        why: 'Utan friktion omvandlas lägesenergin till rörelseenergi och tillbaka. Summan är hela tiden mgh vid start, så vagnen vänder precis på samma höjd.' },
      { q: 'En vagn på 400 kg och en på 100 kg släpps från 20 m. Vilken är snabbast i botten?', options: ['Lika snabba', 'Den på 400 kg', 'Den på 100 kg'],
        apply: () => EM.set({ h0: 20, m: 400, fric: false, run: true }),
        why: 'mgh = mv²/2 – massan finns på båda sidor och tar ut sig själv: v = √(2gh) = √(2 · 10 · 20) = 20 m/s för båda. Den tunga har fyra gånger mer energi, men den behöver också fyra gånger mer.' },
      { q: 'Nu med friktion. Vagnen kommer lägre och lägre. Vart tar energin vägen?', options: ['Den blir värme – summan är lika stor', 'Den förbrukas och försvinner', 'Den blir till ny lägesenergi'],
        apply: () => EM.set({ h0: 16, m: 100, fric: true, run: true }),
        why: 'Energi kan inte förstöras (energiprincipen). Friktionen omvandlar rörelseenergi till värme i hjul och bana. Titta på staplarna: värmen växer, summan är densamma. Värme är energi av låg kvalitet – den går inte att få tillbaka till rörelse.' },
    ]);
  },
  leave() { EM?.stop(); },
  make(level, S) {
    const kinds = { 1: ['work', 'Ep', 'whereE', 'still'], 2: ['vbottom', 'mass', 'ramp', 'power'], 3: ['heat', 'Ek4', 'height', 'vmid'] }[level];
    const kind = fresh(S, kinds, (k) => 'e' + k); const t = { level };
    if (kind === 'work') {
      const m = pick([5, 12, 20, 25]); const h = pick([1.5, 2, 0.8, 3]); const F = m * G10;
      t.hints = ['Arbete = kraft · sträcka (i kraftens riktning).', `Kraften du lyfter med är lika stor som tyngden: m · g = ${m} · 10 N.`, `W = ${F} N · ${N(h)} m`];
      t.why = `Du lyfter med en kraft lika stor som tyngden, ${F} N, sträckan ${N(h)} m: W = F · s = ${N(F * h)} J. 1 joule = 1 N·m.`;
      return numTask(t, { q: `Du lyfter en låda på ${m} kg ${N(h)} m rakt upp, med jämn fart. Hur stort arbete gör du? (g ≈ 10 N/kg)`, answer: F * h, unit: 'J',
        wrongs: [[m * h, 'Du räknade med massan. Kraften är tyngden: m · 10 N.'], [F / h, 'Arbete = kraft gånger sträcka.']] });
    }
    if (kind === 'Ep') {
      const m = pick([40, 50, 60, 75]); const h = pick([3, 4, 8, 12]);
      t.hints = ['Lägesenergin är lika stor som arbetet att lyfta upp något.', 'Ep = m · g · h.', `${m} · 10 · ${h} = ?`];
      t.why = `Ep = mgh = ${m} · 10 · ${h} = ${N(m * 10 * h)} J = ${N(m * h / 100, 2)} kJ. Så mycket arbete krävdes för att komma upp, och så mycket kan bli rörelse på vägen ner.`;
      return numTask(t, { q: `En dykare på ${m} kg står på ett hopptorn ${h} m över vattnet. Hur stor är hennes lägesenergi jämfört med vattenytan? (g ≈ 10 N/kg)`, answer: m * 10 * h, unit: 'J',
        wrongs: [[m * h, 'Glöm inte g: Ep = m · g · h.'], [m * 10 * h / 1000, 'Svara i joule (J), inte kJ.']] });
    }
    if (kind === 'whereE') {
      t.hints = ['Energi kan inte försvinna – den omvandlas. Till vad?', 'Känn på bromsarna efter en lång nedförsbacke.', 'Friktion ger …'];
      t.why = 'Bromsarna använder friktion: rörelseenergin blir värme i bromsklossar och fälg (och lite ljud). Energin finns kvar, men som värme går den inte att använda igen – den har låg kvalitet.';
      return choice(t, { q: 'Du cyklar och bromsar in till stopp. Vart tog cykelns rörelseenergi vägen?', answers: ['Den blev mest värme i bromsarna', ['Den försvann när cykeln stannade', 'Energi kan inte förstöras – den omvandlas.'], ['Den blev lägesenergi', 'Lägesenergi får du bara om du kommer högre upp.'], ['Den gick tillbaka in i dina muskler', 'Kroppen kan inte ta tillbaka energin från bromsarna.']] });
    }
    if (kind === 'still') {
      t.hints = ['Arbete i fysiken = kraft · sträcka.', 'Vilken sträcka rör sig väskan?', 'Om sträckan är 0 …'];
      t.why = 'Väskan rör sig inte, så sträckan är 0 och arbetet W = F · s = 0 J. Du blir ändå trött: musklerna gör arbete inne i kroppen (små sammandragningar) och blir varma – men på väskan gör du inget arbete.';
      return choice(t, { q: 'Du håller en tung väska stilla i en minut. Hur stort arbete gör du på väskan, i fysikens mening?', answers: ['Inget – väskan flyttas ingen sträcka', ['Mycket – du blir ju trött', 'Tröttheten kommer från musklerna. Arbete på väskan kräver att den flyttas.'], ['Lika mycket som att lyfta den 1 m', 'Då skulle den flyttas 1 m.'], ['Det beror på hur tung väskan är', 'Med sträckan 0 blir arbetet 0 hur tung den än är.']] });
    }
    if (kind === 'vbottom') {
      const h = pick([5, 20, 45, 80]); const v = Math.sqrt(2 * G10 * h);
      t.hints = ['Lägesenergin på toppen blir rörelseenergi i botten.', 'mgh = mv²/2. Massan tar ut sig själv: v² = 2gh.', `v² = 2 · 10 · ${h} = ${2 * G10 * h}. Vilket tal i kvadrat blir det?`];
      t.why = `mgh = mv²/2 ⇒ v = √(2gh) = √(2 · 10 · ${h}) = √${2 * G10 * h} = ${N(v)} m/s (${N(v * 3.6, 0)} km/h). Massan spelar ingen roll.`;
      return numTask(t, { q: `En vagn rullar utan friktion nedför en bana från ${h} m höjd. Den startar från stillastående. Hur stor fart har den i botten? (g ≈ 10 N/kg)`, answer: v, unit: 'm/s',
        wrongs: [[2 * G10 * h, 'Det är v². Ta roten ur.'], [G10 * h, 'Ek = mv²/2 – glöm inte 2:an: v² = 2gh.'], [Math.sqrt(G10 * h), 'Ek = mv²/2 – glöm inte 2:an: v² = 2gh.']] });
    }
    if (kind === 'mass') {
      t.hints = ['Skriv energin på toppen och i botten.', 'mgh = mv²/2. Vad händer med m?', 'Dela båda sidor med m.'];
      t.why = 'mgh = mv²/2, så v = √(2gh) – utan m. Den tunga har mer energi men också mer massa att sätta fart på. (Med luftmotstånd vinner ofta den tunga, för motståndet påverkar den mindre.)';
      return choice(t, { q: 'Två pulkor, en på 20 kg och en på 60 kg, åker utan friktion och luftmotstånd från samma höjd. Vilken har störst fart i botten?', answers: ['Lika stor', ['60 kg – den är tyngre', 'Den har 3 gånger mer energi, men behöver 3 gånger mer för samma fart.'], ['20 kg – den är lättare', 'Den har mindre energi, men också mindre massa.'], ['Det går inte att veta utan höjden', 'Höjden bestämmer farten, men den är lika för båda – frågan är om massan spelar roll.']] });
    }
    if (kind === 'ramp') {
      const [m, h, L] = pick([[30, 1.5, 6], [40, 1, 4], [50, 2, 5], [60, 1.2, 4], [80, 1, 5]]); const F = (m * G10 * h) / L;
      t.tag = 'Utmaning – två vägar';
      t.hints = ['Lådan hamnar på samma höjd som om du lyft den rakt upp. Hur stort arbete är det?', `Utan friktion är arbetet detsamma: F · ${N(L)} m = m · g · h.`, `m · g · h = ${m} · 10 · ${N(h)} = ${N(m * G10 * h)} J. Dela med rampens längd.`];
      t.why = `Arbetet blir lika stort vilken väg du tar: mgh = ${N(m * G10 * h)} J. Rakt upp: ${m * G10} N · ${N(h)} m. Längs rampen: F · ${N(L)} m = ${N(m * G10 * h)} J ger F = ${N(F)} N. Längre väg – mindre kraft. Samma idé som hävstången.`;
      return numTask(t, { q: `Du skjuter en låda på ${m} kg uppför en ramp (utan friktion) som är ${N(L)} m lång och slutar ${N(h)} m högre upp. Hur stor kraft längs rampen behövs? (g ≈ 10 N/kg)`, answer: F, unit: 'N',
        pre: rampSVG(h, L), wrongs: [[m * G10, 'Det är kraften om du lyfter rakt upp. Längs en lång ramp räcker mindre kraft – arbetet är detsamma.'], [m * G10 * h, 'Det är arbetet i joule. Kraften = arbetet / sträckan.'], [(m * G10 * L) / h, 'Du vände på förhållandet. Längre väg ger mindre kraft.']] });
    }
    if (kind === 'power') {
      const [m, h, s] = pick([[60, 3, 4], [50, 6, 5], [70, 4, 8], [45, 8, 6]]); const P = (m * G10 * h) / s;
      t.hints = ['Effekt säger hur snabbt arbetet görs.', 'P = W / t, och W = m · g · h.', `W = ${m} · 10 · ${h} = ${m * G10 * h} J. P = ${m * G10 * h} / ${s}.`];
      t.why = `W = mgh = ${m * G10 * h} J. P = W/t = ${m * G10 * h} / ${s} = ${N(P)} W. Springer du dubbelt så fort blir arbetet detsamma men effekten dubbelt så stor.`;
      return numTask(t, { q: `Du (${m} kg) springer uppför en trappa som är ${h} m hög på ${s} s. Hur stor effekt utvecklar du för att lyfta dig själv? (g ≈ 10 N/kg)`, answer: P, unit: 'W',
        wrongs: [[m * G10 * h, 'Det är arbetet i joule. Effekt = arbete per sekund: dela med tiden.'], [m * G10 * h * s, 'Effekt = arbete / tid, inte gånger.'], [(m * h) / s, 'Glöm inte g: kraften är m · 10 N.']] });
    }
    if (kind === 'heat') {
      const m = pick([200, 400, 500]); const h1 = 20; const h2 = pick([15, 16, 18]); const Q = m * G10 * (h1 - h2);
      t.hints = ['På båda topparna står vagnen stilla – ingen rörelseenergi.', 'Det som saknas i lägesenergi har blivit värme: Q = m · g · (h₁ − h₂).', `${m} · 10 · ${h1 - h2} = ?`];
      t.why = `Lägesenergin minskade med m · g · (${h1} − ${h2}) = ${m} · 10 · ${h1 - h2} = ${N(Q)} J (${N(Q / 1000)} kJ). Rörelseenergin är 0 på båda ställena, så allt det har blivit värme.`;
      return numTask(t, { q: `En vagn på ${m} kg släpps från vila ${h1} m upp i en berg-och-dalbana. Den rullar ner och upp igen, och stannar ett ögonblick på ${h2} m höjd. Hur mycket energi har blivit värme? Svara i kJ.`, answer: Q / 1000, unit: 'kJ',
        wrongs: [[m * G10 * h2 / 1000, 'Det är lägesenergin som finns kvar. Frågan gäller skillnaden.'], [m * G10 * h1 / 1000, 'Det är all energi från början. En del finns kvar som lägesenergi.'], [Q, 'Svara i kJ: dela joule med 1 000.']] });
    }
    if (kind === 'Ek4') {
      const k = pick([2, 3, 4]); const [v1, v2] = { 2: [30, 60], 3: [30, 90], 4: [25, 100] }[k];
      t.hints = ['Hur beror rörelseenergin på farten?', 'Ek = mv²/2: farten står i kvadrat.', `Farten blir ${k} gånger större. ${k}² = ?`];
      t.why = `Ek = mv²/2. ${k} gånger större fart ger ${k}² = ${k * k} gånger större rörelseenergi – och ${k * k} gånger längre bromssträcka med samma bromskraft.`;
      return numTask(t, { q: `En bil ökar farten från ${v1} km/h till ${v2} km/h. Hur många gånger större blir rörelseenergin?`, answer: k * k, unit: 'gånger', label: 'Svar:',
        wrongs: [[k, `Farten blir ${k} gånger större, men energin beror på farten i kvadrat.`], [2 * k, 'Kvadrera: ' + k + ' · ' + k + '.']] });
    }
    if (kind === 'height') {
      const v = pick([10, 20, 30, 6]); const h = (v * v) / (2 * G10);
      t.hints = ['Rörelseenergin vid kastet blir lägesenergi i toppen.', 'mv²/2 = mgh ⇒ h = v² / (2g).', `${v}² / 20 = ?`];
      t.why = `I toppen har all rörelseenergi blivit lägesenergi: mv²/2 = mgh ⇒ h = v²/(2g) = ${v * v} / 20 = ${N(h)} m (utan luftmotstånd).`;
      return numTask(t, { q: `Du kastar en boll rakt upp med farten ${v} m/s. Hur högt över handen kommer den? Bortse från luften. (g ≈ 10 N/kg)`, answer: h, unit: 'm',
        wrongs: [[(v * v) / G10, 'mv²/2 – glöm inte 2:an: h = v²/(2g).'], [v / G10, 'Det är tiden upp till toppen (i sekunder), inte höjden.'], [v / 2, 'Farten ska stå i kvadrat: h = v²/(2g).']] });
    }
    // vmid
    const [h1, h2] = pick([[25, 5], [50, 5], [8, 3], [12, 7], [30, 10]]); const v = Math.sqrt(2 * G10 * (h1 - h2));
    t.hints = ['Hur mycket lägesenergi har vagnen tappat på vägen?', 'Den tappade lägesenergin har blivit rörelseenergi: mv²/2 = mg(h₁ − h₂).', `v² = 2 · 10 · ${h1 - h2} = ${2 * G10 * (h1 - h2)}.`];
    t.why = `Höjdskillnaden är ${h1 - h2} m: v = √(2 · 10 · ${h1 - h2}) = √${2 * G10 * (h1 - h2)} = ${N(v)} m/s. Det är bara höjdskillnaden som räknas – inte hur banan ser ut.`;
    return numTask(t, { q: `En vagn släpps från vila på ${h1} m höjd och rullar utan friktion. Hur stor fart har den när den är på ${h2} m höjd? (g ≈ 10 N/kg)`, answer: v, unit: 'm/s',
      wrongs: [[Math.sqrt(2 * G10 * h1), 'Det är farten nere på 0 m. Vagnen är fortfarande ' + h2 + ' m upp – räkna med höjdskillnaden.'], [Math.sqrt(2 * G10 * h2), 'Använd hur långt vagnen har fallit: ' + h1 + ' − ' + h2 + ' m.']] });
  } };

function rampSVG(h, L) {
  const k = 260 / L; const b = Math.sqrt(L * L - h * h) * k; const hh = h * k; const x0 = 70; const y0 = 120;
  const ang = Math.atan2(hh, b); const mx = x0 + b * 0.5; const my = y0 - hh * 0.5;
  return `<svg class="msvg small-svg" viewBox="0 0 400 140" role="img" aria-label="En ramp">
    <rect x="0" y="${y0}" width="400" height="20" fill="#dfe8ec"/><polygon points="${x0},${y0} ${x0 + b},${y0} ${x0 + b},${y0 - hh}" fill="#c9d6dd" stroke="#5b6b78" stroke-width="2"/>
    <g transform="translate(${mx} ${my}) rotate(${(-ang * 180) / Math.PI})"><rect x="-16" y="-26" width="32" height="26" rx="3" fill="#c49058" stroke="#7a5420" stroke-width="2"/></g>
    <text x="${mx - 30}" y="${my - 18}" text-anchor="end" class="svg-small">${N(L)} m</text><text x="${x0 + b + 6}" y="${y0 - hh / 2}" class="svg-small">${N(h)} m</text></svg>`;
}
