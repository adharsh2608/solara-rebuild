import v1 from './assets/views/01-front-pair.jpg';
import v2 from './assets/views/02-front-angle-pair.jpg';
import v3 from './assets/views/03-front-angle-single.jpg';
import v4 from './assets/views/04-side-pair.jpg';
import v5 from './assets/views/05-rear-angle.jpg';
import v6 from './assets/views/06-rear-pair.jpg';
import frontViews from './assets/gallery/front-views.jpg';
import rearPair from './assets/gallery/rear-pair.jpg';
import rearAngle from './assets/gallery/rear-angle.jpg';

// Site copy, written to the Cinexphere Brand Design Guidelines v1.0:
// - service names and order exactly as listed in "Areas of Expertise"
// - tagline and commitment line used verbatim
// - tone: expert but plain, confident not loud, "we" and "you", no
//   exclamation marks, no "best ever" claims, no specs we can't verify.

export const brand = {
  name: 'Cinexphere',
  tagline: 'DESIGNED FOR SOUND. BUILT FOR LISTENING.',
  commitment: 'To deliver exceptional sound, professional service and lasting customer satisfaction.',
};

export const product = { name: 'Bookshelf speaker pair', fullName: 'Two-way bookshelf speakers' };

// Product photos in walk-around order: the viewers step through these when
// you drag, use the arrow keys, or press the rotate buttons.
export const productViews = [
  { src: v1, label: 'Front', alt: 'Pair of wood-finish bookshelf speakers, front view.' },
  { src: v2, label: 'Front three-quarter', alt: 'Pair of wood-finish speakers from a front three-quarter angle.' },
  { src: v3, label: 'Single cabinet', alt: 'Single wood-finish speaker from a front three-quarter angle.' },
  { src: v4, label: 'Side', alt: 'Two wood-finish speaker cabinets seen from the side.' },
  { src: v5, label: 'Rear three-quarter', alt: 'Rear of two wood-finish speakers at an angle, showing terminal plates.' },
  { src: v6, label: 'Rear', alt: 'Rear of two wood-finish speakers showing terminal plates and binding posts.' },
];

export const commerce = {
  currency: 'INR',
  locale: 'en-IN', // ₹ symbol and Indian digit grouping (₹1,00,000)
  price: 429, // PLACEHOLDER: set the real MRP per pair (in rupees) before publishing ("Honest Business").
  priceLabel: 'MRP',
  taxNote: 'Incl. of all taxes',
  unit: 'per pair',
  maxPerFinish: 9,
  availability: 'Prices, inclusions and timelines are confirmed in your written quote',
};

// Each chapter selects which product photo the pinned hero shows.
// Headlines use the Display style (caps); eyebrows are short labels.
export const chapters = [
  {
    id: 'sound', label: 'Sound', eyebrow: 'Cinexphere', word: 'SOUND',
    headline: 'DESIGNED FOR SOUND.',
    body: 'We design, supply, install and support premium two-channel and home theatre systems.',
    labels: ['Two-channel stereo', 'Home theatre'],
    view: 0,
  },
  {
    id: 'stereo', label: 'Stereo', eyebrow: 'Two-Channel Stereo Systems', word: 'STEREO',
    headline: 'BUILT FOR LISTENING.',
    body: 'High-fidelity stereo for dedicated music listening, matched to your room.',
    labels: ['Two-way design', 'Bookshelf size'],
    view: 1,
  },
  {
    id: 'products', label: 'Products', eyebrow: 'Audio Equipment Sales', word: 'GENUINE',
    headline: 'GENUINE PRODUCTS. REAL SPECS.',
    body: 'We supply genuine, authorised audio and AV products, and tell you why each one suits your room.',
    labels: ['Authorised', 'Clearly priced'],
    view: 2,
  },
  {
    id: 'installation', label: 'Installation', eyebrow: 'Professional Installation', word: 'INSTALL',
    headline: 'NEAT. TESTED. DOCUMENTED.',
    body: 'Our own team installs, tests and documents every system we supply.',
    labels: ['Tidy wiring', 'In-room testing'],
    view: 4,
  },
  {
    id: 'support', label: 'Support', eyebrow: 'Service & After-Sales Support', word: 'SUPPORT',
    headline: 'HERE AFTER THE INSTALL.',
    body: 'Calibration, servicing and ongoing support. We follow up once your system is in.',
    labels: ['Calibration', 'Servicing'],
    view: 5,
  },
];

// "Areas of Expertise": exact names, exact order.
export const promise = {
  eyebrow: 'Areas of expertise',
  punchline: 'WHAT WE DO.',
  statement: 'Cinexphere designs, supplies, installs and supports premium two-channel and home theatre systems.',
  benefits: [
    { title: 'Two-Channel Stereo Systems', body: 'High-fidelity stereo for dedicated music listening.' },
    { title: 'Home Theatre Systems', body: 'Multi-channel cinema sound and picture for the home.' },
    { title: 'Audio Equipment Sales', body: 'Genuine, authorised audio and AV products.' },
    { title: 'Professional Installation', body: 'Neat, tested, documented installation work.' },
    { title: 'Audio & Home Theatre Consultancy', body: 'Expert advice matched to the room, budget and use.' },
    { title: 'System Design & Upgrades', body: 'New system plans and upgrades to existing setups.' },
    { title: 'Service & After-Sales Support', body: 'Calibration, servicing and ongoing support.' },
  ].map((b, i) => ({ ...b, metric: String(i + 1).padStart(2, '0') })),
};

