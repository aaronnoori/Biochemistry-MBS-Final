// Module 2 — Pentose phosphate pathway (cytosol, all cells)
const mini = (x, y, ab, c, n) => ({ x, y, t: 'mini', l: `${ab}\n${c}`, info: { n: `${n} (${c})`, r: `${n}: a ${c.replace('C', '-carbon')} sugar phosphate in the reversible non-oxidative phase.`, loc: 'Cytosol' } });
const sym = (x, y, l) => ({ x, y, t: 'sym', l });
const ROWX = [742, 774, 806, 840, 874, 906, 938];
function row(p, y, items) {
  const out = {};
  const [a, b, c, d] = items;
  out[p + 'a'] = mini(ROWX[0], y, ...a);
  out[p + 'p1'] = sym(ROWX[1], y, '+');
  out[p + 'b'] = mini(ROWX[2], y, ...b);
  out[p + 'eq'] = sym(ROWX[3], y, '⇄');
  out[p + 'c'] = mini(ROWX[4], y, ...c);
  out[p + 'p2'] = sym(ROWX[5], y, '+');
  out[p + 'd'] = mini(ROWX[6], y, ...d);
  return out;
}
const X5P = ['X5P', '5C', 'Xylulose 5-phosphate'], R5P = ['R5P', '5C', 'Ribose 5-phosphate'], G3P = ['G3P', '3C', 'Glyceraldehyde 3-phosphate'];
const S7P = ['S7P', '7C', 'Sedoheptulose 7-phosphate'], E4P = ['E4P', '4C', 'Erythrose 4-phosphate'], F6P = ['F6P', '6C', 'Fructose 6-phosphate'];
const R1 = ['r1a', 'r1b', 'r1c', 'r1d'], R2 = ['r2a', 'r2b', 'r2c', 'r2d'], R3 = ['r3a', 'r3b', 'r3c', 'r3d'];

