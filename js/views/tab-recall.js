// Tab 4 — Rapid visual recall, three modes (no MCQs):
//   A · click-to-reveal boards · B · drag-and-drop / tap-to-place builder · C · type-to-recall with a smart matcher
import { esc } from '../svg.js';

const KEY = 'mbs-mastery-v1';
const PHOS = [
  { id: 'gs', e: 'Glycogen synthase', p: 'INACTIVE', d: 'ACTIVE', i: 'De-P → ON (synthesis)', g: 'P → OFF (liver)' },
  { id: 'gp', e: 'Glycogen phosphorylase', p: 'ACTIVE', d: 'INACTIVE', i: 'De-P → OFF', g: 'P → ON (degradation)' },
  { id: 'acc', e: 'Acetyl-CoA carboxylase', p: 'INACTIVE', d: 'ACTIVE', i: 'De-P → ON (+ citrate)', g: 'P via AMPK → OFF (+ palmitoyl-CoA)' },
];
const TRAPS = [
  { q: 'Which molecule exits the mitochondrion in FA synthesis, and which in the urea cycle?', a: 'FA synthesis: CITRATE. Urea cycle: CITRULLINE. (Instructor’s handwritten reminder.)' },
  { q: 'Where does glycerol enter gluconeogenesis?', a: 'As DHAP, NOT pyruvate (glycerol kinase → glycerol 3-P DH). It bypasses pyruvate carboxylase and PEPCK.' },
  { q: 'Why can’t the liver oxidize ketone bodies?', a: 'It lacks succinyl-CoA:acetoacetate CoA transferase.' },
  { q: 'Why can’t RBCs use ketone bodies or fatty acids?', a: 'No mitochondria (ketolysis and β-oxidation are matrix pathways).' },
  { q: 'When does the brain use ketone bodies?', a: 'ONLY in prolonged fasting (>3 days), for ~2/3 of its energy → spares muscle protein.' },
  { q: 'Why can’t skeletal muscle release glucose into blood?', a: 'It lacks glucose 6-phosphatase; muscle G6P goes into glycolysis.' },
  { q: 'What does glucagon do to skeletal muscle?', a: 'Nothing: glucagon acts mainly on liver and has NO effect on skeletal muscle.' },
  { q: 'End product of the PPP oxidative phase, and which cofactor?', a: 'Ribulose 5-phosphate (NOT xylulose 5-P) and 2 NADPH (NOT NADH).' },
  { q: 'Which glycolytic intermediates come out of the non-oxidative PPP?', a: 'Fructose 6-P and glyceraldehyde 3-P.' },
  { q: 'Which enzyme is shared by glycogen synthesis and degradation?', a: 'Phosphoglucomutase (G6P ⇄ G1P).' },
  { q: 'Which enzyme is shared by liver glycogen degradation and gluconeogenesis?', a: 'Glucose 6-phosphatase (ER, liver only).' },
  { q: 'Which ketone body is exhaled, and which two are blood fuels?', a: 'Acetone is exhaled (not a fuel). Acetoacetate and β-hydroxybutyrate (≈1:3) are the blood fuels.' },
  { q: 'Reducing cofactor for FA synthesis, and how much per palmitate?', a: '14 NADPH (from the PPP), NOT 14 NADH.' },
  { q: 'Where does adipose get glycerol 3-P for TG synthesis?', a: 'Only from DHAP via glycolysis (adipose lacks glycerol kinase) → it stores fat only in the fed state.' },
  { q: 'What inhibits CPT I, and why does it matter?', a: 'Malonyl-CoA (made by ACC in the fed state) → no β-oxidation while FA synthesis runs.' },
  { q: 'What activates CPS I?', a: 'N-acetylglutamate (made from glutamate + acetyl-CoA by NAG synthase, which arginine activates).' },
];
// m metabolite (always shown) · e enzyme · c cofactor · r regulator (maskable) · > arrow
const STRIPS = [
  ['Glycogen synthesis', 'm:Glucose > e:Hexokinase / glucokinase c:ATP → ADP > m:G6P > e:Phosphoglucomutase > m:G1P > e:UDP-glucose pyrophosphorylase c:UTP → PPi > m:UDP-glucose > e:Glycogen synthase (RL) e:Branching enzyme (4:6) r:Insulin → de-P → ON > m:Glycogen'],
  ['Glycogen degradation', 'm:Glycogen > e:Glycogen phosphorylase (RL) c:Pi e:Debranching enzyme r:Glucagon / epinephrine → P → ON r:AMP + (muscle) r:Glucose ⊣ (liver) > m:G1P > e:Phosphoglucomutase > m:G6P > e:Glucose 6-phosphatase (liver ER) > m:Free glucose'],
  ['Pentose phosphate pathway (oxidative)', 'm:G6P > e:G6PD (RL) c:NADPH r:NADPH ⊣ G6PD > m:6-Phosphogluconolactone > e:Gluconolactonase c:H₂O > m:6-Phosphogluconate > e:6-Phosphogluconate DH c:NADPH + CO₂ > m:Ribulose 5-P > e:Isomerase > m:Ribose 5-P'],
  ['Gluconeogenesis bypasses', 'm:Pyruvate > e:Pyruvate carboxylase (matrix) c:Biotin, CO₂, ATP r:Acetyl-CoA (+) > m:OAA > e:PEPCK c:GTP r:↑ Glucagon, epinephrine, cortisol > m:PEP > e:Phosphoglycerate kinase c:ATP > e:G3P dehydrogenase c:NADH > m:F1,6-BP > e:Fructose 1,6-bisphosphatase r:⊣ AMP, F2,6-BP > m:F6P > m:G6P > e:Glucose 6-phosphatase (ER) > m:Glucose'],
  ['FA activation, shuttle & β-oxidation', 'm:Fatty acid > e:Fatty acyl-CoA synthetase c:ATP → AMP + 2 Pi > m:Fatty acyl-CoA > e:CPT I (RL) r:Malonyl-CoA ⊣ > e:Carnitine:acylcarnitine translocase > e:CPT II > e:Acyl-CoA DH c:FAD → FAD(2H) > e:Enoyl-CoA hydratase c:H₂O > e:β-Hydroxyacyl-CoA DH c:NAD⁺ → NADH > e:Thiolase > m:Acetyl-CoA'],
  ['Ketogenesis (liver) & ketolysis', 'm:2 Acetyl-CoA > e:Thiolase > m:Acetoacetyl-CoA > e:HMG-CoA synthase > m:HMG-CoA > e:HMG-CoA lyase > m:Acetoacetate > e:β-HB dehydrogenase c:NADH → NAD⁺ > m:β-Hydroxybutyrate > m:Extrahepatic acetoacetate > e:Succinyl-CoA:acetoacetate CoA transferase c:Succinyl-CoA → succinate > e:Thiolase > m:2 Acetyl-CoA → TCA'],
  ['Fatty acid synthesis', 'm:Citrate (exits mito) > e:Citrate lyase c:ATP > m:Acetyl-CoA > e:Acetyl-CoA carboxylase (RL) c:Biotin, CO₂, ATP r:Insulin, citrate (+) r:Glucagon/AMPK, palmitoyl-CoA (−) > m:Malonyl-CoA > e:Fatty acid synthase c:14 NADPH > m:Palmitate'],
  ['Triacylglycerol synthesis', 'm:DHAP > e:Glycerol 3-P dehydrogenase c:NADH > m:Glycerol 3-P > e:Glycerol 3-P acyltransferase c:2 fatty acyl-CoA > m:Phosphatidic acid > e:Phosphatidic acid phosphatase c:− Pi > m:DAG > e:Diglyceride acyltransferase c:3rd fatty acyl-CoA > m:Triacylglycerol'],
  ['Urea cycle', 'm:NH₃ + HCO₃⁻ > e:CPS I (RL) c:2 ATP r:N-Acetylglutamate (+) > m:Carbamoyl phosphate > e:Ornithine transcarbamoylase > m:Citrulline (exits mito) > e:Argininosuccinate synthetase c:Aspartate + ATP → AMP + PPi > m:Argininosuccinate > e:Argininosuccinate lyase c:Fumarate → TCA > m:Arginine > e:Arginase c:H₂O > m:Urea + ornithine'],
];
function parseStrip(s) {
  const out = [];
  s.split(' > ').forEach((seg, i) => {
    if (i) out.push({ k: '>' });
    for (const p of seg.split(/ (?=[mecr]:)/)) {
      const m = p.match(/^([mecr]):(.*)$/);
      if (m) out.push({ k: m[1], t: m[2] });
    }
  });
  return out;
}

