'use strict';
/* ---------- Station 1: Kraftpilar – resultant force and Newton's laws ---------- */
const C = { push: '#1f6fb2', pull: '#c4501f', net: '#7a3fb0', fric: '#b8461f', grav: '#2c7a4b' };

// a crate on wheels with horizontal forces; forces: [{F, dir: 1 right / −1 left, color, label}]
function crateSVG(forces, { m = 20, net = true, cx = 200, extra = '' } = {}) {
  const w = 56 + m * 0.6; const h = w * 0.72; const y0 = 148 - h; const k = 0.42;
  let s = `<svg class="msvg" viewBox="0 0 400 180" role="img" aria-label="En låda med krafter">`;
  s += `<line x1="0" y1="160" x2="400" y2="160" stroke="#8796a5" stroke-width="3"/>`;
  for (let x = 10; x < 400; x += 40) s += `<line x1="${x}" y1="163" x2="${x - 8}" y2="172" stroke="#b6c2cc" stroke-width="2"/>`;
  s += `<rect x="${cx - w / 2}" y="${y0}" width="${w}" height="${h}" rx="6" fill="#d9a35b" stroke="#8a5a1e" stroke-width="3"/>`;
  s += ``;
  s += `<circle cx="${cx - w / 3}" cy="153" r="7" fill="#33414d"/><circle cx="${cx + w / 3}" cy="153" r="7" fill="#33414d"/>`;
  s += `<text x="${cx}" y="${y0 + h / 2 + 7}" text-anchor="middle" class="svg-lbl" fill="#4a2e0c">${N(m)} kg</text>`;
  const cy = y0 + h / 2; const nR = forces.filter((f) => f.dir > 0).length; const nL = forces.length - nR; let right = 0; let left = 0;
  for (const f of forces) {
    const L = f.F * k; const sd = f.dir > 0 ? 1 : -1; const off = sd > 0 ? right++ : left++; const n = sd > 0 ? nR : nL;
    const yy = cy + (n > 1 ? (off - (n - 1) / 2) * 24 : 0); const x1 = cx + sd * (w / 2 + 2); const x2 = x1 + sd * L; const col = f.color || (sd > 0 ? C.push : C.pull);
    s += arrow(x1, yy, x2, yy, col, 6);
    s += `<text x="${x2 + sd * 5}" y="${yy + 5}" text-anchor="${sd > 0 ? 'start' : 'end'}" class="svg-lbl" fill="${col}">${f.label ?? `${N(f.F)} N`}</text>`;
  }
  if (net) {
    const R = forces.reduce((a, f) => a + f.F * f.dir, 0);
    if (Math.abs(R) > 0.01) s += arrow(cx, y0 - 22, cx + R * k, y0 - 22, C.net, 5, `resultant ${N(Math.abs(R))} N`);
    else s += `<text x="${cx}" y="${y0 - 16}" text-anchor="middle" class="svg-lbl" fill="${C.net}">resultant 0 N</text>`;
  }
  return s + extra + '</svg>';
}

