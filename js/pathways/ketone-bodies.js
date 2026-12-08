// Module 4b — Ketone body synthesis (liver matrix) → blood → ketolysis (extrahepatic matrix)
export default {
  id: 'kb',
  name: 'Ketone body synthesis & oxidation',
  short: 'Ketone bodies',
  weight: 'Exam: 16 Qs w/ Lipids & FA Ox',
  sub: 'Ketogenesis: liver mitochondrial matrix · ketolysis: extrahepatic mitochondrial matrix ONLY · not liver, not RBCs',
  about: 'During fasting, β-oxidation floods liver mitochondria with acetyl-CoA. A high NADH/NAD⁺ ratio diverts it from the TCA cycle into ketogenesis. Acetoacetate and β-hydroxybutyrate are the two blood fuel ketone bodies; acetone is exhaled and is NOT an energy source.',
  vb: [1080, 700],
  defaults: { state: 'fast' },
  toggles: [
    { id: 'state', label: 'Duration of fasting', opts: [['fast', 'Fasting (2 hrs–3 days)'], ['long', 'Prolonged fasting (>3 days)']] },
  ],
  zones: [
    { x: 16, y: 16, w: 384, h: 668, c: 'mat', l: 'Liver mitochondrial matrix · ketogenesis' },
    { x: 410, y: 16, w: 260, h: 668, c: 'blood', l: 'Blood' },
    { x: 680, y: 16, w: 384, h: 668, c: 'mat', l: 'Extrahepatic mitochondrial matrix · ketolysis' },
  ],
  nodes: {
    acoa2: { x: 210, y: 90, t: 'met', l: '2 Acetyl-CoA', info: { n: 'Acetyl-CoA (from β-oxidation)', r: 'Substrate for ketogenesis.', loc: 'Liver mitochondrial matrix', reg: 'High NADH/NAD⁺ in liver diverts acetyl-CoA from TCA → ketogenesis.' } },
    aacoa: { x: 210, y: 200, t: 'met', l: 'Acetoacetyl-CoA', info: { loc: 'Liver matrix' } },
    hmg: { x: 210, y: 310, t: 'met', l: 'HMG-CoA', info: { n: 'HMG-CoA (β-hydroxy-β-methylglutaryl-CoA)', loc: 'Liver matrix' } },
    acac: { x: 210, y: 420, t: 'met', l: 'Acetoacetate', info: { r: 'First ketone body; exported to blood or reduced to β-hydroxybutyrate.', loc: 'Liver matrix → blood' } },
    bhb: { x: 210, y: 540, t: 'met', l: 'β-Hydroxybutyrate', info: { r: 'Reduced ketone body; primary blood fuel (3:1 over acetoacetate).', loc: 'Liver matrix → blood' } },
    exh: { x: 540, y: 110, t: 'sink', l: 'Exhaled (breath)', info: { r: 'Volatile acetone leaves via the lungs.', p: 'Fruity / nail-polish-remover breath in DKA or excess ketosis.' } },
    acet: { x: 540, y: 230, t: 'met', l: 'Acetone', info: { r: 'Formed by spontaneous (non-enzymatic) decarboxylation of acetoacetate.', loc: 'Blood → breath', p: 'NOT an energy source.' } },
    acacB: { x: 540, y: 420, t: 'met', l: 'Acetoacetate', info: { n: 'Acetoacetate (blood)', r: 'Blood fuel ketone body.', loc: 'Blood' } },
    bhbB: { x: 540, y: 540, t: 'met', l: 'β-Hydroxybutyrate', info: { n: 'β-Hydroxybutyrate (blood)', r: 'Primary blood fuel ketone body.', loc: 'Blood' } },
    ratio: { x: 540, y: 605, t: 'note', l: 'β-HB : AcAc ≈ 3 : 1', info: { n: 'Blood ketone ratio', r: 'β-Hydroxybutyrate is ~3× acetoacetate: the primary blood fuel.' } },
    bhbE: { x: 870, y: 540, t: 'met', l: 'β-Hydroxybutyrate', info: { n: 'β-Hydroxybutyrate (taken up)', loc: 'Extrahepatic matrix' } },
    acacE: { x: 870, y: 420, t: 'met', l: 'Acetoacetate', info: { n: 'Acetoacetate (extrahepatic)', loc: 'Extrahepatic matrix' } },
    aacoaE: { x: 870, y: 300, t: 'met', l: 'Acetoacetyl-CoA', info: { n: 'Acetoacetyl-CoA (extrahepatic)', loc: 'Extrahepatic matrix' } },
    acoaE: { x: 870, y: 180, t: 'met', l: '2 Acetyl-CoA', info: { n: '2 Acetyl-CoA (extrahepatic)', r: 'Enters the TCA cycle → ETC → ATP.', loc: 'Extrahepatic matrix' } },
    tcaE: { x: 870, y: 80, t: 'sink', l: 'TCA cycle → ETC → ATP', info: { r: 'Final oxidation in the using tissue.' } },

    thioL: { x: 330, y: 145, t: 'enz', l: 'Thiolase', info: { r: '2 Acetyl-CoA ⇄ acetoacetyl-CoA + CoA (reversible).', loc: 'Liver mitochondrial matrix' } },
    hmgs: { x: 330, y: 255, t: 'enz', l: 'HMG-CoA synthase', info: { r: 'Acetoacetyl-CoA + acetyl-CoA → HMG-CoA + CoA.', loc: 'Liver mitochondrial matrix' } },
    hmgl: { x: 330, y: 365, t: 'enz', l: 'HMG-CoA lyase', info: { r: 'HMG-CoA → acetoacetate + acetyl-CoA.', loc: 'Liver mitochondrial matrix' } },
    bdhL: { x: 330, y: 480, t: 'enz', l: 'β-HB DH', info: { n: 'β-Hydroxybutyrate dehydrogenase (liver)', r: 'Acetoacetate + NADH → β-hydroxybutyrate + NAD⁺.', loc: 'Liver matrix', e: 'NADH → NAD⁺' } },
    bdhE: { x: 990, y: 480, t: 'enz', l: 'β-HB DH', info: { n: 'β-Hydroxybutyrate dehydrogenase (extrahepatic)', r: 'β-Hydroxybutyrate + NAD⁺ → acetoacetate + NADH.', loc: 'Extrahepatic matrix', e: 'NAD⁺ → NADH' } },
    cot: { x: 990, y: 360, t: 'enz', l: 'CoA transferase\n(Succinyl-CoA:AcAc)', info: { n: 'Succinyl-CoA:acetoacetate CoA transferase', r: 'Acetoacetate + succinyl-CoA (from TCA) → acetoacetyl-CoA + succinate.', loc: 'Extrahepatic mitochondria (muscle, heart, kidney; brain in prolonged fasting)', p: 'ABSENT/insufficient in liver → the liver makes ketone bodies but cannot use them.' } },
    thioE: { x: 990, y: 240, t: 'enz', l: 'Thiolase', info: { n: 'Thiolase (extrahepatic)', r: 'Acetoacetyl-CoA + CoA → 2 acetyl-CoA.', loc: 'Extrahepatic matrix' } },
    spont: { x: 540, y: 325, t: 'tag', l: 'spontaneous −CO₂', info: { n: 'Spontaneous decarboxylation', r: 'Acetoacetate loses CO₂ non-enzymatically → acetone.' } },

    coa1: { x: 80, y: 145, t: 'cof', l: '− CoA', info: { r: 'CoA released by thiolase.' } },
    hmgsC: { x: 80, y: 255, t: 'cof', l: '+ Acetyl-CoA\n− CoA', info: { r: 'A third acetyl-CoA is added; CoA released.' } },
    hmglC: { x: 80, y: 365, t: 'cof', l: '− Acetyl-CoA', info: { r: 'Acetyl-CoA released by HMG-CoA lyase.' } },
    nadhL: { x: 80, y: 480, t: 'cof', l: 'NADH → NAD⁺', info: { r: 'Reduction of acetoacetate in liver.' } },
    nadE: { x: 752, y: 480, t: 'cof', l: 'NAD⁺ → NADH', info: { r: 'Oxidation of β-hydroxybutyrate in the using tissue.' } },
    succ: { x: 752, y: 360, t: 'cof', l: 'Succinyl-CoA\n→ Succinate', info: { r: 'CoA donor from the TCA cycle.' } },
    coaE: { x: 752, y: 240, t: 'cof', l: '+ CoA', info: { r: 'Thiolase uses CoA to split acetoacetyl-CoA.' } },

    nadhR: { x: 110, y: 597, t: 'reg', act: true, l: '↑ NADH/NAD⁺', info: { n: 'High NADH/NAD⁺ ratio (liver)', reg: 'Diverts acetyl-CoA away from the TCA cycle into ketogenesis.' } },
    hormR: { x: 300, y: 597, t: 'reg', act: true, l: '↓ Insulin · ↑ Glucagon', info: { n: 'Low insulin / high glucagon', reg: 'High FA levels → β-oxidation and ketogenesis increased. Inhibited by high malonyl-CoA (CPT I).' } },
    musc: { x: 870, y: 608, t: 'reg', act: true, l: 'Muscle · heart · kidney', info: { n: 'Users of ketone bodies', r: 'Muscle, heart and kidney oxidize ketone bodies during fasting.' } },
    brain: { x: 870, y: 652, t: 'reg', act: true, l: 'Brain (>3 days only)', info: { n: 'Brain and ketone bodies', r: 'The brain uses ketone bodies ONLY in prolonged fasting (>3 days), for ~2/3 of its energy.', p: 'This spares muscle protein (less gluconeogenesis needed).' } },
    blkL: { x: 210, y: 648, t: 'blk', l: '✕ Liver: no CoA transferase', info: { n: 'Why the liver cannot use ketone bodies', r: 'The liver lacks (has insufficient) succinyl-CoA:acetoacetate CoA transferase.', p: 'Liver = producer, never a consumer, of ketone bodies.' } },
    blkR: { x: 540, y: 652, t: 'blk', l: '✕ RBCs: no mitochondria', info: { n: 'Why RBCs cannot use ketone bodies', r: 'Ketolysis occurs in the mitochondrial matrix; RBCs have no mitochondria.', p: 'RBCs depend on glucose (glycolysis) in every state.' } },
  },
  edges: [
    { id: 'k1', f: 'acoa2', to: 'aacoa' },
    { id: 'k2', f: 'aacoa', to: 'hmg' },
    { id: 'k3', f: 'hmg', to: 'acac' },
    { id: 'k4', f: 'acac', to: 'bhb' },
    { id: 'x1', f: 'acac', to: 'acacB' },
    { id: 'x2', f: 'bhb', to: 'bhbB' },
    { id: 'sp', f: 'acacB', to: 'acet' },
    { id: 'ex', f: 'acet', to: 'exh' },
    { id: 'o1', f: 'bhbB', to: 'bhbE' },
    { id: 'o2', f: 'acacB', to: 'acacE' },
    { id: 'o3', f: 'bhbE', to: 'acacE' },
    { id: 'o4', f: 'acacE', to: 'aacoaE' },
    { id: 'o5', f: 'aacoaE', to: 'acoaE' },
    { id: 'o6', f: 'acoaE', to: 'tcaE' },
  ],
  view({ state }) {
    const long = state === 'long';
    return {
      steps: [
        { t: 'Thiolase: 2 acetyl-CoA → acetoacetyl-CoA', c: 'In <b>liver mitochondria</b>, thiolase (reversible) joins 2 acetyl-CoA from β-oxidation, releasing CoA. A high <b>NADH/NAD⁺</b> ratio diverts acetyl-CoA here instead of the TCA cycle.', n: ['acoa2', 'thioL', 'aacoa', 'coa1', 'nadhR', 'hormR'], e: ['k1'] },
        { t: 'HMG-CoA synthase', c: 'Acetoacetyl-CoA + <b>acetyl-CoA</b> → <b>HMG-CoA</b> + CoA.', n: ['aacoa', 'hmgs', 'hmg', 'hmgsC'], e: ['k2'] },
        { t: 'HMG-CoA lyase → acetoacetate', c: 'HMG-CoA → <b>acetoacetate</b> + acetyl-CoA.', n: ['hmg', 'hmgl', 'acac', 'hmglC'], e: ['k3'] },
        { t: 'β-Hydroxybutyrate dehydrogenase (liver)', c: 'Acetoacetate + <b>NADH</b> → <b>β-hydroxybutyrate</b> + NAD⁺.', n: ['acac', 'bdhL', 'bhb', 'nadhL'], e: ['k4'] },
        { t: 'Export: two blood fuel ketone bodies', c: 'Acetoacetate and β-hydroxybutyrate enter the blood, <b>β-HB : AcAc ≈ 3 : 1</b>. The liver keeps none: it <b>lacks succinyl-CoA:acetoacetate CoA transferase</b>.', n: ['acacB', 'bhbB', 'ratio', 'blkL'], e: ['x1', 'x2'] },
        { t: 'Acetone: spontaneous, exhaled', c: 'Acetoacetate undergoes <b>spontaneous decarboxylation</b> (−CO₂) → <b>acetone</b>, which is exhaled (fruity / nail-polish-remover breath in DKA). Not an energy source.', n: ['acacB', 'spont', 'acet', 'exh'], e: ['sp', 'ex'] },
        { t: 'Ketolysis 1: β-HB → acetoacetate', c: `In extrahepatic mitochondria (${long ? 'now including the <b>brain</b>' : 'muscle, heart, kidney; <b>not</b> yet the brain'}): β-hydroxybutyrate + <b>NAD⁺</b> → acetoacetate + NADH. RBCs cannot do this: <b>no mitochondria</b>.`, n: ['bhbE', 'bdhE', 'acacE', 'nadE', 'blkR', 'musc', ...(long ? ['brain'] : [])], e: ['o1', 'o2', 'o3'] },
        { t: 'Ketolysis 2: CoA transferase', c: 'Acetoacetate + <b>succinyl-CoA</b> (from TCA) → acetoacetyl-CoA + succinate via <b>succinyl-CoA:acetoacetate CoA transferase</b>, the enzyme the liver lacks.', n: ['acacE', 'cot', 'aacoaE', 'succ'], e: ['o4'] },
        { t: 'Ketolysis 3: thiolase → TCA', c: 'Acetoacetyl-CoA + CoA → <b>2 acetyl-CoA</b> → TCA cycle → ETC → ATP.', n: ['aacoaE', 'thioE', 'acoaE', 'coaE', 'tcaE'], e: ['o5', 'o6'] },
      ],
      st: { cot: 'on' },
      chain: long
        ? [['Prolonged fast (>3 d)', 'hor'], ['↑ Ketone bodies in blood', 'on'], ['Brain uses KBs (~2/3 energy)', 'on'], ['↓ Gluconeogenesis needed', 'off'], ['Muscle protein SPARED', 'res']]
        : [['↓ Insulin · ↑ Glucagon', 'hor'], ['↑ β-oxidation → acetyl-CoA', 'on'], ['↑ NADH/NAD⁺ diverts from TCA', 'p'], ['Liver ✕ No CoA transferase', 'off'], ['Muscle · heart · kidney use KBs', 'res']],
      regOn: long ? ['nadhR', 'hormR', 'musc', 'brain'] : ['nadhR', 'hormR', 'musc'],
      readout: [
        ['Liver', 'makes KBs · cannot use them', 'warn'], ['RBCs', 'cannot use (no mitochondria)', 'off'],
        ['Brain', long ? 'USES KBs (~2/3 of energy)' : 'not yet (glucose only)', long ? 'on' : 'off'],
      ],
      note: long
        ? '<b>Prolonged fasting (>3 days):</b> the brain shifts to ketone bodies for ~2/3 of its energy → less gluconeogenesis needed → <b>muscle protein spared</b>.'
        : '<b>Fasting:</b> muscle, heart and kidney oxidize ketone bodies; the brain still runs on glucose until fasting exceeds 3 days.',
    };
  },
};