function initBoards(store) {
  let mastered = {};
  try { mastered = JSON.parse(store.get(KEY) || '{}') || {}; } catch { mastered = {}; }
  const save = () => store.set(KEY, JSON.stringify(mastered));
  const mask = (id, html, extra = '') => `<button type="button" class="mask hidden ${mastered[id] ? 'mastered' : ''} ${extra}" data-id="${id}" aria-label="Hidden answer: tap to reveal"><span class="ans">${html}</span></button>`;
  const cls = (v) => (v === 'ACTIVE' ? 'on' : v === 'INACTIVE' ? 'off' : 'info');

  const boards = document.getElementById('recallBoards');
  boards.innerHTML = `
    <section class="card board" data-cat="phos"><h3>1 · Phosphorylation rapid-fire</h3><p class="mute">Insulin → protein phosphatase → de-P. Glucagon → cAMP → PKA → P.</p>
      <div class="phos-grid"><div class="h">Enzyme</div><div class="h">Phosphorylated</div><div class="h">Dephosphorylated</div><div class="h">Insulin effect</div><div class="h">Glucagon effect</div>
      ${PHOS.map((r) => `<div class="e">${esc(r.e)}</div>${mask(`ph-${r.id}-p`, `<span class="ptag">P</span> <span class="tag ${cls(r.p)}">${r.p}</span>`)}${mask(`ph-${r.id}-d`, `<span class="tag ${cls(r.d)}">${r.d}</span>`)}${mask(`ph-${r.id}-i`, esc(r.i))}${mask(`ph-${r.id}-g`, esc(r.g))}`).join('')}</div></section>
    <section class="card board" data-cat="traps"><h3>2 · Compartment & transport traps</h3><p class="mute">Say the answer out loud, then reveal.</p>
      <div class="trap-grid">${TRAPS.map((t, k) => `<div class="trap"><div class="q">${esc(t.q)}</div>${mask(`tr-${k}`, esc(t.a))}</div>`).join('')}</div></section>
    <section class="card board" data-cat="blank"><div class="strip-head"><div><h3>3 · Blank-diagram recall</h3><p class="mute">Metabolites stay visible; enzymes, cofactors and regulators are masked on the pathway flow.</p></div>
      <button type="button" class="btn" id="maskLabels" aria-pressed="true">Mask labels: ON</button></div>
      ${STRIPS.map(([n, s], k) => `<div class="strip"><h4>${esc(n)}</h4><div class="flow">${parseStrip(s).map((tk, j) => tk.k === '>' ? '<span class="arrow">→</span>' : tk.k === 'm' ? `<span class="tok">${esc(tk.t)}</span>` : mask(`st-${k}-${j}`, esc(tk.t), `tok ${tk.k}`)).join('')}</div></div>`).join('')}</section>`;

  const counter = document.getElementById('rcCounter');
  const paint = () => {
    const all = [...boards.querySelectorAll('.board:not([hidden]) .mask')];
    const rev = all.filter((m) => !m.classList.contains('hidden')).length;
    const mas = all.filter((m) => m.classList.contains('mastered')).length;
    counter.textContent = `Revealed ${rev} / ${all.length} · Mastered ${mas}`;
  };
  boards.addEventListener('click', (ev) => {
    const m = ev.target.closest('.mask');
    if (!m) return;
    if (m.classList.contains('hidden')) { m.classList.remove('hidden'); m.setAttribute('aria-label', 'Revealed: tap to mark mastered'); }
    else {
      const on = m.classList.toggle('mastered');
      if (on) mastered[m.dataset.id] = 1; else delete mastered[m.dataset.id];
      save();
    }
    paint();
  });
  const setAll = (hidden, scope = boards) => scope.querySelectorAll('.mask').forEach((m) => m.classList.toggle('hidden', hidden));
  document.getElementById('rcHide').addEventListener('click', () => { setAll(true); paint(); });
  document.getElementById('rcShow').addEventListener('click', () => { setAll(false); paint(); });
  document.getElementById('rcResetM').addEventListener('click', () => {
    mastered = {}; save();
    boards.querySelectorAll('.mask.mastered').forEach((m) => m.classList.remove('mastered'));
    paint();
  });
  const ml = document.getElementById('maskLabels');
  ml.addEventListener('click', () => {
    const on = ml.getAttribute('aria-pressed') !== 'true';
    ml.setAttribute('aria-pressed', String(on));
    ml.textContent = `Mask labels: ${on ? 'ON' : 'OFF'}`;
    setAll(on, boards.querySelector('[data-cat="blank"]'));
    paint();
  });

  const F = [['all', 'All boards'], ['phos', 'Phosphorylation'], ['traps', 'Traps'], ['blank', 'Blank diagrams']];
  const fl = document.getElementById('rcFilters');
  fl.innerHTML = F.map(([v, l]) => `<button type="button" class="pill" data-f="${v}" aria-pressed="${v === 'all'}">${esc(l)}</button>`).join('');
  fl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-f]');
    if (!b) return;
    fl.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    boards.querySelectorAll('.board').forEach((s) => { s.hidden = b.dataset.f !== 'all' && s.dataset.cat !== b.dataset.f; });
    paint();
  });
  paint();
}

