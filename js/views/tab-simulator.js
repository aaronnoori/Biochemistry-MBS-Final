// Tab 2 — Metabolic state simulator (clickable organ map, Why chain, What-changed deltas) + insulin vs. glucagon dashboard
import { esc, textWidth } from '../svg.js';

const ORGANS = {
  gut: { x: 30, y: 30, w: 200, h: 160, n: 'Intestine (diet)', top: true },
  brain: { x: 245, y: 30, w: 220, h: 160, n: 'Brain', top: true },
  rbc: { x: 480, y: 30, w: 220, h: 160, n: 'Red blood cells', top: true },
  kidney: { x: 715, y: 30, w: 255, h: 160, n: 'Kidney', top: true },
  muscle: { x: 30, y: 430, w: 290, h: 180, n: 'Skeletal muscle' },
  liver: { x: 340, y: 430, w: 330, h: 180, n: 'Liver' },
  adipose: { x: 690, y: 430, w: 280, h: 180, n: 'Adipose tissue' },
};
const RBC = [['Glycolysis only (→ lactate)', 'info'], ['No mitochondria: no TCA,', 'bad'], ['β-oxidation or ketone use', 'bad']];
// lines: [text, cls]; flows: [label, 'in' | 'out', cls]
const STATES = {
  fed: {
    label: 'Fed state (0–2 hrs)', ins: '↑ Insulin', gcg: '↓ Glucagon', glucose: 'Dietary (ingested) glucose',
    sub: 'Fed (0–2 hrs): ↑ insulin, ↓ glucagon. Store nutrients, inhibit mobilization.',
    organs: {
      gut: { lines: [['Dietary glucose', 'good'], ['Dietary TG → chylomicrons', ''], ['Amino acids', '']], flows: [['Glucose', 'out'], ['Chylomicrons', 'out'], ['Amino acids', 'out']] },
      brain: { lines: [['Fuel: glucose', 'good'], ['Glycolysis → TCA → OxPhos', '']], flows: [['Glucose', 'in']] },
      rbc: { lines: RBC, flows: [['Glucose', 'in']] },
      kidney: { lines: [['Excretes urea', ''], ['(only from EXCESS protein)', '']], flows: [['Urea (if excess)', 'in']] },
      muscle: { lines: [['Glucose uptake → glycolysis', 'good'], ['Glycogen synthesis', 'good'], ['Protein synthesis', 'good']], flows: [['Glucose', 'in'], ['Amino acids', 'in']] },
      liver: { lines: [['Glycogen synthesis ↑', 'good'], ['Glycolysis → FA synthesis', 'good'], ['TG synthesis → VLDL', 'good'], ['PPP (NADPH)', 'good'], ['Urea cycle only if excess protein', '']], flows: [['Glucose', 'in'], ['Amino acids', 'in'], ['VLDL', 'out'], ['Urea (if excess)', 'out']] },
      adipose: { lines: [['LPL: TG from chylomicrons/VLDL', 'good'], ['Glycolysis → DHAP → glycerol 3-P', 'good'], ['TG synthesis & storage', 'good']], flows: [['TG (chylo/VLDL)', 'in'], ['Glucose', 'in']] },
    },
    side: ['Glycolysis (many tissues)', 'PPP (NADPH need)', 'Glycogen synthesis (liver, muscle)', 'FA synthesis (liver)', 'TG synthesis & storage (liver, adipose)', 'Protein synthesis (urea cycle only if EXCESS)'],
    shift: 'Insulin dephosphorylates glycogen synthase (ON), glycogen phosphorylase (OFF) and ACC (ON).',
  },
  fast: {
    label: 'Fasting state (2 hrs–3 days)', ins: '↓ Insulin', gcg: '↑ Glucagon', glucose: 'Glycogenolysis + gluconeogenesis (liver)',
    sub: 'Fasting (2 hrs–3 days): ↓ insulin, ↑ glucagon. Mobilize fuel and keep blood glucose up for brain and RBCs.',
    organs: {
      gut: { lines: [['No dietary input', 'bad']], flows: [] },
      brain: { lines: [['Fuel: glucose', 'good'], ['No ketone use yet (<3 days)', 'warn']], flows: [['Glucose', 'in']] },
      rbc: { lines: RBC, flows: [['Glucose', 'in'], ['Lactate', 'out']] },
      kidney: { lines: [['Glutamine → NH₄⁺ + Ala', 'info'], ['Ketone body oxidation', 'good'], ['Urea excretion ↑', 'warn']], flows: [['Glutamine', 'in'], ['Ketone bodies', 'in'], ['Urea', 'in']] },
      muscle: { lines: [['β-Oxidation (major fuel)', 'good'], ['Ketone body oxidation', 'good'], ['Proteolysis → Ala & Gln', 'warn'], ['No G6Pase: keeps its glycogen', 'info'], ['Glucagon: NO effect here', 'bad']], flows: [['FFA', 'in'], ['Ketone bodies', 'in'], ['Alanine', 'out'], ['Glutamine', 'out']] },
      liver: { lines: [['Glycogenolysis ↑', 'good'], ['Gluconeogenesis ↑', 'good'], ['β-Oxidation → ketogenesis', 'good'], ['Urea cycle ↑ (muscle amino acids)', 'warn'], ['Cannot use ketone bodies', 'bad']], flows: [['Glucose', 'out'], ['Ketone bodies', 'out'], ['Urea', 'out'], ['Glycerol', 'in'], ['Lactate', 'in'], ['Alanine', 'in']] },
      adipose: { lines: [['PKA → hormone-sensitive lipase ON', 'good'], ['Lipolysis: TG → FFA + glycerol', 'good'], ['No TG storage', 'bad']], flows: [['FFA (albumin)', 'out'], ['Glycerol', 'out']] },
    },
    side: ['Liver glycogenolysis & gluconeogenesis', 'Glycolysis (RBCs & brain)', 'Adipose lipolysis', 'β-Oxidation (major fuel)', 'Liver ketogenesis', 'Extrahepatic KB oxidation (muscle; NOT liver, RBCs or brain)', 'Muscle AA degradation → urea cycle'],
    shift: 'Glucagon (liver) phosphorylates glycogen synthase (OFF), glycogen phosphorylase (ON) and ACC (OFF), and induces PEPCK & G6Pase.',
  },
  long: {
    label: 'Prolonged fasting (>3 days)', ins: '↓ Insulin', gcg: '↑ Glucagon', glucose: 'Gluconeogenesis ONLY (glycogen depleted)',
    sub: 'Prolonged fasting / starvation (>72 hrs): glycogen is gone, the brain switches to ketone bodies and muscle protein is spared.',
    organs: {
      gut: { lines: [['No dietary input', 'bad']], flows: [] },
      brain: { lines: [['Ketone bodies ~2/3 of energy', 'good flash'], ['Glucose for the rest', '']], flows: [['Ketone bodies', 'in', 'strong'], ['Glucose ↓', 'in']] },
      rbc: { lines: RBC, flows: [['Glucose', 'in'], ['Lactate', 'out']] },
      kidney: { lines: [['Glutamine → NH₄⁺ + Ala', 'info'], ['Ketone body oxidation', 'good'], ['Urea excretion ↓', 'warn']], flows: [['Glutamine', 'in'], ['Ketone bodies', 'in'], ['Urea ↓', 'in']] },
      muscle: { lines: [['PROTEIN SPARING', 'good flash'], ['Proteolysis ↓ (less Ala & Gln)', 'good'], ['β-Oxidation (FFA)', 'good']], flows: [['FFA', 'in'], ['Alanine ↓', 'out', 'warn']] },
      liver: { lines: [['Glycogen: DEPLETED', 'bad flash'], ['Gluconeogenesis ↓ (only glucose source)', 'warn'], ['β-Oxidation → ketogenesis ↑', 'good'], ['Urea cycle ↓', 'warn'], ['Cannot use ketone bodies', 'bad']], flows: [['Glucose ↓', 'out', 'warn'], ['Ketone bodies ↑', 'out', 'strong'], ['Urea ↓', 'out', 'warn'], ['Glycerol', 'in'], ['Lactate', 'in'], ['Alanine ↓', 'in', 'warn']] },
      adipose: { lines: [['Lipolysis continues', 'good'], ['FFA → β-ox & ketogenesis', 'good']], flows: [['FFA (albumin)', 'out'], ['Glycerol', 'out']] },
    },
    side: ['NO glycogenolysis (depleted)', '↓ Gluconeogenesis (ONLY glucose source, for RBCs)', 'Glycolysis (RBCs)', 'Lipolysis, β-oxidation, ketogenesis', 'Brain shifts to KB oxidation', '↓ AA degradation & urea cycle (spares muscle)'],
    shift: 'Brain uses ketone bodies → less gluconeogenesis needed → less muscle protein broken down → PROTEIN SPARING and ↓ urea.',
  },
};

