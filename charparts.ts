// Cut-out character parts (flat-cartoon look): every body part is painted ONCE into its own Canvas2D
// texture (cached by key) and mounted on an alpha-tested plane by rig.tsx. Units are metres; canvas drawings use a
// y-DOWN frame whose origin is the part's pivot (anchor).
import * as THREE from 'three';
export const INK = '#241726';

// ---------- skeleton (metres, adult, before Look.scale) ----------
export const SK = {
  T: 0.18, S: 0.18, FH: 0.035,          // FACES: thigh, shin, ankle height - legs ~0.8 head heights (RC 0.6-0.9; was 0.30/0.29 = 1.3-1.6)
  HX: 0.06,                             // hip half spacing (front view; narrower body)
  NECK: 0.49, HC: 0.205,                // neck pivot above hips, head centre above neck
  SX: 0.135, SY: 0.375,                 // shoulder (front view) relative to hips (arms hug the narrower body)
  UA: 0.215, FA: 0.2,                   // upper arm, forearm (hands hang at the hip line, not the knees)
  RX: 0.258, RY: 0.252,                 // FACES: head radii - white ball, h:w ~0.96 after SHAPES (RC 0.9-1.05)
  TOP: 0.56, BOT: 0.075,                // body top above hips / bottom below hips
};
/** FACES: leg length removed vs the old rig (m) - in-car seats and props that sat on the old hip height move up/down by this */
export const LEG_DROP = 0.23;
/** ENGINE v1.1: props sized to the short-legged cast. Shopping cart scale (handle 1.0 m -> 0.65 m, just above the hips; heads stay above the basket) */
export const CART_K = 0.65;
/** FACES: every head is an unlit near-white ball (RC #fcf7f4, luma 0.97-1.0); Look.skin is kept for big bare arms only */
export const FACE = '#fdf9f6';
const OUT = 0.0135;                     // main outline width (m) ~2.8% of head width (reference 2.5-3.2%)
const INK_DX = 0.005, INK_DY = 0.007;   // SHAPE: brush weight - ink is heavier on the lower/back edge (offset ink under the fill)
const LIMB = '#3a2a2c';                 // stick limbs (reference: dark sticks + ball hands)
const LIMB_INK = 0.0105;                // limb/hand/foot outline (was 9 mm)

export type Who = 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop'
  | 'nurse' | 'teacher' | 'banker' | 'oldman' | 'paperboy' | 'mechanic' | 'baker'   // + 7 added for the free kit (20 total)
  | 'tracker' | 'driver' | 'smoker' | 'barefoot' | 'officer' | 'officer2' | 'guard'   // GULF cast (Saudi desert story)
  | 'mascot' | 'measurer' | 'artist' | 'builder' | 'lighter' | 'director' | 'inspector' | 'judge';   // STAFF cast (the studio tutorial; mascot = channel host)
export type View = 'front' | 'side' | 'back';
type HairStyle = 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave';
type HatKind = 'fedora' | 'cloche' | 'cap' | 'boater';
type Outfit = 'suit' | 'vest' | 'overalls' | 'dress' | 'kid' | 'thobe' | 'uniform' | 'tee' | 'shirt';   // STAFF: tee = T-shirt + trousers, shirt = collared shirt
/** GULF headwear (drawn by hatTex + wearBackTex). camera.ts sizes the head box from `hat ?? wear` (HAT_TOP / HAT_W keyed by these names). */
export type Wear = 'shemagh' | 'ghutra' | 'kufi' | 'beret' | 'peaked' | 'beanie';
/** STAFF: a different piece of head wear drawn in place of `wear`. `wear` stays the nearest known kind = the size class camera.ts uses for the
 *  head box, so no camera change is needed: slouch (beanie: slouchy knit, ribbed cuff, hair lock), artist (beret: big flop + stalk, no badge),
 *  hardhat (peaked: builder's helmet), ballcap / backcap (beanie: baseball cap worn forward / backwards) */
export type WearK = 'slouch' | 'artist' | 'hardhat' | 'ballcap' | 'backcap';
/** feet: shoe = wedge shoe (default), sandal = bare foot on a leather sole, tread = shoe with a thick zig-zag sole, bare = bare feet,
 *  sneaker = round trainer on a thick white sole (`sole` colour) */
export type FootK = 'shoe' | 'sandal' | 'tread' | 'bare' | 'sneaker';
export type Look = {
  skin: string; hair: string; hairStyle: HairStyle; hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; apron?: boolean; dots?: string; lace?: boolean;
  glasses?: boolean; mustache?: boolean; bigArms?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
  // ---- GULF additions (all optional, old characters unchanged) ----
  wear?: Wear; wearCol?: string; wearCol2?: string; igal?: boolean;   // wearCol = cloth / cap colour, wearCol2 = check / band / visor colour
  beard?: 'full' | 'stubble' | 'goatee'; stache?: 'thin';                        // full = jaw band + goatee, stubble = grey jaw shading
  feet?: FootK; sole?: string;                                         // sole = tread sole colour
  jacket?: string; cuff?: string; belt?: string; badge?: string;       // work jacket over the thobe, sleeve cuffs, uniform belt / badge
  expr?: Expr;                                                         // default expression when PersonP.expr is not given
  // ---- STAFF additions (all optional) ----
  wearK?: WearK; headset?: string; shades?: boolean; pencil?: boolean; // head-wear variant, headset over the cap, sunglasses pushed up, pencil behind the ear
  hatCheck?: string;                                                   // check pattern colour on a `hat: 'cap'` (flat cap)
  beardCol?: string;                                                   // beard colour (default near-black); beard 'goatee' = chin tuft only
  sleeve?: string;                                                     // short T-shirt sleeve on the upper arm (bigArms: rolled sleeve colour)
  vest?: string; scarf?: string; toolbelt?: boolean; tape?: boolean;   // open vest over a shirt / tee, scarf, builder's tool belt, gaffer-tape roll on the belt
  coat?: string; coatK?: 'lab' | 'bisht'; trim?: string;               // long open coat over a thobe: lab coat or bisht (trim = its gold edge)
  apronCol?: string; paint?: boolean; tapeM?: boolean;                 // thobe apron colour + paint stains (needs apron), measuring tape round the neck
};
// 1930s Oklahoma cast, palette kept to the set's oranges / teals / creams
export const LOOKS: Record<Who, Look> = {
  goldman: {skin: '#f7e4d2', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', shoe: '#4a2418'},
  man: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'overalls', main: '#ece0c6', second: '#4f7fa0', accent: '#f2b234', bigArms: true, mustache: true, wide: 1.18, shoe: '#3a2620'},
  grandma: {skin: '#f8e9dc', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true, glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman: {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#7a3b22'},
  shopper: {skin: '#f7e4d2', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#d0532f', hatBand: '#f2b234', outfit: 'dress', main: '#5b7fb5', second: '#f4ead6', accent: '#2c3449', dots: '#e9dcc0', shoe: '#2a1d1a'},
  shopper2: {skin: '#dcae8c', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#d0532f', outfit: 'suit', main: '#a8443a', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3a48', mustache: true, shoe: '#2a1d1a'},
  kid: {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#2f6f73', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#7a3b22', scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee: {skin: '#f4dcc6', hair: '#b8b4b0', hairStyle: 'part', hat: 'fedora', hatCol: '#8a6a48', hatBand: '#3a2a1e', outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#b2391f', pants: '#4a3a2c', glasses: true, mustache: true, shoe: '#2a1d1a'},
  preacher: {skin: '#f2d4b8', hair: '#2a2024', hairStyle: 'part', hat: 'fedora', hatCol: '#26242c', hatBand: '#4a4650', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'part', hat: 'fedora', hatCol: '#c89a5a', hatBand: '#6a3a1e', outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a5a7a', mustache: true, wide: 1.1, shoe: '#5a3a22'},
  cop: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', pants: '#26324e', mustache: true, shoe: '#16161c'},
  // ---- 7 more for the free kit ----
  nurse: {skin: '#f8e6d6', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#f8f4ea', hatBand: '#3f9a8c', outfit: 'dress', main: '#f4f1ea', second: '#3f9a8c', accent: '#3f9a8c', shoe: '#f4f1ea'},
  teacher: {skin: '#f6e0cc', hair: '#5a3a26', hairStyle: 'bun', outfit: 'dress', main: '#e0a040', second: '#f4ead6', accent: '#7a3b22', glasses: true, shoe: '#4a2418'},
  banker: {skin: '#f0d8c2', hair: '#2a2024', hairStyle: 'slick', hat: 'fedora', hatCol: '#1e1e26', hatBand: '#6a6a78', outfit: 'suit', main: '#4a4a58', second: '#f8f4ea', accent: '#b2391f', pants: '#3a3a46', mustache: true, shoe: '#16161c'},
  oldman: {skin: '#f4dcc6', hair: '#e6e2dc', hairStyle: 'part', hat: 'cap', hatCol: '#6b5240', outfit: 'vest', main: '#8a6a48', second: '#efe2c8', accent: '#2f6f73', pants: '#5a4a3a', glasses: true, scale: 0.96, shoe: '#3a2620'},
  paperboy: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'kid', hat: 'cap', hatCol: '#b2391f', outfit: 'kid', main: '#e8d8b8', second: '#5a5866', accent: '#b2391f', scale: 0.7, headK: 1.1, shoe: '#2a1d1a'},
  mechanic: {skin: '#e8c4a4', hair: '#3a2a22', hairStyle: 'part', hat: 'cap', hatCol: '#2a5f9a', outfit: 'overalls', main: '#d8d0c0', second: '#2a5f9a', accent: '#d0532f', bigArms: true, wide: 1.12, shoe: '#2a1d1a'},
  baker: {skin: '#f8e6d6', hair: '#c89a5a', hairStyle: 'wave', outfit: 'dress', main: '#d0607a', second: '#fbf3e0', accent: '#8a3a5a', apron: true, dots: '#fbf3e0', shoe: '#7a3b22'},
  // ---- GULF cast (Saudi desert story): thobes, head cloths, police ----
  tracker: {skin: '#f2d6bd', hair: '#1e1a1c', hairStyle: 'part', outfit: 'thobe', main: '#f2efe8', second: '#ddd6c8', accent: '#8a6a48', wear: 'shemagh', wearCol: '#f8f5f0', wearCol2: '#c8343a', igal: true,
    beard: 'full', mustache: true, feet: 'sandal', shoe: '#8a5530', cuff: '#faf8f3', expr: 'stern'},
  driver: {skin: '#f2d6bd', hair: '#1e1a1c', hairStyle: 'part', outfit: 'thobe', main: '#f6f4f0', second: '#dedad2', accent: '#5a5866', wear: 'ghutra', wearCol: '#fbfaf8', igal: true,
    feet: 'shoe', shoe: '#2a1d1a', cuff: '#fdfcfa', scale: 0.97},
  smoker: {skin: '#f2d6bd', hair: '#1c1618', hairStyle: 'part', outfit: 'thobe', main: '#bfb39c', second: '#9d917c', accent: '#5a4a3a', beard: 'stubble',
    feet: 'tread', shoe: '#3a2c26', sole: '#ece2cc', cuff: '#cfc4ae'},
  barefoot: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', outfit: 'thobe', main: '#ede6d6', second: '#cfc5b1', accent: '#5a4a3a', wear: 'kufi', wearCol: '#f8f6f0', stache: 'thin',
    feet: 'bare', cuff: '#f4efe3', scale: 0.98},
  officer: {skin: '#f0d0b2', hair: '#1e1a1c', hairStyle: 'part', outfit: 'uniform', main: '#a89e6c', second: '#8e8558', accent: '#d8b040', pants: '#6a6544', wear: 'peaked', wearCol: '#5f5c3c', wearCol2: '#1c1a1e',
    belt: '#1e1a1c', badge: '#e2b844', mustache: true, shoe: '#16161c'},
  officer2: {skin: '#f0d0b2', hair: '#1e1a1c', hairStyle: 'part', outfit: 'uniform', main: '#7f8d79', second: '#687763', accent: '#d8b040', pants: '#4f5a4c', wear: 'beret', wearCol: '#2b3f31', wearCol2: '#1c1a1e',
    belt: '#1e1a1c', badge: '#e2b844', shoe: '#16161c'},
  guard: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', outfit: 'thobe', main: '#e4dbc6', second: '#c9bea6', accent: '#5a4a3a', jacket: '#4b5a39', wear: 'beanie', wearCol: '#7c3434',
    mustache: true, shoe: '#3a2e26', cuff: '#4b5a39', wide: 1.12, expr: 'sleepy'},
  // ---- STAFF cast (the studio tutorial). mascot = the channel's host: red beanie + white tee is reserved for him ----
  mascot: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', outfit: 'tee', main: '#ffffff', second: '#e6e2dc', accent: '#b8322a', pants: '#34343d', sleeve: '#ffffff',
    wear: 'beanie', wearK: 'slouch', wearCol: '#b8322a', feet: 'sneaker', shoe: '#b8322a', sole: '#f7f5f1', headK: 1.05, expr: 'cheeky'},
  measurer: {skin: '#f2d6bd', hair: '#1e1a1c', hairStyle: 'part', outfit: 'thobe', main: '#cfdde8', second: '#b3c4d3', accent: '#5a5866', coat: '#fbfbf9', coatK: 'lab', tapeM: true,
    glasses: true, pencil: true, feet: 'shoe', shoe: '#2a1d1a', cuff: '#fbfbf9', scale: 0.98},
  artist: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', outfit: 'thobe', main: '#f1ede4', second: '#d9d2c4', accent: '#5a4a3a', apron: true, apronCol: '#d9c49c', paint: true,
    wear: 'beret', wearK: 'artist', wearCol: '#28252e', beard: 'goatee', feet: 'sandal', shoe: '#8a5530', cuff: '#f1ede4', expr: 'happy'},
  builder: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', outfit: 'shirt', main: '#4f7aa3', second: '#3d6287', accent: '#e8b830', pants: '#7d6b4a', sleeve: '#4f7aa3', bigArms: true,
    toolbelt: true, wear: 'peaked', wearK: 'hardhat', wearCol: '#f2c12e', mustache: true, feet: 'tread', shoe: '#6a4a2e', sole: '#2e2624', wide: 1.16},
  lighter: {skin: '#f2d6bd', hair: '#1e1a1c', hairStyle: 'part', outfit: 'tee', main: '#2b2b32', second: '#3c3c45', accent: '#9a9aa2', pants: '#5e5c48', sleeve: '#2b2b32', belt: '#1a181c', tape: true,
    wear: 'beanie', wearK: 'ballcap', wearCol: '#2f8a8f', wearCol2: '#246b70', headset: '#1e1b20', feet: 'tread', shoe: '#2b2b32', sole: '#e9e5dd'},
  director: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', outfit: 'shirt', main: '#f3ede2', second: '#d9d1c2', accent: '#e8902c', pants: '#2c2c34', vest: '#4a3f37', scarf: '#e8902c',
    wear: 'beanie', wearK: 'backcap', wearCol: '#3a5f8f', wearCol2: '#2c4a72', shades: true, stache: 'thin', feet: 'shoe', shoe: '#1a1618', expr: 'proud'},
  inspector: {skin: '#f2d6bd', hair: '#2a2024', hairStyle: 'part', outfit: 'thobe', main: '#a3a3ab', second: '#88888f', accent: '#5a5866', hat: 'cap', hatCol: '#9a8262', hatCheck: '#4e3e2c',
    mustache: true, feet: 'shoe', shoe: '#2a1d1a', cuff: '#b0b0b7', scale: 0.98, expr: 'squint'},
  judge: {skin: '#f2d6bd', hair: '#c4bfc8', hairStyle: 'part', outfit: 'thobe', main: '#f8f6f2', second: '#e2ded6', accent: '#d4a83a', wear: 'ghutra', wearCol: '#fbfaf8', igal: true,
    coat: '#1f1b22', coatK: 'bisht', trim: '#d9ac3c', beard: 'full', beardCol: '#c4bfc8', mustache: true, glasses: true, feet: 'sandal', shoe: '#5a3a24', cuff: '#1f1b22', scale: 0.97, wide: 1.12, expr: 'stern'},
};

// ---------- SHAPE language per character (see review_shape/SHAPE_GUIDE.md) ----------
/** head: w/h = width/height factor, jaw = widening toward the chin (+) or egg-narrowing (-), sq = superellipse exponent (2 = ellipse,
 *  >2 = squarer jaw), sk = shear (head leans, asymmetry). body: lean = top shift (front view), belly = front bulge (side view).
 *  hat: tilt (rad, front view; + = clockwise on screen). */
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number};
export const SHAPES: Record<Who, Shape> = {   // FACES: all heads are balls now (h:w 0.95-1.0, sq 2.0-2.45, widest at the cheeks)
  goldman:    {w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1},       // dumpling, proud
  woman:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},  // round egg, pert cloche
  man:        {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},     // squarish ball, strong
  grandma:    {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},    // soft pear
  youngman:   {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},     // ball, rakish boater
  youngwoman: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // round egg
  shopper:    {w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16},   // round
  shopper2:   {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},  // squarish
  kid:        {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22},      // round, cap askew
  magee:      {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},   // ball, inventor
  preacher:   {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0},     // narrowest ball, stiff
  rancher:    {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},    // wide square jaw
  cop:        {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},         // square jaw, upright
  nurse:      {w: 1.0, h: 0.98, jaw: -0.03, sq: 2.05, sk: 0.02, lean: 0.0, tilt: 0.08},
  teacher:    {w: 1.01, h: 0.98, jaw: 0.04, sq: 2.1, sk: -0.02, lean: -0.012, tilt: 0.0},
  banker:     {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.35, sk: 0.02, lean: -0.02, tilt: 0.06},
  oldman:     {w: 1.02, h: 0.96, jaw: 0.1, sq: 2.15, sk: -0.03, lean: 0.03, tilt: -0.1},
  paperboy:   {w: 1.02, h: 0.97, jaw: 0.02, sq: 2.0, sk: -0.03, lean: 0.0, tilt: 0.2},
  mechanic:   {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.01, tilt: -0.12},
  baker:      {w: 1.02, h: 0.97, jaw: 0.06, sq: 2.05, sk: 0.03, lean: 0.016, tilt: 0.0},
  // GULF cast: neighbours in the line-up never share a head family. tilt = igal / cap tilt (cloths themselves stay level)
  tracker:    {w: 0.98, h: 1.0, jaw: -0.03, sq: 2.25, sk: 0.03, lean: 0.03, tilt: 0.07},     // long bean, leans toward the ground he reads
  driver:     {w: 1.02, h: 0.97, jaw: 0.03, sq: 2.05, sk: -0.025, lean: -0.012, tilt: -0.05}, // round, young
  smoker:     {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.025, lean: 0.016, tilt: 0.0},    // square jaw
  barefoot:   {w: 0.99, h: 0.99, jaw: -0.07, sq: 2.0, sk: -0.03, lean: -0.012, tilt: -0.13},  // egg, kufi askew
  officer:    {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},         // square jaw, stiff (symmetric = police)
  officer2:   {w: 1.03, h: 0.97, jaw: 0.09, sq: 2.2, sk: 0.02, lean: 0.0, tilt: 0.0},        // dumpling, beret flops to his left
  guard:      {w: 1.04, h: 0.96, jaw: 0.14, sq: 2.1, sk: -0.03, lean: 0.03, tilt: -0.12},    // soft pear, slumped, beanie askew
  // STAFF cast (line-up order tracker, artist, measurer, builder, mascot, lighter, director, inspector, judge: neighbours never share a family)
  mascot:     {w: 1.02, h: 0.99, jaw: 0.0, sq: 2.0, sk: 0.02, lean: -0.012, tilt: -0.07},    // round ball, young; beanie tipped up over the cocked brow
  measurer:   {w: 0.98, h: 1.0, jaw: -0.07, sq: 2.1, sk: -0.015, lean: 0.0, tilt: 0.0},      // narrow egg, upright and precise
  artist:     {w: 1.04, h: 0.96, jaw: 0.12, sq: 2.1, sk: 0.03, lean: 0.02, tilt: -0.14},     // dumpling, beret flops to his right
  builder:    {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.0, lean: 0.0, tilt: 0.05},       // square jaw, sturdy
  lighter:    {w: 1.0, h: 0.99, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.012, tilt: -0.08}, // egg
  director:   {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: 0.03, lean: -0.022, tilt: 0.12},   // squarish, leans back (confident)
  inspector:  {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.025, lean: 0.03, tilt: 0.07},     // long narrow bean, leans in to peer
  judge:      {w: 1.03, h: 0.96, jaw: 0.12, sq: 2.15, sk: -0.02, lean: -0.006, tilt: 0.0},   // soft pear, dignified upright
};
type Pt = [number, number];
/** filled brush stroke along a quadratic curve p0-c-p1 with width w0 -> wm (middle) -> w1 (pointed or blunt ends) */
function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;   // LINEWEIGHT: peak at 42 % (heavier start), long taper to the tip
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
/** brush-weight outline: the ink shape shifted down/back, painted UNDER the fill -> heavier lower edge, lighter top edge */
function inkUnder(g: G, path: () => void, k = 1) { g.save(); g.translate(INK_DX * k * 0.5, INK_DY * k * 0.5); rawInk++; g.beginPath(); path(); g.lineWidth = OUT * 0.6; g.strokeStyle = INK; g.stroke(); rawInk--; g.fillStyle = INK; g.fill(); g.restore(); }
function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
/** head silhouette: superellipse with jaw widening, shear and (side view) a forward chin */
function headPts(who: Who, view: View, rx: number, ry: number): Pt[] {
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 72, sk = view === 'back' ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);   // y down: +1 = chin
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === 'side') x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);   // chin forward, skull back
    out.push([x, y]);
  }
  return out;
}
/** body silhouette ("sack"): elliptical shoulders (us), profile through the widest point, rounded or sharp hem corners (ub) */
type Sack = {t: number; m: number; my: number; b: number; us: number; ub: number; hem: number; lean: number; fr: number; bk: number};
function sackPts(top: number, bot: number, S: Sack): Pt[] {
  const N = 48, h = bot - top, side = (sgn: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w: number;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);                            // circular corner radii
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));     // shoulder rounding
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));   // hem corner rounding
      w = Math.max(0, w);
      const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
      w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;                                       // front belly / flatter back
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem: Pt[] = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}