// The seven company guidelines, with "in practice" written to the customer.
export const pillars = {
  eyebrow: 'How we work',
  headline: 'Knowledgeable, calm and honest.',
  body: 'Seven commitments shape every conversation, quote and installation.',
  items: [
    { title: 'Customer First', body: 'We understand your needs and recommend the right solutions.', proof: 'We ask about your room, music and budget before naming products.' },
    { title: 'Quality & Performance', body: 'We focus on genuine products and exceptional sound quality.', proof: 'We name genuine brands and real specs.' },
    { title: 'Honest Business', body: 'We are open about pricing, product details and commitments.', proof: 'Every quote shows clear prices, inclusions and timelines.' },
    { title: 'Professional Service', body: 'Quality installation, neat workmanship and reliable support.', proof: 'We leave tidy installs and state response times plainly.' },
    { title: 'Technical Excellence', body: 'Knowledgeable consultancy and properly matched systems.', proof: 'We explain why a system suits your room, in plain words.' },
    { title: 'Customer Satisfaction', body: 'Lasting relationships built on trust and dependable service.', proof: 'We follow up after installation and ask for your feedback.' },
    { title: 'Business Integrity', body: 'Professionalism, financial discipline and ethical practice.', proof: 'We keep promises in writing and make no exaggerated claims.' },
  ],
};

// Swatches are UI-only. Only Cherry appears in the photos; the other finishes
// are PLACEHOLDERS — confirm what you can actually supply.
export const finishes = [
  { id: 'cherry', name: 'Cherry', swatch: '#8c3d1f', description: 'Cherry wood cabinet with black driver baffles. This is the finish in every photo.' },
  { id: 'piano-black', name: 'Piano Black', swatch: '#141416', description: 'Gloss black cabinet. Ask us for photos of this finish before you decide.' },
  { id: 'walnut', name: 'Walnut', swatch: '#5b3b27', description: 'Darker walnut cabinet. Ask us for photos of this finish before you decide.' },
];

// Only facts visible on the cabinets and rear plates, plus our services.
export const specs = {
  eyebrow: 'Specifications',
  headline: 'The details, explained simply.',
  body: 'What the cabinets tell us, and what it means for your room.',
  note: 'Specifications shown are read from the cabinets and rear plates. Ask us for the full manufacturer data sheet.',
  groups: [
    { title: 'Design', items: [['Type', 'Two-way bookshelf loudspeaker'], ['Drivers', 'Tweeter and mid/bass driver'], ['Cabinet', 'Wood cabinet, cherry finish shown']] },
    { title: 'Connections', items: [['Impedance', '4 Ω (rear plate)'], ['Terminals', 'One pair of binding posts per speaker'], ['Placement', 'Shelf or stand']] },
    { title: 'Our service', items: [['Installation', 'Professional installation available'], ['Calibration', 'In-room setup and calibration'], ['Support', 'Service & after-sales support']] },
  ],
};

export const qualities = {
  eyebrow: 'In every detail',
  headline: 'Seen from every side.',
  body: 'Real photographs of the cabinets, front and rear.',
  gallery: [
    { title: 'Front baffles', caption: 'Tweeter above, mid/bass driver below, set in a wood cabinet.', src: frontViews,
      alt: 'Four views of a pair of wood-finish bookshelf speakers with tweeter and woofer drivers.' },
    { title: 'Rear panels', caption: 'Terminal plates with binding posts and the rating plate.', src: rearPair,
      alt: 'Rear of two wood-finish speakers showing terminal plates and binding posts.' },
    { title: 'Cabinet profile', caption: 'A compact footprint for a shelf or a pair of stands.', src: rearAngle,
      alt: 'Angled rear view of two wood-finish speakers on a green backdrop.' },
  ],
  // Thumbnail used for bag lines.
  thumb: rearAngle,
  items: [
    { title: 'Matched to the room', body: 'Expert advice matched to the room, budget and use.', support: 'Audio & Home Theatre Consultancy' },
    { title: 'Installed by our own team', body: 'Neat, tested, documented installation work.', support: 'Professional Installation' },
    { title: 'Supported after the install', body: 'Calibration, servicing and ongoing support.', support: 'Service & After-Sales Support' },
  ],
};

export const subscribe = {
  eyebrow: 'Listening sessions',
  headline: 'Book a Listening Session',
  body: 'Hear a system before you decide. Choose stereo or home theatre, pick a time that suits you, and tell us a little about your room.',
};