const CHAINS = {
  fed: [['↑ Blood glucose', 'hor'], ['β cells → ↑ Insulin', 'hor'], ['Protein phosphatase → remove P', 'p'], ['Glycogen synthase ON · ACC ON', 'on'], ['Phosphorylase OFF · HSL OFF', 'off'], ['STORE fuel', 'res']],
  fast: [['↓ Blood glucose', 'hor'], ['α cells → ↑ Glucagon', 'hor'], ['cAMP → PKA → add P', 'p'], ['Phosphorylase ON · HSL ON', 'on'], ['Synthase OFF · ACC OFF', 'off'], ['Glucose, FFA & ketone bodies OUT', 'res']],
  long: [['Liver glycogen DEPLETED (~24–30 hrs)', 'off'], ['↑ Ketone bodies', 'on'], ['Brain uses KBs (~2/3 energy)', 'on'], ['↓ Gluconeogenesis needed', 'off'], ['↓ Proteolysis · ↓ urea', 'off'], ['Muscle protein SPARED', 'res']],
};
// "What changed?" exam deltas for each transition: [bullets, organs to ring]
const DELTAS = {
  'fed>fast': [[
    '<b>Insulin ↓, glucagon ↑</b> → PKA phosphorylates: glycogen synthase OFF, glycogen phosphorylase ON, ACC OFF.',
    '<b>Liver flips from storing to exporting glucose</b>: glycogenolysis + gluconeogenesis (PEPCK & G6Pase induced).',
    '<b>Adipose HSL ON</b> → FFA + glycerol out; malonyl-CoA ↓ → CPT I open → β-oxidation and liver ketogenesis.',
    '<b>Muscle proteolysis</b> → alanine & glutamine → urea cycle ↑.',
  ], ['liver', 'adipose', 'muscle', 'kidney']],
  'fast>long': [[
    '<b>Liver glycogen is DEPLETED</b> (~24–30 hrs) → gluconeogenesis is the ONLY source of blood glucose.',
    '<b>Brain switches to ketone bodies</b> for ~2/3 of its energy (only after >3 days).',
    '<b>Less gluconeogenesis needed</b> → proteolysis ↓ → <b>muscle protein SPARED</b>.',
    '<b>Urea cycle ↓</b> and urea excretion ↓.',
  ], ['liver', 'brain', 'muscle', 'kidney']],
  'fed>long': [[
    '<b>Insulin ↓, glucagon ↑</b>: storage enzymes OFF (synthase, ACC), mobilization ON (phosphorylase, HSL).',
    '<b>Glycogen is gone</b> → gluconeogenesis ONLY; no dietary input.',
    '<b>Brain runs ~2/3 on ketone bodies</b>; liver makes them but cannot use them.',
    '<b>Protein sparing</b>: proteolysis ↓, urea ↓.',
  ], ['liver', 'brain', 'muscle', 'adipose', 'gut']],
  'fast>fed': [[
    '<b>Insulin ↑</b> → protein phosphatase: glycogen synthase ON, phosphorylase OFF, ACC ON.',
    '<b>Liver & muscle store glycogen</b>; liver makes FA → TG → VLDL; adipose stores TG.',
    '<b>Malonyl-CoA ↑ blocks CPT I</b> → β-oxidation and ketogenesis stop.',
    '<b>No induction</b> of PEPCK / G6Pase; urea cycle only with EXCESS protein.',
  ], ['liver', 'muscle', 'adipose', 'gut']],
  'long>fed': [[
    '<b>Insulin ↑</b> → dephosphorylation: synthase ON, phosphorylase OFF, ACC ON.',
    '<b>Brain returns to glucose</b>; dietary glucose is the blood-glucose source.',
    '<b>Malonyl-CoA ↑ → CPT I blocked</b>: β-oxidation and ketogenesis stop.',
    '<b>Storage resumes</b>: glycogen, FA & TG synthesis; protein synthesis in muscle.',
  ], ['liver', 'brain', 'muscle', 'adipose', 'gut']],
  'long>fast': [[
    'Compared with prolonged fasting, <b>early fasting</b> still has liver glycogen (glycogenolysis + gluconeogenesis).',
    '<b>Brain still runs on glucose</b> (no ketone body use before 3 days).',
    '<b>More gluconeogenesis</b> → more muscle proteolysis (alanine & glutamine) → urea ↑.',
  ], ['liver', 'brain', 'muscle', 'kidney']],
};
const SHORT = { fed: 'Fed', fast: 'Fasting', long: 'Prolonged fasting' };