// ---------- LINEWEIGHT: variable-width ink (see SHAPE_GUIDE "Line weight") ----------
// Every Canvas2D stroke() on a part texture is intercepted: the current path (recorded by patched path methods) is re-drawn as a filled
// ribbon whose width varies along the path. Closed outlines: heavy on the lower/left (shadow) side, thin on the upper/right (light) side,
// slow hand-drawn wobble, offset slightly outward. Open thin lines: tapered to points at both ends, belly toward the start.
let rawInk = 0;                                   // >0: strokes are used as geometry (limb sticks, ink grow) -> pass through untouched
const LIGHT: Pt = [0.5, -0.866];                  // direction TOWARDS the light (screen, y down): upper right
type SubP = {pts: Pt[]; closed: boolean};
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022); const n = pts.length; if (n < 3) return;
  // arc length, tangents (window +-2), orientation
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));     // thin interior lines vary less than silhouettes
  const Lh: Pt[] = [], Rh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)], b = pts[idx(i + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;                                // outward (closed) / left (open)
    let w: number, off = 0;
    if (closed) {
      const facing = nx * LIGHT[0] + ny * LIGHT[1];                     // +1 = faces the light
      let f = 1 - 0.46 * facing + (ny > 0.75 ? 0.12 : 0);               // 0.54 (lit top-right) .. 1.58 (shadow bottom-left)
      f = 1 + (f - 1) * str;
      const u = s[i];
      f *= 1 + 0.09 * Math.sin(6.283 * u / 0.31 + ph) + 0.05 * Math.sin(6.283 * u / 0.117 + 2 * ph);
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)); f *= 1 - 0.14 * Math.min(1, turn / 1.2);   // sharp corners slim down
      w = lw * 1.08 * Math.max(0.52, f); off = 0.14 * w;
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));  // pointed ends, belly near the start
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!rawInk) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number; const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();       // thick open lines are geometry (straps, belts, handles)
    const snap = subs.slice(); rawInk++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    rawInk--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

