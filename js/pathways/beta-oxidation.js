// Module 4 — FA activation, carnitine shuttle & β-oxidation spiral (mitochondrial matrix)
const SPIRAL = ['facoaM', 'enoyl', 'hyd', 'keto', 'acad', 'hydr', 'hadh', 'thio', 'sAB', 'sBC', 'sCD', 'sDA'];
const FA_NAMES = { 16: 'Palmitoyl-CoA (16C)', 18: 'Stearoyl-CoA (18C)', 20: '20C fatty acyl-CoA' };

export default {
  id: 'fao',
  name: 'FA activation, carnitine shuttle & β-oxidation',
  short: 'β-Oxidation',
  weight: 'Exam: 16 Qs w/ Lipids & KBs',
  sub: 'OMM → IMS → IMM → mitochondrial matrix · rate-limiting: CPT I (inhibited by malonyl-CoA) · a spiral, NOT a cycle',
  about: 'Fasting: low insulin / high glucagon → PKA phosphorylates and activates hormone-sensitive lipase → adipose lipolysis releases glycerol (→ liver gluconeogenesis) and FFAs bound to albumin (→ β-oxidation). TG stores last several weeks; glucose/glycogen ~24 hrs.',
  vb: [1080, 720],
  defaults: { state: 'fast' },
  toggles: [
    { id: 'state', label: 'Malonyl-CoA level', opts: [['fast', 'Fasting (low malonyl-CoA → CPT I OPEN)'], ['fed', 'Fed (high malonyl-CoA → CPT I BLOCKED)']] },
  ],
  extra: {
    html: `<div><p class="tg-label" id="spLab">β-oxidation spiral counter</p>
      <div class="seg" role="radiogroup" aria-labelledby="spLab" id="spLen">
        <button type="button" role="radio" data-c="16" aria-checked="true">16C palmitoyl-CoA</button>
        <button type="button" role="radio" data-c="18" aria-checked="false">18C stearoyl-CoA</button>
        <button type="button" role="radio" data-c="20" aria-checked="false">20C acyl-CoA</button>
      </div></div>
      <div class="player-btns"><button type="button" class="btn" id="spOne">↻ Run 1 spiral</button><button type="button" class="btn" id="spAll">⏩ Run to completion</button><button type="button" class="btn ghost" id="spReset">Reset counter</button></div>
      <div class="counter-grid" aria-live="polite">
        <div class="cnt"><b id="spC">16</b><span>carbons left (acyl-CoA)</span></div>
        <div class="cnt"><b id="spN">0</b><span>spirals run</span></div>
        <div class="cnt"><b id="spA">0</b><span>Acetyl-CoA</span></div>
        <div class="cnt"><b id="spF">0 / 0</b><span>FAD(2H) / NADH</span></div>
      </div>
      <p class="mute" id="spMsg" style="font-size:14px;margin:0;flex-basis:100%"></p>`,
    bind(root, api) {
      let len = 16, n = 0, timer = null;
      const $ = (s) => root.querySelector(s);
      const paint = (flash) => {
        const total = len / 2 - 1;
        const carbons = n >= total ? 0 : len - 2 * n;
        const acetyl = n >= total ? len / 2 : n;
        $('#spC').textContent = carbons ? String(carbons) : '—';
        $('#spN').textContent = `${n} / ${total}`;
        $('#spA').textContent = String(acetyl);
        $('#spF').textContent = `${n} / ${n}`;
        $('#spMsg').innerHTML = n >= total
          ? `Done: ${FA_NAMES[len]} = <b>${total} spirals → ${len / 2} acetyl-CoA, ${total} FAD(2H), ${total} NADH</b>. The last spiral splits a 4C acyl-CoA into 2 acetyl-CoA.${len === 16 ? ' (~106 ATP net, FYI.)' : ''}`
          : `Each spiral: −2C as 1 acetyl-CoA, +1 FAD(2H), +1 NADH (both to the ETC). ${FA_NAMES[len]} needs <b>${total}</b> spirals.`;
        if (flash) { api.setHl(SPIRAL); setTimeout(() => api.setHl([]), 650); }
      };
      const stop = () => { if (timer) clearInterval(timer); timer = null; };
      const one = () => {
        if (api.state.state === 'fed') { $('#spMsg').innerHTML = '<b>Blocked:</b> malonyl-CoA has shut CPT I, so no acyl-CoA reaches the matrix. Switch to Fasting.'; stop(); return false; }
        if (n >= len / 2 - 1) { stop(); return false; }
        n++; paint(true); return true;
      };
      root.querySelectorAll('#spLen button').forEach((b) => b.addEventListener('click', () => {
        stop(); len = +b.dataset.c; n = 0;
        root.querySelectorAll('#spLen button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
        paint(false);
      }));
      $('#spOne').addEventListener('click', () => { stop(); one(); });
      $('#spAll').addEventListener('click', () => { stop(); if (one()) timer = setInterval(() => { if (!one()) stop(); }, 700); });
      $('#spReset').addEventListener('click', () => { stop(); n = 0; paint(false); });
      api.root._spReset = () => { stop(); n = 0; paint(false); };
      paint(false);
    },
    onToggle(api) { api.root._spReset?.(); },
  },
  zones: [
    { x: 16, y: 16, w: 1048, h: 128, c: 'cyt', l: 'Cytosol' },
    { x: 16, y: 150, w: 1048, h: 44, c: 'mem', l: 'Outer mitochondrial membrane (OMM)' },
    { x: 16, y: 198, w: 1048, h: 70, c: 'ims', l: 'Intermembrane space' },
    { x: 16, y: 272, w: 1048, h: 44, c: 'mem', l: 'Inner mitochondrial membrane (IMM)' },
    { x: 16, y: 320, w: 1048, h: 384, c: 'mat', l: 'Mitochondrial matrix' },
  ],
  nodes: {
    fa: { x: 130, y: 82, t: 'met', l: 'Fatty acid', info: { n: 'Free fatty acid (on albumin)', r: 'Released from adipose TG by hormone-sensitive lipase; carried in blood bound to albumin.', loc: 'Blood → cytosol', p: 'FA: methyl (ω) end + carboxyl end; even carbons (16–20C).' } },
    facoa: { x: 470, y: 82, t: 'met', l: 'Fatty acyl-CoA', info: { r: 'Activated fatty acid; substrate of CPT I.', loc: 'Cytosolic side of the OMM' } },
    acIMS: { x: 650, y: 233, t: 'met', l: 'Fatty acyl carnitine', info: { r: 'Carnitine-linked form that can be moved across the IMM.', loc: 'Intermembrane space' } },
    acMat: { x: 650, y: 362, t: 'met', l: 'Fatty acyl carnitine', info: { r: 'Delivered into the matrix by the translocase; reconverted by CPT II.', loc: 'Matrix side' } },
    facoaM: { x: 650, y: 452, t: 'met', l: 'Fatty acyl-CoA', info: { n: 'Fatty acyl-CoA (matrix)', r: 'Enters the β-oxidation spiral; after each round it returns 2 carbons shorter.', loc: 'Mitochondrial matrix' } },
    enoyl: { x: 880, y: 545, t: 'met', l: 'Fatty enoyl-CoA', info: { r: 'Product of acyl-CoA dehydrogenase.', loc: 'Matrix' } },
    hyd: { x: 650, y: 655, t: 'met', l: 'β-Hydroxyacyl-CoA', info: { r: 'Product of enoyl-CoA hydratase.', loc: 'Matrix' } },
    keto: { x: 420, y: 545, t: 'met', l: 'β-Ketoacyl-CoA', info: { r: 'Cleaved by thiolase.', loc: 'Matrix' } },
    acoa: { x: 210, y: 545, t: 'met', l: 'Acetyl-CoA', info: { r: '2-carbon unit released each round.', loc: 'Matrix', p: 'Goes to the TCA cycle, or to ketogenesis in liver. Acetyl-CoA also activates pyruvate carboxylase (gluconeogenesis).' } },
    tca: { x: 210, y: 650, t: 'sink', l: 'TCA cycle\nor Ketogenesis (liver)', info: { r: 'Fates of acetyl-CoA.', reg: 'Ketogenesis increased by a high NADH/NAD⁺ ratio in liver (diverts acetyl-CoA away from the TCA cycle).' } },
    etc: { x: 210, y: 430, t: 'sink', l: 'NADH & FAD(2H) → ETC → ATP', info: { r: 'Reduced cofactors from each spiral are oxidized by the electron transport chain.', loc: 'Inner mitochondrial membrane' } },
    carnM: { x: 880, y: 407, t: 'met', l: 'Carnitine', info: { r: 'Released by CPT II and returned to the IMS by the translocase.', loc: 'Matrix → IMS' } },
    carnIMS: { x: 880, y: 233, t: 'met', l: 'Carnitine (recycled)', info: { r: 'Recycled carnitine available for CPT I.', loc: 'Intermembrane space' } },
    spNote: { x: 650, y: 553, t: 'note', l: 'SPIRAL · −2C per round', info: { n: 'β-Oxidation spiral', r: 'Each round: 1 acetyl-CoA + 1 FAD(2H) + 1 NADH, and an acyl-CoA 2 carbons shorter.', e: 'Palmitoyl-CoA (16C) = 7 spirals → 8 acetyl-CoA, 7 FAD(2H), 7 NADH (~106 ATP net, FYI)', p: 'A SPIRAL, not a cycle: the acyl-CoA gets shorter each turn.' } },

    acs: { x: 310, y: 42, t: 'enz', l: 'Fatty acyl-CoA synthetase', info: { r: 'FA + CoA + ATP → fatty acyl-CoA + AMP + 2 Pi (activation).', loc: 'OMM, cytosolic side', e: 'ATP → AMP + 2 Pi (2 high-energy bonds)' } },
    cpt1: { x: 580, y: 172, t: 'enz', l: 'CPT I', rl: true, info: { n: 'Carnitine palmitoyltransferase I (CPT I)', r: 'Fatty acyl-CoA + carnitine → fatty acyl carnitine + CoA.', loc: 'Outer mitochondrial membrane', reg: 'Inhibited by malonyl-CoA (high in the fed state, when FA synthesis is active).', p: 'RATE-LIMITING step of β-oxidation. Malonyl-CoA links FA synthesis to FA oxidation.' } },
    transl: { x: 650, y: 294, t: 'enz', l: 'Translocase', info: { n: 'Carnitine:acylcarnitine translocase', r: 'Moves fatty acyl carnitine into the matrix and returns free carnitine out.', loc: 'Inner mitochondrial membrane' } },
    cpt2: { x: 650, y: 407, t: 'enz', l: 'CPT II', info: { n: 'Carnitine palmitoyltransferase II (CPT II)', r: 'Fatty acyl carnitine + CoA → fatty acyl-CoA + carnitine.', loc: 'Matrix side of the IMM' } },
    acad: { x: 765, y: 498, t: 'enz', l: 'Acyl-CoA DH', info: { n: 'Acyl-CoA dehydrogenase', r: 'Step 1: fatty acyl-CoA → fatty enoyl-CoA.', loc: 'Matrix', e: 'FAD → FAD(2H)' } },
    hydr: { x: 765, y: 600, t: 'enz', l: 'Enoyl-CoA hydratase', info: { r: 'Step 2: adds H₂O → β-hydroxyacyl-CoA.', loc: 'Matrix', e: '+H₂O' } },
    hadh: { x: 535, y: 600, t: 'enz', l: 'β-Hydroxyacyl-CoA DH', info: { n: 'β-Hydroxyacyl-CoA dehydrogenase', r: 'Step 3: β-hydroxyacyl-CoA → β-ketoacyl-CoA.', loc: 'Matrix', e: 'NAD⁺ → NADH' } },
    thio: { x: 535, y: 498, t: 'enz', l: 'Thiolase', info: { r: 'Step 4: β-ketoacyl-CoA + CoA → fatty acyl-CoA (−2C) + acetyl-CoA.', loc: 'Matrix', p: 'Thiolase also appears in ketogenesis (reverse) and ketolysis.' } },

    atpC: { x: 310, y: 120, t: 'cof', atp: true, l: 'ATP → AMP + 2 Pi', info: { e: 'FA activation consumes ATP → AMP + 2 Pi' } },
    carnIn: { x: 420, y: 172, t: 'cof', l: '+ Carnitine, − CoA', info: { r: 'CPT I swaps CoA for carnitine.' } },
    fad: { x: 880, y: 475, t: 'cof', l: 'FAD → FAD(2H)', info: { e: '1 FAD(2H) per spiral → ETC' } },
    h2o: { x: 875, y: 640, t: 'cof', l: '+ H₂O', info: { r: 'Hydration across the double bond.' } },
    nadhF: { x: 420, y: 645, t: 'cof', l: 'NAD⁺ → NADH', info: { e: '1 NADH per spiral → ETC' } },
    coa: { x: 430, y: 480, t: 'cof', l: '+ CoA', info: { r: 'CoA used by thiolase to release acetyl-CoA.' } },

    mal: { x: 760, y: 82, t: 'reg', l: 'Malonyl-CoA ⊣', info: { n: 'Malonyl-CoA', r: 'Product of acetyl-CoA carboxylase (FA synthesis).', reg: 'Inhibits CPT I → blocks β-oxidation when FA synthesis is running (fed).', p: 'Prevents a futile cycle of making and burning fatty acids at the same time.' } },
    hsl: { x: 935, y: 82, t: 'reg', act: true, l: '↓ Insulin · ↑ Glucagon', info: { n: 'Low insulin / high glucagon', reg: 'PKA phosphorylates and activates hormone-sensitive lipase → high FA levels → β-oxidation increased.' } },
  },
  edges: [
    { id: 'eAct', f: 'fa', to: 'facoa' },
    { id: 'eC1', f: 'facoa', to: 'acIMS' },
    { id: 'eTr', f: 'acIMS', to: 'acMat' },
    { id: 'eC2', f: 'acMat', to: 'facoaM' },
    { id: 'eCr', f: 'cpt2', to: 'carnM' },
    { id: 'eCb', f: 'carnM', to: 'carnIMS' },
    { id: 'sAB', f: 'facoaM', to: 'enoyl' },
    { id: 'sBC', f: 'enoyl', to: 'hyd' },
    { id: 'sCD', f: 'hyd', to: 'keto' },
    { id: 'sDA', f: 'keto', to: 'facoaM' },
    { id: 'eAc', f: 'keto', to: 'acoa' },
    { id: 'eT', f: 'acoa', to: 'tca' },
    { id: 'inh', f: 'mal', to: 'cpt1', k: 'inh' },
  ],
  view({ state }) {
    const pre = [
      { t: 'Lipolysis delivers fatty acids', c: 'Low insulin / high glucagon → PKA activates <b>hormone-sensitive lipase</b>; FFAs travel on <b>albumin</b> to tissues.', n: ['fa', 'hsl'], e: [] },
      { t: 'Activation (OMM, cytosolic side)', c: 'FA + CoA + <b>ATP</b> → <b>fatty acyl-CoA</b> + <b>AMP + 2 Pi</b> via fatty acyl-CoA synthetase.', n: ['fa', 'acs', 'facoa', 'atpC'], e: ['eAct'] },
    ];
    const v = { blocked: [], dim: [], st: {}, readout: [] };
    if (state === 'fed') {
      v.steps = [...pre.slice(1), { t: 'CPT I BLOCKED by malonyl-CoA', c: 'Fed state: ACC is active and makes <b>malonyl-CoA</b>, which <b>inhibits CPT I</b>. Fatty acyl-CoA cannot enter the matrix, so β-oxidation stops while FA synthesis runs.', n: ['mal', 'cpt1', 'facoa'], e: ['inh'] }];
      v.blocked = ['eC1', 'eTr', 'eC2', 'eCr', 'eCb', 'sAB', 'sBC', 'sCD', 'sDA', 'eAc', 'eT'];
      v.st.cpt1 = 'off';
      v.badge = { cpt1: '✕ Malonyl-CoA' };
      v.chain = [['↑ Insulin (fed)', 'hor'], ['ACC de-P → ACTIVE', 'on'], ['↑ Malonyl-CoA', 'p'], ['CPT I ✕ Malonyl-CoA', 'off'], ['β-oxidation OFF (no futile cycle)', 'res']];
      v.regOn = ['mal'];
      v.dim = ['hsl'];
      v.readout = [['CPT I', 'BLOCKED', 'off'], ['Malonyl-CoA', 'HIGH', 'warn'], ['β-Oxidation', 'OFF', 'off']];
      v.note = 'Fed: insulin → ACC active → <b>malonyl-CoA ↑ → CPT I inhibited</b>. The spiral counter is locked until you switch to fasting.';
    } else {
      v.steps = [...pre,
        { t: 'CPT I (RL): acyl-CoA → acyl carnitine', c: '<b>CPT I</b> on the OMM: fatty acyl-CoA + carnitine → <b>fatty acyl carnitine</b> + CoA. Malonyl-CoA is low, so the gate is open.', n: ['facoa', 'cpt1', 'acIMS', 'carnIn'], e: ['eC1'] },
        { t: 'Translocase crosses the IMM', c: '<b>Carnitine:acylcarnitine translocase</b> moves fatty acyl carnitine into the matrix and sends carnitine back out.', n: ['acIMS', 'transl', 'acMat'], e: ['eTr'] },
        { t: 'CPT II regenerates acyl-CoA', c: '<b>CPT II</b> (matrix side): fatty acyl carnitine + CoA → <b>fatty acyl-CoA</b> + carnitine, which returns to the IMS.', n: ['acMat', 'cpt2', 'facoaM', 'carnM', 'carnIMS'], e: ['eC2', 'eCr', 'eCb'] },
        { t: 'Spiral step 1: acyl-CoA dehydrogenase', c: 'Fatty acyl-CoA → fatty enoyl-CoA; <b>FAD → FAD(2H)</b>.', n: ['facoaM', 'acad', 'enoyl', 'fad'], e: ['sAB'] },
        { t: 'Spiral step 2: enoyl-CoA hydratase', c: '+<b>H₂O</b> → β-hydroxyacyl-CoA.', n: ['enoyl', 'hydr', 'hyd', 'h2o'], e: ['sBC'] },
        { t: 'Spiral step 3: β-hydroxyacyl-CoA DH', c: '→ β-ketoacyl-CoA; <b>NAD⁺ → NADH</b>.', n: ['hyd', 'hadh', 'keto', 'nadhF'], e: ['sCD'] },
        { t: 'Spiral step 4: thiolase', c: '+<b>CoA</b> → <b>fatty acyl-CoA (−2C)</b> + <b>acetyl-CoA</b>. The shorter acyl-CoA re-enters the spiral.', n: ['keto', 'thio', 'facoaM', 'acoa', 'coa', 'spNote'], e: ['sDA', 'eAc'] },
        { t: 'Fates of the products', c: '<b>Acetyl-CoA</b> → TCA cycle, or <b>ketogenesis</b> in liver (favored by a high NADH/NAD⁺ ratio). <b>NADH</b> and <b>FAD(2H)</b> → ETC → ATP.', n: ['acoa', 'tca', 'etc'], e: ['eT'] },
      ];
      v.st.cpt1 = 'on';
      v.chain = [['↓ Insulin · ↑ Glucagon', 'hor'], ['PKA → HSL P → ACTIVE', 'p'], ['↑ FFA on albumin', 'on'], ['ACC P → OFF → ↓ malonyl-CoA', 'off'], ['CPT I OPEN', 'on'], ['β-oxidation ON', 'res']];
      v.regOn = ['hsl'];
      v.dim = ['inh'];
      v.readout = [['CPT I', 'OPEN', 'on'], ['Malonyl-CoA', 'LOW', 'on'], ['Per spiral', '1 Acetyl-CoA + 1 FAD(2H) + 1 NADH', 'info']];
      v.note = 'Fasting: high FA levels (low insulin / high glucagon) drive β-oxidation. Use the <b>spiral counter</b> below to run palmitoyl-CoA to completion.';
    }
    return v;
  },
};