function chipsFor(o, flows) {
  const rows = [];
  let row = [], used = 0;
  const maxW = o.w - 12;
  for (const [lab, dir, cls] of flows) {
    const glyph = (o.top ? dir === 'out' : dir === 'in') ? '↓' : '↑';
    const text = `${glyph} ${lab}`;
    const w = Math.ceil(textWidth(text, 12, 700) + 18);
    if (row.length && used + w + 6 > maxW) { rows.push(row); row = []; used = 0; }
    row.push({ text, w, dir, cls }); used += w + (row.length > 1 ? 6 : 0);
  }
  if (row.length) rows.push(row);
  const ys = o.top ? [220, 252] : [356, 388];
  return rows.map((r, k) => {
    const total = r.reduce((s, c) => s + c.w, 0) + 6 * (r.length - 1);
    let x = o.x + (o.w - total) / 2;
    return r.map((c) => {
      const g = `<g transform="translate(${x.toFixed(1)},${ys[k] ?? ys[1] + 32 * (k - 1)})"><g class="fchip ${c.dir === 'out' ? 'up' : ''} ${c.cls === 'warn' ? 'warn' : ''} ${c.cls === 'strong' ? 'up-strong' : ''}"><rect width="${c.w}" height="24" rx="12" y="-12"/><text x="${c.w / 2}" y="4" text-anchor="middle">${esc(c.text)}</text></g></g>`;
      x += c.w + 6;
      return g;
    }).join('');
  }).join('');
}