export default {
  id: 'ppp',
  name: 'Pentose phosphate pathway',
  short: 'PPP',
  weight: 'Exam: 12 Qs w/ Glycogen',
  sub: 'Cytosol of all cells · branches from G6P after hexokinase/glucokinase · rate-limiting: G6PD (product-inhibited by NADPH)',
  about: 'Alternative route for G6P that makes three outputs: NADPH (2 per G6P, oxidative phase), ribose 5-phosphate (nucleotides, coenzymes, RNA, DNA), and the glycolytic intermediates fructose 6-P and glyceraldehyde 3-P (non-oxidative phase).',
  vb: [1000, 660],
  defaults: { nadph: 'low', fate: 'nuc' },
  toggles: [
    { id: 'nadph', label: 'NADPH level', opts: [['low', 'Low NADPH (G6PD active)'], ['high', 'High NADPH (product inhibition)']] },
    { id: 'fate', label: 'Non-oxidative fate', opts: [['nuc', 'Nucleotide synthesis → Ribose 5-P'], ['gly', 'Glycolysis → F6P & G3P']] },
  ],
  zones: [
    { x: 16, y: 16, w: 430, h: 628, c: 'cyt', l: 'Oxidative phase · irreversible' },
    { x: 456, y: 16, w: 528, h: 628, c: 'alt', l: 'Non-oxidative phase · reversible' },
    { x: 690, y: 378, w: 284, h: 266, c: 'cyt', l: 'Carbon shuffle (2C / 3C transfers)' },
  ],
  nodes: {
    g6p: { x: 230, y: 80, t: 'met', l: 'Glucose 6-P', info: { n: 'Glucose 6-phosphate', r: 'Entry substrate (formed by hexokinase/glucokinase).', loc: 'Cytosol', p: 'G6P is the branch point: glycolysis, glycogen synthesis or PPP.' } },
    pgl: { x: 230, y: 230, t: 'met', l: '6-Phosphogluconolactone', info: { r: 'Product of G6PD; hydrolyzed by gluconolactonase.', loc: 'Cytosol' } },
    pg: { x: 230, y: 380, t: 'met', l: '6-Phosphogluconate', info: { r: 'Oxidatively decarboxylated by 6-phosphogluconate dehydrogenase.', loc: 'Cytosol' } },
    ru5p: { x: 230, y: 540, t: 'met', l: 'Ribulose 5-P', info: { n: 'Ribulose 5-phosphate', r: 'END-PRODUCT of the oxidative phase; isomerized to ribose 5-P or epimerized to xylulose 5-P.', loc: 'Cytosol', p: 'Trap: the oxidative phase ends at RIBULOSE 5-P, not xylulose 5-P.' } },
    r5p: { x: 620, y: 480, t: 'met', l: 'Ribose 5-P', info: { n: 'Ribose 5-phosphate', r: 'Used for synthesis of nucleotides, coenzymes (NAD, FAD, CoA), RNA and DNA.', loc: 'Cytosol' } },
    x5p: { x: 620, y: 600, t: 'met', l: 'Xylulose 5-P', info: { n: 'Xylulose 5-phosphate', r: '2C donor for transketolase.', loc: 'Cytosol' } },
    nuc: { x: 620, y: 330, t: 'sink', l: 'Nucleotides · RNA · DNA\n+ coenzymes', info: { r: 'Ribose 5-P → nucleotide and coenzyme synthesis.', p: 'Choose this fate when the cell needs ribose more than NADPH.' } },
    glys: { x: 832, y: 300, t: 'sink', l: 'Glycolysis\n(F6P + G3P)', info: { r: 'Non-oxidative products re-enter glycolysis.', e: 'Overall: 3 G6P → 6 NADPH + 3 CO₂ → 2 Fructose 6-P + 1 Glyceraldehyde 3-P', p: 'The glycolytic intermediates are FRUCTOSE 6-P and GLYCERALDEHYDE 3-P.' } },
    tkTop: { x: 832, y: 379, t: 'anchor', l: '' },
    sumNote: { x: 720, y: 120, t: 'note', l: 'Overall: 3 G6P → 6 NADPH + 3 CO₂ → 2 F6P + 1 G3P', info: { n: 'Overall stoichiometry', r: 'NADPH uses: electron donor for fatty acid, cholesterol, neurotransmitter and deoxynucleotide synthesis; glutathione reduction (ROS defense) and cytochrome P450 detoxification.', p: 'NADPH is NOT oxidized by the electron transport chain. FA synthesis needs 14 NADPH per palmitate.', e: '3 G6P → 6 NADPH + 3 CO₂ → 2 Fructose 6-P + 1 Glyceraldehyde 3-P' } },

    g6pd: { x: 355, y: 155, t: 'enz', l: 'G6PD', rl: true, info: { n: 'Glucose 6-phosphate dehydrogenase (G6PD)', r: 'G6P + NADP⁺ → 6-phosphogluconolactone + NADPH.', loc: 'Cytosol, all cells', e: '1st NADPH', reg: 'Product-inhibited by high NADPH.', ex: 'NADPH uses: reductive biosynthesis (FA, cholesterol, neurotransmitters, deoxynucleotides) and detox (glutathione reduction, cytochrome P450).', p: 'RATE-LIMITING enzyme of the PPP.' } },
    gl: { x: 355, y: 305, t: 'enz', l: 'Gluconolactonase', info: { r: '6-Phosphogluconolactone + H₂O → 6-phosphogluconate + H⁺.', loc: 'Cytosol', e: 'Uses H₂O' } },
    pgd: { x: 355, y: 460, t: 'enz', l: '6-Phosphogluconate DH', info: { n: '6-Phosphogluconate dehydrogenase', r: '6-Phosphogluconate + NADP⁺ → ribulose 5-P + NADPH + CO₂.', loc: 'Cytosol', e: '2nd NADPH + CO₂' } },
    iso: { x: 500, y: 470, t: 'enz', l: 'Isomerase', info: { r: 'Ribulose 5-P ⇄ ribose 5-P.', loc: 'Cytosol', p: 'Route to nucleotides, RNA, DNA and coenzymes.' } },
    epi: { x: 500, y: 624, t: 'enz', l: 'Epimerase', info: { r: 'Ribulose 5-P ⇄ xylulose 5-P.', loc: 'Cytosol' } },
    tk1: { x: 832, y: 420, t: 'enz', l: 'Transketolase · 2C', info: { n: 'Transketolase (1st reaction)', r: 'Xylulose 5-P (5C) + Ribose 5-P (5C) ⇄ Glyceraldehyde 3-P (3C) + Sedoheptulose 7-P (7C).', loc: 'Cytosol', p: 'Transketolase moves 2 carbons.' } },
    ta: { x: 832, y: 500, t: 'enz', l: 'Transaldolase · 3C', info: { n: 'Transaldolase', r: 'Sedoheptulose 7-P (7C) + G3P (3C) ⇄ Erythrose 4-P (4C) + Fructose 6-P (6C).', loc: 'Cytosol', p: 'Transaldolase moves 3 carbons.' } },
    tk2: { x: 832, y: 580, t: 'enz', l: 'Transketolase · 2C', info: { n: 'Transketolase (2nd reaction)', r: 'Xylulose 5-P (5C) + Erythrose 4-P (4C) ⇄ Fructose 6-P (6C) + Glyceraldehyde 3-P (3C).', loc: 'Cytosol' } },
    ...row('r1', 458, [X5P, R5P, G3P, S7P]),
    ...row('r2', 538, [S7P, G3P, E4P, F6P]),
    ...row('r3', 618, [X5P, E4P, F6P, G3P]),

    n1: { x: 85, y: 155, t: 'cof', l: 'NADP⁺ → NADPH', info: { r: 'First NADPH of the oxidative phase (G6PD).', e: '+1 NADPH' } },
    h2o: { x: 85, y: 305, t: 'cof', l: '+ H₂O', info: { r: 'Hydrolysis of the lactone ring.' } },
    n2: { x: 85, y: 445, t: 'cof', l: 'NADP⁺ → NADPH', info: { r: 'Second NADPH (6-phosphogluconate DH).', e: '+1 NADPH → 2 NADPH per G6P' } },
    co2: { x: 85, y: 480, t: 'cof', l: 'CO₂ released', info: { r: 'Oxidative decarboxylation converts the 6C sugar to 5C ribulose 5-P.', e: '1 CO₂ per G6P' } },
    nadphR: { x: 380, y: 100, t: 'reg', l: 'NADPH ⊣ (product)', info: { n: 'NADPH (product inhibition)', r: 'High NADPH inhibits G6PD.', reg: 'Feedback/product inhibition of the rate-limiting enzyme', p: 'When NADPH is consumed (e.g. FA synthesis), G6PD speeds up.' } },
  },
  edges: [
    { id: 'e1', f: 'g6p', to: 'pgl' },
    { id: 'e2', f: 'pgl', to: 'pg' },
    { id: 'e3', f: 'pg', to: 'ru5p' },
    { id: 'e4', f: 'ru5p', to: 'r5p' },
    { id: 'e5', f: 'ru5p', to: 'x5p' },
    { id: 'e6', f: 'r5p', to: 'nuc' },
    { id: 'e7', f: 'tkTop', to: 'glys', m0: 0 },
    { id: 'inh', f: 'nadphR', to: 'g6pd', k: 'inh' },
  ],
  view({ nadph, fate }) {
    const v = { blocked: [], dim: [], st: {}, regOn: [], readout: [] };
    const ox = [
      { t: 'G6PD (RL): 1st NADPH', c: 'G6P + NADP⁺ → 6-phosphogluconolactone + <b>NADPH</b> via <b>glucose 6-phosphate dehydrogenase</b>, the rate-limiting enzyme.', n: ['g6p', 'g6pd', 'pgl', 'n1'], e: ['e1'] },
      { t: 'Gluconolactonase opens the lactone', c: '6-Phosphogluconolactone + H₂O → 6-phosphogluconate + H⁺.', n: ['pgl', 'gl', 'pg', 'h2o'], e: ['e2'] },
      { t: '6-Phosphogluconate DH: 2nd NADPH + CO₂', c: '6-Phosphogluconate + NADP⁺ → <b>ribulose 5-P</b> + <b>NADPH</b> + <b>CO₂</b>. The irreversible oxidative phase ends at <b>ribulose 5-P</b> (not xylulose 5-P) with <b>2 NADPH</b> (not NADH).', n: ['pg', 'pgd', 'ru5p', 'n2', 'co2'], e: ['e3'] },
    ];
    const nuc = [
      { t: 'Isomerase → ribose 5-P', c: 'Ribulose 5-P → <b>ribose 5-P</b> via isomerase.', n: ['ru5p', 'iso', 'r5p'], e: ['e4'] },
      { t: 'Ribose 5-P → nucleotides', c: 'Ribose 5-P is used to synthesize nucleotides, coenzymes (NAD, FAD, CoA), RNA and DNA.', n: ['r5p', 'nuc'], e: ['e6'] },
    ];
    const gly = [
      { t: 'Isomerase + epimerase split the pool', c: 'Ribulose 5-P → <b>ribose 5-P</b> (isomerase) and <b>xylulose 5-P</b> (epimerase).', n: ['ru5p', 'iso', 'epi', 'r5p', 'x5p'], e: ['e4', 'e5'] },
      { t: 'Transketolase moves 2C', c: 'X5P (5C) + R5P (5C) ⇄ <b>G3P (3C)</b> + S7P (7C).', n: ['tk1', ...R1], e: [] },
      { t: 'Transaldolase moves 3C', c: 'S7P (7C) + G3P (3C) ⇄ E4P (4C) + <b>F6P (6C)</b>.', n: ['ta', ...R2], e: [] },
      { t: 'Transketolase moves 2C again', c: 'X5P (5C) + E4P (4C) ⇄ <b>F6P (6C)</b> + <b>G3P (3C)</b>.', n: ['tk2', ...R3], e: [] },
      { t: 'F6P + G3P re-enter glycolysis', c: 'Overall: <b>3 G6P → 6 NADPH + 3 CO₂ → 2 fructose 6-P + 1 glyceraldehyde 3-P</b>.', n: ['glys', 'sumNote'], e: ['e7'] },
    ];
    if (nadph === 'high') {
      v.steps = [{ t: 'High NADPH shuts G6PD off', c: '<b>NADPH</b> is the product of G6PD and inhibits it. With NADPH plentiful, the irreversible oxidative phase stops; flux resumes when NADPH is consumed (e.g. by fatty acid synthesis).', n: ['nadphR', 'g6pd', 'g6p'], e: ['inh'] }];
      v.blocked = ['e1', 'e2', 'e3'];
      v.st.g6pd = 'off';
      v.badge = { g6pd: '✕ NADPH' };
      v.chain = [['↑ NADPH (plentiful)', 'hor'], ['Product inhibition', 'p'], ['G6PD ✕ NADPH', 'off'], ['Oxidative phase stops', 'off'], ['Resumes when NADPH is used', 'res']];
      v.regOn = ['nadphR'];
      v.readout = [['G6PD', 'INHIBITED by NADPH', 'off'], ['NADPH output', 'stopped', 'off']];
      v.note = 'Product inhibition: the rate-limiting enzyme <b>G6PD</b> is inhibited by high <b>NADPH</b>.';
    } else {
      v.steps = [...ox, ...(fate === 'nuc' ? nuc : gly)];
      v.st.g6pd = 'on';
      v.dim.push('inh');
      v.chain = [['↓ NADPH (being used)', 'hor'], ['G6PD relieved', 'on'], ['2 NADPH + 1 CO₂ per G6P', 'on'], [fate === 'nuc' ? 'Isomerase → Ribose 5-P → nucleotides' : 'TK 2C / TA 3C → F6P + G3P → glycolysis', 'res']];
      v.readout = [['G6PD', 'ACTIVE', 'on'], ['Yield', '2 NADPH + 1 CO₂ per G6P', 'info'], ['Fate', fate === 'nuc' ? 'Ribose 5-P → nucleotides' : 'F6P + G3P → glycolysis', 'info']];
      v.note = fate === 'nuc'
        ? 'Nucleotide synthesis: ribulose 5-P is isomerized to <b>ribose 5-P</b> for nucleotides, coenzymes, RNA and DNA.'
        : 'Glycolysis fate: the reversible non-oxidative phase reshuffles carbons (transketolase 2C, transaldolase 3C) into <b>fructose 6-P</b> and <b>glyceraldehyde 3-P</b>.';
    }
    if (fate === 'nuc') v.dim.push('e5', 'x5p', 'epi', 'e7', 'tk1', 'ta', 'tk2', ...R1, ...R2, ...R3, 'glys');
    else v.dim.push('e6', 'nuc');
    v.regOn = nadph === 'high' ? ['nadphR'] : [];
    return v;
  },
};