// ---------- texture cache ----------
type G = CanvasRenderingContext2D;
export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  const hit = cache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const inkS = (g: G, w = OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillInk = (g: G, col: string, w = OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
const SHADE = '#cfc3d6';                     // multiply colour of the single cel band (cool lilac, like the set's toon ramp)
/** single cel band: multiply the crescent that is inside `path` but outside `path` shifted by (dx, dy) */
function celBand(g: G, path: () => void, dx: number, dy: number, col = SHADE) {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
let rs = 1; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

// ---------- primitive shapes (limbs, hands, feet): ink layer = same shapes grown by the outline width ----------
/** c circle, k stick, e ellipse, t TAPERED stick [x0,y0,x1,y1,w0,w1] (round caps), p polygon (round joins) */
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function prims(g: G, ps: Prim[], col: string, grow: number) {
  rawInk++; try { primsRaw(g, ps, col, grow); } finally { rawInk--; }
}
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 900) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012;
  return {
    ink: mk(key + ':ink', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => { prims(g, ps, INK, inkW * 0.58); g.save(); g.translate(-inkW * 0.38, inkW * 0.6); prims(g, ps, INK, inkW * 0.6); g.restore(); }),   // LINEWEIGHT: upper-right 0.58 inkW, lower-left ~1.1 inkW

    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
export type InkFill = ReturnType<typeof primTex>;
/** GULF: like primTex (ink layer = the grown silhouette `ps`) but the fill is painted by `paint` (several colours + small details) */
function primTex2(key: string, ps: Prim[], inkW: number, box: [number, number, number, number], paint: (g: G) => void, ppm = 900): InkFill {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012, W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad;
  return {
    ink: mk(key + ':ink', W, H, -x0 + pad, -y0 + pad, ppm, (g) => { prims(g, ps, INK, inkW * 0.58); g.save(); g.translate(-inkW * 0.38, inkW * 0.6); prims(g, ps, INK, inkW * 0.6); g.restore(); }),
    fill: mk(key + ':fill', W, H, -x0 + pad, -y0 + pad, ppm, (g) => { rawInk++; try { paint(g); } finally { rawInk--; } }),
  };
}

/** a limb segment hanging DOWN from its pivot (length len). kinds: arm / leg / bigU (strong upper arm) / bigF */
// SHAPE: limbs taper toward the extremity (thigh 32->28 mm, shin 28->23, upper arm 27->23, forearm 23->19); widths match at the joints
const LIMB_W: Record<string, [number, number]> = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062]};
export function limbTex(kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF', len: number, skin = '#f2d6bd', cuff?: string): InkFill {
  const [w, w1] = LIMB_W[kind];
  const col = kind === 'bigU' || kind === 'bigF' ? skin : LIMB;
  const ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}];
  if (cuff && kind === 'fore') {   // GULF: thobe / jacket sleeve cuff at the wrist end of the stick forearm (one flared band, own colour)
    const cp: Prim = {t: [0, len - 0.05, 0, len - 0.004, w1 + 0.014, w1 + 0.022]};
    return primTex2(`limb:fore:${len.toFixed(3)}:cuff:${cuff}`, [...ps, cp], LIMB_INK, [-w - 0.02, -w / 2, w + 0.06, len + w / 2], (g) => {
      prims(g, ps, col, 0); prims(g, [cp], cuff, 0);
      g.beginPath(); g.moveTo(-(w1 + 0.014) / 2, len - 0.05); g.lineTo((w1 + 0.014) / 2, len - 0.05); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke();
    });
  }
  if (cuff && kind === 'arm') {   // STAFF: short T-shirt sleeve over the shoulder end of the stick upper arm (flared stub, hem line)
    const sp: Prim = {p: [[-0.03, -0.012], [0.03, -0.012], [0.037, 0.088], [-0.035, 0.094]]};
    return primTex2(`limb:arm:${len.toFixed(3)}:sleeve:${cuff}${cuff === '#ffffff' ? ':white' : ''}`, [...ps, sp], LIMB_INK, [-0.05, -0.03, 0.05, len + w / 2], (g) => {
      prims(g, ps, col, 0); prims(g, [sp], cuff, 0);
      g.save(); g.beginPath(); poly(g, sp.p!); g.clip(); g.fillStyle = 'rgba(80,70,110,.13)'; g.fillRect(0.012, -0.02, 0.04, 0.12); g.restore();   // cel side
      g.beginPath(); g.moveTo(-0.035, 0.08); g.lineTo(0.036, 0.075); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
    });
  }
  if (kind === 'bigU') ps.push({e: [0.012, len * 0.45, 0.058, 0.08, 0]});   // biceps bulge
  const t = primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2]);
  if (kind === 'bigU') { // rolled sleeve over the shoulder end (drawn into the fill layer); STAFF: colour = cuff (Look.sleeve), default cream
    const sc = cuff ?? '#ece0c6', k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve${cuff ? ':' + cuff : ''}`;
    const f = t.fill; t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g) => {
      prims(g, ps, col, 0);
      g.save(); g.beginPath(); g.rect(-0.08, -0.07, 0.17, 0.13); g.clip(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.lineWidth = w + 0.004; g.strokeStyle = sc; g.stroke();
      g.beginPath(); g.moveTo(-w / 2 - 0.004, 0.055); g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); g.restore();
    });
  }
  return t;
}
export type HandK = 'fist' | 'open' | 'point' | 'thumb' | 'flat';
export function handTex(kind: HandK, big = false, skin = '#f2d6bd'): InkFill {
  const r = big ? 0.048 : 0.03, col = big ? skin : LIMB;
  const ps: Prim[] = [];
  if (kind === 'flat') {   // STAFF: flat palm - a mitten (fingers together, two finger gaps) with the thumb sticking out to the side
    const pf: Prim[] = [{e: [0, 0.036, r * 0.82, r * 1.5, 0]}, {t: [r * 0.35, 0.006, r * 1.3, 0.026, r * 0.58, r * 0.44]}];
    return primTex2(`hand:flat:${big}:${col}`, pf, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06], (g) => {
      prims(g, pf, col, 0);
      for (const x of [-r * 0.3, r * 0.14]) { g.beginPath(); g.moveTo(x, 0.036 + r * 0.25); g.lineTo(x * 0.9, 0.036 + r * 1.32); g.lineWidth = 0.0032; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke(); }
    });
  }
  if (kind === 'fist') ps.push({c: [0, 0.008, r]});
  if (kind === 'open') ps.push({e: [0, 0.018, r * 1.05, r * 1.3, 0]}, {e: [r * 0.95, 0.0, r * 0.38, r * 0.62, -0.7]});
  if (kind === 'point') ps.push({c: [0, 0.006, r]}, {k: [0, 0.01, 0, r + 0.05, r * 0.5]});
  if (kind === 'thumb') ps.push({c: [0, 0.008, r * 1.05]}, {k: [0, 0, 0, r + 0.035, r * 0.75]});
  return primTex(`hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
}
/** shoe at the ankle; side view points to +x. SHAPE: a wedge - square heel, tapered toe that tips up (was an ellipse) */
export function footTex(view: View, col: string, small = false, kind: FootK = 'shoe', sole = '#ece2cc'): InkFill {
  if (kind !== 'shoe') return footTex2(view, col, kind, sole);
  if (view === 'back') view = 'front';
  const k = small ? 0.8 : 1;
  const ps: Prim[] = view === 'side'
    ? [{p: [[-0.03 * k, -0.002], [0.025 * k, -0.006], [0.07 * k, 0.004], [0.098 * k, 0.012 * k], [0.09 * k, 0.03 * k], [-0.026 * k, 0.03 * k], [-0.034 * k, 0.02 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}]
    : [{p: [[-0.024 * k, -0.002], [0.024 * k, -0.002], [0.044 * k, 0.026 * k], [0.03 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.044 * k, 0.026 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}];
  return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
}
const ANKLE: Prim = {t: [0, -0.01, 0, 0.006, 0.025, 0.025]};
/** zig-zag polyline from x0 with n segments of dx, alternating y0 / y0 + a */
function zigzag(g: G, x0: number, dx: number, n: number, y0: number, a: number, w: number, col = INK) {
  g.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + i * dx, y = y0 + (i % 2 ? a : 0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'miter'; g.stroke(); g.lineJoin = 'round';
}
/** GULF feet (view-aware: back = heel). sandal = white bare foot on a leather sole with an instep strap; tread = shoe on a thick light
 *  sole with a serrated bottom edge and a zig-zag line (the print that identifies the smoker); bare = white bare foot with toes. */
function footTex2(view: View, col: string, kind: FootK, sole: string): InkFill {
  const key = `foot3:${kind}:${view}:${col}:${sole}`, box: [number, number, number, number] = [-0.08, -0.03, 0.11, 0.05];
  const clipTo = (g: G, pts: Pt[], draw: () => void) => { g.save(); g.beginPath(); poly(g, pts); g.clip(); draw(); g.restore(); };
  const line = (g: G, a: Pt, b: Pt, w = 0.003) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
  if (kind === 'tread') {
    let S: Pt[];
    if (view === 'side') { const teeth: Pt[] = []; for (let i = 0; i <= 10; i++) teeth.push([0.104 - i * 0.0142, i % 2 ? 0.0335 : 0.0372]);
      S = [[-0.03, -0.002], [0.025, -0.006], [0.07, 0.004], [0.1, 0.013], [0.107, 0.024], ...teeth, [-0.04, 0.03], [-0.039, 0.016]]; }
    else { const hw = view === 'back' ? 0.04 : 0.048, teeth: Pt[] = []; for (let i = 0; i <= 8; i++) teeth.push([hw - i * (2 * hw / 8), i % 2 ? 0.0335 : 0.0372]);
      S = [[-0.024, -0.002], [0.024, -0.002], [hw - 0.003, 0.02], ...teeth, [-hw + 0.003, 0.02]]; }
    return primTex2(key, [{p: S}, ANKLE], LIMB_INK, box, (g) => {
      prims(g, [{p: S}, ANKLE], col, 0);
      clipTo(g, S, () => {
        g.fillStyle = sole; g.fillRect(-0.06, 0.019, 0.2, 0.03);
        line(g, [-0.06, 0.019], [0.13, 0.019], 0.0042);
        zigzag(g, -0.046, view === 'side' ? 0.0098 : 0.0092, view === 'side' ? 16 : 10, 0.0225, 0.0075, 0.0036);
        if (view !== 'back') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.004; g.beginPath(); g.moveTo(view === 'side' ? 0.02 : -0.012, 0.0); g.lineTo(view === 'side' ? 0.05 : 0.012, 0.004); g.stroke(); }
      });
    });
  }
  if (kind === 'sneaker') {   // STAFF: round trainer - coloured upper, thick white sole, white toe cap, lace ticks
    const S: Pt[] = view === 'side' ? [[-0.032, -0.006], [0.018, -0.009], [0.058, 0.002], [0.092, 0.012], [0.108, 0.025], [0.104, 0.039], [-0.04, 0.039], [-0.044, 0.02]]
      : view === 'front' ? [[-0.025, -0.006], [0.025, -0.006], [0.044, 0.014], [0.048, 0.039], [-0.048, 0.039], [-0.044, 0.014]]
      : [[-0.025, -0.006], [0.025, -0.006], [0.036, 0.016], [0.036, 0.039], [-0.036, 0.039], [-0.036, 0.016]];
    return primTex2(key, [{p: S}, ANKLE], LIMB_INK, box, (g) => {
      prims(g, [{p: S}], col, 0);
      clipTo(g, S, () => {
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-0.06, -0.02, view === 'side' ? 0.07 : 0.05, 0.04);   // light side of the upper
        g.fillStyle = sole; g.fillRect(-0.06, 0.0255, 0.2, 0.03); line(g, [-0.06, 0.0255], [0.13, 0.0255], 0.0036);
        if (view === 'side') { g.beginPath(); g.moveTo(0.074, 0.0255); g.quadraticCurveTo(0.08, 0.004, 0.108, 0.012); g.lineTo(0.12, 0.03); g.closePath(); g.fillStyle = sole; g.fill(); g.lineWidth = 0.003; g.strokeStyle = INK; g.stroke();
          for (const x of [0.03, 0.045]) line(g, [x, -0.004 + (x - 0.03) * 0.25], [x + 0.008, 0.008 + (x - 0.03) * 0.25], 0.004);
          g.beginPath(); g.moveTo(-0.03, 0.016); g.quadraticCurveTo(0.01, 0.006, 0.05, 0.018); g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
        else if (view === 'front') { g.beginPath(); ell(g, 0, 0.026, 0.03, 0.013); g.fillStyle = sole; g.fill(); g.lineWidth = 0.003; g.strokeStyle = INK; g.stroke();
          for (const y of [0.0, 0.008]) { g.beginPath(); g.moveTo(-0.012, y); g.lineTo(0.012, y + 0.002); g.lineWidth = 0.0045; g.strokeStyle = '#fbfaf7'; g.stroke(); } }
        else { g.fillStyle = sole; g.fillRect(-0.008, -0.006, 0.016, 0.026); line(g, [-0.008, -0.006], [-0.008, 0.024], 0.0028); line(g, [0.008, -0.006], [0.008, 0.024], 0.0028); }
      });
      prims(g, [ANKLE], LIMB, 0);
    });
  }
  const bare = kind === 'bare', bot = bare ? 0.034 : 0.029;
  let F: Pt[], SO: Pt[] | null = null, toes: Prim[] = [];
  if (view === 'side') {
    F = [[-0.026, -0.006], [0.012, -0.002], [0.05, 0.009], [0.082, 0.016], [0.097, 0.023], [0.097, bot], [-0.032, bot], [-0.036, 0.016]];
    if (bare) toes = [{c: [0.091, 0.029, 0.0065]}];
    else SO = [[-0.04, 0.027], [0.104, 0.027], [0.105, 0.036], [-0.041, 0.036]];
  } else if (view === 'front') {
    F = [[-0.02, -0.004], [0.02, -0.004], [0.036, 0.02], [0.034, bot], [-0.034, bot], [-0.036, 0.02]];
    toes = ([[-0.027, 0.0055], [-0.0135, 0.006], [0.0, 0.0062], [0.0135, 0.0065], [0.0275, 0.0078]] as Pt[]).map(([x, r]) => ({c: [x, bot - 0.002, r] as [number, number, number]}));
    if (!bare) SO = [[-0.043, 0.027], [0.043, 0.027], [0.045, 0.036], [-0.045, 0.036]];
  } else {
    F = [[-0.02, -0.004], [0.02, -0.004], [0.029, 0.018], [0.025, bot], [-0.025, bot], [-0.029, 0.018]];
    if (!bare) SO = [[-0.032, 0.027], [0.032, 0.027], [0.033, 0.036], [-0.033, 0.036]];
  }
  const sil: Prim[] = [{p: F}, ...toes, ...(SO ? [{p: SO}] : []), ANKLE];
  return primTex2(key, sil, LIMB_INK, box, (g) => {
    prims(g, [{p: F}, ...toes], FACE, 0);
    // toe gaps / toe tick, arch
    if (view === 'front') for (const x of [-0.02, -0.0068, 0.0068, 0.02]) line(g, [x, bot - 0.009], [x, bot + 0.002], 0.0028);
    if (view === 'side') { line(g, [0.084, bot - 0.009], [0.087, bot - 0.002], 0.0028); g.beginPath(); g.moveTo(0.0, bot - 0.004); g.quadraticCurveTo(0.03, bot - 0.012, 0.06, bot - 0.004); g.lineWidth = 0.0025; g.strokeStyle = 'rgba(36,23,38,.35)'; g.stroke(); }
    if (SO) {
      prims(g, [{p: SO}], col, 0); line(g, [-0.05, 0.027], [0.11, 0.027], 0.003);
      // instep strap (side: a slanted band; front: across the foot)
      if (view === 'side') { const st: Pt[] = [[0.006, -0.004], [0.03, 0.002], [0.05, 0.027], [0.024, 0.027]]; g.beginPath(); poly(g, st); g.fillStyle = col; g.fill(); g.lineWidth = 0.003; g.strokeStyle = INK; g.stroke(); }
      else if (view === 'front') clipTo(g, F, () => { g.fillStyle = col; g.fillRect(-0.05, 0.004, 0.1, 0.011); line(g, [-0.05, 0.004], [0.05, 0.004]); line(g, [-0.05, 0.015], [0.05, 0.015]); });
    }
    prims(g, [ANKLE], LIMB, 0);
  });
}
/** the 2D sole outline (heel at the top, toe down; asymmetric inner arch) shared by soleTex and printTex */
const SOLE: Pt[] = [[0, 0], [0.016, 0.004], [0.022, 0.018], [0.021, 0.036], [0.017, 0.056], [0.022, 0.078], [0.029, 0.098], [0.029, 0.116], [0.022, 0.13], [0.008, 0.137],
  [-0.006, 0.137], [-0.02, 0.13], [-0.028, 0.114], [-0.027, 0.094], [-0.02, 0.072], [-0.017, 0.054], [-0.02, 0.034], [-0.022, 0.016], [-0.016, 0.004]];
/** GULF: the UNDERSIDE of a foot / shoe as a card (anchor = heel end, toe pointing down). The rig shows it when PersonP.sole lifts a heel. */
export function soleTex(kind: FootK, col: string, sole = '#ece2cc'): InkFill {
  const fc = kind === 'tread' || kind === 'sneaker' ? sole : kind === 'bare' ? FACE : kind === 'sandal' ? col : '#2a2224';
  const toes: Prim[] = kind === 'bare' ? ([[-0.019, 0.13, 0.0058], [-0.009, 0.136, 0.0062], [0.001, 0.139, 0.0066], [0.011, 0.138, 0.007], [0.022, 0.133, 0.0088]] as [number, number, number][]).map((c) => ({c})) : [];
  const S: Prim[] = [{p: kind === 'bare' ? SOLE.map(([x, y]) => [x, Math.min(y, 0.126)] as Pt) : SOLE}, ...toes];
  return primTex2(`sole:${kind}:${col}:${sole}`, S, LIMB_INK, [-0.04, -0.01, 0.04, 0.15], (g) => {
    prims(g, S, fc, 0);
    g.save(); g.beginPath(); poly(g, SOLE); g.clip();
    if (kind === 'tread') { for (const y0 of [0.01, 0.026, 0.064, 0.08, 0.096, 0.112]) zigzag(g, -0.036, 0.0072, 10, y0, 0.0065, 0.0036);
      g.beginPath(); g.moveTo(-0.04, 0.046); g.quadraticCurveTo(0, 0.052, 0.04, 0.046); g.lineWidth = 0.0045; g.strokeStyle = INK; g.stroke(); }
    else if (kind === 'shoe') { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-0.04, 0, 0.08, 0.046); g.beginPath(); g.moveTo(-0.04, 0.046); g.lineTo(0.04, 0.046); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); }
    else if (kind === 'bare') { g.fillStyle = '#ebe7ee'; g.beginPath(); g.ellipse(-0.012, 0.07, 0.008, 0.024, 0, 0, 7); g.fill(); }
    else { g.fillStyle = 'rgba(36,23,38,.18)'; g.fillRect(-0.04, 0.0, 0.08, 0.008); }
    g.restore();
  });
}
/** GULF story prop: a FOOTPRINT pressed into sand, for a flat plane on the ground (anchor = print centre, toe toward canvas -y).
 *  kinds: tread (zig-zag shoe - the smoker), bare (heel, ball, five toes - the barefoot man), sandal (smooth flat sole), shoe (sole + heel). */
export function printTex(kind: FootK): PartTex {
  return mk(`print:${kind}`, 0.1, 0.18, 0.05, 0.09, 1000, (g) => {
    rawInk++;
    const P = SOLE.map(([x, y]) => [x, 0.068 - y] as Pt), DARK = '#a07c48', MID = '#b7935e', RIDGE = '#d9c08e';
    const fillP = (pts: Pt[], c: string) => { g.beginPath(); poly(g, pts); g.fillStyle = c; g.fill(); };
    if (kind === 'bare') {
      g.fillStyle = MID; g.beginPath(); g.ellipse(0.0, 0.05, 0.017, 0.02, 0, 0, 7); g.fill();                       // heel
      g.beginPath(); g.moveTo(0.012, 0.045); g.quadraticCurveTo(0.024, 0.0, 0.02, -0.03); g.lineTo(0.008, -0.03); g.quadraticCurveTo(0.008, 0.0, -0.004, 0.04); g.closePath(); g.fill();   // outer edge
      g.beginPath(); g.ellipse(0.002, -0.035, 0.026, 0.017, 0.15, 0, 7); g.fill();                                     // ball
      for (const [x, y, r] of [[0.021, -0.063, 0.0085], [0.008, -0.068, 0.0062], [-0.004, -0.066, 0.0056], [-0.014, -0.061, 0.005], [-0.022, -0.053, 0.0045]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = DARK; g.beginPath(); g.ellipse(0.0, 0.052, 0.01, 0.012, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0.004, -0.036, 0.015, 0.009, 0.15, 0, 7); g.fill();
    } else {
      fillP(P, MID);
      g.save(); g.beginPath(); poly(g, P); g.clip();
      if (kind === 'tread') { for (const y0 of [-0.062, -0.046, -0.03, -0.014, 0.024, 0.04]) zigzag(g, -0.036, 0.0072, 10, y0, 0.0068, 0.0042, RIDGE); g.fillStyle = RIDGE; g.fillRect(-0.04, 0.006, 0.08, 0.007); }
      else if (kind === 'shoe') { g.fillStyle = DARK; g.fillRect(-0.04, 0.022, 0.08, 0.05); g.fillStyle = RIDGE; g.fillRect(-0.04, 0.012, 0.08, 0.008); }
      else { g.fillStyle = DARK; g.beginPath(); g.ellipse(0.0, -0.03, 0.016, 0.022, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-0.002, 0.04, 0.012, 0.018, 0, 0, 7); g.fill(); }
      g.restore();
      g.beginPath(); poly(g, P); g.lineWidth = 0.004; g.strokeStyle = DARK; g.stroke();
    }
    rawInk--;
  });
}

// ---------- body (anchor = hips) ----------
function bean(g: G, wt: number, wb: number, top: number, bot: number, bulge = 1.05) {
  const h = bot - top, rt = Math.min(wt / 2, h * 0.36), rb = Math.min(wb / 2, h * 0.2);
  const mx = (Math.max(wt, wb) / 2) * bulge, my = top + h * 0.55;
  g.moveTo(0, top);
  g.bezierCurveTo(wt * 0.36, top, wt / 2, top + rt * 0.3, wt / 2, top + rt);
  g.bezierCurveTo(mx, my - h * 0.15, mx, my + h * 0.12, wb / 2, bot - rb);
  g.bezierCurveTo(wb / 2, bot - rb * 0.2, wb * 0.32, bot, 0, bot);
  g.bezierCurveTo(-wb * 0.32, bot, -wb / 2, bot - rb * 0.2, -wb / 2, bot - rb);
  g.bezierCurveTo(-mx, my + h * 0.12, -mx, my - h * 0.15, -wt / 2, top + rt);
  g.bezierCurveTo(-wt / 2, top + rt * 0.3, -wt * 0.36, top, 0, top);
  g.closePath();
}
export function bodyDims(L: Look, view: View) {
  const wd = (L.wide ?? 1) * 0.84, dress = L.outfit === 'dress';   // FACES: bodies 16 % narrower -> head ~1.15-1.25x body width
  return view === 'side' ? {wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd} : {wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd};
}
/** SHAPE: one silhouette family per outfit (see SHAPE_GUIDE): suit = trapezoid sack with firm shoulders and squared hem corners,
 *  dress = A-line (narrow rounded shoulders, flared sharp-cornered hem), overalls = broad barrel, vest = long capsule, kid = round pod.
 *  Side view: belly bulges forward, back is flatter. Front view: a small per-character lean (asymmetry). */
export function sackFor(who: Who, view: View): Sack {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), side = view === 'side', ln = view === 'front' ? SHAPES[who].lean : view === 'back' ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
  switch (L.outfit) {
    case 'suit': case 'uniform': return {t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'thobe': {   // GULF: long A-line robe to the ankles - narrow shoulders, fills out over the belly, flares to a sharp-cornered hem
      const t = wt / 2 * 0.84, hb = (side ? 0.37 : 0.47) * (L.wide ?? 1) * 0.84 / 2;
      return {t, m: t + (hb - t) * 0.62, my: 0.45, b: hb, us: 0.15, ub: 0.025, hem: 0.012, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.045 : 0}; }
    case 'dress': return {t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'overalls': return {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: side ? 0.12 : 0, bk};
    case 'vest': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk};
    // STAFF: tee = soft bean (round shoulders, a little belly, rounded hem corners); shirt = firmer box, squared shoulders (work shirt / vest)
    case 'tee': return {t: wt / 2 * 0.97, m: wb / 2 * 1.03, my: 0.56, b: wb / 2 * 0.9, us: 0.27, ub: 0.13, hem: 0.004, lean: ln, fr: side ? 0.11 : 0, bk};
    case 'shirt': return {t: wt / 2 * 1.02, m: wb / 2 * 1.04, my: 0.52, b: wb / 2 * 0.93, us: 0.19, ub: 0.09, hem: 0.004, lean: ln, fr, bk};
    default: return {t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0.0, lean: ln, fr, bk};
  }
}
/** GULF thobe: hem height below the hips (m, before Look.scale) - the shins' last 5 cm and the feet show below it */
export const THOBE_HEM = 0.31;
const THOBE_CUT = 0.09;   // the torso half of the robe ends (un-inked) this far below the hips; the skirt half starts 8 cm above them
/** GULF: lower half of a thobe (hip -> hem). The rig mounts it in the HIP group (does not lean with the torso) and squashes / widens it
 *  when the hips come down (crouch, sitLow) so the hem never goes into the floor. null for every other outfit. */
export function skirtTex(who: Who, view: View, k = 1): PartTex | null {
  if (LOOKS[who].outfit !== 'thobe') return null;
  const q = Math.round(Math.min(1, Math.max(0.3, k)) * 20) / 20;   // squash level (1 = standing), cached in 0.05 steps
  return q >= 1 ? thobeTex(who, view, 'skirt') : tentTex(who, view, q);
}
/** fade (not cut) the part of a texture outside its own range: alpha 0.1 keeps the colour under the edge, so the bilinear fringe at the
 *  alpha-tested boundary is robe-coloured instead of dark (a hard clip left a visible seam line across the robe) */
function fadeOut(g: G, y0: number, y1: number) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.9)'; g.fillRect(-2, y0, 4, y1 - y0); g.restore(); }
/** x of the sack edge (side = +1 right / -1 left) at height y */
function edgeAt(pts: Pt[], y: number, side: number) {
  let best = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue;
    const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x * side > best * side) best = x; }
  return best;
}
/** GULF: the thobe skirt draped over raised knees (crouch / sitLow): same width as the robe at the hips, flaring to a short wide hem
 *  (side view: flares forward over the knees). q = hem height / standing hem height. */
function tentTex(who: Who, view: View, q: number): PartTex {
  const L = LOOKS[who], S = sackFor(who, view), side = view === 'side', pts = sackPts(-SK.TOP, THOBE_HEM, S), wf = 1 - q;
  const y0 = -0.1, y1 = THOBE_HEM * q, xr0 = edgeAt(pts, y0, 1), xl0 = edgeAt(pts, y0, -1), ky = y0 + (y1 - y0) * 0.5;   // ky: knee height
  const bR = side ? S.b * (1 + 0.6 * wf) + 0.03 * wf : S.b * (1 + 0.75 * wf), bL = side ? -S.b * (1 + 0.3 * wf) : -bR;
  const rise = side ? 0 : 0.1 * wf;   // front view: the hem lifts between the spread knees, the feet show under it
  const W = 2 * Math.max(bR, -bL) + 0.2;
  return mk(`tent:${who}:${view}:${q}`, W, 0.6, W / 2, 0.16, 900, (g) => {
    const P = () => {
      g.moveTo(xl0, y0); g.lineTo(xr0, y0);
      g.quadraticCurveTo(bR * 0.96, y0 + 0.012, bR, ky); g.quadraticCurveTo(bR * 1.02, (ky + y1) / 2, bR * (side ? 0.95 : 0.9), y1);   // over the knee, down
      if (side) { g.quadraticCurveTo((bR + bL) / 2, y1 + 0.012, bL, y1); g.quadraticCurveTo(bL * 1.03, y0 + (y1 - y0) * 0.4, xl0, y0); }
      else { g.quadraticCurveTo(0, y1 - 2 * rise, bL * 0.9, y1); g.quadraticCurveTo(bL * 1.02, (ky + y1) / 2, bL, ky); g.quadraticCurveTo(bL * 0.96, y0 + 0.012, xl0, y0); }
      g.closePath(); };
    inkUnder(g, P); g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    if ((L.coat || L.apron) && view !== 'back') {   // STAFF: coat / apron carried over the knees (simplified)
      g.save(); g.beginPath(); P(); g.clip();
      if (L.coat) { const bisht = L.coatK === 'bisht', ch = bisht ? y1 - 0.02 : y0 + (y1 - y0) * 0.5; g.fillStyle = L.coat; g.fillRect(-2, -1, 4, 1 + ch);
        const ox = side ? bR * 0.8 : 0, w0 = side ? 0.05 : bisht ? 0.05 : 0.01, w1 = side ? 0.07 : bisht ? 0.1 : 0.04;
        g.beginPath(); g.moveTo(ox - w0, y0 - 0.02); g.lineTo(ox + w0, y0 - 0.02); g.lineTo(ox + w1, ch); g.lineTo(ox - w1, ch); g.closePath(); g.fillStyle = L.main; g.fill();
        if (bisht) { g.strokeStyle = L.trim ?? '#d9ac3c'; g.lineWidth = 0.008; for (const s of side ? [-1] : [-1, 1]) { g.beginPath(); g.moveTo(ox + s * (w0 + 0.006), y0 - 0.02); g.lineTo(ox + s * (w1 + 0.006), ch); g.stroke(); } }
        g.strokeStyle = INK; g.lineWidth = 0.006; g.beginPath(); g.moveTo(-2, ch); g.lineTo(2, ch); g.stroke(); }
      else if (!side) { g.fillStyle = L.apronCol ?? '#efe4cc'; g.fillRect(-0.15, -1, 0.3, 1 + y1 - 0.03); g.strokeStyle = INK; g.lineWidth = 0.006; g.strokeRect(-0.15, -1, 0.3, 1 + y1 - 0.03); }
      g.restore();
    }
    g.save(); g.beginPath(); P(); g.clip(); g.strokeStyle = 'rgba(36,23,38,.3)'; g.lineWidth = 0.0048;
    if (side) for (const [a, b] of [[0.35, 0.5], [0.7, 0.85]] as Pt[]) { g.beginPath(); g.moveTo(xl0 + (xr0 - xl0) * a, y0 + 0.08); g.lineTo(bL + (bR - bL) * b, y1 - 0.02); g.stroke(); }
    else { g.beginPath(); g.moveTo(bL * 0.8, ky); g.quadraticCurveTo(0, ky + 0.07, bR * 0.8, ky); g.stroke();   // cloth sagging between the knees
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * bR * 0.82, ky + 0.01); g.lineTo(s * bR * 0.72, y1 - 0.015); g.stroke(); } }
    g.restore();
    celBand(g, P, 0.035, -0.02, L.jacket ? SHADE : '#e3dce6');
    g.beginPath(); P(); inkS(g);
    fadeOut(g, -1, -0.04);
  });
}
const strokeP = (g: G, q: Pt[], w: number, col = INK) => { g.beginPath(); g.moveTo(...q[0]); for (const p of q.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
/** STAFF: work apron over a thobe (the artist): narrow bib, wider skirt to above the hem, waist ties, front pocket with brushes, paint stains.
 *  Painted inside the robe's clip (thobeTex), so it never leaves the silhouette. */
function staffApron(g: G, L: Look, view: View, top: number, cx: (y: number) => number) {
  const ac = L.apronCol ?? '#efe4cc', side = view === 'side', back = view === 'back', AH = 0.215, WY = -0.1;
  if (back) {   // crossed straps + bow at the waist
    for (const s of [-1, 1]) { strokeP(g, [[s * 0.1, top], [-s * 0.09, WY]], 0.022); strokeP(g, [[s * 0.1, top], [-s * 0.09, WY]], 0.013, ac); }
    strokeP(g, [[-0.5, WY], [0.5, WY]], 0.024); strokeP(g, [[-0.5, WY], [0.5, WY]], 0.015, ac);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, WY); g.lineTo(s * 0.022, WY + 0.075); g.lineTo(s * 0.04, WY + 0.07); g.closePath(); fillInk(g, ac, 0.005); g.beginPath(); g.ellipse(s * 0.032, WY - 0.004, 0.032, 0.017, s * 0.35, 0, 7); fillInk(g, ac, 0.005); }
    g.beginPath(); g.arc(0, WY, 0.012, 0, 7); fillInk(g, ac, 0.004);
    return;
  }
  const P = side ? () => { g.moveTo(0.04, -0.45); g.lineTo(0.3, -0.45); g.lineTo(0.3, AH); g.lineTo(0.075, AH); g.lineTo(0.06, WY); g.closePath(); }
    : () => { const c0 = cx(-0.45), c1 = cx(WY), c2 = cx(AH);
      g.moveTo(c0 - 0.082, -0.45); g.lineTo(c0 + 0.082, -0.45); g.lineTo(c1 + 0.092, -0.17); g.lineTo(c1 + 0.15, WY); g.lineTo(c2 + 0.168, AH - 0.004);
      g.quadraticCurveTo(c2, AH + 0.012, c2 - 0.168, AH - 0.004); g.lineTo(c1 - 0.15, WY); g.lineTo(c1 - 0.092, -0.17); g.closePath(); };
  if (!side) {   // brushes in the front pocket (behind the pocket)
    const c = cx(0.02);
    for (const [x, tip, h] of [[-0.045, '#d8433a', 0.085], [-0.018, '#2f6fc0', 0.105], [0.012, '#f2b234', 0.075]] as [number, string, number][]) {
      g.beginPath(); g.rect(c + x - 0.007, 0.03 - h, 0.014, h); fillInk(g, '#b07a45', 0.004);
      g.beginPath(); g.moveTo(c + x - 0.009, 0.03 - h + 0.012); g.lineTo(c + x + 0.009, 0.03 - h + 0.012); g.lineTo(c + x + 0.005, 0.03 - h - 0.012); g.quadraticCurveTo(c + x, 0.03 - h - 0.022, c + x - 0.005, 0.03 - h - 0.012); g.closePath(); fillInk(g, tip, 0.004);
    }
  }
  g.beginPath(); P(); fillInk(g, ac, 0.0075);
  if (L.paint) {   // bold paint stains + a few drips (seeded, same on every frame)
    rs = 31; const cols = ['#d8433a', '#2f6fc0', '#f2b234', '#3f9a5c', '#8a4ab0', '#e8742a'];
    g.save(); g.beginPath(); P(); g.clip();
    for (let i = 0; i < 13; i++) {
      const x = (side ? 0.1 : cx(0)) + (side ? rnd() * 0.12 : -0.15 + rnd() * 0.3), y = -0.4 + rnd() * 0.58, r = 0.009 + rnd() * 0.012; g.fillStyle = cols[i % cols.length];
      for (const [dx, dy, k] of [[0, 0, 1], [0.85, 0.35, 0.6], [-0.5, 0.75, 0.5], [0.3, -0.7, 0.4]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, r * k, 0, 7); g.fill(); }
      if (rnd() > 0.55) { const d = 0.018 + rnd() * 0.03; g.fillRect(x - 0.0022, y, 0.0044, d); g.beginPath(); g.arc(x, y + d, 0.0042, 0, 7); g.fill(); }
    }
    g.restore();
  }
  strokeP(g, [[-0.5, WY], [0.5, WY]], 0.016); strokeP(g, [[-0.5, WY], [0.5, WY]], 0.009, '#b89a6c');   // waist tie
  if (!side) { const c = cx(0.02); g.beginPath(); g.rect(c - 0.075, 0.02, 0.15, 0.085); g.fillStyle = ac; g.fill(); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); strokeP(g, [[c, 0.02], [c, 0.105]], 0.004, 'rgba(36,23,38,.5)'); }
}
/** STAFF: long open coat over a thobe. lab = white coat, V neck with lapels, buttoned to the hips, split hem above the robe's hem, pockets + pens;
 *  bisht = black cloak to near the hem, open all the way down (the robe shows in a widening band), thin gold edge. Painted inside the robe's clip. */