function organMap(stKey, sel, changed) {
  const S = STATES[stKey];
  const organs = Object.entries(ORGANS).map(([id, o]) => {
    const d = S.organs[id];
    const lines = d.lines.map(([t, c], k) => `<text class="st ${c.replace('flash', '')} ${c.includes('flash') ? 'flash' : ''}" x="${o.x + 14}" y="${o.y + 50 + k * 19}">${esc(t)}</text>`).join('');
    const cx = o.x + o.w / 2;
    const outs = d.flows.some((f) => f[1] === 'out'), ins = d.flows.some((f) => f[1] === 'in');
    const y1 = o.top ? o.y + o.h : 335, y2 = o.top ? 285 : o.y;
    // up = toward the top of the screen
    const lineOut = outs ? `<path class="fline ${o.top ? 'down' : 'up'}" d="M${cx - 30},${y1} L${cx - 30},${y2}"/>` : '';
    const lineIn = ins ? `<path class="fline ${o.top ? 'up' : 'down'}" d="M${cx + 30},${y1} L${cx + 30},${y2}"/>` : '';
    const spare = id === 'muscle' && stKey === 'long' ? `<rect class="spare" x="${o.x - 4}" y="${o.y - 4}" width="${o.w + 8}" height="${o.h + 8}" rx="16" fill="none" stroke="var(--ok)" stroke-width="3"/>` : '';
    const chg = changed.includes(id) ? `<rect class="chg" x="${o.x - 7}" y="${o.y - 7}" width="${o.w + 14}" height="${o.h + 14}" rx="18"/>` : '';
    const pip = `<g class="pip"><circle cx="${o.x + o.w - 16}" cy="${o.y + 20}" r="9"/><text x="${o.x + o.w - 16}" y="${o.y + 24}" text-anchor="middle">i</text></g>`;
    return `<g class="org insp${sel === id ? ' sel' : ''}" id="org-${id}" data-org="${id}" role="button" tabindex="0" aria-label="${esc(o.n)}: show details">${spare}${chg}<rect class="ob" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="14"/>
      <text class="on-title" x="${o.x + 14}" y="${o.y + 26}">${esc(o.n)}</text>${pip}${lines}${lineOut}${lineIn}${chipsFor(o, d.flows)}</g>`;
  }).join('');
  return `<svg class="dg sim" viewBox="0 0 1000 640" role="img" aria-label="Organ map: ${esc(S.label)}">
    <rect class="vessel" x="20" y="285" width="960" height="50" rx="25"/>
    <path class="vessel-flow" d="M40,310 L960,310"/>
    <text x="40" y="328" font-size="12" font-weight="800" fill="var(--reg-inh)">Bloodstream</text>
    ${organs}</svg>`;
}

