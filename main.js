'use strict';
// Kraftlabbet – wiring: the stations, the stored levels and mastery. Content lives in kraft.js … quiz.js.
const SIDS = ['kraft', 'havst', 'tryck', 'frik', 'energi', 'quiz'];
const CFG = { kraft: KRAFT, havst: HAVST, tryck: TRYCK, frik: FRIK, energi: ENERGI, quiz: QUIZ };
for (const sid of SIDS) {
  $(sid + '-play').innerHTML = `<div class="ladder" id="${sid}-ladder"></div><div class="task-host" id="${sid}-task"></div>
    <div class="hints" id="${sid}-hints" aria-live="polite"></div><p class="feedback" id="${sid}-fb" aria-live="assertive"></p>
    <div class="row actions"><button class="secondary" id="${sid}-hint" type="button">Ledtråd</button><button class="primary" id="${sid}-check" type="button">Svara</button><button class="primary" id="${sid}-next" type="button" hidden>Nästa</button></div>`;
}
G = game({ id: 'kraftlabbet', stations: SIDS.map((sid) => ({ id: sid, max: CFG[sid].n * 2, start: () => open(sid, CFG[sid]) })) });
G.cleanups.push(() => { KEYS = null; for (const c of Object.values(CFG)) c.leave?.(); });
levels = G.store.get('levels', {}); mastered = G.store.get('mastered', {});
showLevels();
