import frontViews from './assets/gallery/front-views.jpg';
import rearPair from './assets/gallery/rear-pair.jpg';
import rearAngle from './assets/gallery/rear-angle.jpg';

// Site content. Structure mirrors the theme object recovered from the original
// bundle (brand / product / commerce / heroStory / sections / ...). Replace the
// copy and brand freely — every section renders from this file.

export const brand = { name: 'SOLARA', tagline: 'Sound with presence.' };

export const product = { name: 'HALO S1', fullName: 'SOLARA HALO S1', category: 'Portable spatial speaker' };

export const commerce = {
  currency: 'USD',
  price: 429,
  maxPerFinish: 9,
  availability: 'Founders batch reservation opens after acoustic validation',
};

// Each chapter also carries the 3D pose used by the scroll-driven hero.
// pos/rot are model-space offsets; scale multiplies the base model scale.
export const chapters = [
  {
    id: 'identity', label: 'Identity', eyebrow: 'SOLARA HALO S1', word: 'SOLARA',
    headline: 'SOUND THAT HOLDS THE ROOM.',
    body: 'A portable spatial speaker tuned for wide projection and daily movement.',
    labels: ['360° field target', 'Carry form'],
    pose: { pos: [1.45, -0.1, 0], rot: [0.12, -0.55, -0.06], scale: 1.0 },
    accent: '#8e5cff',
  },
  {
    id: 'form', label: 'Form', eyebrow: 'FORM', word: 'FORM',
    headline: 'WRAPPED AROUND AIR.',
    body: 'A continuous mesh shell lets the cabinet project outward without reading like a box.',
    labels: ['Mesh shell', 'Port geometry'],
    pose: { pos: [1.35, -0.05, 0], rot: [0.05, -1.25, 0.0], scale: 1.05 },
    accent: '#8e5cff',
  },
  {
    id: 'material', label: 'Material', eyebrow: 'CONTROL', word: 'CONTROL',
    headline: 'TACTILE BY DESIGN.',
    body: 'A raised alloy crown gives volume, play, and pairing a physical anchor.',
    labels: ['Alloy crown', 'Haptic click'],
    pose: { pos: [1.4, -0.15, 0], rot: [0.32, 0.0, 0.0], scale: 1.0 },
    accent: '#b79a73',
  },
  {
    id: 'performance', label: 'Performance', eyebrow: 'ENDURANCE', word: 'ENDURANCE',
    headline: 'BUILT FOR THE SECOND ROOM.',
    body: 'Sealed ports, a grippy base, and battery-first packaging keep sound stable.',
    labels: ['18-hour target', 'Weather-ready'],
    pose: { pos: [1.3, 0.0, 0], rot: [-0.3, 0.35, -0.3], scale: 1.12 },
    accent: '#b79a73',
  },
  {
    id: 'signature', label: 'Signature', eyebrow: 'SIGNATURE', word: 'HALO S1',
    headline: 'HALO S1. CARRIED SOUND.',
    body: 'A speaker launch story that makes acoustics visible without lifestyle props.',
    labels: ['Founders batch', 'SOLARA lab'],
    pose: { pos: [1.3, -0.1, 0], rot: [0.15, -0.35, 0.12], scale: 1.08 },
    accent: '#e7e2d8',
  },
];

export const promise = {
  eyebrow: 'Portable spatial speaker',
  punchline: 'WIDE. TACTILE. SEALED.',
  statement: 'Wide projection, tactile control, and refined sealing in one compact speaker body.',
  benefits: [
    { metric: '360 field target', title: 'Wide listening field', body: 'Dual opposing drivers and guided vents spread sound evenly across a small room.' },
    { metric: 'Dual radiator path', title: 'Controlled low end', body: 'A tuned radiator path keeps bass present without smearing vocals.' },
    { metric: '18-hour target', title: 'All-day battery', body: 'The battery package prioritizes consistent output through the session.' },
    { metric: 'IP67 target', title: 'Weather-ready shell', body: 'Sealed controls, mesh drainage, and a silicone base support outdoor use.' },
  ],
};