// the live model: mass and two forces as sliders, the crate rolls (no friction: it stands on wheels)
function kraftModel(host) {
  const st = { m: 20, F1: 60, F2: 0, v: 0, x: 0, run: false }; let raf = 0; let last = 0;
  const card = el('div', 'card model-card'); host.append(card);
  card.innerHTML = '<div class="stage-svg"></div><p class="readout2" aria-live="polite"></p><div class="row ctl"></div><div class="sliders"></div>';
  const svgBox = card.querySelector('.stage-svg'); const ro = card.querySelector('.readout2'); const ctl = card.querySelector('.ctl'); const sl = card.querySelector('.sliders');
  const go = el('button', 'primary', '▶ Släpp'); go.type = 'button'; const re = el('button', 'secondary', '↺ Nollställ'); re.type = 'button'; ctl.append(go, re);
  const sm = slider(sl, { label: 'Massa', min: 5, max: 50, step: 5, value: st.m, show: (v) => `${v} kg`, onInput: (v) => { st.m = v; draw(); } });
  const s1 = slider(sl, { label: 'Kraft åt höger →', min: 0, max: 200, step: 10, value: st.F1, show: (v) => `${v} N`, onInput: (v) => { st.F1 = v; draw(); } });
  const s2 = slider(sl, { label: '← Kraft åt vänster', min: 0, max: 200, step: 10, value: st.F2, show: (v) => `${v} N`, onInput: (v) => { st.F2 = v; draw(); } });
  const draw = () => {
    const cx = ((((200 + st.x * 16) % 480) + 480) % 480) - 40;
    const speed = `<text x="392" y="24" text-anchor="end" class="svg-lbl" fill="#33414d">fart ${N(Math.abs(st.v), 1)} m/s ${st.v > 0.05 ? '→' : st.v < -0.05 ? '←' : ''}</text>`;
    svgBox.innerHTML = crateSVG([{ F: st.F1, dir: 1 }, { F: st.F2, dir: -1 }], { m: st.m, cx, extra: speed });
    const R = st.F1 - st.F2; const a = R / st.m;
    ro.innerHTML = `Resulterande kraft: <b>${N(Math.abs(R))} N</b>${R ? (R > 0 ? ' åt höger' : ' åt vänster') : ''} · a = F/m = ${N(Math.abs(R))}/${st.m} = <b>${N(Math.abs(a))} m/s²</b> · ${R === 0 ? (Math.abs(st.v) > 0.05 ? 'farten ändras inte' : 'lådan står still') : st.v * R < 0 ? 'farten minskar' : 'farten ökar'}`;
  };
  const tick = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    st.v = clamp(st.v + ((st.F1 - st.F2) / st.m) * dt, -20, 20); st.x += st.v * dt; draw();
    if (st.run) raf = requestAnimationFrame(tick);
  };
  const play = (on) => { st.run = on; go.textContent = on ? '⏸ Stoppa' : '▶ Släpp'; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  go.onclick = () => play(!st.run);
  re.onclick = () => { play(false); st.v = 0; st.x = 0; draw(); };
  draw();
  return {
    set(o) { play(false); Object.assign(st, o); sm.value = st.m; s1.value = st.F1; s2.value = st.F2; draw(); if (o.run) play(true); },
    stop: () => play(false),
  };
}

