// Shared SVG helpers: text measuring, node boxes, edge geometry, escaping.
export const NS = 'http://www.w3.org/2000/svg';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let ctx = null;
let family = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
export function textWidth(str, size, weight) {
  if (!ctx) {
    ctx = document.createElement('canvas').getContext('2d');
    const f = getComputedStyle(document.body).fontFamily;
    if (f) family = f;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.measureText(str).width;
}

// font size, weight, horizontal padding, corner radius per node type
export const STYLE = {
  met: [13, 600, 20, 8], enz: [12.5, 700, 20, 6], cof: [12, 700, 22, 13], reg: [12, 600, 18, 6],
  sink: [12.5, 650, 22, 10], tag: [11.5, 600, 18, 11], note: [12, 500, 20, 8], mini: [11, 700, 12, 6],
  blk: [12, 700, 20, 8], anchor: [10, 400, 0, 0], sym: [16, 700, 6, 0],
};

const PIP_TYPES = ['met', 'enz', 'cof', 'reg', 'sink', 'note', 'blk'];

export function boxOf(n) {
  const [sz, wt, pad, rx] = STYLE[n.t] || STYLE.met;
  const lines = String(n.l).split('\n');
  const lh = sz + 4;
  if (n.t === 'anchor') return { w: 2, h: 2, lines: [], lh, sz, wt, rx };
  // inspectable nodes get extra right-side room so the ⓘ pip sits inside the top-right corner
  const pipRoom = PIP_TYPES.includes(n.t) ? (n.p ? 30 : 14) : 0;
  const w = Math.ceil(Math.max(...lines.map((l) => textWidth(l, sz, wt))) + pad + pipRoom);
  const h = Math.ceil(lines.length * lh + (n.t === 'mini' ? 8 : 10));
  return { w: Math.max(w, n.minW || 0), h, lines, lh, sz, wt, rx };
}

// clip a ray from centre c toward d at the node's rectangle (with margin m)
export function clip(c, box, d, m = 5) {
  const dx = d.x - c.x, dy = d.y - c.y;
  if (!dx && !dy) return { x: c.x, y: c.y };
  const hw = box.w / 2 + m, hh = box.h / 2 + m;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return { x: c.x + dx * t, y: c.y + dy * t };
}

export function edgeGeom(a, ba, b, bb, e) {
  let A = { x: a.x, y: a.y }, B = { x: b.x, y: b.y };
  const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
  const px = -dy / len, py = dx / len;
  if (e.off) { A = { x: A.x + px * e.off, y: A.y + py * e.off }; B = { x: B.x + px * e.off, y: B.y + py * e.off }; }
  if (e.bend) {
    const C = { x: (A.x + B.x) / 2 + px * e.bend, y: (A.y + B.y) / 2 + py * e.bend };
    const s = clip(A, ba, C, e.m0 ?? 5), t = clip(B, bb, C, e.m1 ?? 7);
    return { d: `M${r(s.x)},${r(s.y)} Q${r(C.x)},${r(C.y)} ${r(t.x)},${r(t.y)}`, mid: { x: (s.x + 2 * C.x + t.x) / 4, y: (s.y + 2 * C.y + t.y) / 4 }, s, t, c: C };
  }
  const s = clip(A, ba, B, e.m0 ?? 5), t = clip(B, bb, A, e.m1 ?? 7);
  return { d: `M${r(s.x)},${r(s.y)} L${r(t.x)},${r(t.y)}`, mid: { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }, s, t };
}
const r = (v) => Math.round(v * 10) / 10;

export function defs(uid) {
  const mk = (id, cls, shape) => `<marker id="${uid}-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">${shape(cls)}</marker>`;
  const tri = (c) => `<path class="${c}" d="M0,0 L10,5 L0,10 z"/>`;
  return `<defs>
    <filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glowL" filterUnits="userSpaceOnUse" x="-100" y="-100" width="4000" height="4000"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    ${mk('a', 'mk', tri)}${mk('on', 'mk-on', tri)}${mk('done', 'mk-done', tri)}${mk('act', 'mk-act', tri)}${mk('blk', 'mk-blk', tri)}
    <marker id="${uid}-inh" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path class="mk-inh" d="M5,0 L5,10"/></marker>
  </defs>`;
}

export function nodeSVG(uid, id, n, b) {
  const { w, h, lines, lh, sz, wt, rx } = b;
  const y0 = -((lines.length - 1) * lh) / 2 + sz * 0.36;
  const pipOn = PIP_TYPES.includes(n.t);
  const tx = pipOn ? (n.p ? -12 : -5) : 0; // shift the label a little left of the pip
  const tsp = lines.map((l, i) => `<tspan x="${tx}" y="${r(y0 + i * lh)}">${esc(l)}</tspan>`).join('');
  const inspectable = !['anchor', 'sym'].includes(n.t);
  const cls = ['nd', `t-${n.t}`, n.atp ? 'atp' : '', n.act ? 'act' : '', n.rl ? 'is-rl' : '', inspectable ? 'insp' : ''].join(' ');
  // rate-limiting: star badge on the top-left corner
  const rl = n.rl ? `<g class="rl"><rect x="${-w / 2 - 12}" y="${-h / 2 - 11}" width="34" height="16" rx="8"/><text x="${-w / 2 + 5}" y="${-h / 2 + 1}" text-anchor="middle">★ RL</text></g>` : '';
  const pt = n.p ? `<g class="pt"><circle cx="${w / 2 - 1}" cy="${-h / 2 - 1}" r="9.5"/><text x="${w / 2 - 1}" y="${-h / 2 + 3}" text-anchor="middle">P</text></g>` : '';
  const xm = n.t === 'enz' ? `<path class="xmark" d="M${-w / 2 + 6},${h / 2 - 5} L${w / 2 - 6},${-h / 2 + 5}"/>` : '';
  // tiny info pip inside the top-right corner (left of the P tag when there is one)
  const px = n.p ? w / 2 - 22 : w / 2 - 9, py = -h / 2 + 8.5;
  const pip = pipOn ? `<g class="pip"><circle cx="${px}" cy="${py}" r="5"/><text x="${px}" y="${py + 3}" text-anchor="middle">i</text></g>` : '';
  // status pill (ACTIVE / INACTIVE / ✕ …) straddling the bottom edge; text filled in by the player
  const stp = n.t === 'enz' ? `<g class="stp"><rect x="-30" y="${h / 2 - 2}" width="60" height="15" rx="7.5"/><text x="0" y="${h / 2 + 9}" text-anchor="middle"></text></g>` : '';
  const role = inspectable ? ` role="button" tabindex="0" aria-label="${esc(String(n.l).replace(/\n/g, ' '))}: inspect"` : '';
  return `<g class="${cls}" id="${uid}-n-${id}" data-id="${id}" transform="translate(${n.x},${n.y})"${role}>
    <rect class="b" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${rx}"/>
    <text class="lab" text-anchor="middle" font-size="${sz}" font-weight="${wt}">${tsp}</text>${xm}${pip}${rl}${pt}${stp}</g>`;
}

// START marker shown above the first substrate (positioned by the player)
export function startPillSVG() {
  return '<g class="startpill" aria-hidden="true"><rect x="-27" y="-9" width="54" height="16" rx="8"/><text x="0" y="3.2" text-anchor="middle">▸ START</text></g>';
}

// default text for compartment zones (inspector)
export const ZONE_INFO = {
  cyt: 'Cytosol: glycolysis, PPP, TG synthesis, glycogen synthesis & degradation, plus the cytosolic part of gluconeogenesis, FA synthesis and the urea cycle.',
  mat: 'Mitochondrial matrix: TCA cycle, β-oxidation, ketone body synthesis & oxidation, and the first steps of gluconeogenesis (pyruvate carboxylase), FA synthesis (citrate) and the urea cycle (CPS I, OTC).',
  mem: 'Mitochondrial membrane. OMM: fatty acyl-CoA synthetase and CPT I. IMM: carnitine:acylcarnitine translocase, ETC and ATP synthase (ATP released into the matrix).',
  ims: 'Intermembrane space, between the outer and inner mitochondrial membranes; fatty acyl carnitine passes through it.',
  er: 'Endoplasmic reticulum: glucose 6-phosphatase (liver only), the last step of gluconeogenesis and liver glycogenolysis.',
  blood: 'Blood carries glucose, chylomicrons/VLDL, FFAs on albumin, glycerol, lactate, alanine/glutamine, ketone bodies and urea between organs.',
  alt: 'A region of this pathway; see the label.',
};
