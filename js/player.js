// Reusable pathway diagram + step-by-step animation engine (spotlight mode, speed, fit/scroll).
import { NS, esc, boxOf, edgeGeom, nodeSVG, defs, textWidth, ZONE_INFO, startPillSVG } from './svg.js';

const BASE_MS = 2400;
const SPREAD = [1.05, 1.1]; // global breathing room applied to every pathway layout
const STATUS_TEXT = { on: 'ACTIVE', off: 'INACTIVE', absent: '✕ ABSENT' };
const flat = (s) => String(s || '').replace(/\n/g, ' ');

export class PathwayPlayer {
  constructor(els, onInspect) {
    this.els = els;
    this.onInspect = onInspect;
    this.def = null;
    this.state = {};
    this.i = 0;
    this.timer = null;
    this.speed = 1;
    this.extraHl = [];
    this.sel = null;
    els.play.addEventListener('click', () => this.togglePlay());
    els.back.addEventListener('click', () => this.prev());
    els.fwd.addEventListener('click', () => this.next());
    els.reset.addEventListener('click', () => this.reset());
    els.scrub.addEventListener('input', () => { this.stop(); this.go(+els.scrub.value); });
    // one compact button cycles 1× → 1.5× → 0.75×
    els.speed.addEventListener('click', () => {
      const order = [1, 1.5, 0.75];
      this.speed = order[(order.indexOf(this.speed) + 1) % order.length];
      els.speed.textContent = `${this.speed}×`;
      els.speed.setAttribute('aria-label', `Playback speed ${this.speed}×`);
      if (this.timer) { this.stop(); this.play(true); }
    });
    els.fit.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-fit]');
      if (b) this.setFit(b.dataset.fit, true);
    });
    this.fitMode = els.store?.get('mbs-fit') || (window.innerWidth < 900 ? 'scroll' : 'fit');
    els.host.addEventListener('scroll', () => this.scrollHint(), { passive: true });
    window.addEventListener('resize', () => this.scrollHint());
  }

  load(def) {
    this.stop();
    // scale the layout for breathing room (node sizes stay the same)
    const [sx, sy] = def.spread || SPREAD;
    const nodes = {};
    for (const [id, n] of Object.entries(def.nodes)) nodes[id] = { ...n, x: Math.round(n.x * sx), y: Math.round(n.y * sy) };
    this.L = {
      nodes,
      zones: (def.zones || []).map((z) => ({ ...z, x: Math.round(z.x * sx), y: Math.round(z.y * sy), w: Math.round(z.w * sx), h: Math.round(z.h * sy) })),
      vb: [Math.round(def.vb[0] * sx), Math.round(def.vb[1] * sy)],
    };
    this.def = def;
    this.state = { ...(def.defaults || {}) };
    this.extraHl = [];
    this.sel = null;
    this.i = 0;
    this.els.title.textContent = def.name;
    this.els.sub.textContent = def.sub;
    this.renderToggles();
    this.renderSVG();
    this.renderExtra();
    this.compute();
    this.update();
    this.setFit(this.fitMode);
  }

  /* ---------- building ---------- */
  renderToggles() {
    const { def } = this;
    this.els.toggles.innerHTML = (def.toggles || []).map((t) => `
      <div class="tg"><p class="tg-label" id="tgl-${t.id}">${esc(t.label)}</p>
      <div class="seg" role="radiogroup" aria-labelledby="tgl-${t.id}">
        ${t.opts.map(([v, lab]) => `<button type="button" role="radio" data-tg="${t.id}" data-v="${v}" aria-checked="${this.state[t.id] === v}">${esc(lab)}</button>`).join('')}
      </div></div>`).join('');
    this.els.toggles.querySelectorAll('button[data-tg]').forEach((b) => b.addEventListener('click', () => this.setToggle(b.dataset.tg, b.dataset.v)));
  }

  setToggle(id, v) {
    this.state[id] = v;
    this.els.toggles.querySelectorAll(`button[data-tg="${id}"]`).forEach((x) => x.setAttribute('aria-checked', String(x.dataset.v === v)));
    this.stop();
    this.compute();
    this.i = 0;
    this.update();
    const ch = this.els.chain;
    ch.classList.remove('flash'); void ch.offsetWidth; ch.classList.add('flash');
    if (this.def.extra?.onToggle) this.def.extra.onToggle(this.api());
  }

  renderSVG() {
    const { def, L } = this;
    const uid = 'pw-' + def.id;
    this.uid = uid;
    const [W, H] = L.vb;
    this.boxes = {};
    for (const [id, n] of Object.entries(L.nodes)) this.boxes[id] = boxOf(n);
    const zones = L.zones.map((z, k) => {
      const lp = z.lp || 'tl';
      const tw = Math.ceil(textWidth(z.l, 12.5, 700)) + 30;
      const right = lp.endsWith('r');
      const lx = right ? z.x + z.w - 8 - tw : z.x + 8;
      const ly = lp.startsWith('b') ? z.y + z.h - 25 : z.y + 6;
      return `<g class="zone z-${z.c}"><rect class="zr" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="14"/>
        <g class="zl" data-z="${k}" role="button" tabindex="0" aria-label="${esc(z.l)}: about this compartment"><rect x="${lx}" y="${ly}" width="${tw}" height="19" rx="9.5"/><text x="${lx + 9}" y="${ly + 13.5}">${esc(z.l)}</text><text class="zi" x="${lx + tw - 11}" y="${ly + 13.5}" text-anchor="middle">ⓘ</text></g></g>`;
    }).join('');
    this.geom = {};
    const edges = def.edges.map((e) => {
      const a = L.nodes[e.f], b = L.nodes[e.to];
      if (!a || !b) throw new Error(`${def.id}: edge ${e.id} references missing node`);
      const g = edgeGeom(a, this.boxes[e.f], b, this.boxes[e.to], e);
      this.geom[e.id] = g;
      const k = e.k || 'flow';
      const mk = k === 'inh' ? 'inh' : k === 'act' ? 'act' : 'a';
      const bp = g.c ? g.mid : { x: g.s.x + (g.t.x - g.s.x) * 0.3, y: g.s.y + (g.t.y - g.s.y) * 0.3 };
      const bx = `<g class="bx" transform="translate(${bp.x.toFixed(1)},${bp.y.toFixed(1)})"><circle r="9"/><path d="M-4,-4 L4,4 M4,-4 L-4,4"/></g>`;
      return `<g class="ed ${k} ${e.cls || ''}" id="${uid}-e-${e.id}" data-id="${e.id}"><path class="l" d="${g.d}" marker-end="url(#${uid}-${mk})"/>${k === 'flow' ? bx : ''}</g>`;
    }).join('');
    const nodeSvg = Object.entries(L.nodes).map(([id, n]) => nodeSVG(uid, id, n, this.boxes[id])).join('');
    this.els.host.innerHTML = `<svg class="dg" id="${uid}" viewBox="0 0 ${W} ${H}" data-w="${W}" role="img" aria-label="${esc(def.name)} diagram">${defs(uid)}
      <g class="zones">${zones}</g><g class="edges">${edges}</g><g class="ptcs"></g><g class="nodes">${nodeSvg}</g><g class="starts">${startPillSVG()}</g></svg>`;
    this.svg = this.els.host.firstElementChild;
    const bind = (g, fn) => {
      g.addEventListener('click', fn);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); fn(); } });
    };
    this.svg.querySelectorAll('.nd[role=button]').forEach((g) => bind(g, () => this.inspect(g.dataset.id)));
    this.svg.querySelectorAll('.zl').forEach((g) => bind(g, () => {
      const z = L.zones[+g.dataset.z];
      this.select(null);
      g.classList.add('sel');
      this.onInspect(this.def, 'zone', { t: 'zone', l: z.l, info: { n: z.l, loc: z.i || ZONE_INFO[z.c] } });
    }));
  }

  renderExtra() {
    const ex = this.def.extra;
    this.els.extra.innerHTML = ex ? `<div class="extra">${ex.html}</div>` : '';
    if (ex?.bind) ex.bind(this.els.extra, this.api());
  }

  api() {
    return {
      state: this.state, step: this.i, view: this.v, root: this.els.extra,
      setHl: (ids) => { this.extraHl = ids; this.update(); },
      refresh: () => this.update(),
    };
  }

  select(id) {
    this.svg.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
    this.sel = id;
    if (id) this.svg.querySelector(`#${this.uid}-n-${CSS.escape(id)}`)?.classList.add('sel');
  }

  inspect(id) {
    this.select(id);
    this.onInspect(this.def, id, this.def.nodes[id]);
  }

  /* ---------- fit / scroll ---------- */
  setFit(mode, remember) {
    this.fitMode = mode;
    if (remember) this.els.store?.set('mbs-fit', mode);
    this.els.fit.querySelectorAll('[data-fit]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.fit === mode)));
    this.els.host.classList.toggle('scroll', mode === 'scroll');
    if (this.svg) this.svg.style.width = mode === 'scroll' ? this.svg.dataset.w + 'px' : '';
    this.scrollHint();
  }
  scrollHint() {
    const h = this.els.host;
    const can = h.scrollWidth > h.clientWidth + 4;
    h.parentElement.classList.toggle('can-scroll', can && h.scrollLeft + h.clientWidth < h.scrollWidth - 8);
    h.parentElement.classList.toggle('can-scroll-left', can && h.scrollLeft > 8);
  }

  /* ---------- state ---------- */
  compute() {
    this.v = this.def.view(this.state);
    const steps = this.v.steps || [];
    this.first = {};
    steps.forEach((s, k) => {
      for (const id of [...(s.n || []), ...(s.e || [])]) if (!(id in this.first)) this.first[id] = k + 1;
    });
    this.els.scrub.max = String(steps.length);
    const ch = this.v.chain || [];
    this.els.chain.innerHTML = ch.length
      ? `<span class="ch-lab">Why</span>${ch.map(([t, c]) => `<span class="ch ${c || ''}">${esc(t)}</span>`).join('<span class="ch-ar" aria-hidden="true">→</span>')}`
      : '';
    this.els.chain.hidden = !ch.length;
  }

  zoneOf(id) {
    const n = this.L.nodes[id];
    if (!n) return null;
    let best = null;
    for (const z of this.L.zones) {
      if (n.x >= z.x && n.x <= z.x + z.w && n.y >= z.y && n.y <= z.y + z.h && (!best || z.w * z.h < best.w * best.h)) best = z;
    }
    return best;
  }

  // concise one-line caption docked in the canvas toolbar
  banner(cur, i, n) {
    const B = this.els.banner;
    if (!cur) {
      B.innerHTML = '<b>Overview</b><span class="cb-sub"> — press Play or → to walk through one step at a time</span>';
      return;
    }
    const N = this.def.nodes;
    const enz = (cur.n || []).filter((id) => N[id]?.t === 'enz').map((id) => flat(N[id].l).replace(/ · SHARED$/, ''));
    const z = this.zoneOf((cur.n || []).find((id) => N[id]?.t === 'enz') || (cur.n || [])[0]);
    B.innerHTML = `<b>Step ${i}/${n}:</b> <span class="cb-enz">${esc(enz.length ? enz.join(' + ') : cur.t)}</span>${z ? `<span class="bn-zone z-${z.c}">${esc(z.l.split(' · ')[0])}</span>` : ''}`;
  }

  // small START pill above the first substrate of the current walk-through
  placeStart() {
    const g = this.svg.querySelector('.startpill');
    if (!g) return;
    const first = (this.v.steps || [])[0];
    let id = null;
    if (first) {
      const e = (first.e || []).map((x) => this.def.edges.find((d) => d.id === x)).find((d) => d && (d.k || 'flow') === 'flow');
      id = e ? e.f : (first.n || []).find((x) => ['met', 'sink', 'mini'].includes(this.def.nodes[x]?.t));
    }
    const n = id && this.L.nodes[id];
    if (!n) { g.style.display = 'none'; return; }
    const b = this.boxes[id];
    g.style.display = '';
    g.setAttribute('transform', `translate(${n.x},${n.y - b.h / 2 - 10})`);
  }

  update() {
    const { v, i, svg, uid } = this;
    if (!svg) return;
    const steps = v.steps || [];
    const cur = i > 0 ? steps[i - 1] : null;
    const curN = new Set(cur?.n || []), curE = new Set(cur?.e || []);
    const set = (arr) => new Set(arr || []);
    const hid = set(v.hide), dim = set(v.dim), blk = set(v.blocked), phos = set(v.phos), hl = set([...(v.hl || []), ...this.extraHl]);
    const regOn = v.regOn ? set(v.regOn) : null;
    svg.classList.toggle('stepping', i > 0);
    const popNow = [];
    for (const [id, n] of Object.entries(this.def.nodes)) {
      const g = svg.querySelector(`#${uid}-n-${CSS.escape(id)}`);
      if (!g) continue;
      const c = g.classList;
      c.remove('on', 'done', 'pend', 'never', 'cofhid', 'pop', 'dim', 'st-on', 'st-off', 'st-absent', 'p-on', 'reg-on', 'reg-off', 'hl', 'hid', 'has-st');
      if (hid.has(id)) c.add('hid');
      const f = this.first[id];
      const passive = ['reg', 'note', 'blk', 'tag', 'sym', 'anchor'].includes(n.t);
      if (i > 0) {
        if (curN.has(id)) c.add('on');
        else if (f !== undefined && f < i) c.add('done');
        else if (f !== undefined) c.add('pend');
        else c.add(passive ? 'pend' : 'never');
      }
      if (n.t === 'cof') {
        if (i > 0 && (f === undefined || f > i)) c.add('cofhid');
        if (i > 0 && f === i) popNow.push(g);
      }
      if (dim.has(id)) c.add('dim');
      const st = v.st?.[id];
      if (st) c.add('st-' + st);
      const stp = g.querySelector('.stp');
      if (stp) {
        const txt = v.badge?.[id] || (st ? STATUS_TEXT[st] : '');
        if (txt) {
          c.add('has-st');
          const w = Math.ceil(textWidth(txt, 9.5, 800)) + 14;
          const r = stp.querySelector('rect');
          r.setAttribute('x', String(-w / 2));
          r.setAttribute('width', String(w));
          stp.querySelector('text').textContent = txt;
        }
      }
      if (phos.has(id)) c.add('p-on');
      if (n.t === 'reg' && regOn) c.add(regOn.has(id) ? 'reg-on' : 'reg-off');
      if (hl.has(id)) c.add('hl');
    }
    popNow.forEach((g) => { g.getBoundingClientRect(); g.classList.add('pop'); });
    const ptcs = svg.querySelector('.ptcs');
    ptcs.innerHTML = '';
    for (const e of this.def.edges) {
      const g = svg.querySelector(`#${uid}-e-${CSS.escape(e.id)}`);
      const c = g.classList;
      c.remove('on', 'done', 'pend', 'never', 'blk', 'dim', 'hl', 'live');
      const f = this.first[e.id];
      const k = e.k || 'flow';
      if (i > 0) {
        if (curE.has(e.id)) c.add('on');
        else if (f !== undefined && f < i) c.add('done');
        else if (f !== undefined) c.add('pend');
        else c.add('never');
      } else if (!blk.has(e.id) && !dim.has(e.id) && f !== undefined && k === 'flow') c.add('live');
      if (blk.has(e.id)) c.add('blk');
      if (dim.has(e.id)) c.add('dim');
      if (hl.has(e.id)) c.add('hl');
      const mk = k === 'inh' ? 'inh' : k === 'act' ? 'act' : c.contains('blk') ? 'blk' : c.contains('on') ? 'on' : (c.contains('done') || c.contains('live')) ? 'done' : 'a';
      g.querySelector('path.l').setAttribute('marker-end', `url(#${uid}-${mk})`);
      if (c.contains('on') && !c.contains('blk') && k === 'flow') {
        for (const delay of ['0s', '0.65s']) {
          const p = document.createElementNS(NS, 'circle');
          p.setAttribute('r', '4.5'); p.setAttribute('class', 'ptc');
          const am = document.createElementNS(NS, 'animateMotion');
          am.setAttribute('dur', '1.3s'); am.setAttribute('begin', delay); am.setAttribute('repeatCount', 'indefinite'); am.setAttribute('path', this.geom[e.id].d);
          p.appendChild(am); ptcs.appendChild(p);
        }
      }
    }
    if (this.sel) this.select(this.sel);
    this.els.readout.innerHTML = (v.note ? `<h4>Right now</h4><p class="now">${v.note}</p>` : '')
      + ((v.readout || []).length ? `<h4>Status</h4><ul class="status-list">${v.readout.map(([lab, val, cls]) => `<li><span>${esc(lab)}</span><span class="tag ${cls || 'info'}">${esc(val)}</span></li>`).join('')}</ul>` : '');
    this.placeStart();
    const n = steps.length;
    this.els.scrub.value = String(i);
    this.els.count.textContent = i === 0 ? `Overview · ${n} steps` : `Step ${i} of ${n}`;
    this.els.stitle.textContent = i === 0 ? (v.overTitle || 'Whole pathway at a glance') : cur.t;
    this.els.cap.innerHTML = i === 0 ? (v.overCap || 'Press Play or Forward to walk through each step. Use the toggles above to change the physiological state.') : cur.c;
    this.banner(cur, i, n);
    this.els.back.disabled = i === 0;
    this.els.fwd.disabled = i === n;
    if (this.def.extra?.onUpdate) this.def.extra.onUpdate(this.api());
  }

  /* ---------- transport ---------- */
  go(k) {
    const n = (this.v.steps || []).length;
    this.i = Math.max(0, Math.min(n, k));
    this.update();
  }
  next() { this.stop(); this.go(this.i + 1); }
  prev() { this.stop(); this.go(this.i - 1); }
  reset() { this.stop(); this.go(0); }
  togglePlay() { this.timer ? this.stop() : this.play(); }
  play(resume) {
    const n = (this.v.steps || []).length;
    if (!n) return;
    if (!resume) {
      if (this.i >= n) this.go(0);
      this.go(this.i + 1);
    }
    this.timer = setInterval(() => {
      if (this.i >= (this.v.steps || []).length) { this.stop(); return; }
      this.go(this.i + 1);
      if (this.i >= (this.v.steps || []).length) this.stop();
    }, BASE_MS / this.speed);
    this.els.play.textContent = '❚❚ Pause';
    this.els.play.setAttribute('aria-pressed', 'true');
  }
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.els.play) { this.els.play.textContent = '▶ Walk step-by-step'; this.els.play.setAttribute('aria-pressed', 'false'); }
  }
}