/* =====================================================================
   Modes B and C share one exercise model
   ===================================================================== */
const BEST_KEY = 'mbs-recall-best-v1';
const MODE_KEY = 'mbs-recall-mode';
const TYPE_NAME = { m: 'Substrate / product', e: 'Enzyme', c: 'Cofactor / energy', r: 'Regulator', z: 'Compartment' };
const CATS = [['all', 'All'], ['e', 'Enzymes'], ['m', 'Substrates & Products'], ['c', 'Cofactors & Energy'], ['r', 'Regulators']];
const PHOS_GRID = [
  ['Glycogen synthase', 'INACTIVE', 'ACTIVE', 'ON', 'OFF'],
  ['Glycogen phosphorylase', 'ACTIVE', 'INACTIVE', 'OFF', 'ON'],
  ['Acetyl-CoA carboxylase', 'INACTIVE', 'ACTIVE', 'ON', 'OFF'],
];
const COMPARTMENTS = [
  ['Glycogen synthase & glycogen phosphorylase', 'Cytosol'],
  ['Glucose 6-phosphatase', 'ER'],
  ['G6PD (pentose phosphate pathway)', 'Cytosol'],
  ['Pyruvate carboxylase', 'Mitochondrial matrix'],
  ['PEPCK', 'Cytosol'],
  ['Fatty acyl-CoA synthetase (FA activation)', 'Outer mitochondrial membrane'],
  ['CPT I', 'Outer mitochondrial membrane'],
  ['Carnitine:acylcarnitine translocase', 'Inner mitochondrial membrane'],
  ['β-Oxidation spiral', 'Mitochondrial matrix'],
  ['Ketogenesis (HMG-CoA synthase, HMG-CoA lyase)', 'Mitochondrial matrix'],
  ['Citrate lyase, ACC & fatty acid synthase', 'Cytosol'],
  ['TG synthesis (glycerol 3-P acyltransferase → DGAT)', 'Cytosol'],
  ['CPS I & OTC', 'Mitochondrial matrix'],
  ['Argininosuccinate synthetase, lyase & arginase', 'Cytosol'],
];
const EXERCISES = [
  ...STRIPS.map(([n, src], k) => ({ id: `strip-${k}`, name: n, kind: 'flow', toks: parseStrip(src) })),
  { id: 'phos', name: 'Phosphorylation rapid-fire', kind: 'phos' },
  { id: 'comp', name: 'Compartments', kind: 'comp' },
];

