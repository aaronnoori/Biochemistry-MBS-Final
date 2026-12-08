// App shell: tab router, theme toggle, inspector drawer, keyboard shortcuts.
import { PathwayPlayer } from './player.js';
import { esc } from './svg.js';
import glycogen from './pathways/glycogen.js';
import ppp from './pathways/ppp.js';
import gluconeogenesis from './pathways/gluconeogenesis.js';
import betaOx from './pathways/beta-oxidation.js';
import ketone from './pathways/ketone-bodies.js';
import faTg from './pathways/fa-tg-synthesis.js';
import urea from './pathways/urea-cycle.js';
import { initSimulator } from './views/tab-simulator.js';
import { initComparisons } from './views/tab-comparisons.js';
import { initRecall } from './views/tab-recall.js';

const PATHWAYS = [glycogen, ppp, gluconeogenesis, betaOx, ketone, faTg, urea];
const TABS = ['pathways', 'simulator', 'comparisons', 'recall'];
const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};

/* ---------- final-exam weight pills (shortcuts) ---------- */
// [label, questions, jump target]: 'pw:<pathway id>' opens Tab 1 on that pathway, 'tab:<name>' opens a tab
const WEIGHTS = [
  ['Lipids, FA Ox & KBs', 16, 'pw:fao'], ['Glycogen & PPP', 12, 'pw:glycogen'], ['Gluconeogenesis', 10, 'pw:gng'],
  ['FA & TG Synth', 8, 'pw:fas'], ['Integration', 8, 'tab:simulator'], ['Urea Cycle', 6, 'pw:urea'],
];
$('weights').innerHTML = '<span class="weights-lab">Final Exam Weight:</span>'
  + WEIGHTS.map(([l, n, to]) => `<button type="button" class="wpill" data-jump="${to}" title="${n} of 60 final exam Qs — click to jump">${esc(l)} <b class="wn">${n}</b></button>`).join('');

/* ---------- theme ---------- */
const root = document.documentElement;
function paintThemeBtn() {
  const dark = root.dataset.theme !== 'light';
  $('themeLabel').textContent = dark ? 'Light mode' : 'Dark mode';
  $('themeIcon').textContent = dark ? '☀' : '☾';
}
if (!root.dataset.theme) root.dataset.theme = 'dark';
paintThemeBtn();
$('themeBtn').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  store.set('mbs-theme', root.dataset.theme);
  paintThemeBtn();
});

/* ---------- inspector ---------- */
const KIND = { zone: 'Compartment', met: 'Intermediate', mini: 'Intermediate', enz: 'Enzyme', cof: 'Cofactor / energy', reg: 'Regulator', sink: 'Destination / fate', tag: 'Transport step', note: 'Note', blk: 'Block badge' };
const FIELDS = [['r', 'Reaction / role'], ['loc', 'Subcellular & tissue location'], ['e', 'Energy / cofactor cost or yield'], ['reg', 'Regulation'], ['ex', 'More detail'], ['p', 'High-yield exam pearl / clinical link']];
const insp = $('inspector');
function showIdle(on) {
  $('inspIdle').hidden = !on;
  $('inspDetail').hidden = on;
  if (on) $('inspKind').textContent = 'About this pathway';
}
function openInspector(def, id, n) {
  const info = n.info || {};
  showIdle(false);
  $('inspKind').textContent = `${KIND[n.t] || 'Item'} · ${def.short}`;
  $('inspTitle').textContent = info.n || String(n.l).replace(/\n/g, ' ');
  $('inspBody').innerHTML = FIELDS.filter(([k]) => info[k]).map(([k, lab]) => `<dt>${lab}</dt><dd class="${k === 'p' ? 'pearl' : ''}">${info[k]}</dd>`).join('')
    || '<dt>Role</dt><dd>See the step caption for this item’s role.</dd>';
  insp.classList.add('open');
}
$('inspClose').addEventListener('click', () => { insp.classList.remove('open'); showIdle(true); player.select(null); });
$('inspBack').addEventListener('click', () => { showIdle(true); player.select(null); });

/* ---------- pathway player ---------- */
const player = new PathwayPlayer({
  host: $('pwSvg'), title: $('pwTitle'), sub: $('pwSub'), toggles: $('pwToggles'), readout: $('pwReadout'), extra: $('pwExtra'),
  play: $('plPlay'), back: $('plBack'), fwd: $('plFwd'), reset: $('plReset'), scrub: $('plScrub'),
  count: $('plCount'), stitle: $('plTitle'), cap: $('plCap'),
  chain: $('pwChain'), banner: $('pwBanner'), speed: $('plSpeed'), fit: $('pwFit'), store,
}, openInspector);

/* ---------- legend popover (closed by default) ---------- */
const legendBtn = $('legendBtn'), legendPanel = $('legendPanel');
const setLegend = (on) => { legendPanel.hidden = !on; legendBtn.setAttribute('aria-expanded', String(on)); legendBtn.textContent = on ? 'Legend ▴' : 'Legend ▾'; };
legendBtn.addEventListener('click', (ev) => { ev.stopPropagation(); setLegend(legendPanel.hidden); });
document.addEventListener('click', (ev) => { if (!legendPanel.hidden && !ev.target.closest('.legend-pop')) setLegend(false); });

