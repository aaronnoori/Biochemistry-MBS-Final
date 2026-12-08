// Module 1 — Glycogen synthesis & degradation (cytosol; liver vs. skeletal muscle)
const LIVER_PEARL = 'Liver glycogen maintains blood glucose between meals for the brain and RBCs; depleted after ~24–30 hrs of fasting.';

export default {
  id: 'glycogen',
  name: 'Glycogen synthesis & degradation',
  short: 'Glycogen',
  weight: 'Exam: 12 Qs w/ PPP',
  sub: 'Cytosol · liver & skeletal muscle · rate-limiting: glycogen synthase (synthesis) and glycogen phosphorylase (degradation)',
  about: 'Glycogen is the osmotically inactive storage form of glucose (free glucose would disrupt osmotic balance → cell damage/death). It is highly branched: α-1,4-glycosidic bonds in chains and α-1,6-glycosidic bonds at branches, with many non-reducing ends for rapid simultaneous synthesis/degradation. Toggle fed, fasting and exercise, and liver vs. muscle.',
  vb: [1000, 630],
  defaults: { mode: 'fed', tissue: 'liver' },
  toggles: [
    { id: 'mode', label: 'Hormonal state', opts: [['fed', 'Fed (↑ insulin, ↑ glucose)'], ['fast', 'Fasting (↑ glucagon)'], ['ex', 'Exercise (epinephrine, ↑AMP, ↑Ca²⁺)']] },
    { id: 'tissue', label: 'Tissue', opts: [['liver', 'Liver'], ['muscle', 'Skeletal muscle']] },
  ],
  zones: [
    { x: 16, y: 16, w: 170, h: 598, c: 'blood', l: 'Blood' },
    { x: 196, y: 16, w: 788, h: 598, c: 'cyt', l: 'Cytosol (liver & skeletal muscle)' },
    { x: 206, y: 196, w: 160, h: 132, c: 'er', l: 'ER (liver only)', lp: 'bl' },
  ],
  nodes: {
    glc: { x: 100, y: 92, t: 'met', l: 'Glucose\n(blood)', info: { r: 'Substrate taken up from blood in the fed state.', loc: 'Blood → cytosol of liver and muscle', p: 'Free glucose is osmotically active; it is stored as glycogen instead.' } },
    g6p: { x: 430, y: 140, t: 'met', l: 'Glucose 6-P', info: { n: 'Glucose 6-phosphate (G6P)', r: 'Junction metabolite: enters glycogen synthesis, glycolysis or the PPP; in liver it can be dephosphorylated to free glucose.', loc: 'Cytosol', p: 'G6P is Junction 1 of fuel metabolism (see the Junctions tab).' } },
    g1p: { x: 430, y: 320, t: 'met', l: 'Glucose 1-P', info: { n: 'Glucose 1-phosphate (G1P)', r: 'Product of glycogen phosphorylase; substrate of UDP-glucose pyrophosphorylase.', loc: 'Cytosol', p: 'Interconverted with G6P by phosphoglucomutase in both directions.' } },
    udpg: { x: 630, y: 470, t: 'met', l: 'UDP-glucose', info: { r: 'Activated glucose donor for glycogen synthase.', loc: 'Cytosol', e: 'Made using UTP (G1P + UTP → UDP-glucose + PPi).', p: 'Glycogen synthesis costs 1 ATP (hexokinase/glucokinase) + 1 UTP per glucose.' } },
    gly: { x: 860, y: 320, t: 'met', l: 'Glycogen', info: { r: 'Highly branched glucose polymer: α-1,4 chains and α-1,6 branches.', loc: 'Cytosol granules · liver and skeletal muscle', p: 'Muscle glycogen fuels the muscle’s own ATP; liver glycogen maintains blood glucose.' } },
    glyn: { x: 860, y: 236, t: 'met', l: 'Glycogenin', info: { n: 'Glycogenin', r: 'Core protein at the single reducing end (C1); initiates the primer when glycogen synthesis starts from scratch.', loc: 'Cytosol', p: 'One reducing end, many non-reducing ends.' } },
    glcOut: { x: 100, y: 232, t: 'sink', l: 'Free glucose\n→ blood', info: { r: 'Released into blood by the liver only.', loc: 'Liver → blood', p: LIVER_PEARL } },
    glyco: { x: 860, y: 140, t: 'sink', l: 'Glycolysis → ATP\n(muscle)', info: { r: 'In muscle, G6P from glycogen enters glycolysis directly for the muscle’s own ATP.', loc: 'Skeletal muscle cytosol', e: 'Saves 1 ATP (no hexokinase step needed); supports anaerobic metabolism in strenuous activity.', p: 'Muscle lacks glucose 6-phosphatase → cannot release glucose into blood.' } },

    hk: { x: 265, y: 68, t: 'enz', l: 'Hexokinase /\nGlucokinase', info: { n: 'Hexokinase / Glucokinase', r: 'Glucose + ATP → Glucose 6-P + ADP (traps glucose in the cell).', loc: 'Cytosol · glucokinase in liver, hexokinase in muscle', e: 'Uses 1 ATP → ADP', p: 'Same first step as glycolysis and the PPP.' } },
    pgm: { x: 535, y: 230, t: 'enz', l: 'Phosphoglucomutase · SHARED', info: { n: 'Phosphoglucomutase', r: 'G6P ⇄ G1P (reversible).', loc: 'Cytosol · liver and muscle', p: 'The SHARED enzyme of glycogen synthesis AND degradation.' } },
    ugp: { x: 440, y: 440, t: 'enz', l: 'UDP-glucose\npyrophosphorylase', info: { n: 'UDP-glucose pyrophosphorylase', r: 'G1P + UTP → UDP-glucose + PPi.', loc: 'Cytosol', e: 'Uses 1 UTP', p: 'UTP (not ATP) activates glucose for glycogen synthesis.' } },
    gs: { x: 822, y: 462, t: 'enz', l: 'Glycogen synthase', rl: true, p: true, info: { r: 'UDP-glucose + glycogen primer → glycogen (n+1) + UDP; adds α-1,4 bonds.', loc: 'Cytosol · liver and muscle', e: 'Releases UDP', reg: 'Dephosphorylated = ACTIVE; phosphorylated = INACTIVE. Insulin → phosphatase → dephosphorylates (ON). Glucagon (liver) / epinephrine (liver & muscle) → kinase → phosphorylates (OFF).', p: 'RATE-LIMITING enzyme of glycogen synthesis.' } },
    be: { x: 822, y: 502, t: 'enz', l: 'Branching enzyme', info: { n: 'Branching enzyme (4:6-transferase)', r: 'Moves a segment of an α-1,4 chain to form an α-1,6 branch.', loc: 'Cytosol', p: 'Branches create many non-reducing ends → rapid synthesis and degradation.' } },
    gp: { x: 650, y: 285, t: 'enz', l: 'Glycogen phosphorylase', rl: true, p: true, info: { r: 'Glycogen + Pi → Glucose 1-P (phosphorolysis of α-1,4 bonds).', loc: 'Cytosol · liver and muscle', e: 'Uses inorganic phosphate (Pi), no ATP', reg: 'Phosphorylated = ACTIVE; dephosphorylated = INACTIVE. Glucose (liver) = allosteric inhibitor. AMP (muscle) = allosteric activator. Ca²⁺ (muscle contraction) promotes phosphorylation via phosphorylase kinase → active.', p: 'Mnemonic: PHOSPHORylase is active when PHOSPHORylated. RATE-LIMITING for degradation.' } },
    dbe: { x: 650, y: 355, t: 'enz', l: 'Debranching enzyme', info: { r: 'Rearranges branches so phosphorylase can continue; releases a small amount of free glucose.', loc: 'Cytosol', p: 'Works together with glycogen phosphorylase in glycogenolysis.' } },
    g6pase: { x: 286, y: 238, t: 'enz', l: 'Glucose 6-phosphatase', info: { r: 'G6P + H₂O → free glucose + Pi.', loc: 'Endoplasmic reticulum · LIVER ONLY (absent in muscle)', reg: 'Expression increased by fasting.', p: 'Shared with gluconeogenesis. Deficiency = Von Gierke’s disease (GSD type I): fasting hypoglycemia + hepatomegaly.' } },

    atp1: { x: 265, y: 162, t: 'cof', atp: true, l: 'ATP → ADP', info: { r: 'Phosphoryl donor for hexokinase / glucokinase.', e: '1 ATP per glucose trapped' } },
    utp: { x: 630, y: 392, t: 'cof', atp: true, l: 'UTP → PPi', info: { r: 'UTP activates G1P to UDP-glucose.', e: '1 UTP per glucose added' } },
    udp: { x: 640, y: 522, t: 'cof', l: 'UDP released', info: { r: 'Released when glucose is added to the glycogen chain.' } },
    pi: { x: 515, y: 290, t: 'cof', l: 'Pi', info: { r: 'Inorganic phosphate attacks the α-1,4 bond (phosphorolysis) → G1P.', e: 'No ATP needed' } },
    pi2: { x: 286, y: 292, t: 'cof', l: 'Pi released', info: { r: 'Glucose 6-phosphatase removes the phosphate so glucose can leave the liver cell.' } },

    ins: { x: 230, y: 592, t: 'reg', act: true, l: 'Insulin', info: { r: 'Fed-state hormone (β cells). Activates protein phosphatase → dephosphorylates both enzymes.', reg: 'Synthase ON, phosphorylase OFF → SYNTHESIS' } },
    gcg: { x: 340, y: 592, t: 'reg', l: 'Glucagon (liver)', info: { r: 'Fasting hormone (α cells). cAMP → PKA → phosphorylates both enzymes.', reg: 'Synthase OFF, phosphorylase ON → DEGRADATION', p: 'Acts mainly on liver; NO effect on skeletal muscle.' } },
    epi: { x: 455, y: 592, t: 'reg', l: 'Epinephrine', info: { r: 'Exercise hormone; acts on liver AND muscle. Activates kinase → phosphorylation.', reg: 'Synthase OFF, phosphorylase ON → DEGRADATION' } },
    glcR: { x: 590, y: 592, t: 'reg', l: 'Glucose ⊣ (liver)', info: { n: 'Glucose (allosteric, liver)', r: 'Allosteric INHIBITOR of glycogen phosphorylase in liver.', reg: 'Favors synthesis when glucose is high' } },
    amp: { x: 725, y: 592, t: 'reg', act: true, l: 'AMP + (muscle)', info: { n: 'AMP (allosteric, muscle)', r: 'Allosteric ACTIVATOR of glycogen phosphorylase in muscle (low energy signal).', reg: 'Promotes degradation' } },
    ca: { x: 860, y: 592, t: 'reg', act: true, l: 'Ca²⁺ + (muscle)', info: { n: 'Calcium (muscle contraction)', r: 'Promotes phosphorylation of glycogen phosphorylase (via phosphorylase kinase) → active.', reg: 'Promotes degradation during contraction' } },
  },
  edges: [
    { id: 'e1', f: 'glc', to: 'g6p' },
    { id: 'e2s', f: 'g6p', to: 'g1p', off: 12 },
    { id: 'e2d', f: 'g1p', to: 'g6p', off: 12 },
    { id: 'e3', f: 'g1p', to: 'udpg' },
    { id: 'e4', f: 'udpg', to: 'gly' },
    { id: 'e5', f: 'gly', to: 'g1p' },
    { id: 'e6', f: 'g6p', to: 'glcOut' },
    { id: 'e7', f: 'g6p', to: 'glyco' },
  ],
  view({ mode, tissue }) {
    const liver = tissue === 'liver';
    const synth = mode === 'fed';
    const noEffect = mode === 'fast' && !liver;
    const v = { blocked: [], dim: [], phos: [], st: {}, regOn: [], readout: [] };
    if (noEffect) {
      v.steps = [{ t: 'Glucagon has NO effect on skeletal muscle', c: 'Glucagon acts mainly on the <b>liver</b>. In resting skeletal muscle during fasting, glucagon does not trigger glycogen breakdown, and muscle could not release glucose anyway: it <b>lacks glucose 6-phosphatase</b>. Switch to Exercise to see muscle glycogenolysis.', n: ['gcg', 'gly'], e: [] }];
      v.blocked = ['e5', 'e2d', 'e6', 'e7', 'e3', 'e4', 'e2s'];
      v.regOn = ['gcg'];
      v.st.g6pase = 'absent';
      v.badge = { g6pase: '✕ No G6Pase (muscle)', gs: 'NO EFFECT', gp: 'NO EFFECT' };
      v.chain = [['↑ Glucagon', 'hor'], ['No receptor effect on resting muscle', 'off'], ['Muscle ✕ No G6Pase', 'off'], ['Muscle glycogen spared for its own use', 'res']];
      v.note = '<b>Trap:</b> glucagon → liver only. Muscle glycogen is mobilized by <b>epinephrine, AMP and Ca²⁺</b> (exercise), for the muscle’s own use.';
      v.readout = [['Glycogen synthase', 'no glucagon effect', 'warn'], ['Glycogen phosphorylase', 'no glucagon effect', 'warn'], ['Glucose 6-phosphatase', 'ABSENT in muscle', 'off']];
      return v;
    }
    if (synth) {
      v.steps = [
        { t: liver ? 'Glucokinase traps glucose as G6P' : 'Hexokinase traps glucose as G6P', c: `${liver ? 'Glucokinase (liver)' : 'Hexokinase (muscle)'}: Glucose + <b>ATP</b> → Glucose 6-P + ADP. Same first step as glycolysis and the PPP.`, n: ['glc', 'hk', 'g6p', 'atp1'], e: ['e1'] },
        { t: 'Phosphoglucomutase: G6P → G1P', c: '<b>Phosphoglucomutase</b> moves the phosphate from C6 to C1. It is the <b>shared, reversible</b> step of synthesis and degradation.', n: ['g6p', 'pgm', 'g1p'], e: ['e2s'] },
        { t: 'UDP-glucose pyrophosphorylase activates glucose', c: 'G1P + <b>UTP</b> → <b>UDP-glucose</b> + PPi. UTP, not ATP, activates glucose for glycogen.', n: ['g1p', 'ugp', 'udpg', 'utp'], e: ['e3'] },
        { t: 'Glycogen synthase (RL) + branching enzyme', c: 'UDP-glucose + primer → glycogen + <b>UDP</b> via <b>glycogen synthase</b> (rate-limiting; dephosphorylated = active). <b>Branching enzyme (4:6-transferase)</b> creates α-1,6 branches. Glycogenin primes a brand-new molecule.', n: ['udpg', 'gs', 'be', 'gly', 'udp', 'glyn'], e: ['e4'] },
      ];
      v.blocked = ['e5', 'e2d', 'e6'];
      if (!liver) v.blocked.push('e7');
      v.st = { gs: 'on', gp: 'off' };
      v.regOn = liver ? ['ins', 'glcR'] : ['ins'];
      v.readout = [['Glycogen synthase', 'De-P · ACTIVE', 'on'], ['Glycogen phosphorylase', 'De-P · INACTIVE', 'off'], ['Net', 'SYNTHESIS', 'info']];
      v.note = liver
        ? 'Fed liver: <b>insulin</b> → protein phosphatase → removes the (P) from both enzymes. <b>Glucose</b> is also an allosteric inhibitor of liver glycogen phosphorylase.'
        : 'Fed muscle: <b>insulin</b> → dephosphorylation → synthase ON, phosphorylase OFF. Muscle stores glycogen for its <b>own</b> ATP.';
      v.chain = [['↑ Insulin', 'hor'], ['Protein phosphatase', ''], ['Remove P (de-P)', 'p'], ['Glycogen synthase ACTIVE', 'on'], ['Phosphorylase INACTIVE', 'off'], ['Net: glycogen SYNTHESIS', 'res']];
      v.overCap = 'Fed state: glucose is stored as glycogen. Cost per glucose added: <b>1 ATP + 1 UTP</b>.';
    } else {
      const last = liver
        ? { t: 'Liver: glucose 6-phosphatase releases glucose', c: '<b>Glucose 6-phosphatase</b> (ER, <b>liver only</b>) removes Pi → free glucose → blood for brain and RBCs. Shared with gluconeogenesis.', n: ['g6p', 'g6pase', 'glcOut', 'pi2'], e: ['e6'] }
        : { t: 'Muscle: G6P goes straight into glycolysis', c: 'Muscle <b>lacks glucose 6-phosphatase</b>, so G6P enters <b>glycolysis</b> for the muscle’s own ATP (saves 1 ATP: no hexokinase step).', n: ['g6p', 'glyco'], e: ['e7'] };
      v.steps = [
        { t: 'Glycogen phosphorylase (RL) + debranching enzyme', c: 'Glycogen + <b>Pi</b> → Glucose 1-P via <b>glycogen phosphorylase</b> (rate-limiting; <b>phosphorylated = active</b>). <b>Debranching enzyme</b> rearranges branches and releases a little free glucose.', n: ['gly', 'gp', 'dbe', 'g1p', 'pi'], e: ['e5'] },
        { t: 'Phosphoglucomutase: G1P → G6P', c: 'The same <b>shared</b> enzyme now runs in reverse: G1P → G6P.', n: ['g1p', 'pgm', 'g6p'], e: ['e2d'] },
        last,
      ];
      v.blocked = ['e3', 'e4', 'e2s'];
      if (liver) v.dim.push('e7'); else v.blocked.push('e6');
      v.phos = ['gs', 'gp'];
      v.st = { gs: 'off', gp: 'on' };
      if (liver) v.st.g6pase = 'on';
      v.regOn = mode === 'fast' ? ['gcg'] : (liver ? ['epi'] : ['epi', 'amp', 'ca']);
      v.readout = [['Glycogen synthase', 'P · INACTIVE', 'off'], ['Glycogen phosphorylase', 'P · ACTIVE', 'on'], ['Net', 'DEGRADATION', 'info']];
      v.note = mode === 'fast'
        ? '<b>Glucagon</b> → cAMP → PKA → phosphorylates both enzymes (red P tags): synthase OFF, phosphorylase ON. Liver glycogen is depleted after ~24–30 hrs.'
        : (liver ? '<b>Epinephrine</b> acts on liver and muscle → phosphorylation → glycogenolysis.' : '<b>Epinephrine</b> → phosphorylation; <b>AMP</b> allosterically activates phosphorylase; <b>Ca²⁺</b> from contraction promotes its phosphorylation.');
      v.chain = mode === 'fast'
        ? [['↑ Glucagon', 'hor'], ['cAMP → PKA', ''], ['Add P', 'p'], ['Phosphorylase ACTIVE', 'on'], ['Synthase INACTIVE', 'off'], ['G6Pase → glucose to blood', 'res']]
        : [[liver ? '↑ Epinephrine' : '↑ Epinephrine + AMP + Ca²⁺', 'hor'], ['Kinase → add P', 'p'], ['Phosphorylase ACTIVE', 'on'], ['Synthase INACTIVE', 'off'], [liver ? 'Glucose → blood' : 'Muscle ✕ No G6Pase → G6P to glycolysis', 'res']];
      v.overCap = liver ? 'Liver glycogenolysis supplies blood glucose between meals.' : 'Muscle glycogenolysis supplies the muscle’s own glycolysis.';
    }
    if (!liver) { v.st.g6pase = 'absent'; v.badge = { ...(v.badge || {}), g6pase: '✕ No G6Pase (muscle)' }; v.readout.push(['Glucose 6-phosphatase', 'ABSENT (muscle)', 'off']); v.dim.push('glcOut'); }
    else v.readout.push(['Glucose 6-phosphatase', 'Present (ER)', 'on']);
    return v;
  },
};