function staffCoat(g: G, L: Look, view: View, top: number, bot: number, pts: Pt[], cx: (y: number) => number) {
  const bisht = L.coatK === 'bisht', CH = bisht ? Math.min(bot - 0.035, 0.275) : 0.17, col = L.coat!, trim = L.trim ?? '#d9ac3c', side = view === 'side', back = view === 'back';
  if (back) {
    g.fillStyle = col; g.fillRect(-1, -1, 2, 1 + CH); strokeP(g, [[-1, CH], [1, CH]], 0.007);
    if (bisht) { strokeP(g, [[-1, CH - 0.009], [1, CH - 0.009]], 0.0055, trim); for (const x of [-0.08, 0.0, 0.09]) strokeP(g, [[x * 0.6, top + 0.1], [x * 1.3, CH - 0.03]], 0.005, 'rgba(255,255,255,.1)'); }
    else { strokeP(g, [[0, 0.05], [0, CH]], 0.005); strokeP(g, [[-0.1, -0.08], [0.1, -0.08]], 0.012, 'rgba(36,23,38,.18)'); for (const x of [-0.08, 0.08]) { g.beginPath(); g.arc(x, -0.08, 0.008, 0, 7); fillInk(g, '#e8e6e0', 0.003); } }
    return;
  }
  const ys: number[] = []; for (let y = top - 0.03; y < CH; y += 0.01) ys.push(y); ys.push(CH);
  const gap = (y: number) => { const u = (y - top) / (CH - top); if (bisht) return 0.042 + 0.05 * u;
    return y < -0.26 ? 0.004 + 0.075 * (-0.26 - y) / (-0.26 - top) : y > 0.06 ? 0.004 + 0.05 * (y - 0.06) / (CH - 0.06) : 0.004; };
  const fe = (y: number) => edgeAt(pts, Math.min(Math.max(y, top + 0.006), bot - 0.006), 1) - (bisht ? 0.03 : y < -0.3 ? 0.042 : 0.013);
  const xs: ((y: number) => number)[] = side ? [fe] : [(y) => cx(y) - gap(y), (y) => cx(y) + gap(y)];
  const outer = side ? [-1] : [-1, 1];
  xs.forEach((f, i) => { g.beginPath(); g.moveTo(outer[i], ys[0]); for (const y of ys) g.lineTo(f(y), y); g.lineTo(outer[i], CH); g.closePath(); g.fillStyle = col; g.fill(); });
  const edge = (f: (y: number) => number, w: number, c: string, dx = 0, y0 = -1) => { g.beginPath(); let n = 0; for (const y of ys) { if (y < y0) continue; if (n++) g.lineTo(f(y) + dx, y); else g.moveTo(f(y) + dx, y); } g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  if (bisht) {
    for (const x of side ? [-0.1, 0.0] : [-0.13, -0.08, 0.085, 0.13]) strokeP(g, [[x * 0.7, top + 0.12], [x * 1.15, CH - 0.03]], 0.005, 'rgba(255,255,255,.1)');   // soft folds
    xs.forEach((f, i) => edge(f, 0.0095, trim, (side || i === 0 ? -1 : 1) * 0.0075));
    strokeP(g, [[-1, CH - 0.009], [xs[0](CH) - 0.01, CH - 0.009]], 0.0055, trim); if (!side) strokeP(g, [[xs[1](CH) + 0.01, CH - 0.009], [1, CH - 0.009]], 0.0055, trim);
  } else {
    // lapels (a fold line inside each V edge), buttons on the closure, patch pockets, breast pocket with two pens
    if (side) for (const y of [-0.22, -0.12, -0.02]) { g.beginPath(); g.arc(fe(y) - 0.016, y, 0.0075, 0, 7); fillInk(g, '#e4e2dc', 0.0035); }
    else {
      for (const s of [-1, 1]) { strokeP(g, [[cx(-0.46) + s * 0.125, -0.46], [cx(-0.28) + s * 0.03, -0.27]], 0.0048); strokeP(g, [[cx(-0.4) + s * 0.088, -0.4], [cx(-0.4) + s * 0.118, -0.392]], 0.0045); }
      for (const y of [-0.2, -0.1, 0.0]) { g.beginPath(); g.arc(cx(y) + 0.016, y, 0.0078, 0, 7); fillInk(g, '#e4e2dc', 0.0035); }
      for (const s of [-1, 1]) { g.beginPath(); g.rect(cx(0.03) + s * 0.105 - 0.045, 0.02, 0.09, 0.08); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      const bx = cx(-0.31) - 0.11;
      for (const [x, c] of [[-0.016, '#2f5fb0'], [0.008, '#c8343a']] as [number, string][]) { g.beginPath(); g.rect(bx + x - 0.006, -0.36, 0.012, 0.05); fillInk(g, c, 0.0035); }
      g.beginPath(); g.rect(bx - 0.04, -0.33, 0.08, 0.06); g.fillStyle = col; g.fill(); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke();
    }
  }
  xs.forEach((f) => edge(f, 0.0065, INK));
  strokeP(g, [[-1, CH], [xs[0](CH), CH]], 0.0065); if (!side) strokeP(g, [[xs[1](CH), CH], [1, CH]], 0.0065);
}
function thobeTex(who: Who, view: View, part: 'upper' | 'skirt'): PartTex {
  const L = LOOKS[who], S = sackFor(who, view), top = -SK.TOP, bot = THOBE_HEM, W = S.b * 2 * 1.4 + 0.16;
  const pts = sackPts(top, bot, S), side = view === 'side', back = view === 'back';
  const cx = (y: number) => S.lean * (1 - (y - top) / (bot - top));    // centre line follows the lean
  return mk(`thobe:${part}:${who}:${view}`, W, SK.TOP + bot + 0.12, W / 2, SK.TOP + 0.04, 900, (g) => {
    g.save();
    const P = () => poly(g, pts);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const lineP = (q: Pt[], w = 0.0045, col = 'rgba(36,23,38,.55)') => { g.beginPath(); g.moveTo(...q[0]); for (const p of q.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const button = (x: number, y: number, col = L.second) => { g.beginPath(); g.arc(x, y, 0.0075, 0, 7); fillInk(g, col, 0.0035); };
    const fold = 'rgba(36,23,38,.22)';
    // long folds down the skirt (thin, tapered by the ink pass)
    if (side) { lineP([[-0.04, -0.02], [-0.085, bot - 0.035]], 0.0045, fold); lineP([[0.07, 0.03], [0.11, bot - 0.04]], 0.0045, fold); }
    else if (back) { lineP([[cx(-0.45), -0.45], [0.0, bot - 0.03]], 0.004, fold); lineP([[-0.07, 0.0], [-0.11, bot - 0.035]], 0.0045, fold); lineP([[0.075, 0.02], [0.115, bot - 0.04]], 0.0045, fold); }
    else { lineP([[-0.07, -0.04], [-0.11, bot - 0.035]], 0.0045, fold); lineP([[0.065, 0.0], [0.105, bot - 0.045]], 0.0045, fold); }
    const JH = 0.065;   // work jacket hem (below the hips)
    if (L.jacket) {
      g.fillStyle = L.jacket; g.fillRect(-1, -1, 2, 1 + JH);
      if (side) { g.beginPath(); g.moveTo(0.075, top); g.lineTo(0.5, top); g.lineTo(0.5, JH); g.lineTo(0.105, JH); g.closePath(); g.fillStyle = L.main; g.fill(); lineP([[0.075, top], [0.105, JH]], 0.0065, INK); }
      else if (!back) { const o: Pt[] = [[cx(top) - 0.055, top], [cx(top) + 0.055, top], [cx(JH) + 0.032, JH], [cx(JH) - 0.032, JH]]; g.beginPath(); poly(g, o); g.fillStyle = L.main; g.fill();
        lineP([o[0], o[3]], 0.0065, INK); lineP([o[1], o[2]], 0.0065, INK); }
      lineP([[-0.5, JH], [0.5, JH]], 0.0075, INK);
      if (!back) {   // patch pockets with flaps + a couple of buttons on the panel edge
        const pk = (x: number) => { g.beginPath(); g.rect(x - 0.045, -0.13, 0.09, 0.085); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); lineP([[x - 0.045, -0.105], [x + 0.045, -0.105]], 0.005, INK); };
        if (side) pk(0.02); else { pk(-0.1); pk(0.105); for (const y of [-0.34, -0.22, -0.1]) button(cx(y) + 0.062, y, '#2a2a22'); }
        // pointed collar tips under the chin
        if (!side) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx(top) + s * 0.03, top + 0.1); g.lineTo(cx(top) + s * 0.11, top + 0.09); g.lineTo(cx(top) + s * 0.06, top + 0.16); g.closePath(); fillInk(g, L.jacket, 0.006); }
      } else lineP([[-0.5, top + 0.15], [0.5, top + 0.15]], 0.005, 'rgba(36,23,38,.45)');
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(-1, -1, 2, 1 + JH);
    }
    if (!back && !L.jacket) {   // placket strip with three buttons + chest pocket line
      const px = side ? 0.08 : 0;
      for (const d of [-0.011, 0.011]) lineP([[cx(-0.48) + px + d, -0.48], [cx(-0.23) + px + d, -0.23]], 0.004);
      lineP([[cx(-0.23) + px - 0.011, -0.23], [cx(-0.23) + px + 0.011, -0.23]], 0.004);
      for (const y of [-0.42, -0.35, -0.28]) button(cx(y) + px, y);
      if (!side) lineP([[0.07, -0.335], [0.128, -0.339]], 0.0045, 'rgba(36,23,38,.5)');
    }
    if (L.apron) staffApron(g, L, view, top, cx);
    if (L.coat) staffCoat(g, L, view, top, bot, pts, cx);
    if (L.tapeM && !back) {   // STAFF: tailor's measuring tape hung round the neck (yellow strips with ticks, metal end tabs)
      const strip = (x0: number, x1: number, y1: number) => {
        const w = 0.013, Q = () => { g.moveTo(x0 - w, -0.47); g.quadraticCurveTo(x1 - w - 0.006, (y1 - 0.47) / 2, x1 - w, y1); g.lineTo(x1 + w, y1); g.quadraticCurveTo(x1 + w - 0.006, (y1 - 0.47) / 2, x0 + w, -0.47); g.closePath(); };
        g.beginPath(); Q(); fillInk(g, '#f2c43c', 0.005);
        g.save(); g.beginPath(); Q(); g.clip(); for (let y = -0.45; y < y1; y += 0.018) lineP([[x1 - w - 0.01, y], [x1 - w + 0.009, y]], 0.0035, INK); g.restore();
        g.beginPath(); g.rect(x1 - w - 0.002, y1 - 0.002, 2 * w + 0.004, 0.016); fillInk(g, '#a9abb3', 0.004);
      };
      if (side) strip(0.07, 0.085, -0.2); else { strip(cx(-0.47) - 0.078, cx(-0.2) - 0.07, -0.2); strip(cx(-0.47) + 0.08, cx(-0.15) + 0.088, -0.13); }
    }
    g.restore();
    celBand(g, P, 0.035, -0.02, L.jacket ? SHADE : '#e3dce6');   // GULF: subtle band on the white robes
    g.beginPath(); P(); inkS(g);
    g.restore();
    if (part === 'upper') fadeOut(g, THOBE_CUT, 2); else fadeOut(g, -2, -0.08);
  });
}
export function bodyTex(who: Who, view: View): PartTex {
  if (LOOKS[who].outfit === 'thobe') return thobeTex(who, view, 'upper');
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1;
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body:${who}:${view}${L.main === '#ffffff' ? ':white' : ''}`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 900, (g) => {   // STAFF ':white' = not tone-mapped (rig)
    const P = () => poly(g, pts);
    inkUnder(g, P);
    const side = view === 'side', back = view === 'back', fx = side ? 1 : 0; // fx: details shift to the front edge in side view
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const thin = 0.0075;
    const lineP = (pts: [number, number][], w = thin, col = INK) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(-0.5, y0, 1, y1 - y0); lineP([[-0.5, y0], [0.5, y0]]); };
    if (L.outfit === 'suit') {
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 0.005, 'rgba(36,23,38,.5)');
      if (L.apron) { // grocer's apron over the suit
        if (back) { lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, '#efe4cc'); lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, '#efe4cc'); lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, '#efe4cc'); }
        else {
          g.beginPath(); if (side) { g.moveTo(-0.02, -0.22); g.lineTo(0.3, -0.22); g.lineTo(0.3, bot + 0.02); g.lineTo(0.0, bot + 0.02); g.closePath(); }
          else { g.moveTo(-0.15, -0.22); g.lineTo(0.15, -0.22); g.lineTo(0.17, bot - 0.005); g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005); g.closePath(); }
          g.fillStyle = '#efe4cc'; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
          lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, '#efe4cc'); lineP([[-0.3, -0.232], [0.3, -0.232]], 0.004); lineP([[-0.3, -0.216], [0.3, -0.216]], 0.004);
          if (!side) { g.beginPath(); g.rect(-0.07, -0.15, 0.14, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
        }
      }
      if (back) { lineP([[0, top + 0.06], [0, bot - 0.09]], 0.005, 'rgba(36,23,38,.45)'); g.beginPath(); g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI); g.fillStyle = L.second; g.fill(); }
      else {
        const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
        g.beginPath(); g.moveTo(cx - vw, top + 0.015); g.lineTo(cx + (side ? 0.01 : 0), top + 0.2); g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015); g.closePath(); fillInk(g, L.second, thin);
        // tie
        const tx = cx + (side ? 0.035 : 0);
        g.beginPath(); g.moveTo(tx - 0.02, top + 0.035); g.lineTo(tx + 0.02, top + 0.035); g.lineTo(tx + 0.013, top + 0.062); g.lineTo(tx - 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(tx - 0.013, top + 0.062); g.lineTo(tx - 0.027, top + 0.19); g.lineTo(tx, top + 0.225); g.lineTo(tx + 0.027, top + 0.19); g.lineTo(tx + 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        lineP([[tx - 0.018, top + 0.12], [tx + 0.022, top + 0.1]], 0.006, 'rgba(255,255,255,.35)');
        // lapels + opening + buttons
        lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin); if (!side) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
        if (!side) { lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 0.005, 'rgba(36,23,38,.55)'); for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.012, y, 0.011, 0, 7); fillInk(g, '#d9c9a8', 0.004); } }
        else for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.115, y, 0.01, 0, 7); fillInk(g, '#d9c9a8', 0.004); }
        if (!side) { g.beginPath(); g.moveTo(-0.13, top + 0.16); g.lineTo(-0.095, top + 0.13); g.lineTo(-0.08, top + 0.16); g.closePath(); fillInk(g, '#f4ead6', 0.004); lineP([[-0.14, top + 0.163], [-0.07, top + 0.163]], 0.005); }
      }
    } else if (L.outfit === 'vest') {
      // cream shirt, mustard sweater vest, bow tie, trousers
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants!);
      g.beginPath();
      if (back) { g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06); }
      else if (side) { g.moveTo(-0.5, top + 0.06); g.lineTo(0.06, top + 0.05); g.lineTo(0.13, top + 0.2); g.lineTo(0.5, top + 0.2); g.lineTo(0.5, -0.075); g.lineTo(-0.5, -0.075); g.closePath(); }
      else { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); }
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      // knit ribbing
      g.save(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); fillInk(g, '#f4ead6', 0.004); }
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); fillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === 'overalls') {
      // collar of the work shirt
      if (!back) { g.beginPath(); const cx = side ? 0.09 : 0; g.moveTo(cx - 0.08, top + 0.01); g.lineTo(cx - 0.01, top + 0.07); g.lineTo(cx - 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        g.beginPath(); g.moveTo(cx + 0.08, top + 0.01); g.lineTo(cx + 0.01, top + 0.07); g.lineTo(cx + 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        for (const y of [top + 0.1, top + 0.15]) { g.beginPath(); g.arc(cx, y, 0.008, 0, 7); fillInk(g, '#fff', 0.004); } }
      // plaid hint
      for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)');
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      if (back) { strap(-0.13, top + 0.02, 0.08, -0.17); strap(0.13, top + 0.02, -0.08, -0.17); }
      else {
        const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0.0); if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0.0);
        g.beginPath(); g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17); fillInk(g, L.second, thin);
        g.beginPath(); g.rect(bx - 0.055, top + 0.23, 0.11, 0.08); g.setLineDash([0.008, 0.007]); g.lineWidth = 0.004; g.strokeStyle = '#e8c060'; g.stroke(); g.setLineDash([]);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); fillInk(g, L.accent, 0.005); }
        if (!side) lineP([[0, -0.1], [0, bot]], 0.005, 'rgba(36,23,38,.45)');
      }
    } else if (L.outfit === 'dress') {
      if (L.dots) { g.fillStyle = L.dots; let r = 0; for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); } }
      // belt
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.215, 1, 0.032); lineP([[-0.5, -0.215], [0.5, -0.215]], 0.006); lineP([[-0.5, -0.183], [0.5, -0.183]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046); fillInk(g, '#f2e3c0', 0.005); }
      else { g.beginPath(); g.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7); fillInk(g, L.accent, 0.005); }
      // skirt pleats + hem
      for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 0.004, 'rgba(36,23,38,.28)');
      g.beginPath(); for (let x = -0.3; x <= 0.3; x += 0.03) g.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 0.006); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke();
      // collar
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s: number) => { g.beginPath(); g.moveTo(cx, top + 0.03); g.quadraticCurveTo(cx + s * 0.1, top + 0.0, cx + s * 0.11, top + 0.055); g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06); g.closePath(); fillInk(g, L.second, 0.0065);
          if (L.lace) { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 0.006, 0.011, 0, Math.PI); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); } } };
        if (!side) petal(-1); petal(1);
        if (L.lace) { g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); }
        else for (const y of [top + 0.13, top + 0.19, top + 0.25]) { g.beginPath(); g.arc(cx + (side ? 0.04 : 0), y, 0.009, 0, 7); fillInk(g, L.second, 0.004); }
      } else { g.beginPath(); g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI); fillInk(g, L.second, 0.006); }
    } else if (L.outfit === 'kid') {
      // striped shirt, shorts, suspenders
      for (let y = top + 0.04; y < -0.1; y += 0.07) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.5, y, 1, 0.025); }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, -0.12); g.lineWidth = 0.032; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = L.accent; g.stroke(); };
      if (back) { sus(-0.12, 0.08); sus(0.12, -0.08); }
      else if (side) sus(0.0, 0.07);
      else { sus(-0.1, -0.085); sus(0.1, 0.085); for (const x of [-0.085, 0.085]) { g.beginPath(); g.arc(x, -0.12, 0.012, 0, 7); fillInk(g, '#f2e3c0', 0.004); } }
    } else if (L.outfit === 'uniform') {
      // GULF police: uniform shirt (placket, flapped chest pockets, gold badge, collar points), black belt + buckle, holster, trousers
      band(bot - 0.085, bot + 0.1, L.pants!);
      const belt = L.belt ?? INK;
      g.fillStyle = belt; g.fillRect(-0.5, -0.04, 1, 0.034); lineP([[-0.5, -0.04], [0.5, -0.04]], 0.006); lineP([[-0.5, -0.006], [0.5, -0.006]], 0.006);
      const btn = (x: number, y: number) => { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); fillInk(g, L.accent, 0.0035); };
      const holster = (x: number) => { g.beginPath(); g.moveTo(x - 0.03, -0.045); g.lineTo(x + 0.034, -0.045); g.lineTo(x + 0.03, 0.06); g.quadraticCurveTo(x, 0.072, x - 0.026, 0.06); g.closePath(); fillInk(g, '#2a2224', 0.006);
        g.beginPath(); g.moveTo(x - 0.032, -0.05); g.lineTo(x + 0.036, -0.05); g.lineTo(x + 0.03, -0.012); g.lineTo(x - 0.026, -0.012); g.closePath(); fillInk(g, '#3a3034', 0.005);
        g.beginPath(); g.arc(x + 0.002, -0.022, 0.007, 0, 7); fillInk(g, '#c8c2b6', 0.003); };
      if (back) { lineP([[-0.5, top + 0.15], [0.5, top + 0.15]], 0.005, 'rgba(36,23,38,.45)'); lineP([[0, top + 0.15], [0, -0.04]], 0.0045, 'rgba(36,23,38,.35)'); holster(0.13); }
      else {
        const cx = side ? 0.07 : 0;
        g.beginPath(); g.rect(cx - 0.024, -0.046, 0.048, 0.046); fillInk(g, '#d9d3c6', 0.005); g.beginPath(); g.rect(cx - 0.012, -0.036, 0.024, 0.026); g.lineWidth = 0.0035; g.strokeStyle = INK; g.stroke();
        if (!side) { lineP([[0, top + 0.1], [0, -0.04]], 0.0045, 'rgba(36,23,38,.55)'); for (const y of [-0.42, -0.33, -0.24, -0.15, -0.075]) btn(0.013, y); }
        const pocket = (x: number) => { g.beginPath(); g.rect(x - 0.044, -0.34, 0.088, 0.1); fillInk(g, L.second, 0.005);
          g.beginPath(); g.moveTo(x - 0.048, -0.348); g.lineTo(x + 0.048, -0.348); g.lineTo(x + 0.048, -0.316); g.lineTo(x, -0.298); g.lineTo(x - 0.048, -0.316); g.closePath(); fillInk(g, L.second, 0.005); btn(x, -0.31); };
        if (side) pocket(0.06); else { pocket(-0.088); pocket(0.088); }
        // badge: gold shield above the (screen-right) pocket
        const bx = side ? 0.085 : 0.088, by = -0.392;
        g.beginPath(); g.moveTo(bx - 0.026, by - 0.024); g.quadraticCurveTo(bx, by - 0.034, bx + 0.026, by - 0.024); g.lineTo(bx + 0.022, by + 0.012); g.quadraticCurveTo(bx, by + 0.034, bx - 0.022, by + 0.012); g.closePath(); fillInk(g, L.badge ?? L.accent, 0.005);
        g.beginPath(); g.arc(bx, by - 0.002, 0.009, 0, 7); g.fillStyle = '#2f5a3a'; g.fill();
        if (!side) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.012, top + 0.1); g.lineTo(s * 0.1, top + 0.095); g.lineTo(s * 0.05, top + 0.165); g.closePath(); fillInk(g, L.main, 0.006); }
        holster(side ? -0.02 : -0.125);
      }
    } else if (L.outfit === 'tee' || L.outfit === 'shirt') {
      // STAFF: T-shirt / collared shirt over trousers. Options: belt, tool belt (pouches drawn after the outline), open vest, scarf
      const tee = L.outfit === 'tee', fold = 'rgba(36,23,38,.2)', bx = side ? 0.075 : 0;
      band(bot - 0.08, bot + 0.1, L.pants ?? '#34343d');
      if (!side && !back) lineP([[0.004, bot - 0.074], [0.0, bot]], 0.0045, 'rgba(36,23,38,.45)');   // fly seam
      if (tee) {   // soft folds (the crew neck sits under the chin)
        if (side) { lineP([[0.03, -0.24], [0.07, -0.12]], 0.0045, fold); lineP([[-0.06, -0.15], [-0.04, -0.06]], 0.0045, fold); }
        else if (back) { lineP([[-0.06, -0.3], [-0.09, -0.12]], 0.0045, fold); lineP([[0.08, -0.22], [0.1, -0.1]], 0.0045, fold); }
        else { lineP([[-0.11, -0.22], [-0.075, -0.1]], 0.0045, fold); lineP([[0.1, -0.18], [0.115, -0.09]], 0.0045, fold); lineP([[0.025, -0.12], [0.045, -0.06]], 0.004, fold); }
      } else if (!back) {   // collar points under the chin, button placket, chest pockets with flaps (work shirt; hidden under a vest)
        const btn = (x: number, y: number) => { g.beginPath(); g.arc(x, y, 0.0075, 0, 7); fillInk(g, L.second, 0.0035); };
        if (!side) { lineP([[0.0, top + 0.1], [0.0, bot - 0.08]], 0.0045, 'rgba(36,23,38,.5)'); for (const y of [-0.4, -0.31, -0.22, -0.13, -0.05]) btn(0.012, y);
          for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.012, top + 0.1); g.lineTo(s * 0.105, top + 0.092); g.lineTo(s * 0.052, top + 0.168); g.closePath(); fillInk(g, L.main, 0.006); } }
        else { lineP([[0.1, top + 0.1], [0.1, bot - 0.08]], 0.0045, 'rgba(36,23,38,.5)'); for (const y of [-0.38, -0.27, -0.16, -0.06]) btn(0.112, y); }
        if (!L.vest) { const pocket = (x: number) => { g.beginPath(); g.rect(x - 0.044, -0.33, 0.088, 0.095); fillInk(g, L.main, 0.005);
            g.beginPath(); g.moveTo(x - 0.048, -0.338); g.lineTo(x + 0.048, -0.338); g.lineTo(x + 0.048, -0.31); g.lineTo(x, -0.292); g.lineTo(x - 0.048, -0.31); g.closePath(); fillInk(g, L.second, 0.005); btn(x, -0.305); };
          if (side) pocket(0.04); else { pocket(-0.085); pocket(0.09); } }
        if (L.toolbelt) { g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = -0.3; x < 0.3; x += 0.016) g.fillRect(x, top, 0.006, 0.7); }   // denim twill
      } else lineP([[-0.5, top + 0.15], [0.5, top + 0.15]], 0.0045, 'rgba(36,23,38,.4)');   // shirt back yoke
      if (L.vest) {   // open (unbuttoned) waistcoat: two front panels leave the shirt + placket showing; full back
        const vb = bot - 0.08, vc = L.vest;
        if (back) { g.fillStyle = vc; g.fillRect(-0.5, top - 0.1, 1, vb - top + 0.1); lineP([[-0.5, vb], [0.5, vb]], 0.006); lineP([[-0.07, -0.08], [0.07, -0.08]], 0.012, 'rgba(255,255,255,.18)'); lineP([[0, top + 0.12], [0, vb]], 0.004, 'rgba(255,255,255,.12)'); }
        else {
          const pnl = (s: number) => { g.beginPath();
            if (side) { g.moveTo(-0.5, top - 0.1); g.lineTo(0.055, top - 0.1); g.quadraticCurveTo(0.06, -0.3, 0.09, -0.2); g.lineTo(0.085, vb + 0.01); g.lineTo(-0.5, vb); }
            else { g.moveTo(s * 0.5, top - 0.1); g.lineTo(s * 0.085, top - 0.1); g.quadraticCurveTo(s * 0.07, -0.33, s * 0.048, -0.2); g.lineTo(s * 0.05, vb - 0.005); g.lineTo(s * 0.08, vb + 0.022); g.lineTo(s * 0.5, vb); }
            g.closePath(); g.fillStyle = vc; g.fill(); g.lineWidth = 0.0065; g.strokeStyle = INK; g.stroke();
            if (!side) { lineP([[s * 0.1, -0.16], [s * 0.15, -0.162]], 0.005, 'rgba(255,255,255,.3)'); g.beginPath(); g.arc(s * 0.062, -0.27, 0.0075, 0, 7); fillInk(g, '#c9b08a', 0.003); g.beginPath(); g.arc(s * 0.06, -0.17, 0.0075, 0, 7); fillInk(g, '#c9b08a', 0.003); } };
          pnl(-1); if (!side) pnl(1);
        }
      }
      if (L.scarf && !back) {   // scarf wrapped under the chin, one long tail down the chest with a fringed, striped end
        const sc = L.scarf, x0 = side ? 0.06 : -0.06, x1 = side ? 0.085 : -0.095, y1 = -0.2;
        g.beginPath(); g.moveTo(side ? -0.12 : -0.15, -0.47); g.quadraticCurveTo(0, -0.43, side ? 0.13 : 0.15, -0.465); g.lineTo(side ? 0.125 : 0.14, -0.4); g.quadraticCurveTo(0, -0.37, side ? -0.12 : -0.15, -0.41); g.closePath(); fillInk(g, sc, 0.0065);
        const tail = () => { g.moveTo(x0 - 0.032, -0.42); g.quadraticCurveTo(x1 - 0.04, -0.3, x1 - 0.034, y1); g.lineTo(x1 + 0.03, y1 + 0.008); g.quadraticCurveTo(x1 + 0.025, -0.3, x0 + 0.032, -0.42); g.closePath(); };
        g.beginPath(); tail(); fillInk(g, sc, 0.0065);
        g.save(); g.beginPath(); tail(); g.clip(); for (const dy of [0.03, 0.045]) lineP([[x1 - 0.06, y1 - dy], [x1 + 0.06, y1 - dy + 0.006]], 0.007, 'rgba(255,255,255,.55)'); g.restore();
        for (let i = 0; i < 5; i++) { const x = x1 - 0.028 + i * 0.0145; lineP([[x, y1 + 0.004 + i * 0.0016], [x + 0.002, y1 + 0.026 + i * 0.0016]], 0.0045, INK); }
        g.beginPath(); g.ellipse(x0 + (side ? 0.01 : 0.0), -0.418, 0.032, 0.022, 0.3, 0, 7); fillInk(g, sc, 0.006);   // knot
      }
    }
    g.restore();
    celBand(g, P, 0.035, -0.02, L.main === '#ffffff' ? '#e6e0ea' : SHADE);   // STAFF: a white tee keeps a lighter band so it reads white
    g.beginPath(); P(); inkS(g);
    if ((L.outfit === 'tee' || L.outfit === 'shirt') && (L.belt || L.toolbelt)) {   // STAFF: belt over the trousers' waist (uniforms draw their own)
      const by0 = bot - 0.1, bc = L.toolbelt ? '#6b4a2c' : L.belt!;
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = bc; g.fillRect(-0.5, by0, 1, 0.028);
      g.beginPath(); g.moveTo(-0.5, by0); g.lineTo(0.5, by0); g.moveTo(-0.5, by0 + 0.028); g.lineTo(0.5, by0 + 0.028); g.lineWidth = 0.005; g.strokeStyle = INK; rawInk++; g.stroke(); rawInk--;
      if (!back) { g.beginPath(); g.rect((side ? 0.08 : 0) - 0.02, by0 - 0.004, 0.04, 0.036); fillInk(g, L.toolbelt ? '#c9a25a' : '#a9a9b0', 0.004); }
      g.restore();
    }
    if (L.toolbelt) {   // STAFF: leather pouches + a hanging hammer, sticking out past the hips
      const by0 = bot - 0.1, pouch = (x: number, w: number, tool: string | null) => {
        if (tool) { g.beginPath(); g.rect(x - 0.012, by0 - 0.045, 0.012, 0.06); fillInk(g, tool, 0.004); g.beginPath(); g.rect(x + 0.006, by0 - 0.03, 0.01, 0.05); fillInk(g, '#e8c060', 0.004); }
        const Pp = () => { g.moveTo(x - w, by0 - 0.004); g.lineTo(x + w, by0 - 0.004); g.lineTo(x + w * 0.9, by0 + 0.1); g.quadraticCurveTo(x, by0 + 0.12, x - w * 0.95, by0 + 0.095); g.closePath(); };
        g.beginPath(); Pp(); fillInk(g, '#8a5a32', 0.0075);
        g.beginPath(); g.moveTo(x - w, by0 - 0.004); g.lineTo(x + w, by0 - 0.004); g.lineTo(x + w * 0.96, by0 + 0.035); g.quadraticCurveTo(x, by0 + 0.05, x - w * 0.98, by0 + 0.032); g.closePath(); fillInk(g, '#6b4426', 0.006);
        g.setLineDash([0.006, 0.005]); g.beginPath(); g.moveTo(x - w * 0.8, by0 + 0.08); g.quadraticCurveTo(x, by0 + 0.096, x + w * 0.75, by0 + 0.08); g.lineWidth = 0.003; g.strokeStyle = '#e8c890'; g.stroke(); g.setLineDash([]);
      };
      const hammer = (x: number) => { g.beginPath(); g.rect(x - 0.008, by0 + 0.01, 0.016, 0.13); fillInk(g, '#b07a45', 0.005); g.beginPath(); g.rect(x - 0.032, by0 + 0.0, 0.064, 0.024); fillInk(g, '#70737c', 0.005); };
      if (back) { pouch(-0.15, 0.05, null); pouch(0.15, 0.05, null); }
      else if (side) { hammer(-0.12); pouch(0.0, 0.065, '#c8343a'); }
      else { hammer(0.205); pouch(-0.15, 0.062, '#c8343a'); pouch(0.145, 0.055, null); }
    }
    if (L.tape) {   // STAFF: roll of gaffer tape hooked on the belt at the right hip (a ring; the hole stays see-through)
      const tx = side ? -0.005 : back ? -0.17 : 0.17, ty = bot - 0.07, R = 0.044, r = 0.021;
      g.beginPath(); g.arc(tx, ty, R, 0, 7); g.moveTo(tx + r, ty); g.arc(tx, ty, r, 0, 7, true); g.fillStyle = '#8f9199'; g.fill('evenodd');
      g.beginPath(); g.arc(tx, ty, R, 0, 7); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(tx, ty, r, 0, 7); g.lineWidth = 0.006; g.stroke();
      g.beginPath(); g.arc(tx, ty, (R + r) / 2, -2.6, -1.2); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke();
      g.beginPath(); g.moveTo(tx + R * 0.5, ty + R * 0.85); g.lineTo(tx + R * 0.95, ty + R * 1.2); g.lineTo(tx + R * 1.05, ty + R * 0.6); g.closePath(); g.fillStyle = '#8f9199'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();   // loose tab
    }
  });
}

// ---------- head (anchor = head centre); hair painted into the head texture ----------
function hairFront(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle, col = L.hair;
  g.beginPath(); hairFront2(g, L, rx, ry); g.fillStyle = col; g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  // strands
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)';
  const SC = 'rgba(36,23,38,.55)';   // SHAPE: strands are tapered brush strokes that follow the swoop
  if (st === 'part' || st === 'slick' || st === 'kid') { brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC); brush(g, [-rx * 0.05, -ry * 1.0], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, SC); }
  if (st === 'slick') { g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.85); g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
  if (st === 'bob' || st === 'wave' || st === 'bun') { brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC); brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC); }
  if (st === 'wave') { g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 1.05, -ry * 0.1); g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2); g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1.0, ry * 0.45); g.stroke(); } }
  if (st === 'kid') { for (const [x, a] of [[-0.3, -0.5], [0.0, 0], [0.32, 0.5]]) { g.save(); g.translate(rx * x, -ry * 1.04); g.rotate(a); g.beginPath(); g.moveTo(-0.025, 0.02); g.lineTo(0.0, -0.05); g.lineTo(0.025, 0.02); g.closePath(); fillInk(g, col, 0.009); g.restore(); } }
}
// path-only twin of hairFront (for the cel band + outline)
function hairFront2(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle;
  if (st === 'bob' || st === 'wave') {
    g.moveTo(-rx * 1.14, ry * 0.5); g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5); g.lineTo(rx * 1.24, ry * 0.66); g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48); g.lineTo(rx * 0.28, -ry * 0.74);   // SHAPE: side part notch + swept bang
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28); g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66); g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (st === 'bun') {
    g.moveTo(-rx * 1.0, -ry * 0.02); g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55); g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55); g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1.0, -ry * 0.02);
  } else {
    // SHAPE: off-centre parting (x = -0.3 rx) with a sharp notch, a fringe that swoops to a pointed lock at the right temple,
    // a short pointed lock left of the part and pointed sideburns (was a symmetric rounded scallop)
    // FACES: under a hat the sides stop high (short pointed sideburn) -> no "wig / ear-muff" flaps below the brim
    const hi = st === 'slick' ? 0.08 : L.hat || L.wear ? 0.24 : 0, k = st === 'kid' ? 1.06 : 1.03;
    g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
  }
  g.closePath();
}
/** side view: hair covers top + back (face points +x); back view: hair covers everything but the nape */
function hairSideBack(g: G, L: Look, rx: number, ry: number, view: View) {
  const P = () => {
    if (view === 'back') {
      if (L.hairStyle === 'bob' || L.hairStyle === 'wave') { g.moveTo(-rx * 1.14, ry * 0.5); g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(rx * 0.5, ry * 0.42); g.lineTo(0, ry * 0.56); g.lineTo(-rx * 0.5, ry * 0.42); g.closePath(); }
      else { // FACES: RC back of head = white ball under a dark hair CAP: lower edge at ear height with a pointed nape, crown whorl
        const lo = L.hat || L.wear ? 0.36 : 0.4;   // rounded hairline below the equator, short point at the nape (no up-notch -> no "mask")
        g.moveTo(-rx * 1.0, ry * lo); g.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1.0, 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3)); g.lineTo(0, ry * (lo + 0.38)); g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1.0, ry * lo); }
    } else {
      const long = L.hairStyle === 'bob' || L.hairStyle === 'wave';
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else { g.lineTo(-rx * 0.86, ry * 0.56); g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0); }   // SHAPE: pointed nape
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6); g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);   // SHAPE: forelock tip
    }
    g.closePath();
  };
  g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.5)';
  if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, 'rgba(255,255,255,.22)'); return; }   // FACES: parting/whorl highlight
  g.beginPath(); g.moveTo(-rx * 0.2, -ry * 0.8); g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1); g.stroke();
}
export function headTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return mk(`head:${who}:${view}`, rx * 2.8, ry * 3.0, rx * 1.4, ry * 1.6, 1150, (g) => {
    // hair behind the head (bun, bob volume)
    if (L.hairStyle === 'bun') { const bx = view === 'side' ? -rx * 0.75 : 0, by = view === 'side' ? -ry * 0.75 : -ry * 1.02; g.beginPath(); g.arc(bx, by, 0.075 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(bx, by, 0.045 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
    const hp = headPts(who, view, rx, ry), P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = FACE; g.fill();   // FACES: near-white ball for everybody
    celBand(g, P, 0.03, -0.035, '#ebe7ee');               // FACES: barely-there cel band (RC faces stay white)
    g.beginPath(); P(); inkS(g);
    const cloth = isCloth(L);   // GULF: a head cloth covers all hair and the ears
    if (L.beard && view !== 'back') beardPaint(g, L, hp, view, rx, ry);
    if (!cloth) {
      if (view === 'front') hairFront(g, L, rx, ry);
      else hairSideBack(g, L, rx, ry, view);
      if (view === 'side') { g.beginPath(); ell(g, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k); fillInk(g, L.skin, 0.009); g.beginPath(); g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2); g.lineWidth = 0.005; g.stroke(); }
      if (view === 'back' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave') for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * rx * 1.0, ry * 0.12, 0.028 * k, 0.04 * k); fillInk(g, FACE, 0.009); }   // FACES: ears = "back of the head" cue
      if (view === 'back') { g.beginPath(); g.moveTo(-0.05, ry * 0.86); g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
    }
    if (L.pencil) {   // STAFF: pencil tucked behind the ear (front: pokes out above the right temple; side: lies over the ear; back: left side)
      const [a, b]: [Pt, Pt] = view === 'side' ? [[-rx * 0.62, -ry * 0.04], [rx * 0.12, -ry * 0.16]] : view === 'back' ? [[-rx * 0.8, -ry * 0.1], [-rx * 1.2, -ry * 0.42]] : [[rx * 0.8, -ry * 0.1], [rx * 1.2, -ry * 0.42]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, nx = -uy * 0.011, ny = ux * 0.011;
      const tipFirst = view === 'side';   // side: the sharpened tip points forward (b); front / back: the eraser end sticks out (b)
      const [e, t] = tipFirst ? [a, b] : [b, a];
      const body: Pt[] = [[e[0] + nx, e[1] + ny], [t[0] - (t[0] - e[0]) * 0.12 + nx, t[1] - (t[1] - e[1]) * 0.12 + ny], [t[0], t[1]], [t[0] - (t[0] - e[0]) * 0.12 - nx, t[1] - (t[1] - e[1]) * 0.12 - ny], [e[0] - nx, e[1] - ny]];
      g.beginPath(); poly(g, body); fillInk(g, '#f2c43c', 0.006);
      g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] - (t[0] - e[0]) * 0.12 + nx, t[1] - (t[1] - e[1]) * 0.12 + ny); g.lineTo(t[0] - (t[0] - e[0]) * 0.12 - nx, t[1] - (t[1] - e[1]) * 0.12 - ny); g.closePath(); g.fillStyle = '#f1dcb8'; g.fill();
      g.beginPath(); g.arc(t[0], t[1], 0.005, 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(e[0], e[1], 0.012, 0, 7); fillInk(g, '#e88a96', 0.005);   // eraser
    }
  });
}
/** GULF beards, painted on the head (they follow the jaw, not the sliding features): full = dark jaw band with a pointed chin that stays
 *  clear of the mouth (goatee + moustache are in accTex so they slide with the mouth); stubble = grey stippled jaw */
function beardPaint(g: G, L: Look, hp: Pt[], view: View, rx: number, ry: number) {
  if (L.beard === 'goatee') return;   // STAFF: chin tuft only (accTex)
  const side = view === 'side';
  const lower = hp.filter(([x, y]) => side ? y > 0.48 * ry && x > -0.35 * rx : y > 0.3 * ry);
  const outer = lower.map(([x, y]) => [x * 1.025, y + 0.007 + 0.03 * Math.max(0, y / ry - 0.72)] as Pt);
  if (outer.length < 3) return;
  const a = outer[0], b = outer[outer.length - 1];
  const P = () => {
    g.moveTo(...a); for (const q of outer.slice(1)) g.lineTo(...q);
    if (side) { g.bezierCurveTo(-0.25 * rx, 0.4 * ry, 0.2 * rx, 0.45 * ry, 0.6 * rx, 0.7 * ry); g.quadraticCurveTo(0.8 * rx, 0.66 * ry, a[0], a[1]); }
    else { g.bezierCurveTo(-0.76 * rx, 0.62 * ry, -0.34 * rx, 0.8 * ry, 0, 0.78 * ry); g.bezierCurveTo(0.34 * rx, 0.8 * ry, 0.76 * rx, 0.62 * ry, a[0], a[1]); }
    g.closePath();
  };
  void b;
  if (L.beard === 'stubble') {
    g.save(); g.beginPath(); P(); g.fillStyle = 'rgba(58,48,70,.17)'; g.fill(); g.clip(); g.fillStyle = 'rgba(40,30,48,.45)'; rs = 7;
    for (let i = 0; i < 260; i++) { const x = (rnd() * 2 - 1) * rx * 1.1, y = (0.2 + rnd() * 0.95) * ry; g.beginPath(); g.arc(x, y, 0.0028, 0, 7); g.fill(); }
    g.restore(); return;
  }
  const col = L.beardCol ?? '#2a2226';
  g.beginPath(); P(); g.fillStyle = col; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); P(); g.clip();
  for (const [x0, y0, x1, y1] of side ? [[0.2, 0.62, 0.45, 0.92], [0.55, 0.76, 0.75, 0.9]] : [[-0.6, 0.62, -0.42, 0.9], [0.0, 0.8, 0.0, 1.0], [0.42, 0.66, 0.58, 0.88]])
    brush(g, [x0 * rx, y0 * ry], [(x0 + x1) / 2 * rx + 0.01, (y0 + y1) / 2 * ry], [x1 * rx, y1 * ry], 0.002, 0.007, 0.001, 'rgba(255,255,255,.16)');
  g.restore();
}
// ---------- GULF headwear: shemagh / ghutra (head cloth + igal), kufi, beret, peaked police cap, beanie ----------
/** true for the head cloths (cover all hair, frame the face, fall behind the shoulders; the rig mounts wearBackTex behind the head) */
export const isCloth = (L: Look) => L.wear === 'shemagh' || L.wear === 'ghutra';
/** cloth fill: plain (ghutra) or red-white check (shemagh, two half-transparent stripe sets -> darker crossings), pattern rotated with the fall */
function clothFill(g: G, L: Look, P: () => void, rot = 0) {
  g.beginPath(); P(); g.fillStyle = L.wearCol ?? '#f8f6f2'; g.fill();
  if (L.wear !== 'shemagh') return;
  g.save(); g.beginPath(); P(); g.clip(); g.rotate(rot);
  const s = 0.04, w = 0.016; g.fillStyle = L.wearCol2 ?? '#c8343a'; g.globalAlpha = 0.82;
  for (let x = -0.9; x < 0.9; x += s) g.fillRect(x, -0.9, w, 1.8);
  for (let y = -0.9; y < 0.9; y += s) g.fillRect(-0.9, y, 1.8, w);
  g.globalAlpha = 1; g.restore();
}
/** one igal cord (black rope ring seen edge-on): ink rim, black core, a soft highlight */
function cord(g: G, p0: Pt, c: Pt, p1: Pt, w: number) {
  brush(g, p0, c, p1, w + 0.011, w + 0.012, w + 0.011, INK);
  brush(g, p0, c, p1, w, w, w, '#1d181b');
  brush(g, [p0[0] + 0.01, p0[1] - w * 0.18], [c[0], c[1] - w * 0.2], [p1[0] - 0.01, p1[1] - w * 0.18], 0.002, 0.006, 0.002, 'rgba(255,255,255,.22)');
}
/** cloth layer that hangs BEHIND the head (front view: side drapes to the shoulders; side view: the tail down the back). Back view: null
 *  (everything is in front there). Mounted by the rig at z -0.004 inside the head group. */
export function wearBackTex(who: Who, view: View): PartTex | null {
  const L = LOOKS[who]; if (!isCloth(L) || view === 'back') return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, sh = L.wear === 'shemagh', asym = sh ? 0.12 : 0;
  return mk(`wearb:${who}:${view}`, rx * 3.2, ry * 3.5, rx * 1.6, ry * 1.6, 1100, (g) => {
    const P = view === 'side'
      ? () => { g.moveTo(0.2 * rx, -1.0 * ry); g.bezierCurveTo(-0.7 * rx, -1.12 * ry, -1.2 * rx, -0.6 * ry, -1.24 * rx, 0.2 * ry); g.lineTo(-1.32 * rx, 1.0 * ry);
          g.lineTo(-1.08 * rx, (1.42 + asym * 0.5) * ry); g.quadraticCurveTo(-0.6 * rx, 1.12 * ry, 0.0, 0.92 * ry); g.lineTo(0.3 * rx, 0.0); g.closePath(); }
      : () => { g.moveTo(-1.16 * rx, 0.0); g.lineTo(-1.38 * rx, (1.3 + asym) * ry); g.quadraticCurveTo(-0.9 * rx, 1.12 * ry, -0.35 * rx, 0.92 * ry); g.lineTo(0.35 * rx, 0.92 * ry);
          g.quadraticCurveTo(0.9 * rx, 1.1 * ry, 1.32 * rx, (1.24 - asym * 0.5) * ry); g.lineTo(1.16 * rx, 0.0); g.quadraticCurveTo(0, -1.0 * ry, -1.16 * rx, 0); g.closePath(); };
    inkUnder(g, P);
    if (view === 'side') clothFill(g, L, P, -0.3);
    else { for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(s < 0 ? -1 : 0, -1, 1, 2); g.clip(); clothFill(g, L, P, s * 0.2); g.restore(); } }
    celBand(g, P, 0.04, -0.03, '#cbbfd2');
    // inner folds
    g.strokeStyle = 'rgba(36,23,38,.35)'; g.lineWidth = 0.005;
    if (view === 'side') { g.beginPath(); g.moveTo(-1.0 * rx, 0.3 * ry); g.quadraticCurveTo(-1.08 * rx, 0.9 * ry, -1.02 * rx, 1.25 * ry); g.stroke(); }
    else for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.1 * rx, 0.55 * ry); g.quadraticCurveTo(s * 1.18 * rx, 0.95 * ry, s * 1.24 * rx, 1.12 * ry); g.stroke(); }
    g.beginPath(); P(); inkS(g);
  });
}
/** STAFF head wear (Look.wearK), drawn in the wear texture's frame (head centre, y down): slouchy beanie, artist beret, hard hat,
 *  baseball cap forward / backwards (+ optional headset). Side view faces +x; back view = the front drawing mirrored where symmetric. */
function staffWear(g: G, L: Look, view: View, rx: number, ry: number, tilt: number, shape: (P: () => void, c: string, band?: string) => void,
  outline: (P: () => void, w?: number) => void, rotAt: (cx: number, cy: number, a: number) => void) {
  const col = L.wearCol ?? '#b8322a', col2 = L.wearCol2 ?? INK, side = view === 'side', back = view === 'back', K = L.wearK!;
  const line = (q: Pt[], w: number, c = INK) => strokeP(g, q, w, c);
  const clipDo = (P: () => void, draw: () => void) => { g.save(); g.beginPath(); P(); g.clip(); draw(); g.restore(); };
  g.save(); rotAt(0, -0.8 * ry, tilt);
  if (K === 'slouch') {   // the mascot's red knit beanie: ribbed fold-up cuff, the slack crown slouches over to one side / the back
    // Knit dome that follows the BALL (an ellipse 1.1 rx x 1.2 ry round the head centre, so it tapers with the skull instead of sitting on
    // top like a beret), pulled down to just above the brows; a deep ribbed fold-up cuff; the slack of the crown bulges up / over to one
    // side (front) or droops down the back (side). Top ~1.25 ry = the camera's beanie box.
    if (back) g.scale(-1, 1);
    const lo = side ? -0.4 : -0.42, ctY = side ? -0.74 : -0.74;   // cuff bottom / top (x ry) at the front
    const AX = 1.1 * rx, AY = 1.2 * ry;
    const dome = (t0: number, t1: number, bt: number, bk: number, bw: number): Pt[] => { const o: Pt[] = [];
      for (let i = 0; i <= 48; i++) { const t = t0 + (t1 - t0) * i / 48, k = 1 + bk * Math.exp(-(((t - bt) / bw) ** 2)); o.push([AX * Math.cos(t) * k, -AY * Math.sin(t) * (1 + (k - 1) * 0.55)]); } return o; };
    const ta = Math.asin(-lo * ry / AY), tb = side ? Math.PI - Math.asin(0.22 * ry / AY) : Math.PI - ta;
    const D = side ? dome(ta, tb, 2.25, 0.2, 0.5) : dome(ta, tb, 1.08, 0.13, 0.36);
    const xAt = (y: number, s: number) => s * AX * Math.cos(Math.asin(Math.min(1, -y * ry / AY)));
    if (view === 'front') {   // a lock of hair escaping under the cuff at the temple (drawn first: the cuff covers its root)
      const y0 = lo * ry, Lk = () => { g.moveTo(0.6 * rx, y0 - 0.02); g.quadraticCurveTo(0.74 * rx, y0 + 0.05, 0.97 * rx, y0 + 0.26 * ry); g.quadraticCurveTo(0.86 * rx, y0 + 0.06, 0.97 * rx, y0 - 0.02); g.closePath(); };
      g.beginPath(); Lk(); fillInk(g, L.hair, 0.0075);
    }
    const P = () => { g.moveTo(...D[0]); for (const q of D.slice(1)) g.lineTo(...q);
      if (side) g.quadraticCurveTo(0, -0.3 * ry, D[0][0], D[0][1]); else g.quadraticCurveTo(0, (lo + 0.05) * ry, D[0][0], D[0][1]); g.closePath(); };
    const cuffTop = side ? () => { g.moveTo(xAt(ctY, 1), ctY * ry); g.quadraticCurveTo(0, (ctY + 0.12) * ry, xAt(-0.5, -1) * 1.04, -0.5 * ry); }
      : () => { g.moveTo(xAt(ctY, -1), ctY * ry); g.quadraticCurveTo(0, (ctY + 0.07) * ry, xAt(ctY, 1), ctY * ry); };
    const cuffBand = () => { cuffTop(); g.lineTo(side ? -1.6 * rx : 1.6 * rx, 0.2); g.lineTo(side ? 1.6 * rx : -1.6 * rx, 0.2); g.closePath(); };
    shape(P, col, '#c9a7b4');
    clipDo(P, () => {
      g.beginPath(); cuffBand(); g.fillStyle = 'rgba(70,8,20,.2)'; g.fill();   // cuff: a shade darker, vertical ribs
      g.save(); g.beginPath(); cuffBand(); g.clip();
      for (let x = -1.3 * rx; x < 1.4 * rx; x += 0.017) line([[x * 0.94, -1.0 * ry], [x, 0.0]], 0.0045, 'rgba(36,23,38,.42)');
      g.restore();
      // crown: faint knit columns converging to the top, the slouch crease, a soft highlight on the lit side
      g.save(); g.beginPath(); cuffTop(); g.lineTo(side ? -1.6 * rx : 1.6 * rx, -2 * ry); g.lineTo(side ? 1.6 * rx : -1.6 * rx, -2 * ry); g.closePath(); g.clip();
      for (let x = -1.0; x <= 1.01; x += 0.2) line([[x * 0.35 * rx, -1.3 * ry], [x * 1.05 * rx, ctY * ry]], 0.003, 'rgba(36,23,38,.15)');
      g.restore();
      g.beginPath(); cuffTop(); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
      g.beginPath(); if (side) { g.moveTo(0.1 * rx, -1.22 * ry); g.quadraticCurveTo(-0.75 * rx, -1.12 * ry, -1.05 * rx, -0.72 * ry); }
      else { g.moveTo(-0.1 * rx, -1.24 * ry); g.quadraticCurveTo(0.55 * rx, -1.12 * ry, 0.9 * rx, -0.95 * ry); }
      g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
      g.beginPath(); g.moveTo(-0.82 * rx, -0.95 * ry); g.quadraticCurveTo(-0.6 * rx, -1.16 * ry, -0.2 * rx, -1.22 * ry); g.lineWidth = 0.011; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke();
    });
    outline(P); g.restore(); return;
  }
  if (K === 'artist') {   // big floppy beret with a stalk, no band / badge
    if (back) g.scale(-1, 1);
    const by = -0.58 * ry;
    const P = side ? () => { g.moveTo(-1.06 * rx, by + 0.03); g.bezierCurveTo(-1.48 * rx, by - 0.05, -1.0 * rx, by - 0.25, -0.1 * rx, by - 0.235); g.quadraticCurveTo(0.86 * rx, by - 0.2, 0.98 * rx, by - 0.0); g.quadraticCurveTo(0, by + 0.06, -1.06 * rx, by + 0.03); g.closePath(); }
      : () => { g.moveTo(-1.03 * rx, by + 0.025); g.bezierCurveTo(-1.2 * rx, by - 0.24, 0.25 * rx, by - 0.29, 1.02 * rx, by - 0.15); g.quadraticCurveTo(1.46 * rx, by - 0.07, 1.5 * rx, by + 0.045);
        g.quadraticCurveTo(1.24 * rx, by + 0.08, 1.02 * rx, by + 0.045); g.quadraticCurveTo(0, by + 0.065, -1.03 * rx, by + 0.025); g.closePath(); };
    const sx = side ? -0.12 * rx : -0.22 * rx, sy = by - (side ? 0.238 : 0.222);
    g.beginPath(); g.moveTo(sx - 0.008, sy + 0.012); g.lineTo(sx - 0.012, sy - 0.028); g.lineTo(sx + 0.008, sy - 0.03); g.lineTo(sx + 0.01, sy + 0.012); g.closePath(); fillInk(g, col, 0.006);
    shape(P, col, '#9e94a8');
    clipDo(P, () => { g.beginPath(); g.moveTo(-1.2 * rx, by + 0.0); g.quadraticCurveTo(0, by + 0.03, side ? 1.0 * rx : 1.1 * rx, by + 0.015); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke();
      g.beginPath(); g.moveTo(-0.6 * rx, by - 0.17); g.quadraticCurveTo(0.0, by - 0.25, 0.6 * rx, by - 0.2); g.lineWidth = 0.01; g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(); });
    outline(P); g.restore(); return;
  }
  if (K === 'hardhat') {   // builder's helmet: domed shell with a raised centre ridge, all-round brim with a longer front peak
    const by = -0.56 * ry;
    const D = side ? () => { g.moveTo(-1.0 * rx, by); g.bezierCurveTo(-1.1 * rx, -1.62 * ry, 1.02 * rx, -1.62 * ry, 0.96 * rx, by); g.closePath(); }
      : () => { g.moveTo(-1.03 * rx, by); g.bezierCurveTo(-1.08 * rx, -1.6 * ry, 1.08 * rx, -1.6 * ry, 1.03 * rx, by); g.closePath(); };
    const B = side ? () => { g.moveTo(-1.24 * rx, by - 0.004); g.quadraticCurveTo(0, by - 0.02, 1.58 * rx, by + 0.028); g.quadraticCurveTo(1.1 * rx, by + 0.06, 0.4 * rx, by + 0.04); g.quadraticCurveTo(-0.6 * rx, by + 0.03, -1.24 * rx, by - 0.004); g.closePath(); }
      : () => { g.moveTo(-1.32 * rx, by + 0.004); g.quadraticCurveTo(0, by - 0.04, 1.32 * rx, by + 0.004); g.quadraticCurveTo(1.0 * rx, by + 0.04, 0.5 * rx, by + 0.045);
        g.quadraticCurveTo(0, by + (back ? 0.05 : 0.075), -0.5 * rx, by + 0.045); g.quadraticCurveTo(-1.0 * rx, by + 0.04, -1.32 * rx, by + 0.004); g.closePath(); };
    shape(D, col, '#d8b9a0');
    clipDo(D, () => {
      if (side) { g.beginPath(); g.moveTo(-0.95 * rx, -1.02 * ry); g.quadraticCurveTo(0, -1.42 * ry, 0.85 * rx, -1.0 * ry); g.lineWidth = 0.022; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke(); g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)'; g.stroke(); }
      else { const R = () => { g.moveTo(-0.16 * rx, by); g.quadraticCurveTo(-0.13 * rx, -1.3 * ry, -0.02 * rx, -1.45 * ry); g.lineTo(0.02 * rx, -1.45 * ry); g.quadraticCurveTo(0.13 * rx, -1.3 * ry, 0.16 * rx, by); g.closePath(); };
        g.beginPath(); R(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.55)'; g.stroke(); }
      g.beginPath(); g.ellipse(-0.45 * rx, -1.12 * ry, 0.05, 0.022, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
    });
    outline(D); shape(B, col, '#d8b9a0'); outline(B, 0.011);
    g.restore(); return;
  }
  // baseball cap - ballcap forward, backcap backwards (front view shows the strap opening, the bill sticks out behind)
  const rev = K === 'backcap', by = (rev ? -0.66 : -0.62) * ry;
  const showBillFront = (view === 'front') !== rev && !side;   // the bill faces the camera
  const crown = side ? () => { g.moveTo(-1.05 * rx, by + 0.02); g.bezierCurveTo(-1.18 * rx, -1.52 * ry, 0.96 * rx, -1.56 * ry, 1.0 * rx, by + 0.004); g.quadraticCurveTo(0, by + 0.04, -1.05 * rx, by + 0.02); g.closePath(); }
    : () => { g.moveTo(-1.06 * rx, by + 0.012); g.bezierCurveTo(-1.18 * rx, -1.56 * ry, 1.18 * rx, -1.56 * ry, 1.06 * rx, by + 0.012); g.quadraticCurveTo(0, by + 0.04, -1.06 * rx, by + 0.012); g.closePath(); };
  if (side) g.scale(rev ? -1 : 1, 1);   // side: backwards cap = the same drawing facing the other way
  if (!side && !showBillFront) {   // bill behind the head, peeking out on one side (cap a little askew)
    const V = () => { g.moveTo(0.35 * rx, by - 0.035); g.lineTo(1.45 * rx, by - 0.075); g.quadraticCurveTo(1.38 * rx, by - 0.02, 0.5 * rx, by + 0.01); g.closePath(); };
    shape(V, col2, '#a89cb0'); outline(V, 0.01);
  }
  shape(crown, col, '#b4aac0');
  clipDo(crown, () => {
    const top: Pt = side ? [-0.05 * rx, -1.4 * ry] : [0, -1.42 * ry];
    for (const x of side ? [-0.6, 0.45] : [-0.55, 0.0, 0.55]) { g.beginPath(); g.moveTo(top[0], top[1]); g.quadraticCurveTo(x * rx * 0.8, -1.1 * ry, x * rx * 1.3, by + 0.03); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
    if (!side && !showBillFront) {   // strap opening: hair shows through an arch, adjuster strap across it
      const A = () => { g.moveTo(-0.24 * rx, by + 0.04); g.quadraticCurveTo(-0.23 * rx, by - 0.045, 0, by - 0.05); g.quadraticCurveTo(0.23 * rx, by - 0.045, 0.24 * rx, by + 0.04); g.closePath(); };
      g.beginPath(); A(); g.fillStyle = L.hair; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.rect(-0.3 * rx, by - 0.004, 0.6 * rx, 0.026); g.fillStyle = col2; g.fill(); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.rect(0.05 * rx, by - 0.008, 0.024, 0.034); fillInk(g, '#b9b9c0', 0.0035);
    }
    g.beginPath(); g.ellipse(-0.42 * rx, -1.12 * ry, 0.045, 0.02, -0.45, 0, 7); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill();
  });
  outline(crown);
  g.beginPath(); g.arc(side ? -0.05 * rx : 0, -1.415 * ry, 0.015, 0, 7); fillInk(g, col, 0.0055);   // button
  if (side) {   // bill forward (backcap: the scale above turns it backwards)
    const V = () => { g.moveTo(0.55 * rx, by + 0.006); g.lineTo(1.62 * rx, by + 0.052); g.quadraticCurveTo(1.1 * rx, by + 0.078, 0.48 * rx, by + 0.046); g.closePath(); };
    shape(V, col2, '#a89cb0'); outline(V, 0.011);
  } else if (showBillFront) {
    const V = () => { g.moveTo(-0.92 * rx, by + 0.018); g.quadraticCurveTo(0, by - 0.012, 0.92 * rx, by + 0.018); g.lineTo(0.78 * rx, by + 0.062); g.quadraticCurveTo(0, by + 0.088, -0.78 * rx, by + 0.062); g.closePath(); };
    shape(V, col2, '#a89cb0'); outline(V, 0.011);
    g.beginPath(); g.moveTo(-0.5 * rx, by + 0.05); g.quadraticCurveTo(0, by + 0.066, 0.5 * rx, by + 0.05); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke();
  }
  if (L.shades && !back) {   // dark sunglasses pushed up onto the cap's crown (front: both lenses above the strap opening; side: one lens + arm)
    const sy = by - 0.098, lens = (cx: number, s: number, w: number) => { const Q = () => { g.moveTo(cx - s * w * 0.5, sy - 0.024); g.lineTo(cx + s * w * 0.55, sy - 0.027);
        g.quadraticCurveTo(cx + s * w * 0.64, sy + 0.022, cx + s * w * 0.18, sy + 0.03); g.quadraticCurveTo(cx - s * w * 0.44, sy + 0.03, cx - s * w * 0.5, sy - 0.024); g.closePath(); };
      g.beginPath(); Q(); g.lineWidth = 0.016; g.strokeStyle = INK; rawInk++; g.stroke(); g.lineWidth = 0.008; g.strokeStyle = '#c9c6cf'; g.stroke(); rawInk--;   // ink + silver rim
      g.beginPath(); Q(); g.fillStyle = '#16141a'; g.fill();
      line([[cx - s * w * 0.26, sy - 0.01], [cx + s * w * 0.14, sy - 0.012]], 0.007, 'rgba(255,255,255,.7)'); };
    if (side) { const m = rev ? -1 : 1; line([[m * 0.62 * rx, sy - 0.018], [-m * 0.75 * rx, sy - 0.034]], 0.009, '#c9c6cf'); lens(m * 0.7 * rx, m, 0.075); }
    else { for (const s of [-1, 1]) line([[s * 0.13, sy - 0.024], [s * 0.98 * rx, sy - 0.012]], 0.009, '#c9c6cf'); for (const s of [-1, 1]) lens(s * 0.072, s, 0.088); line([[-0.03, sy - 0.02], [0.03, sy - 0.02]], 0.009, '#c9c6cf'); }
  }
  g.restore();
  if (L.headset) {   // over-ear headset: band over the crown, ear cups, mic boom to the mouth (not rotated with the cap tilt)
    const hc = L.headset, cup = (x: number, y: number, w: number, h: number) => { g.beginPath(); ell(g, x, y, w / 2, h / 2); fillInk(g, hc, 0.007);
      g.beginPath(); ell(g, x - w * 0.08, y - h * 0.1, w * 0.2, h * 0.26); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); };
    if (side) {
      brush(g, [-0.2 * rx, 0.0], [-0.26 * rx, -1.3 * ry], [-0.05 * rx, -1.4 * ry], 0.024, 0.024, 0.02, INK); brush(g, [-0.2 * rx, 0.0], [-0.26 * rx, -1.3 * ry], [-0.05 * rx, -1.4 * ry], 0.012, 0.012, 0.01, hc);
      g.beginPath(); g.moveTo(-0.12 * rx, 0.2 * ry); g.quadraticCurveTo(0.05 * rx, 0.6 * ry, 0.62 * rx, 0.5 * ry); g.lineWidth = 0.012; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.005; g.strokeStyle = hc; g.stroke();
      g.beginPath(); g.arc(0.64 * rx, 0.5 * ry, 0.017, 0, 7); fillInk(g, '#c8343a', 0.005);
      cup(-0.18 * rx, 0.1 * ry, 0.062, 0.09);
    } else {
      for (const s of [-1, 1]) brush(g, [s * 1.02 * rx, -0.05 * ry], [s * 1.12 * rx, -1.32 * ry], [0, -1.42 * ry], 0.024, 0.024, 0.024, INK);
      for (const s of [-1, 1]) brush(g, [s * 1.02 * rx, -0.05 * ry], [s * 1.12 * rx, -1.32 * ry], [0, -1.42 * ry], 0.012, 0.012, 0.012, hc);
      const ms = back ? 1 : -1;   // boom on the character's left (screen-left from the front)
      if (!back) { g.beginPath(); g.moveTo(ms * 1.0 * rx, 0.22 * ry); g.quadraticCurveTo(ms * 0.9 * rx, 0.62 * ry, ms * 0.34 * rx, 0.56 * ry); g.lineWidth = 0.012; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.005; g.strokeStyle = hc; g.stroke();
        g.beginPath(); g.arc(ms * 0.3 * rx, 0.56 * ry, 0.017, 0, 7); fillInk(g, '#c8343a', 0.005); }
      for (const s of [-1, 1]) cup(s * 1.03 * rx, 0.05 * ry, 0.05, 0.085);
    }
  }
}
function wearTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.wearCol ?? '#f8f6f2', col2 = L.wearCol2 ?? INK, side = view === 'side', back = view === 'back';
  const tilt = side ? 0.04 : back ? -SHAPES[who].tilt : SHAPES[who].tilt;
  return mk(`wear:${who}:${view}`, rx * 3.2, ry * 3.9, rx * 1.6, ry * 1.95, 1100, (g) => {
    const shape = (P: () => void, c: string, band = '#c8bccf') => { inkUnder(g, P, 0.6); g.beginPath(); P(); g.fillStyle = c; g.fill(); celBand(g, P, 0.04, 0.02, band); };
    const outline = (P: () => void, w = OUT) => { g.beginPath(); P(); inkS(g, w); };
    const rotAt = (cx: number, cy: number, a: number) => { g.translate(cx, cy); g.rotate(a); g.translate(-cx, -cy); };
    if (isCloth(L)) {
      const sh = L.wear === 'shemagh', asym = sh ? 0.12 : 0;
      let P: () => void;
      if (back) P = () => { g.moveTo(-1.18 * rx, 0.2 * ry); g.bezierCurveTo(-1.3 * rx, -1.55 * ry, 1.3 * rx, -1.55 * ry, 1.18 * rx, 0.2 * ry); g.lineTo(1.32 * rx, (1.06 + asym) * ry);
        g.quadraticCurveTo(0.7 * rx, 1.25 * ry, 0.06 * rx, 1.78 * ry); g.quadraticCurveTo(-0.7 * rx, 1.25 * ry, -1.34 * rx, (1.08 - asym * 0.5) * ry); g.closePath(); };
      else if (side) P = () => { g.moveTo(0.8 * rx, -0.48 * ry); g.bezierCurveTo(0.95 * rx, -1.0 * ry, 0.1 * rx, -1.24 * ry, -0.45 * rx, -1.17 * ry);
        g.bezierCurveTo(-1.1 * rx, -1.05 * ry, -1.28 * rx, -0.4 * ry, -1.24 * rx, 0.3 * ry); g.lineTo(-1.18 * rx, 0.92 * ry);
        g.quadraticCurveTo(-0.5 * rx, 0.62 * ry, 0.1 * rx, 0.62 * ry); g.bezierCurveTo(0.12 * rx, 0.3 * ry, 0.18 * rx, -0.12 * ry, 0.42 * rx, -0.36 * ry);
        g.quadraticCurveTo(0.62 * rx, -0.46 * ry, 0.8 * rx, -0.48 * ry); g.closePath(); };
      else P = () => { g.moveTo(-1.22 * rx, (0.86 + asym) * ry); g.bezierCurveTo(-1.3 * rx, 0.1 * ry, -1.26 * rx, -1.2 * ry, 0, -1.17 * ry);
        g.bezierCurveTo(1.26 * rx, -1.2 * ry, 1.3 * rx, 0.1 * ry, 1.2 * rx, (0.8 - asym * 0.3) * ry); g.quadraticCurveTo(0.95 * rx, 0.62 * ry, 0.84 * rx, 0.5 * ry);
        g.bezierCurveTo(0.92 * rx, 0.1 * ry, 0.86 * rx, -0.36 * ry, 0.03 * rx, -0.6 * ry); g.bezierCurveTo(-0.86 * rx, -0.36 * ry, -0.92 * rx, 0.1 * ry, -0.84 * rx, 0.5 * ry);
        g.quadraticCurveTo(-0.95 * rx, 0.62 * ry, -1.22 * rx, (0.86 + asym) * ry); g.closePath(); };
      inkUnder(g, P, 0.6); clothFill(g, L, P, 0); celBand(g, P, 0.04, 0.03, '#cbbfd2');
      // starched folds (thin, tapered by the ink pass)
      g.strokeStyle = 'rgba(36,23,38,.4)'; g.lineWidth = 0.0055;
      const fl = (a: Pt, c: Pt, b: Pt) => { g.beginPath(); g.moveTo(a[0] * rx, a[1] * ry); g.quadraticCurveTo(c[0] * rx, c[1] * ry, b[0] * rx, b[1] * ry); g.stroke(); };
      if (back) { fl([-0.3, -0.8], [-0.4, 0.4], [-0.1, 1.4]); fl([0.4, -0.7], [0.5, 0.3], [0.25, 1.25]); }
      else if (side) { fl([0.55, -0.62], [-0.2, -0.5], [-0.85, 0.5]); fl([0.1, -0.95], [-0.6, -0.6], [-1.0, 0.1]); }
      else { fl([-0.18, -0.78], [-0.72, -0.5], [-1.04, 0.45]); fl([0.22, -0.8], [0.76, -0.5], [1.05, 0.42]); }
      outline(P);
      if (L.igal !== false) {   // two black cord rings on the crown, tilted per character
        g.save(); rotAt(0, -0.8 * ry, tilt);
        if (side) { cord(g, [-0.98 * rx, -0.52 * ry], [-0.2 * rx, -0.8 * ry], [0.6 * rx, -0.84 * ry], 0.034); cord(g, [-0.94 * rx, -0.66 * ry], [-0.22 * rx, -0.95 * ry], [0.54 * rx, -0.98 * ry], 0.032); }
        else { const dy = back ? 0.05 : -0.05; cord(g, [-1.03 * rx, (-0.58 + dy) * ry], [0, (-0.93 + dy) * ry], [1.03 * rx, (-0.58 + dy) * ry], 0.036);
          cord(g, [-0.97 * rx, (-0.72 + dy) * ry], [0, (-1.07 + dy) * ry], [0.97 * rx, (-0.72 + dy) * ry], 0.034); }
        g.restore();
      }
      return;
    }
    const by = -0.6 * ry;
    if (L.wearK) { staffWear(g, L, view, rx, ry, tilt, shape, outline, rotAt); return; }
    if (L.wear === 'kufi') {   // white knitted skull cap with a ribbed rim and crochet holes
      g.save(); rotAt(0, -0.8 * ry, tilt);
      const P = side ? () => { g.moveTo(-1.05 * rx, -0.36 * ry); g.bezierCurveTo(-1.15 * rx, -1.3 * ry, 0.95 * rx, -1.34 * ry, 0.92 * rx, -0.56 * ry); g.quadraticCurveTo(-0.1 * rx, -0.36 * ry, -1.05 * rx, -0.36 * ry); g.closePath(); }
        : () => { const lo = back ? -0.42 : -0.5; g.moveTo(-1.05 * rx, lo * ry); g.bezierCurveTo(-1.1 * rx, -1.32 * ry, 1.1 * rx, -1.32 * ry, 1.05 * rx, lo * ry); g.quadraticCurveTo(0, (lo + 0.14) * ry, -1.05 * rx, lo * ry); g.closePath(); };
      shape(P, col, '#d9d2df');
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = 'rgba(36,23,38,.2)';
      let r = 0; for (let y = -1.12 * ry; y < -0.5 * ry; y += 0.03, r++) for (let x = -1.1 * rx + (r % 2) * 0.015; x < 1.1 * rx; x += 0.03) { g.beginPath(); g.arc(x, y, 0.0052, 0, 7); g.fill(); }
      g.translate(0, -0.075); g.beginPath(); P(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); g.restore();
      outline(P); g.restore(); return;
    }
    if (L.wear === 'beanie') {   // knitted watch cap pulled low, pinched top, ribbed cuff
      g.save(); rotAt(0, -0.8 * ry, tilt);
      const lo = side ? -0.34 : -0.5, mid = side ? -0.4 : -0.42;
      const P = side ? () => { g.moveTo(-1.06 * rx, lo * ry); g.bezierCurveTo(-1.2 * rx, -1.2 * ry, -0.2 * rx, -1.4 * ry, 0.18 * rx, -1.3 * ry); g.bezierCurveTo(0.8 * rx, -1.16 * ry, 1.02 * rx, -0.85 * ry, 0.95 * rx, -0.5 * ry); g.quadraticCurveTo(0, mid * ry, -1.06 * rx, lo * ry); g.closePath(); }
        : () => { g.moveTo(-1.09 * rx, lo * ry); g.bezierCurveTo(-1.17 * rx, -1.2 * ry, -0.3 * rx, -1.38 * ry, 0.1 * rx, -1.32 * ry); g.bezierCurveTo(0.6 * rx, -1.3 * ry, 1.19 * rx, -1.1 * ry, 1.09 * rx, lo * ry); g.quadraticCurveTo(0, (mid + 0.1) * ry, -1.09 * rx, lo * ry); g.closePath(); };
      shape(P, col);
      g.save(); g.beginPath(); P(); g.clip();
      g.translate(0, -0.075); g.beginPath(); P(); g.lineWidth = 0.0065; g.strokeStyle = INK; g.stroke(); g.translate(0, 0.075);   // cuff fold
      g.lineWidth = 0.0035; g.strokeStyle = 'rgba(36,23,38,.45)'; for (let x = -1.2 * rx; x < 1.2 * rx; x += 0.022) { g.beginPath(); g.moveTo(x, -0.25 * ry); g.lineTo(x, -0.95 * ry); g.stroke(); }
      g.restore(); outline(P); g.restore(); return;
    }
    if (L.wear === 'beret') {   // soft disc flopping over one side, leather band, gold badge
      g.save(); if (back) { g.scale(-1, 1); }
      const P = side ? () => { g.moveTo(-1.02 * rx, by + 0.03); g.bezierCurveTo(-1.34 * rx, by - 0.05, -0.9 * rx, by - 0.22, -0.1 * rx, by - 0.2); g.quadraticCurveTo(0.72 * rx, by - 0.17, 0.88 * rx, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -1.02 * rx, by + 0.03); g.closePath(); }
        : () => { g.moveTo(-0.98 * rx, by + 0.02); g.bezierCurveTo(-1.08 * rx, by - 0.2, 0.2 * rx, by - 0.27, 0.9 * rx, by - 0.13); g.quadraticCurveTo(1.3 * rx, by - 0.06, 1.36 * rx, by + 0.035);
          g.quadraticCurveTo(1.12 * rx, by + 0.06, 0.96 * rx, by + 0.035); g.quadraticCurveTo(0, by + 0.05, -0.98 * rx, by + 0.02); g.closePath(); };
      shape(P, col, '#c0b6c8');
      g.save(); g.beginPath(); P(); g.clip(); const xb = side ? 0.88 : 0.96;
      g.beginPath(); g.moveTo(-1.1 * rx, by + 0.02); g.quadraticCurveTo(0, by + 0.05, xb * rx, by + 0.035); g.lineTo(xb * rx, by + 0.0); g.quadraticCurveTo(0, by + 0.018, -1.1 * rx, by - 0.012); g.closePath(); g.fillStyle = col2; g.fill(); g.restore();
      outline(P);
      if (!back) { const bx = side ? 0.62 * rx : -0.42 * rx, bby = by - 0.07; g.beginPath(); ell(g, bx, bby, 0.026, 0.032); fillInk(g, L.badge ?? '#e2b844', 0.005); g.beginPath(); g.arc(bx, bby, 0.011, 0, 7); g.fillStyle = '#2f5a3a'; g.fill(); }
      g.restore(); return;
    }
    // peaked police service cap: saddle crown (front raised), dark band, gold chin strap, gold badge, black visor with a pointed tip (side)
    const crown = side ? () => { g.moveTo(-0.9 * rx, by - 0.055); g.lineTo(-1.04 * rx, by - 0.18); g.quadraticCurveTo(-0.2 * rx, by - 0.24, 0.98 * rx, by - 0.275); g.lineTo(0.84 * rx, by - 0.055); g.closePath(); }
      : () => { g.moveTo(-0.92 * rx, by - 0.055); g.lineTo(-1.15 * rx, by - 0.2); g.quadraticCurveTo(-0.6 * rx, by - 0.25, 0, by - 0.285); g.quadraticCurveTo(0.6 * rx, by - 0.25, 1.15 * rx, by - 0.2); g.lineTo(0.92 * rx, by - 0.055); g.closePath(); };
    const bandP = side ? () => { g.rect(-0.92 * rx, by - 0.062, 1.78 * rx, 0.067); } : () => { g.moveTo(-0.95 * rx, by - 0.062); g.lineTo(0.95 * rx, by - 0.062); g.lineTo(0.95 * rx, by + 0.005); g.quadraticCurveTo(0, by + 0.02, -0.95 * rx, by + 0.005); g.closePath(); };
    shape(crown, col); outline(crown);
    shape(bandP, '#2b2a24', '#d4cad8'); outline(bandP, 0.009);
    if (!back) {
      g.beginPath(); g.moveTo(side ? -0.1 * rx : -0.9 * rx, by - 0.014); g.lineTo(side ? 0.84 * rx : 0.9 * rx, by - 0.014); g.lineWidth = 0.013; g.strokeStyle = '#d8b040'; rawInk++; g.stroke(); rawInk--;
      const V = side ? () => { g.moveTo(0.78 * rx, by - 0.004); g.lineTo(1.46 * rx, by + 0.066); g.quadraticCurveTo(1.0 * rx, by + 0.074, 0.7 * rx, by + 0.036); g.closePath(); }
        : () => { g.moveTo(-0.93 * rx, by + 0.0); g.quadraticCurveTo(0, by + 0.03, 0.93 * rx, by + 0.0); g.lineTo(0.8 * rx, by + 0.05); g.quadraticCurveTo(0, by + 0.098, -0.8 * rx, by + 0.05); g.closePath(); };
      shape(V, col2, '#a89cb0'); outline(V, 0.011);
      g.beginPath(); if (side) { g.moveTo(0.9 * rx, by + 0.02); g.lineTo(1.3 * rx, by + 0.055); } else { g.moveTo(-0.5 * rx, by + 0.045); g.quadraticCurveTo(0, by + 0.065, 0.5 * rx, by + 0.045); }
      g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke();
      const bx = side ? 0.62 * rx : 0, bby = by - 0.145;
      g.beginPath(); g.moveTo(bx, bby - 0.05); g.lineTo(bx + 0.016, bby - 0.03); g.lineTo(bx - 0.016, bby - 0.03); g.closePath(); fillInk(g, L.badge ?? '#e2b844', 0.004);
      g.beginPath(); ell(g, bx, bby, side ? 0.024 : 0.032, 0.036); fillInk(g, L.badge ?? '#e2b844', 0.006);
      g.beginPath(); ell(g, bx, bby, side ? 0.011 : 0.015, 0.017); g.fillStyle = '#2f5a3a'; g.fill();
    }
  });
}
/** hats: anchor = head centre (same frame as the head texture) */
export function hatTex(who: Who, view: View): PartTex | null {
  if (LOOKS[who].wear) return wearTex(who, view);
  const L = LOOKS[who]; if (!L.hat) return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol!, band = L.hatBand ?? INK, by0 = -ry * 0.58;
  const sd = view === 'side' ? 1 : 0;
  // SHAPE: hats sit askew (front: per-character tilt; side: brim snapped down at the front), brims are lenses with pointed,
  // up-turned tips (was flat ellipses), crowns are tapered with a pinch (was rounded domes)
  const tilt = view === 'side' ? (L.hat === 'cloche' ? 0.04 : 0.07) : view === 'back' ? -SHAPES[who].tilt : SHAPES[who].tilt;
  return mk(`hat:${who}:${view}`, rx * 3.2, ry * 2.6, rx * 1.6, ry * 1.85, 1100, (g) => {
    const by = L.hat === 'cloche' ? by0 - 0.025 : L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    /** brim lens: pointed tips lifted by `up`; half = front (lower) half only */
    const lens = (cx: number, hw: number, th: number, up: number, half: boolean) => {
      g.beginPath(); g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up); else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up); g.closePath(); fillInk(g, col);
    };
    if (L.hat === 'fedora') {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => { g.moveTo(-rx * 0.78, by); g.lineTo(-rx * 0.68, by - 0.15); g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19); g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195); g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15); g.lineTo(rx * 0.8, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.0, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx, by - 0.05); g.lineTo(rx, by - 0.058); g.lineTo(rx, by - 0.008); g.lineTo(-rx, by - 0.008); g.closePath(); g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      brush(g, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 0.002, 0.007, 0.001);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (L.hat === 'boater') {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(122,59,34,.45)'; for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) { g.beginPath(); g.moveTo(x, by - 0.125); g.lineTo(x + 0.01, by - 0.062); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g); g.beginPath(); ell(g, 0, by - 0.125, rx * 0.66, 0.026); fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (L.hat === 'cloche') {
      // bell pulled down on one side (asymmetric hem dipping toward the flower)
      const C = () => { g.moveTo(-rx * 1.12, by + 0.05); g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09); g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1.0, by + 0.09); g.lineTo(-rx * 1.12, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.beginPath(); g.moveTo(-rx * 1.2, by + 0.01); g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05); g.lineWidth = 0.035; g.strokeStyle = band; g.stroke(); g.restore();
      g.beginPath(); C(); inkS(g);
      const fx = sd ? -rx * 0.45 : rx * 0.62; // flower
      for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7); fillInk(g, '#f2e3c0', 0.005); }
      g.beginPath(); g.arc(fx, by - 0.04, 0.014, 0, 7); fillInk(g, '#f2b234', 0.005);
    } else if (L.hat === 'cap') {
      // crown puffs forward over a pointed peak (side) / a shield-shaped peak (front)
      const C = sd ? () => { g.moveTo(-rx * 1.06, by + 0.02); g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1.0, by - 0.23, rx * 1.22, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02); g.closePath(); }
        : () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill();
      if (L.hatCheck) {   // STAFF: flat cap in a bold check (two half-transparent stripe sets -> darker crossings), pattern follows the tilt
        g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = L.hatCheck; g.globalAlpha = 0.55;
        for (let x = -rx * 1.6; x < rx * 1.6; x += 0.042) g.fillRect(x, by - 0.3, 0.011, 0.4);
        for (let y = by - 0.3; y < by + 0.1; y += 0.042) g.fillRect(-rx * 1.6, y, rx * 3.2, 0.011);
        g.globalAlpha = 0.35; for (let x = -rx * 1.6 + 0.021; x < rx * 1.6; x += 0.042) g.fillRect(x, by - 0.3, 0.004, 0.4);
        g.globalAlpha = 1; g.restore();
      }
      celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.35)';
      for (const a of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(sd * rx * 0.1, by - 0.13); g.lineTo(a * rx * 1.4, by + 0.03); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g);
      g.beginPath(); g.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7); fillInk(g, col, 0.006);
      g.beginPath();
      if (sd) { g.moveTo(rx * 0.2, by + 0.015); g.lineTo(rx * 1.5, by + 0.07); g.quadraticCurveTo(rx * 1.0, by + 0.075, rx * 0.25, by + 0.05); g.closePath(); }
      else { g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); }
      fillInk(g, col);
    }
  });
}

// ---------- face layers (shared by everybody; anchor = their own centre) ----------
export type Expr = 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock'    // FACES: peak-only expressions (teeth grid / big open mouth) - the defaults are small asymmetric mouths
  | 'stern' | 'sleepy'           // GULF: stern = lidded eyes under low inner-down brows, flat mouth (the tracker); sleepy = heavy lids (the guard)
  | 'cheeky' | 'squint';         // STAFF: cheeky = bright eyes, one brow cocked, lopsided smirk (the mascot); squint = narrowed, peering eyes (the inspector)
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid' | 'squint';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk' | 'stern' | 'cocky';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit';
// FACES: RC default = lidded deadpan eye + thick angled brow + small (10-15 % HW) asymmetric mouth; teeth grids only for rage / fake / grin
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK}> = {
  neutral: {e: 'lid', b: 'flat', m: 'line'}, happy: {e: 'happy', b: 'up', m: 'smile'}, fake: {e: 'wide', b: 'high', m: 'teeth'},
  sad: {e: 'dot', b: 'worried', m: 'frown'}, smirk: {e: 'half', b: 'smirk', m: 'smirk'}, worried: {e: 'wide', b: 'worried', m: 'wavy'},
  surprised: {e: 'wide', b: 'high', m: 'o'}, closed: {e: 'closed', b: 'flat', m: 'smile'}, wink: {e: 'wink', b: 'smirk', m: 'smirk'},
  angry: {e: 'lid', b: 'angry', m: 'frown'}, smug: {e: 'half', b: 'smirk', m: 'smile'}, tired: {e: 'tired', b: 'worried', m: 'pant'}, proud: {e: 'lid', b: 'up', m: 'smirk'},
  rage: {e: 'dot', b: 'angry', m: 'grit'}, grin: {e: 'wide', b: 'up', m: 'grin'}, shock: {e: 'wide', b: 'high', m: 'teeth'},
  stern: {e: 'lid', b: 'stern', m: 'line'}, sleepy: {e: 'tired', b: 'up', m: 'line'},
  cheeky: {e: 'dot', b: 'cocky', m: 'smirk'}, squint: {e: 'squint', b: 'stern', m: 'line'},
};
export type Vis = 'M' | 'A' | 'E' | 'O';
const EX = 0.075;   // eye half spacing
/** q = pupil offset step (-2..2, toward the gaze target) for eyes that have whites; black-oval eyes move as a whole (rig) */
export function eyesTex(k: EyeK, q = 0): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.0085;
  return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EX; let kk = k;
      if (k === 'wink') kk = s > 0 ? 'happy' : 'dot';
      g.beginPath();
      if (kk === 'dot') { ell(g, x, 0, 0.019, 0.027); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - 0.006, -0.01, 0.0055, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'wide') { ell(g, x, 0, 0.034, 0.038); fillInk(g, '#fff', 0.008); g.beginPath(); g.arc(x + px, 0.004, 0.014, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + px - 0.004, -0.001, 0.004, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'lid') { // FACES: RC deadpan - tall black oval, flat upper lid cutting across the top third, lid bar tilts down toward the nose
        g.save(); g.beginPath(); g.moveTo(x - 0.05, -0.006 + s * 0.002); g.lineTo(x + 0.05, -0.006 - s * 0.002); g.lineTo(x + 0.05, 0.06); g.lineTo(x - 0.05, 0.06); g.closePath(); g.clip();
        g.beginPath(); ell(g, x, 0.004, 0.0205, 0.03); g.fillStyle = INK; g.fill(); g.restore();
        brush(g, [x - s * 0.031, -0.0075 - 0.0005], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004); }
      else if (kk === 'happy') brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);   // SHAPE: tapered arcs
      else if (kk === 'closed') brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else if (kk === 'blink') { g.moveTo(x - 0.022, 0.004); g.quadraticCurveTo(x, 0.01, x + 0.022, 0.004); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke(); }
      else if (kk === 'squint') {   // STAFF: peering slit under a heavy straight lid; the screen-right eye narrower (asymmetric, suspicious)
        const o = s > 0 ? 0.008 : 0.013;
        g.save(); g.beginPath(); g.rect(x - 0.05, -0.002, 0.1, o + 0.002); g.clip(); g.beginPath(); ell(g, x, 0.002, 0.021, 0.026); g.fillStyle = INK; g.fill(); g.restore();
        brush(g, [x - s * 0.034, -0.005 - s * 0.002], [x, -0.006], [x + s * 0.034, -0.001], 0.009, 0.0115, 0.004);
        brush(g, [x - 0.02, o + 0.008], [x, o + 0.012], [x + 0.022, o + 0.006], 0.0015, 0.0045, 0.0015, 'rgba(36,23,38,.7)');
      }
      else if (kk === 'half' || kk === 'tired') {
        g.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI); g.closePath(); g.fillStyle = INK; g.fill();
        g.beginPath(); g.moveTo(x - 0.03, -0.001); g.lineTo(x + 0.03, -0.001); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke();
        if (kk === 'tired') { g.beginPath(); g.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      }
    }
  });
}
/** SHAPE: brows are wedges - thick blunt inner end (24 mm), tapering to a point outside (was a uniform 15 mm stroke) */
export function browsTex(k: BrowK): PartTex {
  return mk(`brows3:${k}`, 0.36, 0.15, 0.18, 0.075, 1300, (g) => {
    for (const s of [-1, 1]) {
      // FACES: RC brows are blunt dark slabs 4-6 % HW thick, ~23 % HW long, close to the eyes, always tilted
      const i = s * 0.022, o = s * 0.134, W0 = 0.029, WM = 0.026, W1 = 0.011;
      const b = (y0: number, cy: number, y1: number, w0 = W0) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
      if (k === 'flat') b(0.01, -0.004, -0.004);
      else if (k === 'up') b(0.002, -0.026, -0.002);
      else if (k === 'high') b(-0.016, -0.044, -0.018);
      else if (k === 'worried') b(-0.024, -0.008, 0.012);
      else if (k === 'angry') b(0.022, 0.002, -0.014, 0.028);
      else if (k === 'stern') b(0.017, 0.003, -0.008, 0.03);   // GULF: calm stern - inner end down, flatter than angry, heavy
      else if (k === 'smirk') { if (s > 0) b(-0.012, -0.042, -0.014); else b(0.012, 0.008, 0.004); }
      else if (k === 'cocky') { if (s > 0) b(-0.002, -0.03, -0.012); else b(0.014, 0.006, 0.0, 0.03); }   // STAFF: one brow cocked (fits under a low beanie cuff)
    }
  });
}
export function mouthTex(m: MouthK, v: Vis): PartTex {
  return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    const L = 0.0095; g.strokeStyle = INK; g.lineWidth = L;
    const openD = (w: number, h: number, teeth = true) => { // open "D" mouth with tongue + top teeth
      const P = () => { g.moveTo(-w, -0.012); g.quadraticCurveTo(0, -0.022, w, -0.012); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, -0.012); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#6a1e2a'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, h, w * 0.65, h * 0.5); g.fillStyle = '#e8737a'; g.fill();
      if (teeth) { g.fillStyle = '#fff'; g.fillRect(-w, -0.03, w * 2, 0.026); }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const teethBox = (w: number, h: number, gap: number) => { // rounded box of teeth (reference "grin")
      const P = () => { const r = Math.min(h / 2, 0.02); g.moveTo(-w + r, -h / 2); g.lineTo(w - r, -h / 2); g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); g.lineTo(w, h / 2 - r); g.quadraticCurveTo(w, h / 2, w - r, h / 2); g.lineTo(-w + r, h / 2); g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); g.lineTo(-w, -h / 2 + r); g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = gap > 0 ? '#6a1e2a' : '#fff'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff';
      if (gap > 0) { g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2); g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2); }
      g.lineWidth = 0.005; g.strokeStyle = INK; const n = Math.round(w / 0.019);
      for (let i = -n + 1; i < n; i++) { g.beginPath(); g.moveTo(i * (w / n), -h / 2); g.lineTo(i * (w / n), h / 2); g.stroke(); }
      g.beginPath(); g.moveTo(-w, gap > 0 ? -gap / 2 : 0); g.lineTo(w, gap > 0 ? -gap / 2 : 0); if (gap > 0) { g.moveTo(-w, gap / 2); g.lineTo(w, gap / 2); } g.stroke();
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const talkOpen = v !== 'M';
    if (m === 'teeth' || m === 'grit') {
      const w = m === 'teeth' ? 0.06 : 0.048;   // FACES: peak-only (rage / fake / shock)
      teethBox(w, v === 'A' ? 0.06 : v === 'O' ? 0.055 : 0.042, v === 'A' ? 0.022 : v === 'O' ? 0.016 : v === 'E' ? 0.008 : 0);
      if (m === 'teeth') { g.beginPath(); g.moveTo(-w - 0.012, -0.016); g.quadraticCurveTo(-w - 0.004, -0.004, -w, 0.0); g.moveTo(w + 0.012, -0.016); g.quadraticCurveTo(w + 0.004, -0.004, w, 0.0); g.lineWidth = 0.007; g.stroke(); }
      return;
    }
    if (talkOpen) {
      // FACES: talking shapes stay small (A ~14 % HW); only 'grin' opens wide
      if (v === 'A') openD(m === 'grin' ? 0.058 : 0.036, m === 'grin' ? 0.065 : 0.045, m === 'grin');
      else if (v === 'E') openD(m === 'grin' ? 0.06 : 0.038, 0.026, m === 'grin');
      else { g.beginPath(); ell(g, 0.003, 0.01, 0.019, 0.025); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
      return;
    }
    g.beginPath();
    // FACES: RC mouths are SMALL (10-15 % HW = 50-75 mm) and asymmetric - one corner higher / off-centre
    if (m === 'line') brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);
    else if (m === 'smile') brush(g, [-0.03, -0.002], [0.0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (m === 'grin') openD(0.058, 0.065);
    else if (m === 'frown') brush(g, [-0.03, 0.01], [-0.004, -0.012], [0.028, 0.018], 0.005, 0.011, 0.004);
    else if (m === 'smirk') { brush(g, [-0.026, 0.008], [0.008, 0.014], [0.036, -0.012], 0.004, 0.0105, 0.006); g.beginPath(); g.moveTo(0.032, -0.02); g.quadraticCurveTo(0.043, -0.011, 0.038, -0.003); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'o') { ell(g, 0.004, 0.008, 0.016, 0.021); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
    else if (m === 'wavy') { g.moveTo(-0.03, 0.006); for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015); g.lineWidth = 0.0075; g.stroke(); }
    else if (m === 'pant') { ell(g, 0, 0.012, 0.03, 0.026); g.fillStyle = '#6a1e2a'; g.fill(); g.save(); g.clip(); g.beginPath(); ell(g, 0, 0.034, 0.02, 0.014); g.fillStyle = '#e8737a'; g.fill(); g.restore(); g.beginPath(); ell(g, 0, 0.012, 0.03, 0.026); inkS(g, L); }
  });
}
/** per-character face accessories that move with the face: glasses, mustache, blush (anchor = head centre) */
export function accTex(who: Who): PartTex {
  const L = LOOKS[who];
  return mk(`acc2:${who}`, 0.44, L.beard ? 0.46 : 0.32, 0.22, 0.16, 1200, (g) => {
    g.fillStyle = 'rgba(232,110,100,.14)'; for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.128, 0.058, 0.03, 0.018); g.fill(); }
    // GULF: goatee under the lower lip (slides with the mouth, overlaps the jaw band painted on the head), pencil moustache, stubbly lip
    if (L.beard === 'full') { g.beginPath(); g.moveTo(-0.046, 0.168); g.quadraticCurveTo(0.002, 0.158, 0.05, 0.17); g.quadraticCurveTo(0.044, 0.232, 0.004, 0.262); g.quadraticCurveTo(-0.038, 0.232, -0.046, 0.168); g.closePath(); fillInk(g, L.beardCol ?? '#2a2226', 0.006); }
    if (L.beard === 'goatee') {   // STAFF: little pointed chin tuft + soul patch, hair colour
      const gc = L.beardCol ?? L.hair;
      g.beginPath(); g.moveTo(-0.03, 0.17); g.quadraticCurveTo(0.004, 0.162, 0.034, 0.168); g.quadraticCurveTo(0.03, 0.205, 0.012, 0.236); g.lineTo(0.006, 0.252); g.quadraticCurveTo(-0.022, 0.215, -0.03, 0.17); g.closePath(); fillInk(g, gc, 0.0055);
      g.beginPath(); g.moveTo(-0.008, 0.138); g.lineTo(0.012, 0.137); g.lineTo(0.003, 0.155); g.closePath(); fillInk(g, gc, 0.004);
    }
    if (L.shades && L.wearK !== 'ballcap' && L.wearK !== 'backcap') {   // STAFF: dark sunglasses pushed up above the brows (cap wearers: on the cap, wear layer)
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.03, -0.142); g.lineTo(s * 0.112, -0.146); g.quadraticCurveTo(s * 0.116, -0.112, s * 0.08, -0.104); g.quadraticCurveTo(s * 0.036, -0.104, s * 0.03, -0.142); g.closePath(); fillInk(g, '#1c1a22', 0.0065);
        g.beginPath(); g.moveTo(s * 0.05, -0.136); g.lineTo(s * 0.075, -0.137); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); }
      g.beginPath(); g.moveTo(-0.032, -0.14); g.quadraticCurveTo(0, -0.15, 0.032, -0.14); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.112, -0.144); g.lineTo(s * 0.165, -0.15); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke(); }
    }
    if (L.beard === 'stubble') { g.save(); g.beginPath(); ell(g, 0.004, 0.074, 0.066, 0.02); g.fillStyle = 'rgba(58,48,70,.16)'; g.fill(); g.clip(); g.fillStyle = 'rgba(40,30,48,.45)'; rs = 11;
      for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((rnd() * 2 - 1) * 0.066, 0.074 + (rnd() * 2 - 1) * 0.02, 0.0026, 0, 7); g.fill(); } g.restore(); }
    if (L.stache === 'thin') { brush(g, [-0.004, 0.07], [-0.03, 0.066], [-0.056, 0.082], 0.007, 0.0085, 0.0015); brush(g, [0.006, 0.069], [0.032, 0.064], [0.058, 0.076], 0.007, 0.0085, 0.0015); }
    if (L.mustache) { const P = () => { g.moveTo(0, 0.045); g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065); g.quadraticCurveTo(-0.035, 0.062, 0, 0.07); g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065); g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045); g.closePath(); };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#bfbac6' : L.hair, 0.007); }
    if (L.glasses) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * EX, 0.006, 0.043, 0, 7); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
      g.beginPath(); g.moveTo(-EX + 0.043, 0.001); g.quadraticCurveTo(0, -0.011, EX - 0.043, 0.001); g.lineWidth = 0.0065; g.stroke(); }
  });
}
// ---------- props ----------
/** wicker basket hanging from the hand (anchor = top of the handle) */
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    g.beginPath(); g.moveTo(-0.07, 0.07); g.lineTo(-0.06, 0.045); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
/** STAFF hand tools the rig can draw in the RIGHT hand (PersonP.tool; optional - a set prop at charPts(...).handR works too).
 *  hammer: hand frame (pivot = wrist end of the fist, canvas +y = along the forearm) so it swings with the arm; striking face on -x.
 *  pencil / megaphone: upright frame at the hand (the rig cancels the arm rotation); side view points +x (the facing side).
 *  card: score card, anchor = bottom centre (the rig puts it between both hands for 'raise2'); `text` = what is written on it. */
export type Tool = 'hammer' | 'pencil' | 'megaphone' | 'card';
export function toolTex(k: Tool, view: View, text = '10'): PartTex {
  const side = view === 'side';
  if (k === 'hammer') return mk(`tool:hammer2`, 0.26, 0.4, 0.13, 0.06, 1000, (g) => {
    g.beginPath(); g.moveTo(-0.012, -0.025); g.lineTo(0.012, -0.025); g.lineTo(0.015, 0.245); g.lineTo(-0.015, 0.245); g.closePath(); fillInk(g, '#bb844c', 0.007);
    strokeP(g, [[-0.004, 0.05], [-0.004, 0.23]], 0.005, 'rgba(255,255,255,.35)');
    const H = () => { g.moveTo(-0.075, 0.232); g.lineTo(-0.075, 0.29); g.lineTo(-0.058, 0.284); g.lineTo(0.014, 0.281); g.quadraticCurveTo(0.054, 0.294, 0.08, 0.318); g.quadraticCurveTo(0.066, 0.276, 0.018, 0.24); g.lineTo(-0.058, 0.238); g.closePath(); };
    g.beginPath(); H(); fillInk(g, '#767a84', 0.008);
    strokeP(g, [[-0.054, 0.248], [0.008, 0.248]], 0.005, 'rgba(255,255,255,.45)');
  });
  if (k === 'pencil') return mk(`tool:pencil2:${side}`, 0.2, 0.2, 0.1, 0.1, 1100, (g) => {
    const [e, t]: [Pt, Pt] = side ? [[-0.036, -0.078], [0.03, 0.064]] : [[0.046, -0.078], [-0.016, 0.066]];
    const d = Math.hypot(t[0] - e[0], t[1] - e[1]), nx = -(t[1] - e[1]) / d * 0.0095, ny = (t[0] - e[0]) / d * 0.0095, m: Pt = [t[0] - (t[0] - e[0]) * 0.17, t[1] - (t[1] - e[1]) * 0.17];
    g.beginPath(); poly(g, [[e[0] + nx, e[1] + ny], [m[0] + nx, m[1] + ny], t, [m[0] - nx, m[1] - ny], [e[0] - nx, e[1] - ny]]); fillInk(g, '#f2c43c', 0.006);
    g.beginPath(); poly(g, [[m[0] + nx, m[1] + ny], t, [m[0] - nx, m[1] - ny]]); g.fillStyle = '#f1dcb8'; g.fill(); g.beginPath(); g.arc(t[0], t[1], 0.0055, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(e[0], e[1], 0.0105, 0, 7); fillInk(g, '#e88a96', 0.005);
  });
  if (k === 'megaphone') return mk(`tool:mega:${side}`, 0.4, 0.26, 0.14, 0.15, 1000, (g) => {
    const ax = -0.036, x0 = side ? -0.075 : -0.065, x1 = side ? 0.175 : 0.12, r0 = 0.02, r1 = side ? 0.07 : 0.075, ex = side ? 0.022 : 0.042;
    g.beginPath(); g.rect(-0.012, ax, 0.024, 0.04); fillInk(g, '#3a3640', 0.005);   // pistol grip into the fist
    const C = () => { g.moveTo(x0, ax - r0); g.lineTo(x1, ax - r1); g.lineTo(x1, ax + r1); g.lineTo(x0, ax + r0); g.closePath(); };
    g.beginPath(); C(); fillInk(g, '#f4f1ea', 0.0075);
    g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = '#d0442a'; g.beginPath(); g.moveTo(x0 + (x1 - x0) * 0.55, ax - 0.2); g.lineTo(x0 + (x1 - x0) * 0.68, ax - 0.2); g.lineTo(x0 + (x1 - x0) * 0.68, ax + 0.2); g.lineTo(x0 + (x1 - x0) * 0.55, ax + 0.2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(80,70,110,.16)'; g.fillRect(x0, ax + 0.006, x1 - x0, 0.1); g.restore();
    g.beginPath(); g.rect(x0 - 0.016, ax - r0 * 0.8, 0.018, r0 * 1.6); fillInk(g, '#3a3640', 0.005);   // mouthpiece
    g.beginPath(); ell(g, x1, ax, ex, r1); fillInk(g, '#d0442a', 0.0075); g.beginPath(); ell(g, x1 + ex * 0.15, ax, ex * 0.62, r1 * 0.78); g.fillStyle = '#3a2a30'; g.fill();
  });
  return mk(`tool:card:${side}:${text}`, 0.54, 0.4, 0.27, 0.36, 1000, (g) => {
    const W = side ? 0.11 : 0.22, H = 0.3, r = 0.026, P = () => { g.moveTo(-W + r, -H); g.lineTo(W - r, -H); g.quadraticCurveTo(W, -H, W, -H + r); g.lineTo(W, -r); g.quadraticCurveTo(W, 0, W - r, 0); g.lineTo(-W + r, 0);
      g.quadraticCurveTo(-W, 0, -W, -r); g.lineTo(-W, -H + r); g.quadraticCurveTo(-W, -H, -W + r, -H); g.closePath(); };   // side view: the card turned ~60 deg (half width)
    inkUnder(g, P, 0.6); g.beginPath(); P(); g.fillStyle = '#fbfaf6'; g.fill(); celBand(g, P, 0.03, -0.02); g.beginPath(); P(); inkS(g, 0.012);
    if (!text) return;
    g.save(); g.scale(side ? 0.0005 : 0.001, 0.001); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${text.length > 2 ? 150 : 205}px "Arial Black", Arial, sans-serif`; g.fillText(text, 0, -146); g.restore();
  });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}
