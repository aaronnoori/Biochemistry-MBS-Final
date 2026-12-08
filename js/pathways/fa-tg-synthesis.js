// Module 5 — Fatty acid synthesis (mito matrix → cytosol) & triacylglycerol synthesis (cytosol)
export default {
  id: 'fas',
  name: 'Fatty acid & triacylglycerol synthesis',
  short: 'FA & TG synthesis',
  weight: 'Exam: 8 Qs',
  sub: 'Fed state · liver & adipose · FA synthesis starts in the matrix (citrate) then cytosol · TG synthesis cytosol only · rate-limiting: acetyl-CoA carboxylase',
  about: 'Excess glucose → glycolysis → pyruvate → mitochondrial acetyl-CoA + OAA → citrate. Acetyl-CoA cannot cross the inner membrane, so CITRATE carries it out (high energy inhibits isocitrate DH). Exam trap: CITRATE exits mitochondria in FA synthesis; CITRULLINE exits in the urea cycle.',
  vb: [1080, 700],
  defaults: { state: 'fed', tissue: 'liver' },
  toggles: [
    { id: 'state', label: 'Hormonal state', opts: [['fed', 'Fed (insulin + citrate → ACC ACTIVE)'], ['fast', 'Fasting (glucagon/AMPK + palmitoyl-CoA → ACC INACTIVE)']] },
    { id: 'tissue', label: 'Tissue for TG synthesis', opts: [['liver', 'Liver (→ VLDL)'], ['adipose', 'Adipose (→ storage)']] },
  ],
  zones: [
    { x: 16, y: 16, w: 640, h: 668, c: 'cyt', l: 'Cytosol · fatty acid synthesis (liver & adipose)' },
    { x: 28, y: 350, w: 260, h: 322, c: 'mat', l: 'Mitochondrial matrix' },
    { x: 666, y: 16, w: 398, h: 668, c: 'alt', l: 'Cytosol · TG synthesis (liver & adipose)' },
  ],
  nodes: {
    glc: { x: 110, y: 70, t: 'met', l: 'Excess glucose', info: { n: 'Excess dietary glucose', r: 'Fed-state carbon source for fatty acid synthesis.', p: 'Hepatic steatosis case: excess sugary drinks → FA synthesis → TG buildup in liver.' } },
    pyr: { x: 110, y: 190, t: 'met', l: 'Pyruvate', info: { r: 'Product of glycolysis; enters mitochondria → acetyl-CoA and OAA.', loc: 'Cytosol → matrix' } },
    glyTag: { x: 110, y: 130, t: 'tag', l: 'glycolysis', info: { n: 'Glycolysis', r: 'Glucose → pyruvate (fed state, many tissues).' } },
    acoaM: { x: 90, y: 420, t: 'met', l: 'Acetyl-CoA', info: { n: 'Acetyl-CoA (matrix)', r: 'Combines with OAA to make citrate.', loc: 'Mitochondrial matrix', p: 'Acetyl-CoA CANNOT cross the inner mitochondrial membrane.' } },
    oaaM: { x: 215, y: 420, t: 'met', l: 'OAA', info: { n: 'Oxaloacetate (matrix)', loc: 'Mitochondrial matrix' } },
    citM: { x: 150, y: 530, t: 'met', l: 'Citrate', info: { n: 'Citrate (matrix)', r: 'Accumulates when energy is high (high energy inhibits isocitrate dehydrogenase) and is exported.', loc: 'Mitochondrial matrix' } },
    exitT: { x: 322, y: 530, t: 'tag', l: 'exits', info: { n: 'Citrate export', r: 'Citrate carries acetyl units out of the mitochondrion.', p: 'CITRATE exits in FA synthesis; CITRULLINE exits in the urea cycle.' } },
    citC: { x: 400, y: 530, t: 'met', l: 'Citrate', info: { n: 'Citrate (cytosol)', r: 'Cleaved by citrate lyase; also an allosteric ACTIVATOR of ACC.', loc: 'Cytosol' } },
    acoaC: { x: 400, y: 380, t: 'met', l: 'Acetyl-CoA', info: { n: 'Acetyl-CoA (cytosol)', r: 'Carboxylated by ACC; one acetyl-CoA also primes fatty acid synthase.', loc: 'Cytosol' } },
    malC: { x: 400, y: 230, t: 'met', l: 'Malonyl-CoA', info: { r: 'Product of ACC; 2C donor for fatty acid synthase.', loc: 'Cytosol', reg: 'Also INHIBITS CPT I → blocks β-oxidation in the fed state.' } },
    palm: { x: 400, y: 80, t: 'met', l: 'Palmitate (16:0)', info: { n: 'Palmitate', r: '16-carbon saturated fatty acid: product of fatty acid synthase.', loc: 'Cytosol', p: 'Palmitoyl-CoA feeds back to inhibit ACC.' } },

    acc: { x: 550, y: 275, t: 'enz', l: 'Acetyl-CoA carboxylase', rl: true, p: true, info: { n: 'Acetyl-CoA carboxylase (ACC)', r: 'Acetyl-CoA + CO₂ + ATP → malonyl-CoA + ADP + Pi.', loc: 'Cytosol · liver & adipose', e: 'Biotin, CO₂, 1 ATP', reg: 'Dephosphorylated = ACTIVE; phosphorylated = INACTIVE. Activated by insulin (phosphatase) and citrate (allosteric). Inhibited by glucagon (via AMP-activated protein kinase → phosphorylation) and palmitoyl-CoA.', p: 'RATE-LIMITING enzyme of FA synthesis. One of the 3 core phosphorylation-regulated enzymes.' } },
    fas: { x: 550, y: 125, t: 'enz', l: 'Fatty acid synthase', info: { n: 'Fatty acid synthase complex', r: '1 Acetyl-CoA + 7 Malonyl-CoA + 14 NADPH → palmitate + 14 NADP⁺.', loc: 'Cytosol', e: '14 NADPH (from the PPP)', p: 'NADPH, NOT NADH.' } },
    cl: { x: 550, y: 425, t: 'enz', l: 'Citrate lyase', info: { r: 'Citrate + ATP → acetyl-CoA + OAA + ADP + Pi.', loc: 'Cytosol', e: '1 ATP' } },

    fasC1: { x: 550, y: 155, t: 'cof', l: '1 Acetyl-CoA + 7 Malonyl-CoA', info: { e: 'Building blocks for one palmitate' } },
    fasC2: { x: 550, y: 185, t: 'cof', l: '14 NADPH (from PPP)', info: { e: '14 NADPH → 14 NADP⁺', p: 'The PPP supplies the NADPH.' } },
    accC1: { x: 550, y: 318, t: 'cof', l: 'Biotin · CO₂', info: { r: 'Biotin-dependent carboxylation.' } },
    accC2: { x: 550, y: 348, t: 'cof', atp: true, l: 'ATP → ADP + Pi', info: { e: '1 ATP per malonyl-CoA' } },
    clC: { x: 550, y: 455, t: 'cof', atp: true, l: 'ATP → ADP + Pi', info: { e: '1 ATP per acetyl-CoA released' } },
    oaaC: { x: 550, y: 485, t: 'cof', l: '+ OAA (cytosol)', info: { r: 'Second product of citrate lyase.' } },

    ins: { x: 255, y: 230, t: 'reg', act: true, l: 'Insulin (+)', info: { n: 'Insulin', reg: 'Activates protein phosphatase → dephosphorylates ACC → ACTIVE.' } },
    citR: { x: 255, y: 262, t: 'reg', act: true, l: 'Citrate (+)', info: { n: 'Citrate (allosteric)', reg: 'Allosteric activator of ACC.' } },
    gcgR: { x: 255, y: 294, t: 'reg', l: 'Glucagon / AMPK (−)', info: { n: 'Glucagon via AMP-activated protein kinase', reg: 'Phosphorylates ACC → INACTIVE.' } },
    palR: { x: 255, y: 326, t: 'reg', l: 'Palmitoyl-CoA (−)', info: { n: 'Palmitoyl-CoA', reg: 'Allosteric / product inhibitor of ACC.' } },

    dhap: { x: 760, y: 80, t: 'met', l: 'DHAP (glycolysis)', info: { n: 'DHAP from glycolysis', r: 'Reduced to glycerol 3-P.', loc: 'Liver & adipose cytosol', p: 'The ONLY glycerol 3-P source in adipose → adipose stores fat only when glycolysis is active (fed).' } },
    glyc: { x: 1000, y: 80, t: 'met', l: 'Glycerol', info: { r: 'Phosphorylated by glycerol kinase.', loc: 'Liver only' } },
    g3p: { x: 880, y: 190, t: 'met', l: 'Glycerol 3-P', info: { n: 'Glycerol 3-phosphate', r: 'Backbone for TG assembly.', loc: 'Cytosol' } },
    pa: { x: 880, y: 310, t: 'met', l: 'Phosphatidic acid', info: { loc: 'Cytosol' } },
    dag: { x: 880, y: 430, t: 'met', l: 'Diacylglycerol (DAG)', info: { loc: 'Cytosol' } },
    tg: { x: 880, y: 550, t: 'met', l: 'Triacylglycerol', info: { n: 'Triacylglycerol (TG)', r: 'Glycerol + 3 fatty acids. Stores energy for several weeks.', loc: 'Liver & adipose cytosol' } },
    vldl: { x: 775, y: 640, t: 'sink', l: 'VLDL → blood (liver)', info: { r: 'Liver packages TG into VLDL for export.', p: 'Excess carbs → hepatic TG; if it accumulates → fatty liver.' } },
    store: { x: 985, y: 640, t: 'sink', l: 'Stored TG (adipose)', info: { r: 'Adipose stores TG in the fed state.' } },
    g3pdh: { x: 810, y: 135, t: 'enz', l: 'Glycerol 3-P DH', info: { n: 'Glycerol 3-phosphate dehydrogenase', r: 'DHAP + NADH → glycerol 3-P + NAD⁺.', loc: 'Liver & adipose' } },
    gk: { x: 950, y: 135, t: 'enz', l: 'Glycerol kinase', info: { r: 'Glycerol + ATP → glycerol 3-P + ADP.', loc: 'LIVER ONLY', p: 'Adipose LACKS glycerol kinase.' } },
    gpat: { x: 752, y: 250, t: 'enz', l: 'Glycerol 3-P\nacyltransferase', info: { n: 'Glycerol 3-phosphate acyltransferase', r: 'Glycerol 3-P + 2 fatty acyl-CoA → phosphatidic acid.', loc: 'Cytosol' } },
    pap: { x: 752, y: 370, t: 'enz', l: 'Phosphatidic acid\nphosphatase', info: { r: 'Phosphatidic acid → diacylglycerol + Pi.', loc: 'Cytosol' } },
    dgat: { x: 752, y: 490, t: 'enz', l: 'Diglyceride\nacyltransferase', info: { n: 'Diglyceride acyltransferase', r: 'DAG + 3rd fatty acyl-CoA → triacylglycerol.', loc: 'Cytosol' } },
    g3pNad: { x: 735, y: 178, t: 'cof', l: 'NADH → NAD⁺', info: { r: 'Reduction of DHAP.' } },
    gkAtp: { x: 1010, y: 178, t: 'cof', atp: true, l: 'ATP → ADP', info: { r: 'Glycerol kinase phosphorylation (liver).' } },
    fa2: { x: 995, y: 250, t: 'cof', l: '+ 2 Fatty acyl-CoA', info: { r: 'FAs are first activated to fatty acyl-CoA by fatty acyl-CoA synthetase.' } },
    piT: { x: 995, y: 370, t: 'cof', l: '− Pi', info: { r: 'Phosphate removed from phosphatidic acid.' } },
    fa3: { x: 995, y: 490, t: 'cof', l: '+ 1 Fatty acyl-CoA', info: { r: 'Third acyl chain added.' } },
  },
  edges: [
    { id: 'e1', f: 'glc', to: 'pyr' },
    { id: 'e2', f: 'pyr', to: 'acoaM' },
    { id: 'e2b', f: 'pyr', to: 'oaaM' },
    { id: 'e3', f: 'acoaM', to: 'citM' },
    { id: 'e3b', f: 'oaaM', to: 'citM' },
    { id: 'e4', f: 'citM', to: 'citC' },
    { id: 'e5', f: 'citC', to: 'acoaC' },
    { id: 'e6', f: 'acoaC', to: 'malC' },
    { id: 'e7', f: 'malC', to: 'palm' },
    { id: 't1', f: 'dhap', to: 'g3p' },
    { id: 't2', f: 'glyc', to: 'g3p' },
    { id: 't3', f: 'g3p', to: 'pa' },
    { id: 't4', f: 'pa', to: 'dag' },
    { id: 't5', f: 'dag', to: 'tg' },
    { id: 't6', f: 'tg', to: 'vldl' },
    { id: 't7', f: 'tg', to: 'store' },
  ],
  view({ state, tissue }) {
    const liver = tissue === 'liver';
    const v = { blocked: [], dim: [], phos: [], st: {}, readout: [] };
    if (state === 'fed') {
      v.steps = [
        { t: 'Excess glucose → pyruvate', c: 'Fed state: excess glucose runs through <b>glycolysis</b> to pyruvate.', n: ['glc', 'glyTag', 'pyr'], e: ['e1'] },
        { t: 'Matrix: acetyl-CoA + OAA → citrate', c: 'Pyruvate → mitochondrial <b>acetyl-CoA</b> + <b>OAA</b> → <b>citrate</b>. High energy inhibits isocitrate DH, so citrate builds up.', n: ['pyr', 'acoaM', 'oaaM', 'citM'], e: ['e2', 'e2b', 'e3', 'e3b'] },
        { t: 'CITRATE exits the mitochondrion', c: 'Acetyl-CoA cannot cross the IMM, so <b>citrate</b> carries it out. (Urea cycle: <b>citrulline</b> exits. Don’t mix them up!)', n: ['citM', 'exitT', 'citC'], e: ['e4'] },
        { t: 'Citrate lyase (cytosol)', c: 'Citrate + <b>ATP</b> → <b>acetyl-CoA</b> + OAA + ADP + Pi.', n: ['citC', 'cl', 'acoaC', 'clC', 'oaaC'], e: ['e5'] },
        { t: 'ACC (RL): acetyl-CoA → malonyl-CoA', c: '<b>Acetyl-CoA carboxylase</b> (biotin, CO₂, ATP), dephosphorylated and ACTIVE thanks to <b>insulin</b>; allosterically activated by <b>citrate</b>. Malonyl-CoA also blocks CPT I.', n: ['acoaC', 'acc', 'malC', 'accC1', 'accC2', 'ins', 'citR'], e: ['e6'] },
        { t: 'Fatty acid synthase → palmitate', c: '<b>1 acetyl-CoA + 7 malonyl-CoA + 14 NADPH</b> (from the PPP) → <b>palmitate (16:0)</b> + 14 NADP⁺.', n: ['malC', 'fas', 'palm', 'fasC1', 'fasC2'], e: ['e7'] },
        liver
          ? { t: 'Glycerol 3-P: two sources in liver', c: '<b>DHAP</b> (glycolysis) + NADH → glycerol 3-P via glycerol 3-P DH, <b>and</b> glycerol + ATP → glycerol 3-P via <b>glycerol kinase (liver only)</b>.', n: ['dhap', 'g3pdh', 'g3p', 'g3pNad', 'glyc', 'gk', 'gkAtp'], e: ['t1', 't2'] }
          : { t: 'Glycerol 3-P: DHAP is the ONLY route in adipose', c: 'Adipose <b>lacks glycerol kinase</b>, so glycerol 3-P must come from <b>DHAP via glycolysis</b>: adipose stores fat only when glycolysis is active (fed).', n: ['dhap', 'g3pdh', 'g3p', 'g3pNad'], e: ['t1'] },
        { t: 'Glycerol 3-P acyltransferase', c: 'Glycerol 3-P + <b>2 fatty acyl-CoA</b> → <b>phosphatidic acid</b>.', n: ['g3p', 'gpat', 'pa', 'fa2'], e: ['t3'] },
        { t: 'Phosphatidic acid phosphatase', c: 'Phosphatidic acid → <b>diacylglycerol</b> + Pi.', n: ['pa', 'pap', 'dag', 'piT'], e: ['t4'] },
        { t: 'Diglyceride acyltransferase', c: 'DAG + <b>3rd fatty acyl-CoA</b> → <b>triacylglycerol</b>.', n: ['dag', 'dgat', 'tg', 'fa3'], e: ['t5'] },
        liver
          ? { t: 'Liver packages TG into VLDL', c: 'Hepatic TG → <b>VLDL</b> → blood → stored mainly in adipose (capillary LPL).', n: ['tg', 'vldl'], e: ['t6'] }
          : { t: 'Adipose stores the TG', c: 'TG remains in adipose as long-term storage (several weeks of fuel).', n: ['tg', 'store'], e: ['t7'] },
      ];
      v.st.acc = 'on';
      v.chain = [['↑ Insulin (fed)', 'hor'], ['Phosphatase → ACC de-P', 'p'], ['+ Citrate (allosteric)', 'on'], ['ACC ACTIVE → ↑ malonyl-CoA', 'on'], ['Palmitate made · CPT I ✕ Malonyl-CoA', 'res']];
      v.regOn = ['ins', 'citR'];
      v.readout = [['ACC', 'De-P · ACTIVE', 'on'], ['Malonyl-CoA', 'HIGH → CPT I blocked', 'warn'], ['FA synthesis', 'ON', 'on']];
      v.note = 'Fed: <b>insulin</b> → phosphatase → ACC dephosphorylated (ACTIVE); <b>citrate</b> activates it allosterically.';
    } else {
      v.steps = [
        { t: 'Glucagon → AMPK phosphorylates ACC', c: 'Fasting: <b>glucagon</b> (via AMP-activated protein kinase) <b>phosphorylates ACC → INACTIVE</b> (red P tag).', n: ['acc', 'gcgR'], e: [] },
        { t: 'Palmitoyl-CoA inhibits ACC', c: '<b>Palmitoyl-CoA</b> inhibits ACC. Malonyl-CoA falls, so <b>CPT I opens</b> and β-oxidation takes over.', n: ['acc', 'palR', 'malC'], e: [] },
      ];
      v.blocked = ['e4', 'e5', 'e6', 'e7', 't1', 't2', 't3', 't4', 't5', 't6', 't7'];
      v.dim = ['e1', 'e2', 'e2b', 'e3', 'e3b'];
      v.phos = ['acc'];
      v.st.acc = 'off';
      v.chain = [['↑ Glucagon (fasting)', 'hor'], ['AMPK → ACC P', 'p'], ['+ Palmitoyl-CoA ⊣ ACC', 'off'], ['ACC INACTIVE → ↓ malonyl-CoA', 'off'], ['CPT I opens → β-oxidation', 'res']];
      v.regOn = ['gcgR', 'palR'];
      v.readout = [['ACC', 'P · INACTIVE', 'off'], ['Malonyl-CoA', 'LOW → CPT I open', 'on'], ['FA & TG synthesis', 'OFF', 'off']];
      v.note = 'Fasting: no FA or TG synthesis. Adipose instead runs <b>lipolysis</b> (hormone-sensitive lipase).';
    }
    if (!liver) {
      v.st.gk = 'absent';
      v.badge = { gk: '✕ Absent in adipose' };
      v.blocked.push('t2');
      v.dim.push('glyc', 'gkAtp', 't6', 'vldl');
      v.readout.push(['Glycerol kinase', 'ABSENT in adipose', 'off']);
    } else {
      v.dim.push('t7', 'store');
      v.readout.push(['Glycerol kinase', 'present (liver)', 'on']);
    }
    return v;
  },
};