function organDetail(id, stKey) {
  if (!id) return '<div class="box organ-detail empty"><h4>Organ details</h4><span class="mute">Tap any organ box (ⓘ) for its pathways, inputs and outputs, and how it changes across the three states.</span></div>';
  const o = ORGANS[id], d = STATES[stKey].organs[id];
  const ins = d.flows.filter((f) => f[1] === 'in').map((f) => f[0]), outs = d.flows.filter((f) => f[1] === 'out').map((f) => f[0]);
  const across = Object.entries(STATES).map(([k, S]) => `<tr${k === stKey ? ' class="cur"' : ''}><th>${esc(SHORT[k])}</th><td>${esc(S.organs[id].lines.slice(0, 2).map(([t]) => t).join(' · '))}</td></tr>`).join('');
  return `<div class="box organ-detail"><button type="button" class="hint-x" data-close aria-label="Close organ details">✕</button><h4>${esc(o.n)} · ${esc(SHORT[stKey])}</h4>
    <ul>${d.lines.map(([t, c]) => `<li class="${esc(c.replace('flash', '').trim())}">${esc(t)}</li>`).join('')}</ul>
    <p class="io"><b>In:</b> ${ins.length ? esc(ins.join(', ')) : '—'}<br><b>Out:</b> ${outs.length ? esc(outs.join(', ')) : '—'}</p>
    <table class="across"><caption>Across states</caption>${across}</table></div>`;
}