export const pillars = {
  eyebrow: 'Acoustic engineering',
  headline: 'The shell, controls, and sealing carry the sound.',
  body: 'Each pillar connects physical design to daily listening.',
  items: [
    { title: 'Acoustic shell', body: 'The mesh, cabinet volume, and radiator path are treated as one tuned enclosure.', proof: 'Sound quality starts with the body.' },
    { title: 'Physical control', body: 'A raised crown and simple control plane make common actions immediate.', proof: 'You should not need a screen to adjust the room.' },
    { title: 'Portable sealing', body: 'The base, port lips, and button seals are planned around water and dust.', proof: 'Durability without turning the object into a toolbox.' },
  ],
};

// Colours drive both the UI swatch and the procedural 3D materials.
export const finishes = [
  {
    id: 'graphite-mesh', name: 'Graphite Mesh', swatch: '#101318',
    description: 'Dark woven grille, graphite body, black silicone base, and violet signal accents.',
    colors: { mesh: '#24282d', cap: '#1d2025', base: '#0d0f12', crown: '#b0704a', led: '#3cff6a', crownMetal: 0.9, crownRough: 0.38 },
  },
  {
    id: 'mist-alloy', name: 'Mist Alloy', swatch: '#eadcc6',
    description: 'Warm beige mesh, soft alloy crown, and a grounded graphite base.',
    colors: { mesh: '#d8ccb6', cap: '#d3c4ab', base: '#c0b096', crown: '#c4a37a', led: '#3cff6a', crownMetal: 0.75, crownRough: 0.35 },
  },
  {
    id: 'copper-signal', name: 'Copper Signal', swatch: '#b79a73',
    description: 'Warm alloy mesh, grounded graphite base, and a muted signal detail.',
    colors: { mesh: '#9a6a50', cap: '#a8775a', base: '#1a1b1e', crown: '#d8b48a', led: '#ffb36a', crownMetal: 0.95, crownRough: 0.3 },
  },
];

export const specs = {
  eyebrow: 'Specifications',
  headline: 'The details.\nWithout the noise.',
  body: 'Explore the acoustic design, power system and physical construction.',
  note: 'Lab specification targets. Performance and sealing remain subject to validation before reservations open.',
  groups: [
    { title: 'Acoustics', items: [['Driver layout', 'Dual full-range opposing drivers'], ['Bass path', 'Dual passive radiator concept'], ['Projection', '360-degree room field target']] },
    { title: 'Power', items: [['Battery', '18-hour mixed-use target'], ['Charging', 'USB-C fast-charge dock compatible'], ['Output', 'Stable through low battery']] },
    { title: 'Body', items: [['Shell', 'Woven acoustic mesh'], ['Sealing', 'IP67 target'], ['Base', 'Soft-grip silicone']] },
  ],
};

export const qualities = {
  eyebrow: 'In every detail',
  headline: 'Made to belong.\nBuilt to move.',
  body: 'From the tactile control plane to the grounded base, each detail has a purpose.',
  // Photos live in src/assets/gallery (imported so Vite fingerprints them).
  gallery: [
    { title: 'Control face', caption: 'The control plane remains readable and tactile.', src: frontViews,
      alt: 'Four views of a pair of wood-finish bookshelf speakers with tweeter and woofer drivers.' },
    { title: 'Cabinet profile', caption: 'The complete shell, controls, and grounded base stay visible.', src: rearPair,
      alt: 'Rear of two wood-finish speakers showing terminal plates and binding posts.' },
    { title: 'Room-field stance', caption: 'A diagonal stance echoes the hero projection plan.', src: rearAngle,
      alt: 'Angled rear view of two wood-finish speakers on a green backdrop.' },
  ],
  // Thumbnail used for bag lines.
  thumb: rearAngle,
  items: [
    { title: 'Construction', body: 'A continuous acoustic shell hides grille transitions.', support: 'One body, no visual seams.' },
    { title: 'Carry', body: 'Weighted body and soft grip move cleanly room to room.', support: 'Portable without visual bulk.' },
    { title: 'Resilience', body: 'Sealed controls and drainage mesh handle daily use.', support: 'Refined daily protection.' },
  ],
};

export const subscribe = {
  eyebrow: 'Updates',
  headline: 'Join the acoustic launch briefing.',
  body: 'Receive founders timing, tuning notes, and validation updates.',
  disclosure: 'Try the sign-up preview. Your email is not saved or sent, and no subscription is created.',
};