/* ---------- smart matcher ---------- */
const GREEK = { 'β': 'beta', 'α': 'alpha', 'ω': 'omega', 'Δ': 'delta', '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁺': '', '⁻': '' };
// applied in order to BOTH the answer and the guess, so any alias collapses to one canonical spelling
const CANON = [
  [/glucose6phosphatase|g6pase/g, 'g6pase'],
  [/glucose6phosphatedehydrogenase|g6pdehydrogenase|g6pdh|g6pd/g, 'g6pd'],
  [/glucose6phosphate|glucose6p|g6p(?![a-z])/g, 'g6p'],
  [/glucose1phosphate|glucose1p/g, 'g1p'],
  [/phosphoenolpyruvatecarboxykinase|pepcarboxykinase|pepck/g, 'pepck'],
  [/phosphoenolpyruvate/g, 'pep'],
  [/fructose16bisphosphatase1|fructose16bisphosphatase|fbpase1|fbpase/g, 'fbpase'],
  [/fructose16bisphosphate|fructose16bp|f16bp/g, 'f16bp'],
  [/dihydroxyacetonephosphate|dhap/g, 'dhap'],
  [/oxaloacetate|oaa/g, 'oaa'],
  [/glyceraldehyde3phosphate|glyceraldehyde3p/g, 'g3p'],
  [/glycerol3phosphate/g, 'glycerol3p'],
  [/fructose6phosphate|fructose6p/g, 'f6p'],
  [/ribose5phosphate|ribose5p/g, 'r5p'],
  [/ribulose5phosphate/g, 'ribulose5p'],
  [/acetylcoacarboxylase/g, 'acc'],
  [/fattyacidsynthase/g, 'fas'],
  [/carnitinepalmitoyltransferaseii|carnitinepalmitoyltransferase2|cptii|cpt2/g, 'cpt2'],
  [/carnitinepalmitoyltransferasei|carnitinepalmitoyltransferase1|cpti|cpt1/g, 'cpt1'],
  [/carbamoylphosphatesynthetasei|carbamoylphosphatesynthetase1|cpsi|cps1/g, 'cps1'],
  [/ornithinetranscarbamoylase|otc/g, 'otc'],
  [/nacetylglutamate|nag(?!s)/g, 'nag'],
  [/diglycerideacyltransferase|diacylglycerolacyltransferase|dgat/g, 'dgat'],
  [/betahydroxybutyrate|betahb|bhb/g, 'bhb'],
  [/acetoacetate|acac/g, 'acac'],
  [/fadh2|fad2h/g, 'fad2h'],
  [/dehydrogenase/g, 'dh'],
];
function norm(str) {
  let t = String(str).toLowerCase().replace(/[βαωΔ₀-₄⁰¹²³⁴⁺⁻]/g, (ch) => GREEK[ch] ?? ch).replace(/[^a-z0-9]/g, '');
  for (const [re, to] of CANON) t = t.replace(re, to);
  return t;
}
const stripParen = (a) => a.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
const parts = (a) => a.split(/\s*(?:,|\+|\band\b|&)\s*/).map(norm).filter(Boolean).sort().join('|');
function accepted(ans) {
  const out = new Set([norm(ans), norm(stripParen(ans))]);
  // "Hexokinase / glucokinase": either name alone is fine
  if (ans.includes(' / ')) for (const s of stripParen(ans).split(' / ')) out.add(norm(s));
  return out;
}
export function isMatch(guess, ans) {
  const g = norm(guess);
  if (!g) return false;
  if (accepted(ans).has(g)) return true;
  // multi-part answers ("Biotin, CO₂, ATP") in any order
  const a = parts(stripParen(ans));
  return a.includes('|') && a === parts(guess);
}
function hintFor(ans, level) {
  const base = stripParen(ans);
  if (level === 1) return base.slice(0, Math.min(3, base.length)) + '…';
  const first = base.split(/\s+/)[0];
  return first.length < base.length ? first + ' …' : base.slice(0, Math.max(3, Math.ceil(base.length / 2))) + '…';
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- build an exercise into html + blank list ---------- */
function build(ex, cat, blank) {
  const blanks = [];
  const B = (ans, type) => { blanks.push({ ans, type }); return blank(blanks.length - 1, ans, type); };
  let html = '';
  if (ex.kind === 'flow') {
    const mIdx = ex.toks.map((t, j) => (t.k === 'm' ? j : -1)).filter((j) => j >= 0);
    const first = mIdx[0], last = mIdx[mIdx.length - 1];
    const isBlank = (t, j) => {
      if (t.k === '>') return false;
      if (cat === 'all') return !(t.k === 'm' && (j === first || j === last));
      if (cat === 'm') return t.k === 'm' && j !== first;
      return t.k === cat;
    };
    html = `<div class="flow pr-flow">${ex.toks.map((t, j) => (t.k === '>' ? '<span class="arrow">→</span>' : isBlank(t, j) ? B(t.t, t.k) : `<span class="tok given ${t.k}">${esc(t.t)}</span>`)).join('')}</div>`;
  } else if (ex.kind === 'phos') {
    html = `<div class="pr-grid phos"><div class="h">Enzyme</div><div class="h"><span class="ptag">P</span> Phosphorylated</div><div class="h">Dephosphorylated</div><div class="h">Insulin (fed)</div><div class="h">Glucagon (fasting)</div>
      ${PHOS_GRID.map(([e, ...a]) => `<div class="e">${esc(e)}</div>${a.map((x) => `<div class="c">${B(x, 'r')}</div>`).join('')}`).join('')}</div>`;
  } else {
    html = `<div class="pr-grid comp">${COMPARTMENTS.map(([q, a]) => `<div class="q">${esc(q)}</div><div class="c">${B(a, 'z')}</div>`).join('')}</div>`;
  }
  return { html, blanks };
}

function initPractice(store, root) {
  let best = {};
  try { best = JSON.parse(store.get(BEST_KEY) || '{}') || {}; } catch { best = {}; }
  const saveBest = () => store.set(BEST_KEY, JSON.stringify(best));
  const st = { mode: 'B', ex: EXERCISES[0].id, cat: 'e', hard: false };
  root.innerHTML = `
    <div class="card practice">
      <div class="pr-head"><div><h3 id="prTitle"></h3><p class="mute" id="prHelp"></p></div>
        <button type="button" class="btn" id="prHard" aria-pressed="false">Hard mode: OFF</button></div>
      <p class="tg-label">Pathway / board</p>
      <div class="pills" id="prEx" role="toolbar" aria-label="Choose an exercise"></div>
      <p class="tg-label">Blank out</p>
      <div class="seg small" id="prCat" role="radiogroup" aria-label="Which labels to blank out">${CATS.map(([v, l]) => `<button type="button" role="radio" data-cat="${v}" aria-checked="${v === st.cat}">${esc(l)}</button>`).join('')}</div>
      <p class="mute pr-catnote" id="prCatNote" hidden>This board blanks every answer cell; the category filter applies to pathway flows.</p>
      <div class="pr-legend" id="prLegend">${Object.entries(TYPE_NAME).map(([k, l]) => `<span class="lgc t-${k}">${esc(l)}</span>`).join('')}</div>
      <div class="pr-board" id="prBoard" aria-live="polite"></div>
      <div class="bank-wrap" id="prBankWrap"><p class="tg-label">Word bank <span class="mute" id="prBankHelp">· drag a word onto a blank, or tap a word then tap a blank · tap a filled blank to send its word back</span></p><div class="bank" id="prBank" aria-label="Word bank"></div></div>
      <div class="pr-actions">
        <button type="button" class="btn primary" id="prCheck">✓ Check answers</button>
        <button type="button" class="btn" id="prSol">Show solution</button>
        <button type="button" class="btn" id="prMiss">Show missing</button>
        <button type="button" class="btn ghost" id="prReset">⟲ Reset</button>
        <span class="pr-score" id="prScore" aria-live="polite"></span>
      </div>
    </div>`;
  const $ = (id) => root.querySelector('#' + id);
  const board = $('prBoard'), bank = $('prBank');
  let blanks = [], chips = [], slots = [], selChip = null, checked = false;

  const exById = (id) => EXERCISES.find((e) => e.id === id);
  const bestKey = () => `${st.ex}:${exById(st.ex).kind === 'flow' ? st.cat : 'all'}`;
  const paintPills = () => {
    $('prEx').innerHTML = EXERCISES.map((e) => {
      const k = `${e.id}:${e.kind === 'flow' ? st.cat : 'all'}`;
      const b = best[k];
      return `<button type="button" class="pill" data-ex="${e.id}" aria-pressed="${e.id === st.ex}">${esc(e.name)}${b !== undefined ? ` <span class="best ${b === 100 ? 'full' : ''}">${b}%</span>` : ''}</button>`;
    }).join('');
  };

  /* ----- mode B: builder ----- */
  const slotHTML = (i, ans, type) => `<button type="button" class="slot t-${type}" data-i="${i}" aria-label="Blank ${i + 1} (${TYPE_NAME[type]}): empty"><span class="sv"></span></button>`;
  const inputHTML = (i, ans, type) => {
    const w = Math.min(Math.max(stripParen(ans).length, 6), 30);
    return `<span class="tslot t-${type}"><input type="text" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Blank ${i + 1}: ${TYPE_NAME[type]}" style="width:calc(${w}ch + 16px)"><button type="button" class="hint-q" data-h="${i}" tabindex="-1" aria-label="Hint for blank ${i + 1}">?</button></span>`;
  };
  const paintB = () => {
    slots.forEach((s, i) => {
      const el = board.querySelector(`.slot[data-i="${i}"]`);
      const c = s.chip === null ? null : chips[s.chip];
      el.classList.toggle('filled', !!c);
      el.querySelector('.sv').textContent = c ? c.text : '';
      el.setAttribute('aria-label', `Blank ${i + 1} (${TYPE_NAME[s.type]}): ${c ? c.text : 'empty'}`);
      el.classList.remove('ok', 'bad');
      el.querySelector('.corr')?.remove();
      if (checked && c) {
        const ok = c.text === s.ans;
        el.classList.add(ok ? 'ok' : 'bad');
        if (!ok) { el.insertAdjacentHTML('beforeend', `<span class="corr">✓ ${esc(s.ans)}</span>`); el.title = `Correct answer: ${s.ans}`; } else el.removeAttribute('title');
      } else if (checked) {
        el.classList.add('bad');
        el.insertAdjacentHTML('beforeend', `<span class="corr">✓ ${esc(s.ans)}</span>`);
        el.title = `Correct answer: ${s.ans}`;
      } else el.removeAttribute('title');
    });
    bank.innerHTML = chips.map((c, k) => (c.used ? '' : `<button type="button" class="chip t-${c.type}${selChip === k ? ' sel' : ''}" data-c="${k}" aria-pressed="${selChip === k}">${esc(c.text)}</button>`)).join('')
      || '<span class="mute bank-empty">All words placed. Press Check answers.</span>';
    board.classList.toggle('picking', selChip !== null);
  };
  const place = (k, i) => {
    const s = slots[i];
    const from = slots.findIndex((x) => x.chip === k);
    if (from === i) return;
    if (s.chip !== null) {
      if (from >= 0) slots[from].chip = s.chip; else chips[s.chip].used = false;
    } else if (from >= 0) slots[from].chip = null;
    s.chip = k; chips[k].used = true;
    checked = false; $('prScore').textContent = '';
  };
  const unplace = (i) => {
    const s = slots[i];
    if (s.chip === null) return;
    chips[s.chip].used = false; s.chip = null;
    checked = false; $('prScore').textContent = '';
  };

  /* ----- render ----- */
  const render = () => {
    const ex = exById(st.ex);
    const flow = ex.kind === 'flow';
    root.querySelector('.practice').classList.toggle('hard', st.hard);
    root.querySelector('.practice').dataset.mode = st.mode;
    $('prTitle').textContent = `${st.mode === 'B' ? 'Mode B · Drag & drop builder' : 'Mode C · Type to recall'}: ${ex.name}`;
    $('prHelp').textContent = st.mode === 'B'
      ? 'Rebuild the pathway from the shuffled word bank. Colors show the label type (turn on Hard mode to hide them).'
      : 'Type each missing label. Enter or Tab jumps to the next blank. Spelling is forgiving: case, spaces, hyphens and common abbreviations (G6P, PEPCK, CPT I, FADH2, β-HB…) are accepted. Tap ? for a hint.';
    $('prCat').querySelectorAll('button').forEach((b) => { b.disabled = !flow; b.setAttribute('aria-checked', String(b.dataset.cat === st.cat)); });
    $('prCatNote').hidden = flow;
    $('prBankWrap').hidden = st.mode !== 'B';
    $('prSol').hidden = st.mode !== 'B';
    $('prMiss').hidden = st.mode !== 'C';
    const built = build(ex, st.cat, st.mode === 'B' ? slotHTML : inputHTML);
    blanks = built.blanks;
    board.innerHTML = blanks.length ? built.html : '<p class="mute">Nothing to blank in this category for this pathway: pick another category.</p>';
    checked = false; selChip = null;
    $('prScore').textContent = '';
    if (st.mode === 'B') {
      slots = blanks.map((b) => ({ ...b, chip: null }));
      chips = shuffle(blanks.map((b) => ({ text: b.ans, type: b.type, used: false })));
      paintB();
    } else {
      chips = []; slots = [];
      board.querySelectorAll('input[data-i]').forEach((inp) => { inp.dataset.h = '0'; });
    }
    paintPills();
  };

  /* ----- check / solution / missing / reset ----- */
  const recordScore = (ok, n) => {
    const pct = Math.round((100 * ok) / n);
    let extra = '';
    if (st.mode === 'C') {
      const k = bestKey();
      if (best[k] === undefined || pct > best[k]) { best[k] = pct; saveBest(); extra = ' · new best!'; }
      extra = ` · best ${best[k]}%${extra}`;
      paintPills();
    }
    $('prScore').innerHTML = `<b class="${pct === 100 ? 'okc' : pct >= 70 ? 'warnc' : 'badc'}">${ok} / ${n} correct (${pct}%)</b>${extra}`;
  };
  $('prCheck').addEventListener('click', () => {
    if (!blanks.length) return;
    if (st.mode === 'B') {
      checked = true; selChip = null; paintB();
      recordScore(slots.filter((s) => s.chip !== null && chips[s.chip].text === s.ans).length, slots.length);
    } else {
      let ok = 0;
      board.querySelectorAll('input[data-i]').forEach((inp) => {
        const b = blanks[+inp.dataset.i];
        if (inp.classList.contains('shown')) { inp.classList.remove('ok'); inp.classList.add('bad'); return; }
        const good = isMatch(inp.value, b.ans);
        inp.classList.toggle('ok', good); inp.classList.toggle('bad', !good);
        inp.title = good ? '' : `Correct answer: ${b.ans}`;
        if (good) ok++;
      });
      recordScore(ok, blanks.length);
    }
  });
  $('prSol').addEventListener('click', () => {
    slots.forEach((s) => { if (s.chip !== null) { chips[s.chip].used = false; s.chip = null; } });
    slots.forEach((s) => { const k = chips.findIndex((c) => !c.used && c.text === s.ans); s.chip = k; chips[k].used = true; });
    checked = true; selChip = null; paintB();
    $('prScore').innerHTML = '<b class="okc">Solution shown</b> · press Reset to try again';
  });
  $('prMiss').addEventListener('click', () => {
    board.querySelectorAll('input[data-i]').forEach((inp) => {
      const b = blanks[+inp.dataset.i];
      if (!isMatch(inp.value, b.ans)) { inp.value = b.ans; inp.classList.remove('ok', 'bad'); inp.classList.add('shown'); inp.readOnly = true; }
      else { inp.classList.add('ok'); inp.classList.remove('bad'); }
    });
    $('prScore').innerHTML += ' <span class="mute">· missing answers filled in (amber)</span>';
  });
  $('prReset').addEventListener('click', render);
  $('prHard').addEventListener('click', () => {
    st.hard = !st.hard;
    $('prHard').setAttribute('aria-pressed', String(st.hard));
    $('prHard').textContent = `Hard mode: ${st.hard ? 'ON' : 'OFF'}`;
    root.querySelector('.practice').classList.toggle('hard', st.hard);
  });
  $('prEx').addEventListener('click', (ev) => { const b = ev.target.closest('[data-ex]'); if (b) { st.ex = b.dataset.ex; render(); } });
  $('prCat').addEventListener('click', (ev) => { const b = ev.target.closest('[data-cat]'); if (b && !b.disabled) { st.cat = b.dataset.cat; render(); } });

  /* ----- mode C keyboard + hints ----- */
  board.addEventListener('keydown', (ev) => {
    const inp = ev.target.closest('input[data-i]');
    if (!inp || ev.key !== 'Enter') return;
    ev.preventDefault();
    const all = [...board.querySelectorAll('input[data-i]')];
    const next = all.slice(all.indexOf(inp) + 1).find((x) => !x.readOnly);
    if (next) next.focus(); else $('prCheck').click();
  });
  board.addEventListener('input', (ev) => { const inp = ev.target.closest('input[data-i]'); if (inp) inp.classList.remove('ok', 'bad'); });

  /* ----- mode B tap + drag (pointer events: mouse, pen and iPad touch) ----- */
  let drag = null, suppress = false;
  const slotAt = (x, y) => document.elementFromPoint(x, y)?.closest('#prBoard .slot');
  const overBank = (x, y) => !!document.elementFromPoint(x, y)?.closest('#prBankWrap');
  root.addEventListener('click', (ev) => {
    if (st.mode === 'C') {
      const h = ev.target.closest('.hint-q');
      if (!h) return;
      const inp = board.querySelector(`input[data-i="${h.dataset.h}"]`);
      const lvl = Math.min(2, +inp.dataset.h + 1);
      inp.dataset.h = String(lvl);
      inp.placeholder = hintFor(blanks[+h.dataset.h].ans, lvl);
      h.classList.add('used');
      inp.focus();
      return;
    }
    if (suppress) return;
    const chip = ev.target.closest('#prBank .chip');
    const slot = ev.target.closest('#prBoard .slot');
    if (chip) { const k = +chip.dataset.c; selChip = selChip === k ? null : k; paintB(); return; }
    if (slot) {
      const i = +slot.dataset.i;
      if (selChip !== null) { place(selChip, i); selChip = null; }
      else if (slots[i].chip !== null) unplace(i);
      else { bank.classList.remove('nudge'); void bank.offsetWidth; bank.classList.add('nudge'); }
      paintB();
    }
  });
  root.addEventListener('pointerdown', (ev) => {
    if (st.mode !== 'B' || ev.button > 0) return;
    const chip = ev.target.closest('#prBank .chip');
    const slot = ev.target.closest('#prBoard .slot.filled');
    if (!chip && !slot) return;
    const k = chip ? +chip.dataset.c : slots[+slot.dataset.i].chip;
    drag = { k, src: chip || slot, x: ev.clientX, y: ev.clientY, moved: false, ghost: null, over: null };
  });
  window.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    if (!drag.moved) {
      if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 7) return;
      drag.moved = true;
      const g = document.createElement('div');
      g.className = `chip ghost t-${chips[drag.k].type}${st.hard ? ' plain' : ''}`;
      g.textContent = chips[drag.k].text;
      document.body.appendChild(g);
      drag.ghost = g;
      drag.src.classList.add('dragging');
    }
    ev.preventDefault();
    drag.ghost.style.transform = `translate(${ev.clientX + 6}px, ${ev.clientY - 18}px)`;
    const s = slotAt(ev.clientX, ev.clientY);
    if (drag.over !== s) { drag.over?.classList.remove('over'); s?.classList.add('over'); drag.over = s; }
  }, { passive: false });
  const endDrag = (ev, cancel) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    d.ghost.remove(); d.src.classList.remove('dragging'); d.over?.classList.remove('over');
    if (!cancel) {
      const s = slotAt(ev.clientX, ev.clientY);
      if (s) place(d.k, +s.dataset.i);
      else if (overBank(ev.clientX, ev.clientY)) { const i = slots.findIndex((x) => x.chip === d.k); if (i >= 0) unplace(i); }
      selChip = null;
      paintB();
    }
    suppress = true; setTimeout(() => { suppress = false; }, 0);
  };
  window.addEventListener('pointerup', (ev) => endDrag(ev, false));
  window.addEventListener('pointercancel', (ev) => endDrag(ev, true));

  return {
    setMode(m) { st.mode = m; render(); },
  };
}

export function initRecall(store) {
  initBoards(store);
  const practice = initPractice(store, document.getElementById('rcPractice'));
  const modeSeg = document.getElementById('rcMode');
  const setMode = (m) => {
    store.set(MODE_KEY, m);
    modeSeg.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === m)));
    document.getElementById('rcA').hidden = m !== 'A';
    document.getElementById('recallBoards').hidden = m !== 'A';
    document.getElementById('rcPractice').hidden = m === 'A';
    if (m !== 'A') practice.setMode(m);
  };
  modeSeg.addEventListener('click', (ev) => { const b = ev.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  setMode(['A', 'B', 'C'].includes(store.get(MODE_KEY)) ? store.get(MODE_KEY) : 'A');
}