export function initSimulator() {
  const sw = document.getElementById('stateSwitch');
  const map = document.getElementById('organMap');
  const side = document.getElementById('simSide');
  const chainEl = document.getElementById('simChain');
  const deltaEl = document.getElementById('simDelta');
  let cur = 'fed', prev = null, sel = null;
  sw.innerHTML = Object.entries(STATES).map(([k, s]) => `<button type="button" role="radio" data-st="${k}" aria-checked="${k === 'fed'}">${esc(s.label)}</button>`).join('');
  document.getElementById('alwaysOn').innerHTML = '<span class="tag on">ALWAYS ACTIVE</span> <b>Non-RBC tissues:</b> TCA cycle + oxidative phosphorylation (ETC + ATP synthase), in every state. <span class="mute">RBCs have no mitochondria.</span>';
  const scrollHint = () => {
    const wrap = map.parentElement;
    const can = map.scrollWidth > map.clientWidth + 4;
    wrap.classList.toggle('can-scroll', can && map.scrollLeft + map.clientWidth < map.scrollWidth - 8);
    wrap.classList.toggle('can-scroll-left', can && map.scrollLeft > 8);
  };
  map.addEventListener('scroll', scrollHint, { passive: true });
  window.addEventListener('resize', scrollHint);
  const paintSide = () => {
    const S = STATES[cur];
    side.innerHTML = organDetail(sel, cur) + `
      <div class="box"><h4>Hormones</h4><span class="tag ${S.ins.startsWith('↑') ? 'on' : 'off'}">${S.ins}</span> <span class="tag ${S.gcg.startsWith('↑') ? 'on' : 'off'}">${S.gcg}</span></div>
      <div class="box"><h4>Source of blood glucose</h4>${esc(S.glucose)}</div>
      <div class="box"><h4>Active pathways</h4><ul>${S.side.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="box"><h4>${cur === 'long' ? 'The prolonged-fasting shift' : 'Key regulation'}</h4>${esc(S.shift)}</div>`;
    side.querySelector('[data-close]')?.addEventListener('click', () => select(null));
  };
  const paintMap = (changed) => {
    map.innerHTML = organMap(cur, sel, changed);
    map.querySelectorAll('.org[data-org]').forEach((g) => {
      const go = () => select(sel === g.dataset.org ? null : g.dataset.org);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    });
    scrollHint();
  };
  const select = (id) => {
    sel = id;
    map.querySelectorAll('.org[data-org]').forEach((g) => g.classList.toggle('sel', g.dataset.org === id));
    paintSide();
    if (id && window.matchMedia('(max-width: 1100px)').matches) side.querySelector('.organ-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const render = (k) => {
    if (k !== cur) prev = cur;
    cur = k;
    const S = STATES[k];
    sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.st === k)));
    document.getElementById('simSub').textContent = S.sub;
    const d = prev ? DELTAS[`${prev}>${k}`] : null;
    chainEl.innerHTML = `<span class="ch-lab">Why</span>${CHAINS[k].map(([t, c]) => `<span class="ch ${c}">${esc(t)}</span>`).join('<span class="ch-ar" aria-hidden="true">→</span>')}`;
    chainEl.classList.remove('flash'); void chainEl.offsetWidth; chainEl.classList.add('flash');
    deltaEl.innerHTML = d
      ? `<h4><span class="dl-badge">What changed?</span> ${esc(SHORT[prev])} → ${esc(SHORT[k])}</h4><ul>${d[0].map((x) => `<li>${x}</li>`).join('')}</ul><p class="mute dl-foot">Organs that changed most are ringed on the map.</p>`
      : '<h4><span class="dl-badge">What changed?</span> Switch state</h4><p class="mute dl-foot">Pick Fasting, then Prolonged fasting: the key exam deltas for each transition appear here and the organs that change are ringed on the map.</p>';
    deltaEl.classList.remove('flash'); void deltaEl.offsetWidth; if (d) deltaEl.classList.add('flash');
    paintMap(d ? d[1] : []);
    paintSide();
  };
  sw.addEventListener('click', (ev) => { const b = ev.target.closest('[data-st]'); if (b) render(b.dataset.st); });
  render('fed');
  initHormones();
}

