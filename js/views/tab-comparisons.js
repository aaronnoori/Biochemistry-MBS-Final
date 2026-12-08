// Tab 3 — Junctions, compartments & high-yield comparisons
import { esc, textWidth, clip } from '../svg.js';

const $ = (id) => document.getElementById(id);
const seg = (id, label, opts, cur) => `<div><p class="tg-label" id="${id}-l">${esc(label)}</p><div class="seg" role="radiogroup" aria-labelledby="${id}-l" id="${id}">${opts.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === cur}">${esc(l)}</button>`).join('')}</div></div>`;
function bindSeg(id, fn) {
  const el = $(id);
  el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v]');
    if (!b) return;
    el.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    fn(b.dataset.v);
  });
}

/* ================= hubs ================= */
const HUBS = {
  g6p: {
    title: 'Junction 1 · Glucose 6-phosphate', center: 'Glucose 6-P',
    filters: [['all', 'All links'], ['trap', 'Entering / trapped'], ['rel', 'Releasing free glucose (liver)']],
    spokes: [
      { x: 112, y: 145, l: 'Glucose (blood)\nhexokinase / glucokinase', dir: 'in', g: 'trap', i: 'Glucose + ATP → G6P. Traps glucose in the cell; the shared first step of glycolysis, glycogen synthesis and the PPP.' },
      { x: 500, y: 200, l: 'Glycolysis', dir: 'out', g: 'trap', i: 'G6P → glycolysis (all cells; muscle uses glycogen-derived G6P directly).' },
      { x: 425, y: 62, l: 'Glycogen synthesis\n(via G1P, UDP-glucose)', dir: 'out', g: 'trap', i: 'Fed state: G6P → G1P (phosphoglucomutase) → UDP-glucose → glycogen (liver, muscle).' },
      { x: 425, y: 338, l: 'Pentose phosphate\npathway (G6PD)', dir: 'out', g: 'trap', i: 'G6P → NADPH + ribose 5-P (G6PD is rate-limiting).' },
      { x: 195, y: 62, l: 'Glycogen degradation\n(via G1P)', dir: 'in', g: 'rel', i: 'Glycogen → G1P → G6P (phosphoglucomutase). Liver releases it as glucose; muscle keeps it for glycolysis.' },
      { x: 195, y: 338, l: 'Gluconeogenesis\n(via F6P)', dir: 'in', g: 'rel', i: 'F6P → G6P (phosphoglucose isomerase) at the end of gluconeogenesis.' },
      { x: 112, y: 255, l: 'Free glucose → blood\nG6Pase (liver only)', dir: 'out', g: 'rel', i: 'Glucose 6-phosphatase (ER, liver only) → free glucose for brain and RBCs. Shared by gluconeogenesis and glycogenolysis.' },
    ],
  },
  acoa: {
    title: 'Junction 2 · Acetyl-CoA', center: 'Acetyl-CoA',
    filters: [['all', 'All links'], ['in', 'Inputs'], ['out', 'Outputs'], ['fed', 'Fed'], ['fast', 'Fasting']],
    spokes: [
      { x: 118, y: 62, l: 'Glycolysis → pyruvate\n(pyruvate DH complex)', dir: 'in', s: ['fed'], i: 'Glucose → pyruvate → acetyl-CoA. Acetyl-CoA + NADH inhibit PDH during fasting.' },
      { x: 118, y: 158, l: 'β-Oxidation\nof fatty acids', dir: 'in', s: ['fast'], i: 'Each spiral releases 1 acetyl-CoA (palmitoyl-CoA → 8 acetyl-CoA).' },
      { x: 118, y: 245, l: 'Ketone body oxidation\n(extrahepatic)', dir: 'in', s: ['fast'], i: 'Acetoacetyl-CoA → 2 acetyl-CoA (thiolase) in muscle, heart, kidney, and brain in prolonged fasting.' },
      { x: 118, y: 338, l: 'Ketogenic\namino acids', dir: 'in', s: ['fast'], i: 'Carbon skeletons of ketogenic amino acids → acetyl-CoA.' },
      { x: 482, y: 80, l: 'TCA cycle → ETC → ATP', dir: 'out', s: ['fed', 'fast'], i: 'Always active in non-RBC tissues (mitochondrial matrix; ETC/ATP synthase in IMM).' },
      { x: 482, y: 200, l: 'Ketogenesis\n(liver matrix)', dir: 'out', s: ['fast'], i: 'Liver: 2 acetyl-CoA → acetoacetyl-CoA → HMG-CoA → acetoacetate (favored by high NADH/NAD⁺).' },
      { x: 482, y: 320, l: 'FA synthesis\n(exported as citrate)', dir: 'out', s: ['fed'], i: 'Fed: acetyl-CoA leaves as citrate → cytosolic acetyl-CoA → malonyl-CoA (ACC) → palmitate.' },
    ],
  },
};
function pillBox(l, sz = 12.5) {
  const lines = l.split('\n');
  const w = Math.ceil(Math.max(...lines.map((x) => textWidth(x, sz, 650))) + 22);
  return { w, h: lines.length * (sz + 4) + 10, lines };
}
function pillSVG(x, y, b, cls, sz = 12.5) {
  const y0 = -((b.lines.length - 1) * (sz + 4)) / 2 + sz * 0.36;
  return `<g class="${cls}" transform="translate(${x},${y})"><rect class="b" x="${-b.w / 2}" y="${-b.h / 2}" width="${b.w}" height="${b.h}" rx="9"/><text text-anchor="middle" font-size="${sz}" font-weight="650">${b.lines.map((t, i) => `<tspan x="0" y="${(y0 + i * (sz + 4)).toFixed(1)}">${esc(t)}</tspan>`).join('')}</text></g>`;
}
function hubSVG(key) {
  const H = HUBS[key];
  const C = { x: 300, y: 200 };
  const cb = pillBox(H.center, 15);
  const spokes = H.spokes.map((s, k) => {
    const b = pillBox(s.l);
    const a = clip(C, cb, s, 8), z = clip(s, b, C, 8);
    const [p, q] = s.dir === 'in' ? [z, a] : [a, z];
    return `<g class="sp" data-k="${k}" role="button" tabindex="0" aria-label="${esc(s.l.replace('\n', ' '))}"><path class="hit" d="M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}" stroke="transparent" stroke-width="16"/><path d="M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}" marker-end="url(#hub-${key}-a)"/>${pillSVG(s.x, s.y, b, `nd ${s.dir === 'in' ? 't-met' : 't-sink'}`)}</g>`;
  }).join('');
  return `<svg class="dg hub" viewBox="0 0 600 400" role="img" aria-label="${esc(H.title)}"><defs><marker id="hub-${key}-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,0 L10,5 L0,10 z"/></marker></defs>
    ${spokes}${pillSVG(C.x, C.y, cb, 'nd t-enz hubc', 15)}</svg>`;
}
function initHubs() {
  $('hubs').innerHTML = `<div class="hub-grid">${Object.entries(HUBS).map(([k, H]) => `<div>
      <h3>${esc(H.title)}</h3>${seg('hubf-' + k, 'Highlight', H.filters, 'all')}
      <div class="diagram-wrap"><div class="diagram" id="hub-${k}">${hubSVG(k)}</div></div>
      <p class="hub-info" id="hubi-${k}">Tap a link to see what connects to ${esc(H.center)}.</p></div>`).join('')}</div>`;
  for (const [k, H] of Object.entries(HUBS)) {
    const host = $('hub-' + k);
    const apply = (f) => host.querySelectorAll('.sp').forEach((g) => {
      const s = H.spokes[+g.dataset.k];
      const on = f === 'all' ? false : k === 'g6p' ? s.g === f : (f === 'in' || f === 'out') ? s.dir === f : s.s.includes(f);
      g.classList.toggle('on', on);
      g.classList.toggle('dim', f !== 'all' && !on);
    });
    bindSeg('hubf-' + k, apply);
    host.querySelectorAll('.sp').forEach((g) => {
      const show = () => { const s = H.spokes[+g.dataset.k]; $('hubi-' + k).innerHTML = `<b>${esc(s.l.replace('\n', ' '))}:</b> ${esc(s.i)}`; };
      g.addEventListener('click', show);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    });
  }
}

/* ================= fuels ================= */
const FUELS = [
  { id: 'glc', n: 'Glucose', s: ['Glucose', 'Glycolysis (cytosol)', 'Pyruvate', 'Acetyl-CoA', 'TCA cycle (matrix)', 'ETC + ATP synthase (IMM) → ATP'] },
  { id: 'fa', n: 'Fatty acids', s: ['Fatty acid', 'Activation + carnitine shuttle', 'β-Oxidation (matrix)', 'Acetyl-CoA + NADH + FAD(2H)', 'TCA cycle', 'ETC → ATP'] },
  { id: 'aa', n: 'Amino acids', s: ['Amino acid', 'Transamination (NH₃ → urea cycle → urine)', 'α-Keto acid carbon skeleton'], split: ['Glucogenic (e.g. alanine → pyruvate) → glucose via gluconeogenesis', 'Ketogenic → acetyl-CoA → TCA / ketone bodies'] },
];
function initFuels() {
  $('fuels').innerHTML = seg('fuelSeg', 'Highlight a fuel', [['all', 'All'], ...FUELS.map((f) => [f.id, f.n])], 'all')
    + FUELS.map((f) => `<div class="fuel-row" data-f="${f.id}"><span class="f">${esc(f.n)}</span>${f.s.map((x) => `<span class="s">${esc(x)}</span>`).join('<span class="ar">→</span>')}${f.split ? `<span class="ar">→</span><span class="split">${f.split.map((x) => `<span class="s">${esc(x)}</span>`).join('')}</span>` : ''}</div>`).join('');
  bindSeg('fuelSeg', (v) => document.querySelectorAll('.fuel-row').forEach((r) => { r.classList.toggle('on', r.dataset.f === v); r.classList.toggle('dim', v !== 'all' && r.dataset.f !== v); }));
}

/* ================= cell map ================= */
const REGIONS = {
  cyt: { n: 'Cytosol ONLY', items: ['Glycolysis', 'Pentose phosphate pathway', 'Triacylglycerol synthesis', 'Glycogen synthesis & degradation'] },
  mat: { n: 'Mitochondrial matrix ONLY', items: ['TCA cycle', 'β-Oxidation of fatty acids', 'Ketone body synthesis (liver)', 'Ketone body oxidation (extrahepatic)'] },
  imm: { n: 'Inner mitochondrial membrane', items: ['Electron transport chain', 'ATP synthase (ATP synthesized and released into the matrix)', 'Carnitine:acylcarnitine translocase (carnitine shuttle)'] },
  omm: { n: 'Outer mitochondrial membrane', items: ['Fatty acyl-CoA synthetase (FA activation, cytosolic side)', 'CPT I (rate-limiting for β-oxidation; malonyl-CoA inhibits)'] },
  er: { n: 'Endoplasmic reticulum', items: ['Glucose 6-phosphatase (liver only): last step of gluconeogenesis and of liver glycogenolysis'] },
  both: { n: 'Start in mitochondrial matrix → rest in cytosol', items: ['Gluconeogenesis from pyruvate (pyruvate carboxylase in matrix; OAA exits as malate/aspartate; final G6Pase step in ER)', 'Fatty acid synthesis (citrate exits the matrix)', 'Urea cycle (CPS I & OTC in matrix; citrulline exits)'] },
};
function initCell() {
  const crista = (x) => `M${x},172 q12,40 0,78 q-12,40 0,78`;
  $('cellMap').innerHTML = `<div class="cell-grid"><div class="diagram-wrap"><div class="diagram">
    <svg class="dg cell" viewBox="0 0 700 440" role="img" aria-label="Cell compartment map">
      <g class="rg" data-r="cyt" role="button" tabindex="0" aria-label="Cytosol"><rect class="shape" x="16" y="16" width="668" height="408" rx="110" fill="var(--z-cyt)" stroke="var(--z-cyt-l)" stroke-width="2.5"/></g>
      <g class="rg" data-r="er" role="button" tabindex="0" aria-label="Endoplasmic reticulum"><path class="shape" d="M70,150 q30,-40 60,0 t60,0 t60,0 v34 q-30,40 -60,0 t-60,0 t-60,0 z" fill="var(--z-er)" stroke="var(--z-er-l)" stroke-width="2.5"/></g>
      <g class="rg" data-r="omm" role="button" tabindex="0" aria-label="Outer mitochondrial membrane"><ellipse class="shape" cx="455" cy="250" rx="190" ry="128" fill="var(--z-ims)" stroke="var(--z-mat-l)" stroke-width="7"/></g>
      <g class="rg" data-r="imm" role="button" tabindex="0" aria-label="Inner mitochondrial membrane"><ellipse class="shape" cx="455" cy="250" rx="165" ry="105" fill="none" stroke="var(--hot)" stroke-width="10"/></g>
      <g class="rg" data-r="mat" role="button" tabindex="0" aria-label="Mitochondrial matrix"><ellipse class="shape" cx="455" cy="250" rx="155" ry="95" fill="var(--z-mat)" stroke="none"/>
        ${[350, 410, 500, 560].map((x) => `<path d="${crista(x)}" fill="none" stroke="var(--hot)" stroke-width="6" stroke-linecap="round" opacity=".55"/>`).join('')}</g>
      <g class="rg" data-r="both" role="button" tabindex="0" aria-label="Pathways that start in the matrix and finish in the cytosol"><path class="bridge" d="M340,230 C 250,230 230,300 170,320"/><path d="M178,312 L166,323 L182,326" fill="none" stroke="var(--hot)" stroke-width="3"/>
        <rect class="shape" x="40" y="330" width="230" height="46" rx="10" fill="var(--panel)" stroke="var(--hot)" stroke-width="2"/><text class="lbl" x="155" y="349" text-anchor="middle">Start matrix → rest cytosol</text><text x="155" y="366" text-anchor="middle" font-size="12" fill="var(--mute)">GNG · FA synthesis · urea cycle</text></g>
      <text class="lbl" x="60" y="70">Cytosol</text>
      <text class="lbl" x="130" y="120" text-anchor="middle">ER</text>
      <text class="lbl" x="455" y="250" text-anchor="middle">Mitochondrial matrix</text>
      <line class="lead" x1="600" y1="70" x2="560" y2="153"/><text class="lbl" x="600" y="62" text-anchor="middle">Inner membrane (IMM)</text>
      <line class="lead" x1="330" y1="70" x2="370" y2="133"/><text class="lbl" x="330" y="62" text-anchor="middle">Outer membrane (OMM)</text>
    </svg></div></div>
    <div class="cell-list" id="cellList" aria-live="polite"><b>Tap a compartment</b><p class="mute" style="font-size:14px;margin-top:6px">Each region lists the pathways that run there, exactly as in Dr. Connelly’s integration lecture.</p>
    <div class="pills" id="cellBtns">${Object.entries(REGIONS).map(([k, r]) => `<button type="button" class="pill" data-r="${k}" aria-pressed="false">${esc(r.n)}</button>`).join('')}</div></div></div>`;
  const list = $('cellList');
  const pick = (k) => {
    document.querySelectorAll('.cell .rg').forEach((g) => g.classList.toggle('sel', g.dataset.r === k));
    list.querySelectorAll('[data-r]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === k)));
    list.querySelector('.cur')?.remove();
    list.insertAdjacentHTML('afterbegin', `<div class="cur"><h3>${esc(REGIONS[k].n)}</h3><ul>${REGIONS[k].items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><hr style="border:0;border-top:1px solid var(--line);margin:12px 0"></div>`);
  };
  document.querySelectorAll('.cell .rg').forEach((g) => {
    g.addEventListener('click', (e) => { e.stopPropagation(); pick(g.dataset.r); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.r); } });
  });
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) pick(b.dataset.r); });
}

/* ================= tables ================= */
const RL = [
  { e: 'Glycogen synthase', p: 'glycogen', pw: 'Glycogen synthesis', rl: true, act: 'Insulin (phosphatase → de-P)', inh: 'Glucagon (liver), epinephrine → phosphorylation', ph: 'De-P = ACTIVE', h: ['ins', 'gcg', 'epi'] },
  { e: 'Glycogen phosphorylase', p: 'glycogen', pw: 'Glycogen degradation', rl: true, act: 'Glucagon, epinephrine (phosphorylation); AMP (muscle, allosteric); Ca²⁺ (muscle, promotes phosphorylation)', inh: 'Insulin (de-P); glucose (liver, allosteric)', ph: 'P = ACTIVE', h: ['ins', 'gcg', 'epi', 'allo'] },
  { e: 'Glucose 6-phosphate dehydrogenase (G6PD)', p: 'ppp', pw: 'Pentose phosphate pathway', rl: true, act: '—', inh: 'NADPH (product inhibition)', ph: '—', h: ['allo'] },
  { e: 'Pyruvate carboxylase', p: 'gng', pw: 'Gluconeogenesis (matrix)', rl: false, act: 'Acetyl-CoA (allosteric)', inh: '—', ph: '—', h: ['allo'] },
  { e: 'PEPCK', p: 'gng', pw: 'Gluconeogenesis', rl: false, act: '↑ Expression: glucagon, epinephrine, cortisol', inh: '—', ph: 'Expression', h: ['gcg', 'epi'] },
  { e: 'Fructose 1,6-bisphosphatase', p: 'gng', pw: 'Gluconeogenesis', rl: false, act: '—', inh: 'AMP, fructose 2,6-bisphosphate (allosteric)', ph: '—', h: ['allo'] },
  { e: 'Glucose 6-phosphatase', p: 'gng', pw: 'Gluconeogenesis & liver glycogenolysis (ER)', rl: false, act: '↑ Expression: fasting; glucagon induces it', inh: '—', ph: 'Expression', h: ['gcg'] },
  { e: 'Hormone-sensitive lipase', p: 'fao', pw: 'Adipose lipolysis', rl: false, act: 'PKA phosphorylation (low insulin / high glucagon)', inh: 'Insulin', ph: 'P = ACTIVE', h: ['gcg', 'ins'] },
  { e: 'CPT I', p: 'fao', pw: 'β-Oxidation (OMM)', rl: true, act: 'High FA levels (fasting)', inh: 'Malonyl-CoA', ph: '—', h: ['allo'] },
  { e: 'Ketogenesis (liver)', p: 'fao', pw: 'Ketone body synthesis', rl: false, act: 'High NADH/NAD⁺ ratio; high FA (low insulin / high glucagon)', inh: 'High malonyl-CoA (via CPT I)', ph: '—', h: ['allo', 'gcg'] },
  { e: 'Acetyl-CoA carboxylase (ACC)', p: 'fas', pw: 'Fatty acid synthesis', rl: true, act: 'Insulin (de-P); citrate (allosteric)', inh: 'Glucagon via AMPK (phosphorylation); palmitoyl-CoA', ph: 'De-P = ACTIVE', h: ['ins', 'gcg', 'allo'] },
  { e: 'CPS I', p: 'urea', pw: 'Urea cycle (matrix)', rl: true, act: 'N-Acetylglutamate (allosteric)', inh: '—', ph: '—', h: ['allo'] },
  { e: 'N-Acetylglutamate synthase', p: 'urea', pw: 'Urea cycle regulation', rl: false, act: 'High arginine', inh: '—', ph: '—', h: ['allo'] },
];
const EN = [
  { c: 'carb', p: 'Glycogen synthesis', s: 'Per glucose added', v: '1 ATP (hexokinase/glucokinase) + 1 UTP' },
  { c: 'carb', p: 'Muscle glycogenolysis', s: 'G6P enters glycolysis directly', v: 'Saves 1 ATP' },
  { c: 'carb', p: 'PPP oxidative phase', s: 'Per G6P', v: '2 NADPH + 1 CO₂' },
  { c: 'carb', p: 'PPP overall', s: '3 G6P', v: '6 NADPH + 3 CO₂ → 2 F6P + 1 G3P' },
  { c: 'carb', p: 'Gluconeogenesis', s: '2 pyruvate → 1 glucose', v: '4 ATP + 2 GTP + 2 NADH' },
  { c: 'carb', p: '   ↳ Pyruvate carboxylase', s: '×2 (biotin, CO₂)', v: '2 ATP' },
  { c: 'carb', p: '   ↳ PEPCK', s: '×2', v: '2 GTP' },
  { c: 'carb', p: '   ↳ Phosphoglycerate kinase', s: '×2', v: '2 ATP' },
  { c: 'carb', p: '   ↳ G3P dehydrogenase', s: '×2 (from β-oxidation)', v: '2 NADH' },
  { c: 'lip', p: 'FA activation', s: 'FA + CoA → fatty acyl-CoA', v: 'ATP → AMP + 2 Pi' },
  { c: 'lip', p: 'β-Oxidation', s: 'Per spiral (−2C)', v: '1 FAD(2H) + 1 NADH + 1 acetyl-CoA' },
  { c: 'lip', p: 'Palmitoyl-CoA (16C)', s: '7 spirals', v: '8 acetyl-CoA + 7 FAD(2H) + 7 NADH (~106 ATP net)' },
  { c: 'lip', p: 'Citrate lyase', s: 'Per acetyl-CoA in cytosol', v: '1 ATP' },
  { c: 'lip', p: 'Acetyl-CoA carboxylase', s: 'Per malonyl-CoA', v: '1 ATP (biotin, CO₂)' },
  { c: 'lip', p: 'FA synthesis to palmitate', s: 'Fatty acid synthase', v: '1 acetyl-CoA + 7 malonyl-CoA + 14 NADPH' },
  { c: 'lip', p: 'TG synthesis (liver)', s: 'Glycerol kinase', v: '1 ATP' },
  { c: 'nit', p: 'Urea cycle', s: 'CPS I', v: '2 ATP' },
  { c: 'nit', p: 'Urea cycle', s: 'Argininosuccinate synthetase', v: '1 ATP → AMP + PPi' },
];
function initTables() {
  const PW = [['all', 'All'], ['glycogen', 'Glycogen'], ['ppp', 'PPP'], ['gng', 'Gluconeogenesis'], ['fao', 'Lipolysis, β-ox & KBs'], ['fas', 'FA synthesis'], ['urea', 'Urea cycle']];
  const HO = [['any', 'Any'], ['ins', 'Insulin'], ['gcg', 'Glucagon'], ['epi', 'Epinephrine'], ['allo', 'Allosteric / expression']];
  $('rlTable').innerHTML = `<div class="filters">${seg('rlP', 'Pathway', PW, 'all')}${seg('rlH', 'Regulator', HO, 'any')}</div>
    <div class="scroll"><table class="tbl stack"><thead><tr><th>Enzyme</th><th>Pathway</th><th>Rate-limiting</th><th>Activated by</th><th>Inhibited by</th><th>Phospho rule</th></tr></thead><tbody>
    ${RL.map((r, k) => `<tr data-k="${k}"><td><b>${esc(r.e)}</b></td><td>${esc(r.pw)}</td><td>${r.rl ? '<span class="tag warn">RL</span>' : '—'}</td><td>${esc(r.act)}</td><td>${esc(r.inh)}</td><td>${esc(r.ph)}</td></tr>`).join('')}</tbody></table></div>`;
  let fp = 'all', fh = 'any';
  const apply = () => document.querySelectorAll('#rlTable tbody tr').forEach((tr) => {
    const r = RL[+tr.dataset.k];
    tr.classList.toggle('hide', !((fp === 'all' || r.p === fp) && (fh === 'any' || r.h.includes(fh))));
  });
  bindSeg('rlP', (v) => { fp = v; apply(); });
  bindSeg('rlH', (v) => { fh = v; apply(); });

  $('enTable').innerHTML = `<div class="filters">${seg('enC', 'Category', [['all', 'All'], ['carb', 'Carbohydrate'], ['lip', 'Lipid'], ['nit', 'Nitrogen']], 'all')}</div>
    <div class="scroll"><table class="tbl stack"><thead><tr><th>Pathway / enzyme</th><th>Unit</th><th>Cost or yield</th></tr></thead><tbody>
    ${EN.map((r) => `<tr data-c="${r.c}"><td>${r.p.startsWith('   ') ? `<span class="mute" style="padding-left:14px">${esc(r.p.trim())}</span>` : `<b>${esc(r.p)}</b>`}</td><td>${esc(r.s)}</td><td><b>${esc(r.v)}</b></td></tr>`).join('')}</tbody></table></div>`;
  bindSeg('enC', (v) => document.querySelectorAll('#enTable tbody tr').forEach((tr) => tr.classList.toggle('hide', v !== 'all' && tr.dataset.c !== v)));
}

/* ================= fatty acid structures ================= */
const FAS = [
  { id: 'pal', n: 'Palmitic 16:0', c: 16, db: [], cls: 'Saturated: single bonds only', w: '' },
  { id: 'ste', n: 'Stearic 18:0', c: 18, db: [], cls: 'Saturated: single bonds only', w: '' },
  { id: 'ole', n: 'Oleic 18:1 (ω-9)', c: 18, db: [9], cls: 'Monounsaturated: 1 double bond', w: 'ω-9' },
  { id: 'lin', n: 'α-Linolenic (ω-3)', c: 18, db: [9, 12, 15], cls: 'Polyunsaturated: ≥2 double bonds', w: 'ω-3' },
  { id: 'ara', n: 'Arachidonic (ω-6)', c: 20, db: [5, 8, 11, 14], cls: 'Polyunsaturated: ≥2 double bonds', w: 'ω-6' },
  { id: 'tg', n: 'Triacylglycerol', tg: true },
];
function chain(x0, y0, n, db, step = 28, amp = 13) {
  const pts = Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y: y0 + (i % 2 ? -amp : amp) }));
  let s = '';
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const d = db.includes(i + 1);
    s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${d ? 'var(--reg-inh)' : 'var(--ink)'}" stroke-width="${d ? 3 : 2.2}" stroke-linecap="round"/>`;
    if (d) {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ox = (-dy / L) * 6 * (i % 2 ? -1 : 1), oy = (dx / L) * 6 * (i % 2 ? -1 : 1);
      s += `<line x1="${a.x + ox + dx * 0.15}" y1="${a.y + oy + dy * 0.15}" x2="${b.x + ox - dx * 0.15}" y2="${b.y + oy - dy * 0.15}" stroke="var(--reg-inh)" stroke-width="2.4" stroke-linecap="round"/>`;
    }
  }
  return { s, pts };
}
function faSVG(f) {
  if (f.tg) {
    let s = '';
    const ys = [60, 125, 190];
    s += `<line x1="96" y1="${ys[0]}" x2="96" y2="${ys[2]}" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>`;
    ys.forEach((y, k) => {
      s += `<circle cx="96" cy="${y}" r="7" fill="var(--accent)"/><text x="80" y="${y + 4}" text-anchor="end" font-size="12.5" font-weight="700" fill="var(--ink)">C${k + 1}</text>`;
      s += `<text x="112" y="${y + 4}" font-size="12.5" font-weight="700" fill="var(--hot)">O–C(=O)</text>`;
      s += chain(178, y, 18, k === 1 ? [9] : []).s;
    });
    s += `<text x="96" y="226" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--accent)">Glycerol</text>
      <text x="420" y="226" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--mute)">3 fatty acids, each joined by an ester bond</text>`;
    return `<svg class="dg" viewBox="0 0 760 240" role="img" aria-label="Triacylglycerol: glycerol plus three fatty acids">${s}</svg>`;
  }
  const step = 28, x0 = 150;
  const { s, pts } = chain(x0, 110, f.c, f.db, step);
  const first = pts[0], last = pts[f.c - 1];
  let marks = '';
  f.db.forEach((d) => {
    const a = pts[d - 1], b = pts[d];
    marks += `<text x="${(a.x + b.x) / 2}" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="var(--mute)" opacity=".85">Δ${d}</text>`;
  });
  if (f.db.length) marks += `<text x="${first.x - 40}" y="72" text-anchor="start" font-size="10.5" font-weight="800" fill="var(--mute)">FYI · Δ numbering</text>`;
  if (f.w) {
    const fromMethyl = f.c - Math.max(...f.db);
    const a = pts[f.c - 1 - fromMethyl];
    marks += `<path d="M${a.x},172 L${a.x},180 L${last.x},180 L${last.x},172" fill="none" stroke="var(--mute)" stroke-width="1.6"/><text x="${(a.x + last.x) / 2}" y="198" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--mute)">FYI · ${f.w}: first double bond ${fromMethyl} C from the methyl end</text>`;
  }
  const kind = f.cls.split(':')[0];
  const kc = kind === 'Saturated' ? 'var(--flow)' : kind === 'Monounsaturated' ? 'var(--warn)' : 'var(--reg-inh)';
  const detail = f.cls.split(': ')[1];
  const kw = Math.ceil(textWidth(kind.toUpperCase(), 15, 800)) + 28;
  const banner = `<rect x="${380 - kw / 2}" y="10" width="${kw}" height="30" rx="15" fill="color-mix(in srgb, ${kc} 16%, transparent)" stroke="${kc}" stroke-width="2"/><text x="380" y="31" text-anchor="middle" font-size="15" font-weight="800" fill="${kc}">${kind.toUpperCase()}</text><text x="${380 + kw / 2 + 10}" y="30" font-size="12.5" font-weight="700" fill="var(--ink)">${esc(detail)}</text>`;
  return `<svg class="dg" viewBox="0 0 760 240" role="img" aria-label="${esc(f.n)} structure: ${esc(f.cls)}">${banner}
    <text x="${first.x - 4}" y="${first.y + 5}" text-anchor="end" font-size="14" font-weight="800" fill="var(--flow)">HOOC</text>
    <text x="${first.x}" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="var(--mute)">Carboxyl end (C1)</text>
    ${s}${marks}
    <text x="${last.x + 10}" y="${last.y + 5}" font-size="14" font-weight="800" fill="var(--accent)">CH₃</text>
    <text x="${last.x}" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="var(--mute)">Methyl (ω) end</text>
    <text x="380" y="228" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)">${esc(f.n)}</text></svg>`;
}
function initFA() {
  $('faVisual').innerHTML = `<p class="mute">Fatty acids have a methyl (ω) end and a carboxyl (–COOH) end, usually an even number of carbons (16–20C). Red = double bond. The <b>saturation class</b> (saturated / monounsaturated / polyunsaturated) is the exam point; Δ and ω carbon numbering is shown as <b>FYI</b>. TG stores last several weeks; glucose/glycogen ~24 hrs.</p>
    ${seg('faSeg', 'Structure', FAS.map((f) => [f.id, f.n]), 'ste')}<div class="diagram-wrap"><div class="diagram" id="faSvg"></div></div>`;
  const draw = (id) => { $('faSvg').innerHTML = faSVG(FAS.find((f) => f.id === id)); };
  bindSeg('faSeg', draw);
  draw('ste');
}