/* ---------- compact pathway picker: short label + final-exam question count ---------- */
const PICK = {
  glycogen: ['Glycogen', 12, '12 final exam Qs (shared with PPP)'], ppp: ['PPP', 12, '12 final exam Qs (shared with glycogen)'],
  gng: ['Gluconeogenesis', 10, '10 final exam Qs'], fao: ['β-Oxidation', 16, '16 final exam Qs (lipids, FA oxidation & ketone bodies)'],
  kb: ['Ketone Bodies', 16, '16 final exam Qs (lipids, FA oxidation & ketone bodies)'], fas: ['FA & TG Synth', 8, '8 final exam Qs'],
  urea: ['Urea Cycle', 6, '6 final exam Qs'],
};
const picker = $('pwPicker');
picker.innerHTML = PATHWAYS.map((p, k) => {
  const [lab, n, tip] = PICK[p.id] || [p.short, '', ''];
  return `<button type="button" class="pill pw-pill" data-pw="${p.id}" aria-pressed="false" title="${esc(p.name)} · ${esc(tip)}">${k + 1}. ${esc(lab)} <span class="w">(${n})</span></button>`;
}).join('');
function selectPathway(id) {
  const def = PATHWAYS.find((p) => p.id === id) || PATHWAYS[0];
  picker.querySelectorAll('.pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pw === def.id)));
  player.load(def);
  insp.classList.remove('open');
  showIdle(true);
  $('inspAboutTitle').textContent = def.name;
  $('inspAbout').innerHTML = def.about;
  store.set('mbs-pw', def.id);
}
picker.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-pw]');
  if (b) selectPathway(b.dataset.pw);
});

/* ---------- tabs ---------- */
const inited = {};
function showTab(name) {
  if (!TABS.includes(name)) name = 'simulator';
  TABS.forEach((t) => {
    $(t).hidden = t !== name;
    $('tab-btn-' + t).setAttribute('aria-selected', String(t === name));
  });
  if (name !== 'pathways') player.stop();
  if (!inited[name]) {
    inited[name] = true;
    if (name === 'simulator') initSimulator();
    if (name === 'comparisons') initComparisons();
    if (name === 'recall') initRecall(store);
  }
  if (location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name);
}
document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
$('weights').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-jump]');
  if (!b) return;
  const [kind, id] = b.dataset.jump.split(':');
  if (kind === 'pw') { showTab('pathways'); selectPathway(id); } else showTab(id);
  const panel = $(kind === 'pw' ? 'pathways' : id);
  requestAnimationFrame(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }));
});
window.addEventListener('hashchange', () => showTab(location.hash.slice(1)));

/* ---------- keyboard ---------- */
document.addEventListener('keydown', (ev) => {
  if ($('pathways').hidden) return;
  const tag = (ev.target.tagName || '').toLowerCase();
  if (['input', 'textarea', 'select'].includes(tag) && ev.target.type !== 'range') return;
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (ev.key === 'ArrowRight') { ev.preventDefault(); player.next(); }
  else if (ev.key === 'ArrowLeft') { ev.preventDefault(); player.prev(); }
  else if (ev.key === ' ' && !['button', 'summary'].includes(tag) && !ev.target.closest('.nd')) { ev.preventDefault(); player.togglePlay(); }
  else if (ev.key === 'Home') { ev.preventDefault(); player.reset(); }
  else if (ev.key === 'Escape') insp.classList.remove('open');
});

selectPathway(store.get('mbs-pw') || PATHWAYS[0].id);
// first open with no #hash → the big picture (State Simulator); direct #links are honored
showTab(location.hash.slice(1) || 'simulator');

/* ---------- "New here?" welcome card (first visit; reopen with ? Guide) ---------- */
const welcome = $('welcome');
const setWelcome = (on) => { welcome.hidden = !on; if (!on) store.set('mbs-welcome-off', '1'); };
if (!store.get('mbs-welcome-off')) welcome.hidden = false;
$('welcomeX').addEventListener('click', () => setWelcome(false));
$('guideBtn').addEventListener('click', () => { setWelcome(welcome.hidden); if (!welcome.hidden) welcome.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
welcome.addEventListener('click', (ev) => {
  const d = ev.target.closest('[data-door]');
  if (!d) return;
  setWelcome(false);
  if (d.dataset.door === 'walk') { showTab('pathways'); player.reset(); player.next(); }
  else showTab(d.dataset.door);
  requestAnimationFrame(() => $(d.dataset.door === 'walk' ? 'pathways' : d.dataset.door).scrollIntoView({ behavior: 'smooth', block: 'start' }));
});

// The tab name lives in the URL hash (#pathways …), which matches a panel id: stop the browser's
// automatic jump-to-fragment on page load so the page always opens at the top with the full header.
(() => {
  let userIntent = false;
  const mark = () => { userIntent = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => window.addEventListener(t, mark, { once: true, passive: true }));
  const guard = () => { if (!userIntent && window.scrollY > 0) window.scrollTo(0, 0); };
  window.addEventListener('scroll', guard, { passive: true });
  setTimeout(() => window.removeEventListener('scroll', guard), 2500);
})();
