export type Vec3 = [number, number, number];

export interface PlanetData {
  id: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  position: Vec3;
  radius: number;
  palette: { deep: string; glow: string; band: string };
  ring?: boolean;
  seed: number;
  count: number;
}

export const UNIVERSE_CENTER: Vec3 = [0, 0, -42];

export const PLANETS: PlanetData[] = [
  {
    id: 'interfaces',
    code: 'P-01',
    name: 'Interfaces',
    tagline: 'Écrans qui répondent',
    description: "Des interfaces qui se comportent comme des objets physiques : inertie, profondeur, retour immédiat. Chaque geste a un poids.",
    position: [-8.2, 1.4, -43],
    radius: 1.55,
    palette: { deep: '#03081c', glow: '#3d7dff', band: '#1b3a8f' },
    ring: true,
    seed: 2.1,
    count: 7,
  },
  {
    id: 'generative',
    code: 'P-02',
    name: 'Generative',
    tagline: 'Formes écrites par du code',
    description: "Des systèmes qui dessinent seuls à partir de règles simples. Aucun rendu n'est identique au précédent.",
    position: [-3, -2.3, -37],
    radius: 1.05,
    palette: { deep: '#0b0620', glow: '#8b6bff', band: '#3a2480' },
    seed: 7.4,
    count: 5,
  },
  {
    id: 'motion',
    code: 'P-03',
    name: 'Motion',
    tagline: 'Le temps comme matière',
    description: "Chorégraphies de caméra, transitions, rythme. Le mouvement raconte avant le texte.",
    position: [3.6, 2.4, -48],
    radius: 2.1,
    palette: { deep: '#040814', glow: '#6fa0ff', band: '#22407a' },
    seed: 4.8,
    count: 9,
  },
  {
    id: 'sound',
    code: 'P-04',
    name: 'Sound',
    tagline: "L'espace qui s'écoute",
    description: "Son spatialisé et visualisations réactives : la musique déplace la lumière, la lumière déplace la musique.",
    position: [8.6, -1.1, -40],
    radius: 1.25,
    palette: { deep: '#07061a', glow: '#a48bff', band: '#2b2470' },
    ring: true,
    seed: 9.9,
    count: 4,
  },
  {
    id: 'research',
    code: 'P-05',
    name: 'Research',
    tagline: 'Le laboratoire',
    description: "WebGPU, rendu temps réel, outils internes. Là où les prototypes deviennent des méthodes.",
    position: [1.2, -0.4, -55],
    radius: 0.85,
    palette: { deep: '#020611', glow: '#d6e2ff', band: '#2a3550' },
    seed: 13.3,
    count: 3,
  },
];

export type TechShape = 'icosa' | 'blob' | 'atom' | 'cube' | 'knot' | 'octa';

export interface TechData {
  id: string;
  code: string;
  name: string;
  role: string;
  shape: TechShape;
}

export const TECH_CENTER: Vec3 = [0, 0, -85];

export const TECHS: TechData[] = [
  { id: 'three', code: 'T-01', name: 'Three.js', role: 'Scènes, caméras, géométries', shape: 'icosa' },
  { id: 'glsl', code: 'T-02', name: 'GLSL', role: 'Shaders sur mesure : planètes, lumière, hologrammes', shape: 'blob' },
  { id: 'react', code: 'T-03', name: 'React · R3F', role: 'La scène écrite en composants', shape: 'atom' },
  { id: 'ts', code: 'T-04', name: 'TypeScript', role: "Contrats typés entre la 3D et l'interface", shape: 'cube' },
  { id: 'gsap', code: 'T-05', name: 'GSAP · ScrollTrigger', role: 'Caméra, texte et transitions au scroll', shape: 'knot' },
  { id: 'lenis', code: 'T-06', name: 'Lenis', role: 'Défilement inertiel, base de la chorégraphie', shape: 'octa' },
];

export type ProjectShape = 'slab' | 'prism' | 'tower' | 'gate';

export interface ProjectData {
  id: string;
  code: string;
  name: string;
  year: string;
  stack: string;
  status: string;
  description: string;
  position: Vec3;
  rotationY: number;
  shape: ProjectShape;
}

export const EXPERIMENTS_CENTER: Vec3 = [0, 0, -130];

export const PROJECTS: ProjectData[] = [
  {
    id: 'aurora',
    code: 'E-01',
    name: 'Aurora Field',
    year: '2026',
    stack: 'WebGL · GLSL · Web Audio',
    status: 'En ligne',
    description: "Un champ de 400 000 particules qui réagit au son ambiant du visiteur. Les fréquences basses plient la lumière, les aigus la dispersent.",
    position: [-6.6, 0, -128],
    rotationY: 0.38,
    shape: 'slab',
  },
  {
    id: 'signal',
    code: 'E-02',
    name: 'Signal / Noise',
    year: '2025',
    stack: 'Canvas · Typographie variable',
    status: 'Prototype',
    description: "Une typographie qui se dégrade et se reconstruit selon la vitesse du curseur. Lire devient un geste.",
    position: [-2.2, 0, -131.5],
    rotationY: 0.12,
    shape: 'prism',
  },
  {
    id: 'gravity',
    code: 'E-03',
    name: 'Gravity Wells',
    year: '2025',
    stack: 'WebGPU · Compute shaders',
    status: 'Recherche',
    description: "Une simulation gravitationnelle calculée sur le GPU. On place des masses, les orbites se dessinent en temps réel.",
    position: [2.2, 0, -131.5],
    rotationY: -0.12,
    shape: 'tower',
  },
  {
    id: 'prism',
    code: 'E-04',
    name: 'Prism Archive',
    year: '2024',
    stack: 'Three.js · Instancing',
    status: 'En ligne',
    description: "1 200 images d'archive disposées dans un prisme navigable. Chaque face est une décennie.",
    position: [6.6, 0, -128],
    rotationY: -0.38,
    shape: 'gate',
  },
];

export const CONTACT_CENTER: Vec3 = [0, 0, -176];

/** Set this to a form endpoint (Formspree, your API…) to send real messages. */
export const CONTACT_ENDPOINT = '';
export const CONTACT_EMAIL = 'signal@nexus.studio';