/* ================= clinical cases ================= */
const CASES = [
  { n: 'Von Gierke’s disease (GSD type I)', who: 'Glucose 6-phosphatase deficiency', pw: 'gng', labs: [['Overnight / fasting hypoglycemia', 'off'], ['Hepatomegaly', 'warn']],
    steps: ['Liver lacks glucose 6-phosphatase (the ER enzyme, liver only).', 'G6P cannot be converted to free glucose + Pi.', 'Liver glycogenolysis is blocked at its final step.', 'Gluconeogenesis is blocked too, even from glycerol (glycerol enters as DHAP but still has to pass through G6P).', 'Overnight fast: no way to release glucose → severe fasting hypoglycemia.', 'Glycogen/G6P stay trapped in the liver → hepatomegaly.'] },
  { n: 'Hepatic steatosis (fatty liver)', who: '42-year-old man · excess sugary drinks/carbs', pw: 'fas', labs: [['BMI 32', 'warn'], ['Glucose 118', 'warn'], ['TG 245', 'off'], ['↑ ALT / AST', 'off']],
    steps: ['Excess dietary glucose (sugary drinks) in the fed state; insulin high.', 'Glycolysis → pyruvate → mitochondrial acetyl-CoA + OAA → citrate.', 'Citrate exits to the cytosol; citrate lyase releases acetyl-CoA.', 'Insulin dephosphorylates ACC (active) → malonyl-CoA → fatty acid synthase (14 NADPH) → palmitate.', 'Fatty acyl-CoA + glycerol 3-P → TG synthesis in the liver.', 'TG builds up in liver faster than it leaves as VLDL → fatty liver (↑ ALT/AST).'] },
  { n: 'Partial OTC deficiency', who: '22-year-old man · heavy protein shakes (weight training)', pw: 'urea', labs: [['Plasma NH₃ HIGH', 'off'], ['BUN LOW', 'off'], ['Blood glucose NORMAL', 'on'], ['Confusion, vomiting', 'warn']],
    steps: ['High protein load → excess amino acids → transamination releases NH₃.', 'CPS I makes carbamoyl phosphate in the matrix.', 'Partially deficient ornithine transcarbamoylase cannot keep up: residual OTC handles normal intake, fails under excess.', 'Carbamoyl phosphate and ammonia back up → plasma NH₃ HIGH → confusion, vomiting.', 'Little citrulline → little urea → BUN LOW.', 'Glucose metabolism is not affected → blood glucose NORMAL.'] },
  { n: 'Ketogenic diet / diabetic ketoacidosis', who: '35-year-old man · BMI 29 · high fat, low carb', pw: 'kb', labs: [['↑ β-Hydroxybutyrate', 'off'], ['↑ Acetoacetate', 'off'], ['Acetone (fruity / nail-polish) breath', 'warn']],
    steps: ['High fat, low carbohydrate → glycolysis suppressed; low insulin, high glucagon.', 'Malonyl-CoA low → CPT I open → β-oxidation of fatty acids ↑.', 'Liver acetyl-CoA rises; high NADH/NAD⁺ diverts it to ketogenesis (thiolase → HMG-CoA synthase → HMG-CoA lyase).', 'Blood β-hydroxybutyrate and acetoacetate rise (≈3:1).', 'Acetoacetate spontaneously decarboxylates → acetone, exhaled (fruity / nail-polish-remover breath); excess = ketoacidosis.', 'Extrahepatic tissues oxidize the ketone bodies (CoA transferase → thiolase → TCA/ETC/ATP); the liver cannot.'] },
];
function initCases() {
  $('cases').innerHTML = `<div class="case-grid">${CASES.map((c, k) => `<details class="case" id="case-${k}">
    <summary><div><h4>${k + 1}. ${esc(c.n)}</h4><p>${esc(c.who)}</p></div><span class="chev" aria-hidden="true">›</span></summary>
    <div class="case-body"><div class="labs">${c.labs.map(([t, cl]) => `<span class="tag ${cl}">${esc(t)}</span>`).join('')}</div>
    <ol class="mech">${c.steps.map((s, i) => `<li class="${i ? 'pend' : ''}"><span class="k">${i + 1}</span><span>${esc(s)}</span></li>`).join('')}</ol>
    <div class="case-ctrl"><button type="button" class="btn primary" data-act="next">Next mechanism step ▶</button><button type="button" class="btn" data-act="all">Show all</button><button type="button" class="btn ghost" data-act="reset">Reset</button><button type="button" class="btn ghost" data-act="open" data-pw="${c.pw}">Open pathway ↗</button></div></div></details>`).join('')}</div>`;
  $('cases').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const card = b.closest('.case');
    const items = [...card.querySelectorAll('.mech li')];
    const act = b.dataset.act;
    if (act === 'next') { const nx = items.find((li) => li.classList.contains('pend')); if (nx) nx.classList.remove('pend'); }
    if (act === 'all') items.forEach((li) => li.classList.remove('pend'));
    if (act === 'reset') items.forEach((li, i) => li.classList.toggle('pend', i > 0));
    if (act === 'open') {
      document.getElementById('tab-btn-pathways').click();
      document.querySelector(`#pwPicker [data-pw="${b.dataset.pw}"]`)?.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

export function initComparisons() {
  initHubs();
  initFuels();
  initCell();
  initTables();
  initFA();
  initCases();
}