let KM = null;
const KRAFT = { n: 6, num: 1, learned: 'räkna ut den resulterande kraften, använda Newtons lagar (F = m · a, kraft och motkraft) och förklara varför något rör sig med konstant fart när krafterna tar ut varandra (FY.7-9.1.9).',
  explore() {
    const box = $('kraft-model'); if (!KM) { KM = kraftModel(box); predictCard($('kraft-predict'), [
      { q: 'Lådan rullar åt höger med 3 m/s. Du ställer in lika stora krafter åt båda hållen (50 N var). Vad händer?',
        options: ['Den fortsätter med samma fart', 'Den stannar direkt', 'Den saktar in och stannar'],
        apply: () => KM.set({ m: 20, F1: 50, F2: 50, v: 3, x: 0, run: true }),
        why: 'Resulterande kraft 0 betyder att <i>farten inte ändras</i> – inte att lådan står still. Det är Newtons första lag (tröghetslagen). I verkligheten stannar saker för att friktion och luft bromsar.' },
      { q: 'Samma kraft, 60 N, drar först en låda på 10 kg och sedan en på 40 kg. Hur skiljer sig accelerationen?',
        options: ['10-kilos­lådan får 4 gånger större acceleration', 'Lika stor – kraften är ju lika stor', '40-kilos­lådan får 4 gånger större acceleration'],
        apply: () => KM.set({ m: 10, F1: 60, F2: 0, v: 0, x: 0, run: true }),
        why: 'a = F/m: 60/10 = 6 m/s² men 60/40 = 1,5 m/s². Dubbla massan ger halva accelerationen. Ändra massan till 40 kg och släpp igen.' },
      { q: 'Lådan rullar åt höger. Du drar med 80 N åt vänster och 20 N åt höger. Vad händer först?',
        options: ['Den bromsar in, stannar och rullar sedan åt vänster', 'Den byter håll direkt', 'Den fortsätter åt höger men långsammare för alltid'],
        apply: () => KM.set({ m: 20, F1: 20, F2: 80, v: 6, x: 0, run: true }),
        why: 'Den resulterande kraften är 60 N åt vänster, så farten åt höger minskar med 3 m/s varje sekund. Efter 2 s är farten 0 – sedan ökar den åt vänster. Kraften ändrar farten, den bestämmer inte riktningen direkt.' },
    ]); }
  },
  leave() { KM?.stop(); },
  make(level, S) {
    const kinds = { 1: ['net2', 'bal3', 'konst', 'stilla', 'weight'], 2: ['fma', 'fma2', 'needF', 'n3', 'bal3'], 3: ['fric2', 'speed', 'hiss', 'kast'] }[level];
    const kind = fresh(S, kinds, (k) => 'k' + k); const t = { level };
    if (kind === 'net2') {
      const a = rnd(6, 20) * 10; const b = rnd(2, a / 10 - 1) * 10;
      t.hints = ['Krafterna drar åt olika håll. Hjälper de varandra eller motverkar de varandra?', 'Krafter åt motsatt håll: dra bort den mindre från den större. Riktningen blir den största kraftens.', `${a} − ${b} = ?`];
      t.why = `Krafterna motverkar varandra: ${a} − ${b} = ${a - b} N åt höger. Det är den resulterande kraften som ändrar lådans rörelse.`;
      return numTask(t, { q: `Två personer drar i en låda: ${a} N åt höger och ${b} N åt vänster. Hur stor är den resulterande kraften?`, answer: a - b, unit: 'N', pre: crateSVG([{ F: a, dir: 1 }, { F: b, dir: -1 }], { net: false }),
        wrongs: [[a + b, 'Du lade ihop krafterna. De drar åt olika håll och motverkar varandra – dra bort den mindre från den större.']] });
    }
    if (kind === 'bal3') {
      const a = rnd(5, 12) * 10; const b = rnd(2, 8) * 10; const c = rnd(2, (a + b) / 10 - 2) * 10; const need = a + b - c;
      t.hints = ['Konstant fart – vad säger Newtons första lag om den resulterande kraften?', 'Den resulterande kraften ska vara 0: krafterna åt höger ska vara lika stora som krafterna åt vänster tillsammans.', `Åt höger: ${a} + ${b} = ${a + b} N. Åt vänster finns redan ${c} N.`];
      t.why = `Konstant fart betyder resulterande kraft 0. Åt höger ${a} + ${b} = ${a + b} N, åt vänster ${c} + ${need} = ${a + b} N.`;
      t.checkLabel = 'Kontrollera';
      t.render = (h) => {
        h.insertAdjacentHTML('beforeend', `<p class="question">Lådan rullar med <b>konstant fart</b>. Ställ in den okända kraften åt vänster så att det stämmer.</p><div class="stage-svg"></div>`);
        const box = h.querySelector('.stage-svg');
        const draw = (x) => { box.innerHTML = crateSVG([{ F: a, dir: 1 }, { F: b, dir: 1 }, { F: c, dir: -1 }, { F: x, dir: -1, color: C.net, label: `? = ${x} N` }]); };
        t.sl = slider(h, { label: 'Okänd kraft åt vänster', min: 0, max: 200, step: 10, value: 0, show: (v) => `${v} N`, onInput: draw }); draw(0);
      };
      t.check = () => { const x = t.sl.value; if (x === need) return { ok: true }; const R = a + b - c - x;
        return { ok: false, msg: `Nu är den resulterande kraften ${Math.abs(R)} N åt ${R > 0 ? 'höger – lådan skulle öka farten' : 'vänster – lådan skulle bromsa in'}.` }; };
      t.done = () => t.sl.lock();
      return t;
    }
    if (kind === 'konst') {
      t.hints = ['Farten ändras inte. Vad säger det om den resulterande kraften?', 'Newtons första lag: resulterande kraft 0 ⇔ farten och riktningen ändras inte.', 'Om kraften framåt vore större skulle bilen öka farten.'];
      t.why = 'Konstant fart betyder att den resulterande kraften är 0: motorns kraft framåt tar precis ut luftmotståndet och friktionen bakåt. En större kraft framåt behövs bara när bilen ska <i>öka</i> farten.';
      return choice(t, { q: 'En bil kör med konstant fart 80 km/h på en rak väg. Vilket stämmer om krafterna på bilen?',
        answers: ['Kraften framåt är lika stor som motståndet bakåt', ['Kraften framåt är större än motståndet', 'Då skulle bilen öka farten. Det är en vanlig tanke att något som rör sig måste ha en ”överskottskraft” – men det behövs bara för att ändra farten.'], ['Det verkar inga krafter alls på bilen', 'Motorn driver och luften och vägen bromsar – men de tar ut varandra.'], ['Motståndet är större än kraften framåt', 'Då skulle bilen bromsa in.']] });
    }
    if (kind === 'stilla') {
      t.hints = ['Boken ändrar inte sin rörelse. Vad betyder det för krafterna?', 'Rita krafterna på boken: en nedåt från jorden – och en till.', 'Om bara tyngdkraften verkade skulle boken falla.'];
      t.why = 'Boken står still, så den resulterande kraften är 0. Tyngdkraften drar nedåt och bordet trycker uppåt med en lika stor kraft (normalkraft). Bordet ”böjer sig” en aning och trycker tillbaka.';
      return choice(t, { q: 'En bok ligger stilla på ett bord. Vilket stämmer?',
        answers: ['Tyngdkraften nedåt och bordets kraft uppåt är lika stora', ['Inga krafter verkar på boken', 'Tyngdkraften verkar alltid. Boken står still för att en annan kraft tar ut den.'], ['Bordet påverkar inte boken – det är bara i vägen', 'Ett bord kan trycka: utan bordets kraft uppåt skulle boken falla.'], ['Tyngdkraften är lite större, annars skulle boken sväva', 'Om tyngdkraften vore större skulle boken accelerera nedåt – genom bordet.']] });
    }
    if (kind === 'weight') {
      const m = pick([3, 6, 8, 12, 45, 55, 70]);
      t.hints = ['Massa mäts i kg, kraft i newton (N). Hur hänger de ihop på jorden?', 'Tyngdkraft = massa · g. Räkna med g ≈ 10 N/kg.', `${m} · 10 = ?`];
      t.why = `Tyngdkraften F = m · g ≈ ${m} kg · 10 N/kg = ${m * 10} N. Massan (${m} kg) är densamma på månen, men tyngden är där bara ungefär en sjättedel.`;
      return numTask(t, { q: `Hur stor tyngdkraft verkar på ${m < 20 ? 'en ryggsäck' : 'en person'} med massan ${m} kg? Räkna med g ≈ 10 N/kg.`, answer: m * 10, unit: 'N',
        wrongs: [[m, 'Det är massan i kg. Tyngdkraften är en kraft och mäts i newton: massan gånger 10.'], [m / 10, 'Du delade. Tyngdkraft = massa · g.']] });
    }
    if (kind === 'fma') {
      const m = pick([5, 10, 20, 25, 40, 50]); const a = pick([0.5, 1, 2, 3, 4]); const F = m * a; const thing = pick(['en kälke', 'en låda', 'en vagn']);
      t.hints = ['Newtons andra lag kopplar ihop kraft, massa och acceleration.', 'F = m · a, alltså a = F / m.', `a = ${N(F)} / ${m}`];
      t.why = `a = F/m = ${N(F)} N / ${m} kg = ${N(a)} m/s². Farten ökar med ${N(a)} m/s varje sekund.`;
      return numTask(t, { q: `Den resulterande kraften på ${thing} med massan ${m} kg är ${N(F)} N. Hur stor blir accelerationen?`, answer: a, unit: 'm/s²',
        wrongs: [[F * m, 'Du multiplicerade. a = F/m: kraften delad med massan.'], [m / F, 'Du delade åt fel håll: a = F/m, inte m/F.']] });
    }
    if (kind === 'fma2') {
      const m = pick([10, 20, 25, 40]); const a = pick([1, 2, 3]); const b = rnd(2, 6) * 10; const f = b + m * a;
      t.hints = ['Två steg: först den resulterande kraften, sedan accelerationen.', 'Resulterande kraft = större − mindre. Sedan a = F/m.', `${f} − ${b} = ${f - b} N. a = ${f - b}/${m}.`];
      t.why = `Resulterande kraft ${f} − ${b} = ${f - b} N. a = ${f - b}/${m} = ${N(a)} m/s².`;
      return numTask(t, { q: `En vagn på ${m} kg dras med ${f} N åt höger, och ${b} N bromsar åt vänster. Hur stor blir accelerationen?`, answer: a, unit: 'm/s²', pre: crateSVG([{ F: f, dir: 1 }, { F: b, dir: -1, color: C.fric }], { m, net: false }),
        wrongs: [[(f + b) / m, 'Du lade ihop krafterna. Den som bromsar drar åt andra hållet – dra bort den.'], [f / m, 'Du räknade bara med dragkraften. Det är den resulterande kraften som ger accelerationen.']] });
    }
    if (kind === 'needF') {
      const m = pick([30, 45, 60, 80]); const a = pick([2, 3, 4, 5]);
      t.hints = ['Vilken lag säger hur stor kraft som behövs för en viss acceleration?', 'F = m · a.', `${m} · ${a} = ?`];
      t.why = `F = m · a = ${m} kg · ${a} m/s² = ${m * a} N (resulterande kraft).`;
      return numTask(t, { q: `En sprinter med massan ${m} kg ökar farten med ${a} m/s varje sekund i starten. Hur stor resulterande kraft verkar på hen?`, answer: m * a, unit: 'N',
        wrongs: [[m * 10, 'Det är tyngdkraften. Frågan gäller kraften framåt som ger accelerationen.'], [m / a, 'F = m · a – multiplicera.']] });
    }
    if (kind === 'n3') {
      const v = pick([0, 1, 2]);
      t.hints = ['Newtons tredje lag handlar om kraft och motkraft.', 'Två föremål som påverkar varandra får lika stora krafter, åt motsatt håll – alltid.', 'Skillnaden syns i accelerationen: a = F/m.'];
      if (v === 0) {
        t.why = 'Kraft och motkraft är alltid lika stora (Newtons tredje lag). Den lilla bilen får mycket större acceleration – därför skadas den mer – eftersom samma kraft delas med en mindre massa.';
        return choice(t, { q: 'En lastbil krockar med en liten bil. Vilken bil får den största kraften på sig under krocken?',
          answers: ['Krafterna är lika stora', ['Den lilla bilen', 'Den lilla bilen skadas mer, men inte för att kraften är större: samma kraft ger större acceleration på en mindre massa.'], ['Lastbilen', 'Kraft och motkraft är lika stora, åt motsatt håll.'], ['Den som kör fortast', 'Farten påverkar hur stora krafterna blir – men de är ändå lika stora på båda.']] });
      }
      if (v === 1) {
        t.why = 'Väggen trycker tillbaka med lika stor kraft, 50 N (Newtons tredje lag). Därför rullar du bakåt på skateboarden.';
        return choice(t, { q: 'Du står på en skateboard och knuffar på en vägg med 50 N. Vad händer?',
          answers: ['Väggen knuffar dig med 50 N och du rullar bakåt', ['Ingenting – väggen kan inte knuffa', 'Väggen trycker tillbaka med en lika stor kraft – det är den som får dig att rulla.'], ['Väggen knuffar dig med mindre kraft eftersom den inte rör sig', 'Väggen rör sig inte för att den sitter fast i huset, men kraften är ändå lika stor.'], ['Väggen knuffar dig med mer än 50 N', 'Kraft och motkraft är alltid lika stora.']] });
      }
      t.why = 'Raketen trycker ut gasen bakåt, och gasen trycker raketen framåt med lika stor kraft. Det behövs ingen luft att ”ta spjärn mot” – därför fungerar raketer i rymden.';
      return choice(t, { q: 'Hur kan en raket öka farten i rymden där det inte finns någon luft?',
        answers: ['Den trycker gas bakåt, och gasen trycker raketen framåt', ['Den tar spjärn mot luften bakom', 'I rymden finns ingen luft. Kraft och motkraft verkar mellan raketen och gasen.'], ['Det kan den inte – den rullar bara vidare', 'Jo, raketmotorer fungerar i rymden.'], ['Tyngdkraften från solen drar den framåt', 'Den kan påverka banan, men det är motorn som ändrar farten när den startas.']] });
    }
    if (kind === 'fric2') {
      const m = pick([20, 25, 40, 50]); const a = pick([0.5, 1, 2]); const P = rnd(6, 15) * 10; const Q = P + m * a;
      t.hints = ['Vad säger konstant fart om friktionen i första delen?', 'Konstant fart ⇒ friktionen är lika stor som dragkraften, ' + P + ' N. Den är densamma när du drar hårdare.', `Resulterande kraft: ${Q} − ${P} = ${Q - P} N. a = ${Q - P}/${m}.`];
      t.why = `Konstant fart med ${P} N betyder att friktionen är ${P} N. Med ${Q} N blir den resulterande kraften ${Q - P} N, och a = ${Q - P}/${m} = ${N(a)} m/s².`;
      return numTask(t, { q: `Du drar en låda på ${m} kg längs golvet med ${P} N och den glider med <b>konstant fart</b>. Sedan drar du med ${Q} N. Hur stor blir accelerationen?`, answer: a, unit: 'm/s²',
        wrongs: [[Q / m, `Du glömde friktionen. Den är ${P} N – det vet du från den konstanta farten.`], [P / m, 'Det är friktionen delad med massan. Det är skillnaden mellan krafterna som ger accelerationen.']] });
    }
    if (kind === 'speed') {
      const m = pick([20, 25, 40, 50]); const a = pick([1, 2, 4]); const F = m * a; const tt = pick([3, 4, 5, 6]);
      t.hints = ['Två steg: hur snabbt ändras farten, och hur länge?', 'a = F/m ger hur många m/s farten ökar per sekund. Gånger tiden.', `a = ${F}/${m} = ${a} m/s². Efter ${tt} s: ${a} · ${tt}.`];
      t.why = `a = ${F}/${m} = ${a} m/s², så farten ökar med ${a} m/s varje sekund: ${a} · ${tt} = ${a * tt} m/s.`;
      return numTask(t, { q: `En vagn på ${m} kg står still. En resulterande kraft på ${F} N verkar på den i ${tt} sekunder. Hur stor är farten sedan?`, answer: a * tt, unit: 'm/s',
        wrongs: [[a, `Det är accelerationen – farten ökar med så mycket <i>varje</i> sekund, i ${tt} sekunder.`], [F * tt / 10, 'Kolla stegen: först a = F/m, sedan gånger tiden.']] });
    }
    if (kind === 'hiss') {
      const m = pick([500, 600, 800, 1000]); const a = pick([1, 2]);
      t.hints = ['Vilka krafter verkar på hissen? En uppåt och en nedåt.', 'Den resulterande kraften uppåt ska vara m · a. Vajern ska dessutom bära tyngden m · g.', `Tyngd: ${m} · 10 = ${m * 10} N. Resulterande: ${m} · ${a} = ${m * a} N. Lägg ihop.`];
      t.why = `Vajern − tyngd = m · a, så vajern = ${m * 10} + ${m * a} = ${m * (10 + a)} N. Därför känns det tyngre i benen när hissen startar uppåt.`;
      return numTask(t, { q: `En hiss (med passagerare) har massan ${m} kg. Den startar uppåt och ökar farten med ${a} m/s². Hur stor kraft drar vajern uppåt med? Räkna med g ≈ 10 N/kg.`, answer: m * (10 + a), unit: 'N',
        wrongs: [[m * 10, 'Det är bara tyngden. Då blir den resulterande kraften 0 och hissen skulle inte öka farten.'], [m * a, 'Det är den resulterande kraften. Vajern ska också bära hissens tyngd.'], [m * (10 - a), 'Hissen ökar farten uppåt – då måste vajern dra mer än tyngden, inte mindre.']] });
    }
    // kast
    t.hints = ['Tänk på när handen rör bollen – och när den inte gör det.', 'Efter kastet: vilka föremål rör bollen eller drar i den?', 'Bollen fortsätter uppåt för att den har fart, inte för att något knuffar. Vad bromsar den?'];
    t.why = 'Efter kastet verkar bara tyngdkraften (nedåt), hela vägen. Den bromsar bollen på väg upp, stannar den i toppen och ökar farten nedåt. Ingen kraft ”följer med” bollen från handen.';
    return choice(t, { q: 'En boll kastas rakt upp. Vilka krafter verkar på den på väg upp, efter att den lämnat handen? Bortse från luften.',
      answers: ['Bara tyngdkraften, nedåt', ['En kraft uppåt från kastet, större än tyngdkraften', 'Kastkraften verkar bara medan bollen är i handen. Bollen fortsätter uppåt för att den har fart (tröghet).'], ['Tyngdkraften och en lika stor kraft uppåt', 'Då skulle farten vara konstant. Bollen bromsar ju in.'], ['Ingen kraft alls i högsta punkten', 'Tyngdkraften verkar hela tiden – också i toppen, där farten är 0 ett ögonblick.']] });
  } };
