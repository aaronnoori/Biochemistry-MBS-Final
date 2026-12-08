// Module 3 — Gluconeogenesis (liver; starts in mitochondrial matrix → cytosol → ER)
const shared = (r) => ({ r, loc: 'Cytosol (liver)', p: 'Shared, reversible glycolytic step (not one of the 4 unique gluconeogenic enzymes).' });
const BYPASS = ['pc', 'pepck', 'fbp', 'g6pase', 'ePC', 'ePK', 'eFbp', 'eG6'];

export default {
  id: 'gng',
  name: 'Gluconeogenesis & precursors',
  short: 'Gluconeogenesis',
  weight: 'Exam: 10 Qs',
  sub: 'Liver · starts in mitochondrial matrix → cytosol → ER · 4 unique bypass enzymes · cost from 2 pyruvate: 4 ATP + 2 GTP + 2 NADH',
  about: 'Blood glucose by state: fed (0–2 hrs) = dietary glucose; fasting (2 hrs–3 days) = glycogenolysis + gluconeogenesis; prolonged fasting (>3 days) = gluconeogenesis ONLY (glycogen depleted ~24–30 hrs). Three non-carbohydrate precursors: lactate, alanine and glycerol.',
  vb: [1080, 780],
  defaults: { pre: 'pyr' },
  toggles: [
    { id: 'pre', label: 'Precursor', opts: [['pyr', '2 Pyruvate (from lactate / alanine)'], ['gly', 'Glycerol → DHAP']] },
  ],
  extra: {
    html: '<button type="button" class="btn" id="gngBypass" aria-pressed="false">★ Highlight the 4 unique bypass enzymes</button><span class="mute" style="font-size:14px">Pyruvate carboxylase · PEPCK · Fructose 1,6-bisphosphatase · Glucose 6-phosphatase. Everything else is a shared, reversible glycolytic step.</span>',
    bind(root, api) {
      const b = root.querySelector('#gngBypass');
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('primary', on);
        api.setHl(on ? BYPASS : []);
      });
    },
  },
  zones: [
    { x: 16, y: 16, w: 1048, h: 58, c: 'blood', l: 'Blood' },
    { x: 16, y: 82, w: 1048, h: 80, c: 'er', l: 'ER lumen (liver only)' },
    { x: 16, y: 170, w: 1048, h: 594, c: 'cyt', l: 'Cytosol (liver)' },
    { x: 28, y: 470, w: 340, h: 284, c: 'mat', l: 'Mitochondrial matrix' },
  ],
  nodes: {
    glc: { x: 600, y: 45, t: 'sink', l: 'Free glucose → blood', info: { r: 'Final product released by the liver for brain and RBCs.', p: 'Prolonged fasting (>3 days): gluconeogenesis is the ONLY source of blood glucose.' } },
    g6p: { x: 600, y: 200, t: 'met', l: 'Glucose 6-P', info: { n: 'Glucose 6-phosphate', r: 'Dephosphorylated in the ER by glucose 6-phosphatase.', loc: 'Cytosol → ER', p: 'G6P junction: also shared with glycogen degradation.' } },
    f6p: { x: 600, y: 262, t: 'met', l: 'Fructose 6-P', info: { n: 'Fructose 6-phosphate', loc: 'Cytosol' } },
    f16: { x: 600, y: 324, t: 'met', l: 'Fructose 1,6-bisphosphate', info: { r: 'Hydrolyzed by fructose 1,6-bisphosphatase (bypass of PFK-1).', loc: 'Cytosol' } },
    g3p: { x: 600, y: 388, t: 'met', l: 'Glyceraldehyde 3-P', info: { n: 'Glyceraldehyde 3-phosphate', loc: 'Cytosol', r: 'Combines with DHAP (aldolase) to form fructose 1,6-bisphosphate.' } },
    dhap: { x: 430, y: 388, t: 'met', l: 'DHAP', info: { n: 'Dihydroxyacetone phosphate (DHAP)', r: 'Triose phosphate; the ENTRY POINT for glycerol.', loc: 'Cytosol', p: 'Glycerol enters gluconeogenesis as DHAP, NOT pyruvate → bypasses pyruvate carboxylase and PEPCK.' } },
    bpg: { x: 600, y: 452, t: 'met', l: '1,3-Bisphosphoglycerate', info: { loc: 'Cytosol' } },
    pg3: { x: 600, y: 516, t: 'met', l: '3-Phosphoglycerate', info: { loc: 'Cytosol' } },
    pg2: { x: 600, y: 580, t: 'met', l: '2-Phosphoglycerate', info: { loc: 'Cytosol' } },
    pep: { x: 600, y: 644, t: 'met', l: 'Phosphoenolpyruvate', info: { n: 'Phosphoenolpyruvate (PEP)', r: 'Product of PEPCK.', loc: 'Cytosol' } },
    oaac: { x: 600, y: 720, t: 'met', l: 'Oxaloacetate', info: { n: 'Oxaloacetate (cytosol)', r: 'Regenerated in the cytosol after leaving the mitochondrion as malate/aspartate.', loc: 'Cytosol' } },
    oaam: { x: 150, y: 720, t: 'met', l: 'Oxaloacetate', info: { n: 'Oxaloacetate (matrix)', r: 'Product of pyruvate carboxylase; cannot cross the membrane directly.', loc: 'Mitochondrial matrix', p: 'OAA exits the mitochondrion as malate or aspartate.' } },
    pyr: { x: 150, y: 525, t: 'met', l: 'Pyruvate', info: { r: 'Common entry point for lactate and alanine.', loc: 'Mitochondrial matrix', p: 'Acetyl-CoA + NADH inhibit PDH, shunting pyruvate to OAA via pyruvate carboxylase.' } },
    lac: { x: 80, y: 300, t: 'met', l: 'Lactate', info: { n: 'Lactate', r: 'From anaerobic glycolysis in RBCs and muscle → pyruvate via lactate dehydrogenase.', loc: 'Blood → liver cytosol', e: 'NAD⁺ → NADH + H⁺' } },
    ala: { x: 200, y: 300, t: 'met', l: 'Alanine', info: { n: 'Alanine', r: 'Primary gluconeogenic amino acid from muscle → pyruvate via alanine aminotransferase.', loc: 'Muscle → blood → liver', e: 'α-Ketoglutarate → glutamate' } },
    gol: { x: 430, y: 220, t: 'met', l: 'Glycerol', info: { r: 'From adipose TG lipolysis (hormone-sensitive lipase) → liver.', loc: 'Adipose → blood → liver', p: 'Liver has glycerol kinase; adipose does not.' } },
    gol3p: { x: 430, y: 304, t: 'met', l: 'Glycerol 3-P', info: { n: 'Glycerol 3-phosphate', loc: 'Cytosol (liver)' } },

    g6pase: { x: 760, y: 122, t: 'enz', l: 'Glucose 6-phosphatase', info: { r: 'G6P → free glucose + Pi.', loc: 'Endoplasmic reticulum · liver only', e: '−Pi', reg: 'Expression increased by fasting (when fasting glucose is below the Km of glucokinase).', p: 'Unique enzyme #4; shared with glycogenolysis. Deficiency = Von Gierke’s disease.' } },
    pgi: { x: 780, y: 231, t: 'enz', l: 'Phosphoglucose isomerase', info: shared('F6P ⇄ G6P.') },
    fbp: { x: 780, y: 293, t: 'enz', l: 'Fructose 1,6-bisphosphatase', info: { r: 'F1,6BP → F6P + Pi (bypasses PFK-1).', loc: 'Cytosol (liver)', e: '−Pi', reg: 'Inhibited by AMP and fructose 2,6-bisphosphate (F2,6-BP is low in fasting → favors gluconeogenesis; opposite of PFK-1).', p: 'Unique enzyme #3.' } },
    ald: { x: 780, y: 356, t: 'enz', l: 'Aldolase', info: shared('DHAP + G3P ⇄ fructose 1,6-bisphosphate.') },
    gapdh: { x: 780, y: 420, t: 'enz', l: 'G3P dehydrogenase', info: { ...shared('1,3-BPG + NADH → G3P + NAD⁺ (×2).'), n: 'Glyceraldehyde 3-phosphate dehydrogenase', e: 'Uses 2 NADH (supplied by β-oxidation of FAs)' } },
    tpi: { x: 515, y: 418, t: 'enz', l: 'Triose P isomerase', info: shared('G3P ⇄ DHAP.') },
    pgk: { x: 780, y: 484, t: 'enz', l: 'Phosphoglycerate kinase', info: { ...shared('3-PG + ATP → 1,3-BPG + ADP (×2).'), e: 'Uses 2 ATP' } },
    pgm: { x: 780, y: 548, t: 'enz', l: 'Phosphoglyceromutase', info: shared('2-PG ⇄ 3-PG (×2).') },
    eno: { x: 780, y: 612, t: 'enz', l: 'Enolase', info: shared('PEP ⇄ 2-PG (×2).') },
    pepck: { x: 780, y: 682, t: 'enz', l: 'PEP carboxykinase (PEPCK)', info: { n: 'Phosphoenolpyruvate carboxykinase (PEPCK)', r: 'OAA + GTP → PEP + GDP + CO₂ (×2).', loc: 'Cytosol (liver)', e: 'Uses 2 GTP; releases CO₂', reg: 'Expression (mRNA/protein) increased by glucagon, epinephrine and cortisol.', p: 'Unique enzyme #2. Bypassed when glycerol is the precursor.' } },
    pc: { x: 275, y: 622, t: 'enz', l: 'Pyruvate carboxylase', info: { r: 'Pyruvate + CO₂ + ATP → oxaloacetate + ADP + Pi (×2).', loc: 'Mitochondrial matrix (liver)', e: 'Requires biotin, CO₂ and 2 ATP', reg: 'Activated by acetyl-CoA.', p: 'Unique enzyme #1. Bypassed when glycerol is the precursor.' } },
    ldh: { x: 115, y: 412, t: 'enz', l: 'LDH', info: { n: 'Lactate dehydrogenase', r: 'Lactate + NAD⁺ → pyruvate + NADH + H⁺.', loc: 'Cytosol (liver)' } },
    alt: { x: 175, y: 412, t: 'enz', l: 'ALT', info: { n: 'Alanine aminotransferase', r: 'Alanine + α-KG → pyruvate + glutamate.', loc: 'Liver', p: 'Alanine is the primary gluconeogenic amino acid from muscle.' } },
    gk: { x: 318, y: 246, t: 'enz', l: 'Glycerol kinase', info: { r: 'Glycerol + ATP → glycerol 3-P + ADP.', loc: 'Liver ONLY (absent in adipose)', e: 'Uses 1 ATP' } },
    g3pdh: { x: 318, y: 334, t: 'enz', l: 'Glycerol 3-P DH', info: { n: 'Glycerol 3-phosphate dehydrogenase', r: 'Glycerol 3-P + NAD⁺ → DHAP + NADH + H⁺.', loc: 'Cytosol (liver)' } },
    exitTag: { x: 470, y: 720, t: 'tag', l: 'via Malate / Aspartate', info: { n: 'OAA export', r: 'OAA cannot cross the inner membrane; it exits the mitochondrion as malate or aspartate and is regenerated as OAA in the cytosol.' } },

    pi1: { x: 900, y: 122, t: 'cof', l: 'Pi released', info: { r: 'Removed by glucose 6-phosphatase.' } },
    pi3: { x: 960, y: 293, t: 'cof', l: 'Pi released', info: { r: 'Removed by fructose 1,6-bisphosphatase.' } },
    nadh: { x: 960, y: 420, t: 'cof', l: '2 NADH → 2 NAD⁺', info: { e: '2 NADH per glucose (from β-oxidation)' } },
    atp: { x: 960, y: 484, t: 'cof', atp: true, l: '2 ATP → 2 ADP', info: { e: '2 ATP at phosphoglycerate kinase' } },
    gtp: { x: 965, y: 682, t: 'cof', atp: true, l: '2 GTP → 2 GDP + CO₂', info: { e: '2 GTP at PEPCK' } },
    pcCo2: { x: 275, y: 585, t: 'cof', l: 'CO₂ + Biotin', info: { r: 'Biotin-dependent carboxylation of pyruvate.' } },
    pcAtp: { x: 275, y: 660, t: 'cof', atp: true, l: '2 ATP → 2 ADP + Pi', info: { e: '2 ATP at pyruvate carboxylase' } },
    ldhCof: { x: 80, y: 246, t: 'cof', l: 'NAD⁺ → NADH', info: { r: 'Lactate dehydrogenase cofactor.' } },
    altCof: { x: 200, y: 246, t: 'cof', l: 'α-KG → Glu', info: { r: 'Amino group transferred from alanine to α-ketoglutarate, forming glutamate.' } },
    gkAtp: { x: 318, y: 276, t: 'cof', atp: true, l: 'ATP → ADP', info: { r: 'Glycerol kinase phosphorylates glycerol.' } },
    gdNad: { x: 318, y: 364, t: 'cof', l: 'NAD⁺ → NADH', info: { r: 'Glycerol 3-P dehydrogenase cofactor.' } },

    g6Reg: { x: 1000, y: 122, t: 'reg', act: true, l: '↑ Fasting', info: { n: 'Fasting (expression of G6Pase)', reg: 'Fasting increases glucose 6-phosphatase expression.' } },
    fbpReg: { x: 960, y: 326, t: 'reg', l: '⊣ AMP · F2,6-BP', info: { n: 'AMP and fructose 2,6-bisphosphate', reg: 'Allosteric inhibitors of fructose 1,6-bisphosphatase. F2,6-BP is low in fasting → gluconeogenesis favored.' } },
    pepReg: { x: 900, y: 722, t: 'reg', act: true, l: '↑ Glucagon · Epi · Cortisol', info: { n: 'Hormonal induction of PEPCK', reg: 'Glucagon, epinephrine and cortisol increase PEPCK mRNA/protein (expression).' } },
    pcReg: { x: 290, y: 525, t: 'reg', act: true, l: 'Acetyl-CoA (+)', info: { n: 'Acetyl-CoA', reg: 'Activates pyruvate carboxylase; with NADH it also inhibits pyruvate dehydrogenase → pyruvate shunted to OAA.', p: 'Acetyl-CoA comes from β-oxidation of fatty acids during fasting.' } },
  },
  edges: [
    { id: 'eL', f: 'lac', to: 'pyr' },
    { id: 'eA', f: 'ala', to: 'pyr' },
    { id: 'ePC', f: 'pyr', to: 'oaam', cls: 'bypass' },
    { id: 'eX', f: 'oaam', to: 'oaac' },
    { id: 'ePK', f: 'oaac', to: 'pep', cls: 'bypass' },
    { id: 'eEno', f: 'pep', to: 'pg2' },
    { id: 'ePgm', f: 'pg2', to: 'pg3' },
    { id: 'ePgk', f: 'pg3', to: 'bpg' },
    { id: 'eGap', f: 'bpg', to: 'g3p' },
    { id: 'eT1', f: 'g3p', to: 'dhap', off: 7 },
    { id: 'eT2', f: 'dhap', to: 'g3p', off: 7 },
    { id: 'eA1', f: 'g3p', to: 'f16' },
    { id: 'eA2', f: 'dhap', to: 'f16' },
    { id: 'eFbp', f: 'f16', to: 'f6p', cls: 'bypass' },
    { id: 'ePgi', f: 'f6p', to: 'g6p' },
    { id: 'eG6', f: 'g6p', to: 'glc', cls: 'bypass' },
    { id: 'eGk', f: 'gol', to: 'gol3p' },
    { id: 'eGd', f: 'gol3p', to: 'dhap' },
  ],
  view({ pre }) {
    const top = [
      { t: 'Aldolase joins the trioses', c: 'DHAP + glyceraldehyde 3-P → <b>fructose 1,6-bisphosphate</b> via aldolase (shared, reversible).', n: ['dhap', 'g3p', 'ald', 'f16'], e: ['eA1', 'eA2'] },
      { t: 'Unique #3: Fructose 1,6-bisphosphatase', c: 'F1,6BP → F6P + <b>Pi</b>. Inhibited by <b>AMP</b> and <b>fructose 2,6-bisphosphate</b> (low in fasting, so gluconeogenesis is favored; opposite of PFK-1).', n: ['f16', 'fbp', 'f6p', 'pi3', 'fbpReg'], e: ['eFbp'] },
      { t: 'Phosphoglucose isomerase', c: 'F6P → G6P (shared, reversible).', n: ['f6p', 'pgi', 'g6p'], e: ['ePgi'] },
      { t: 'Unique #4: Glucose 6-phosphatase (ER)', c: 'G6P → <b>free glucose</b> + Pi in the <b>ER, liver only</b>. Expression ↑ by fasting. Shared with glycogenolysis; its deficiency (Von Gierke) blocks BOTH pathways.', n: ['g6p', 'g6pase', 'glc', 'pi1', 'g6Reg'], e: ['eG6'] },
    ];
    const v = { dim: [], blocked: [], st: {}, readout: [] };
    if (pre === 'pyr') {
      v.steps = [
        { t: 'Lactate and alanine → pyruvate', c: '<b>Lactate</b> (RBCs/muscle) → pyruvate via <b>lactate dehydrogenase</b> (NAD⁺ → NADH). <b>Alanine</b> (main gluconeogenic AA from muscle) → pyruvate via <b>alanine aminotransferase</b> (α-KG → glutamate).', n: ['lac', 'ala', 'ldh', 'alt', 'pyr', 'ldhCof', 'altCof'], e: ['eL', 'eA'] },
        { t: 'Unique #1: Pyruvate carboxylase (matrix)', c: 'Pyruvate + CO₂ + <b>ATP</b> → <b>oxaloacetate</b>, using <b>biotin</b>. Activated by <b>acetyl-CoA</b> (which with NADH also inhibits PDH, shunting pyruvate to OAA).', n: ['pyr', 'pc', 'oaam', 'pcCo2', 'pcAtp', 'pcReg'], e: ['ePC'] },
        { t: 'OAA leaves the mitochondrion', c: 'OAA exits as <b>malate / aspartate</b> and is regenerated as OAA in the cytosol.', n: ['oaam', 'exitTag', 'oaac'], e: ['eX'] },
        { t: 'Unique #2: PEPCK (cytosol)', c: 'OAA + <b>GTP</b> → <b>PEP</b> + GDP + CO₂. Expression ↑ by <b>glucagon, epinephrine, cortisol</b>.', n: ['oaac', 'pepck', 'pep', 'gtp', 'pepReg'], e: ['ePK'] },
        { t: 'Enolase and phosphoglyceromutase', c: 'Shared reversible glycolytic steps (×2): PEP → 2-PG → 3-PG.', n: ['pep', 'eno', 'pg2', 'pgm', 'pg3'], e: ['eEno', 'ePgm'] },
        { t: 'Phosphoglycerate kinase uses 2 ATP', c: '3-PG + <b>ATP</b> → 1,3-BPG (×2).', n: ['pg3', 'pgk', 'bpg', 'atp'], e: ['ePgk'] },
        { t: 'G3P dehydrogenase uses 2 NADH', c: '1,3-BPG + <b>NADH</b> → glyceraldehyde 3-P (×2). Triose phosphate isomerase converts one G3P to <b>DHAP</b>.', n: ['bpg', 'gapdh', 'g3p', 'nadh', 'tpi', 'dhap'], e: ['eGap', 'eT1'] },
        ...top,
      ];
      v.chain = [['Fasting: ↑ Glucagon, Epi, Cortisol', 'hor'], ['β-oxidation → acetyl-CoA activates PC', 'on'], ['↑ PEPCK expression', 'on'], ['↓ F2,6-BP → FBPase-1 ON', 'on'], ['G6Pase (ER) → glucose to blood', 'res']];
      v.dim = ['gol', 'gol3p', 'gk', 'g3pdh', 'eGk', 'eGd', 'eT2', 'gkAtp', 'gdNad'];
      v.readout = [['Pyruvate carboxylase', 'used', 'on'], ['PEPCK', 'used', 'on'], ['Cost (2 pyruvate → 1 glucose)', '4 ATP + 2 GTP + 2 NADH', 'info']];
      v.note = 'From 2 pyruvate: <b>4 ATP</b> (2 at pyruvate carboxylase + 2 at phosphoglycerate kinase) + <b>2 GTP</b> (PEPCK) + <b>2 NADH</b> (G3P dehydrogenase), supplied by β-oxidation of fatty acids.';
      v.overCap = 'Starts in the <b>mitochondrial matrix</b> (pyruvate carboxylase), continues in the <b>cytosol</b>, ends in the <b>ER</b> (glucose 6-phosphatase).';
    } else {
      v.steps = [
        { t: 'Glycerol kinase (liver only)', c: '<b>Glycerol</b> from adipose lipolysis + <b>ATP</b> → glycerol 3-P via <b>glycerol kinase</b>, present in liver (not adipose).', n: ['gol', 'gk', 'gol3p', 'gkAtp'], e: ['eGk'] },
        { t: 'Glycerol 3-P DH → DHAP', c: 'Glycerol 3-P + NAD⁺ → <b>DHAP</b> + NADH. Glycerol enters at <b>DHAP, NOT pyruvate</b>, so it skips pyruvate carboxylase and PEPCK.', n: ['gol3p', 'g3pdh', 'dhap', 'gdNad'], e: ['eGd'] },
        { t: 'Triose P isomerase', c: 'DHAP ⇄ glyceraldehyde 3-P supplies the second triose.', n: ['dhap', 'tpi', 'g3p'], e: ['eT2'] },
        ...top,
      ];
      v.blocked = ['eL', 'eA', 'ePC', 'eX', 'ePK', 'eEno', 'ePgm', 'ePgk', 'eGap', 'eT1'];
      v.dim = ['lac', 'ala', 'ldh', 'alt', 'pyr', 'oaam', 'oaac', 'pep', 'pg2', 'pg3', 'bpg', 'exitTag', 'eno', 'pgm', 'pgk', 'gapdh', 'pcCo2', 'pcAtp', 'gtp', 'atp', 'nadh', 'ldhCof', 'altCof', 'pcReg', 'pepReg'];
      v.st = { pc: 'absent', pepck: 'absent' };
      v.badge = { pc: 'BYPASSED', pepck: 'BYPASSED' };
      v.chain = [['Adipose lipolysis (HSL)', 'hor'], ['Glycerol → liver', ''], ['Glycerol kinase (liver only)', 'on'], ['Enters at DHAP', 'p'], ['PC & PEPCK BYPASSED', 'off'], ['Glucose → blood', 'res']];
      v.readout = [['Pyruvate carboxylase', 'BYPASSED', 'warn'], ['PEPCK', 'BYPASSED', 'warn'], ['Entry point', 'DHAP', 'info']];
      v.note = '<b>Glycerol bypasses pyruvate carboxylase and PEPCK</b>: it enters as DHAP. It still needs fructose 1,6-bisphosphatase and glucose 6-phosphatase, so a G6Pase deficiency blocks gluconeogenesis even from glycerol.';
      v.overCap = 'Glycerol from adipose TG lipolysis enters the pathway at the triose level.';
    }
    return v;
  },
};