/* ---------- insulin vs glucagon ---------- */
const ENZ = [
  { id: 'gs', n: 'Glycogen synthase', rule: 'De-P = ACTIVE · P = INACTIVE', activeWhenP: false },
  { id: 'gp', n: 'Glycogen phosphorylase', rule: 'P = ACTIVE · De-P = INACTIVE (phosphorylase active when phosphorylated)', activeWhenP: true },
  { id: 'acc', n: 'Acetyl-CoA carboxylase (ACC)', rule: 'De-P = ACTIVE · P = INACTIVE (glucagon acts via AMP-activated protein kinase)', activeWhenP: false },
];
function initHormones() {
  const host = document.getElementById('hormoneDash');
  host.innerHTML = `
    <div class="hormone">
      <button type="button" class="cellbtn" data-h="ins" aria-pressed="true">
        <h4>Pancreatic β cells → Insulin</h4>
        <p class="mute" style="font-size:13.5px;margin:0">Islets of Langerhans · A & B chains joined by 2 disulfide bonds · fed state · promotes storage, inhibits mobilization</p>
        <div class="chain"><span class="lnk">Insulin</span><span class="arrow">→</span><span class="lnk">Protein phosphatase</span><span class="arrow">→</span><b style="color:var(--ok)">DEPHOSPHORYLATES</b></div>
      </button>
      <button type="button" class="cellbtn" data-h="gcg" aria-pressed="false">
        <h4>Pancreatic α cells → Glucagon</h4>
        <p class="mute" style="font-size:13.5px;margin:0">Islets of Langerhans · fasting · raises blood glucose, mobilizes fuel · acts mainly on LIVER, NO effect on skeletal muscle</p>
        <div class="chain"><span class="lnk">Glucagon</span><span class="arrow">→</span><span class="lnk">cAMP</span><span class="arrow">→</span><span class="lnk">PKA</span><span class="arrow">→</span><b style="color:var(--bad)">PHOSPHORYLATES</b></div>
      </button>
    </div>
    <div class="chainbar" id="hormChain" aria-live="polite"></div>
    <div class="enz-cards">${ENZ.map((e) => `<div class="ecard dep" id="ec-${e.id}"><span class="ptag p" aria-hidden="true">P</span><h4>${esc(e.n)}</h4><div class="state"></div><div class="phs mute" style="font-size:13.5px"></div><div class="rule">${esc(e.rule)}</div></div>`).join('')}</div>
    <div class="transcr" id="transcr"></div>`;
  const set = (h) => {
    const P = h === 'gcg';
    host.querySelectorAll('.cellbtn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.h === h)));
    for (const e of ENZ) {
      const card = host.querySelector('#ec-' + e.id);
      const active = P === e.activeWhenP;
      card.classList.toggle('dep', !P);
      card.querySelector('.state').textContent = active ? 'ACTIVE' : 'INACTIVE';
      card.querySelector('.state').style.color = active ? 'var(--ok)' : 'var(--bad)';
      card.querySelector('.phs').textContent = P ? 'Phosphorylated by PKA (or AMPK for ACC)' : 'Dephosphorylated by protein phosphatase';
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
    }
    const ch = P
      ? [['↑ Glucagon', 'hor'], ['cAMP → PKA (AMPK for ACC)', ''], ['Add P', 'p'], ['Phosphorylase ACTIVE', 'on'], ['Synthase INACTIVE · ACC INACTIVE', 'off'], ['Mobilize: glucose out, no FA synthesis', 'res']]
      : [['↑ Insulin', 'hor'], ['Protein phosphatase', ''], ['Remove P', 'p'], ['Synthase ACTIVE · ACC ACTIVE', 'on'], ['Phosphorylase INACTIVE', 'off'], ['Store: glycogen + FA synthesis', 'res']];
    const hc = host.querySelector('#hormChain');
    hc.innerHTML = `<span class="ch-lab">Why</span>${ch.map(([t, c]) => `<span class="ch ${c}">${esc(t)}</span>`).join('<span class="ch-ar" aria-hidden="true">→</span>')}`;
    hc.classList.remove('flash'); void hc.offsetWidth; hc.classList.add('flash');
    host.querySelector('#transcr').innerHTML = P
      ? '<span class="tag on">GENE EXPRESSION ↑</span> Glucagon also phosphorylates transcription factors → ↑ <b>PEPCK</b> and ↑ <b>glucose 6-phosphatase</b> (gluconeogenesis enzymes). Net: glycogen breakdown, gluconeogenesis, no FA synthesis.'
      : '<span class="tag off">NO INDUCTION</span> With insulin high, gluconeogenic enzymes are not induced. Net: glycogen synthesis + FA synthesis (storage).';
  };
  host.querySelectorAll('.cellbtn').forEach((b) => b.addEventListener('click', () => set(b.dataset.h)));
  set('ins');
}
