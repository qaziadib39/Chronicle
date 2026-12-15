// The small animals, redrawn for v0.11 from the vault note "Animals - Reference Study (Birds, Goats,
// Horses, Donkeys)" (shape notes only, never the reference pictures): silhouette first, three shades
// with darker far legs, the warm-brown outline, 4-frame walks with legs in pairs, and idle poses.
// Each animal keeps one signature mark that tells it apart at game size: the horse's dark mane and
// tail, the donkey's long ears and pale muzzle, the goat's upright tail, beard and swept-back horns,
// the cat's big head and raised tail, the hen's comb, the crab's raised claws, the pigeon's wing bars,
// the gull's black wing tips. Coat colours stay the animals' own (they are not snapped to the place
// palette); which animals live where is set in each place's data (src/data/life/*), #needs-review.
import { R, O, type G } from './paint';
import { legs4, finish } from './animalArt';

export type Pose = 0 | 1 | 2 | 3 | 'graze' | 'sit' | 'sleep' | 'peck' | 'fly';
export type SmallAnimal = 'horse' | 'donkey' | 'goat' | 'cat' | 'chicken' | 'crab' | 'pigeon' | 'bird' | 'gull';

/** Canvas size of each animal's drawing (the outline adds 1 px round it). */
export const SMALL_SIZE: Record<SmallAnimal, [number, number]> = {
  horse: [26, 20], donkey: [21, 16], goat: [17, 13], cat: [13, 10], chicken: [10, 10], crab: [15, 9], pigeon: [10, 8], bird: [7, 6], gull: [15, 7],
};

/** Poses each animal has besides its 4 walk (or flap) frames. */
export const SMALL_POSES: Record<SmallAnimal, Pose[]> = {
  horse: ['graze'], donkey: ['graze'], goat: ['graze'], cat: ['sit', 'sleep'], chicken: ['peck'], crab: [], pigeon: ['peck', 'fly'], bird: ['peck', 'fly'], gull: [],
};

const EYE = '#1d1420';
const walk = (p: Pose): 0 | 1 | 2 | 3 => (typeof p === 'number' ? p : 1);

function horse(g: G, p: Pose): void {
  const coat = '#8a5232', far = '#5e3520', mane = '#2a1a14', light = '#a8683e', muzzle = '#6a3c26';
  legs4(g, [19, 17, 8, 6], 13, 7, coat, far, walk(p));
  [19, 17, 8, 6].forEach((x) => R(g, mane, x, 19, 1, 1)); // hooves
  R(g, coat, 5, 7, 15, 6); R(g, coat, 6, 6, 12, 1); R(g, light, 7, 7, 3, 2); R(g, light, 16, 7, 2, 2); // shoulder and rump catch the light
  R(g, mane, 2, 7, 3, 2); R(g, mane, 2, 9, 2, 5 + (p === 1 || p === 3 ? 1 : 0)); // tail
  if (p === 'graze') { R(g, coat, 18, 8, 4, 5); R(g, coat, 21, 12, 3, 5); R(g, muzzle, 22, 16, 3, 2); R(g, mane, 18, 7, 2, 4); R(g, EYE, 22, 13, 1, 1); }
  else { R(g, coat, 18, 3, 4, 6); R(g, coat, 20, 1, 4, 4); R(g, muzzle, 23, 3, 3, 2); R(g, mane, 17, 1, 2, 7); R(g, mane, 20, 0, 1, 1); R(g, coat, 22, 0, 1, 1); R(g, EYE, 22, 2, 1, 1); }
  finish(g);
}

function donkey(g: G, p: Pose): void {
  const coat = '#8c8072', far = '#5a5046', pale = '#ddd4c4', dark = '#4e463e';
  legs4(g, [14, 13, 6, 5], 11, 5, coat, far, walk(p));
  [14, 13, 6, 5].forEach((x) => R(g, dark, x, 15, 1, 1));
  R(g, coat, 4, 6, 11, 5); R(g, pale, 6, 10, 8, 1); R(g, dark, 4, 5, 10, 1); // the dark stripe along the back
  R(g, coat, 2, 6, 2, 1); R(g, coat, 2, 7, 1, 3); R(g, dark, 1, 10, 2, 1); // thin tail with a dark tuft
  if (p === 'graze') { R(g, coat, 13, 7, 3, 4); R(g, coat, 15, 10, 3, 4); R(g, pale, 17, 13, 3, 2); R(g, dark, 13, 4, 1, 3); R(g, dark, 15, 4, 1, 3); R(g, EYE, 16, 11, 1, 1); }
  else { R(g, coat, 13, 3, 3, 5); R(g, coat, 15, 2, 4, 3); R(g, pale, 18, 3, 3, 2); R(g, dark, 13, 2, 2, 3); R(g, coat, 14, 0, 1, 3); R(g, coat, 16, 0, 1, 3); R(g, dark, 14, 0, 1, 1); R(g, dark, 16, 0, 1, 1); R(g, EYE, 17, 3, 1, 1); }
  finish(g);
}

function goat(g: G, p: Pose): void {
  const coat = '#5e4a3c', far = '#3e3028', belly = '#8a725e', horn = '#b8a888', dark = '#2e241e';
  legs4(g, [12, 11, 5, 4], 9, 4, coat, far, walk(p));
  R(g, coat, 4, 5, 9, 4); R(g, belly, 5, 8, 7, 1); R(g, coat, 3, 3, 1, 2); R(g, coat, 3, 2, 1, 1); // short tail held up
  if (p === 'graze') { R(g, coat, 12, 6, 2, 4); R(g, coat, 13, 9, 3, 3); R(g, horn, 12, 5, 1, 1); R(g, horn, 11, 4, 1, 1); R(g, dark, 15, 11, 1, 1); R(g, EYE, 14, 9, 1, 1); }
  else {
    R(g, coat, 12, 3, 2, 4); R(g, coat, 13, 2, 3, 3); R(g, coat, 15, 4, 2, 1); R(g, dark, 14, 5, 1, 3); R(g, dark, 15, 7, 1, 1); // the beard
    R(g, horn, 13, 1, 1, 1); R(g, horn, 12, 0, 1, 1); R(g, horn, 11, 0, 1, 1); R(g, horn, 10, 1, 1, 1); R(g, horn, 10, 2, 1, 1); // horns swept back over the neck
    R(g, belly, 12, 3, 1, 1); R(g, EYE, 14, 3, 1, 1);
  }
  finish(g);
}

function cat(g: G, p: Pose): void {
  const coat = '#c47a3e', far = '#8a4e22', stripe = '#8a4e22', cream = '#ecc89a';
  if (p === 'sleep') { R(g, coat, 2, 6, 8, 3); R(g, coat, 3, 5, 6, 1); R(g, coat, 8, 4, 3, 4); R(g, coat, 8, 3, 1, 1); R(g, coat, 10, 3, 1, 1); R(g, coat, 1, 8, 2, 1); [3, 5, 7].forEach((x) => R(g, stripe, x, 5, 1, 1)); R(g, stripe, 9, 6, 1, 1); }
  else if (p === 'sit') {
    R(g, coat, 4, 4, 4, 5); R(g, coat, 3, 7, 6, 2); R(g, coat, 6, 1, 4, 4); R(g, coat, 6, 0, 1, 1); R(g, coat, 9, 0, 1, 1); R(g, cream, 8, 3, 2, 1);
    R(g, coat, 1, 8, 2, 1); R(g, coat, 1, 6, 1, 2); [4, 6].forEach((x) => R(g, stripe, x, 5, 1, 1)); R(g, far, 7, 7, 1, 2); R(g, EYE, 8, 2, 1, 1);
  } else {
    legs4(g, [8, 7, 3, 2], 7, 3, coat, far, walk(p));
    R(g, coat, 2, 4, 7, 3); [3, 5, 7].forEach((x) => R(g, stripe, x, 4, 1, 1));
    R(g, coat, 8, 1, 4, 4); R(g, coat, 8, 0, 1, 1); R(g, coat, 11, 0, 1, 1); R(g, cream, 11, 3, 1, 1); R(g, EYE, 10, 2, 1, 1);
    const up = p === 1 || p === 3 ? 0 : 1; R(g, coat, 1, 2 + up, 1, 3 - up); R(g, coat, 0, 1 + up, 1, 2); // tail raised, tip swaying
  }
  finish(g);
}

function chicken(g: G, p: Pose): void {
  const body = '#b8743a', wing = '#8a4e26', tail = '#5a3018', comb = '#c43d3d', beak = '#e8c46a', leg = '#e8a43a';
  const f = walk(p);
  R(g, leg, 4 + (f === 0 ? -1 : f === 2 ? 1 : 0), 7, 1, 3); R(g, leg, 5 + (f === 0 ? 1 : f === 2 ? -1 : 0), 7, 1, 3 - (f === 1 ? 1 : 0));
  O(g, body, 4.5, 5, 3.5, 2.5); R(g, wing, 3, 4, 3, 2); R(g, tail, 0, 1, 2, 4); R(g, tail, 1, 0, 1, 1);
  if (p === 'peck') { R(g, body, 6, 4, 2, 3); R(g, comb, 7, 3, 2, 1); R(g, beak, 8, 6, 1, 1); R(g, comb, 7, 7, 1, 1); R(g, EYE, 7, 5, 1, 1); }
  else { R(g, body, 6, 1, 2, 4); R(g, comb, 6, 0, 2, 1); R(g, beak, 8, 2, 1, 1); R(g, comb, 8, 3, 1, 1); R(g, EYE, 7, 1, 1, 1); }
  finish(g);
}

/** A sandy ghost crab, seen from above: oval body, two raised claws, three legs a side that shuffle. */
function crab(g: G, p: Pose): void {
  const shell = '#c8b48a', back = '#9a8462', leg = '#8a7656', f = walk(p) % 2;
  for (let i = 0; i < 3; i++) { const y = 5 + i, s = (i + f) % 2; R(g, leg, 1 + s, y, 3, 1); R(g, leg, 11 - s, y, 3, 1); R(g, leg, s, y + 1, 1, 1); R(g, leg, 14 - s, y + 1, 1, 1); }
  O(g, shell, 7.5, 5, 3.5, 2.5); R(g, back, 6, 5, 3, 1);
  R(g, shell, 4, 3, 1, 1); R(g, shell, 10, 3, 1, 1); // arms
  R(g, shell, 2, 1 + f, 3, 2); R(g, back, 3, 1 + f, 1, 1); R(g, shell, 10, 2 - f, 3, 2); R(g, back, 11, 2 - f, 1, 1); // open claws, one up, one down
  R(g, back, 6, 2, 1, 2); R(g, back, 9, 2, 1, 2); R(g, EYE, 6, 1, 1, 1); R(g, EYE, 9, 1, 1, 1); // eyes on stalks
  finish(g);
}

function pigeon(g: G, p: Pose): void {
  const body = '#8a8f9e', wingc = '#b4b8c4', bar = '#3a3a48', tail = '#5a5e6c', sheen = '#5aa08a', leg = '#d87a7a';
  if (p === 'fly') { O(g, body, 5, 4, 3, 1.5); R(g, wingc, 2, 0, 3, 3); R(g, bar, 2, 2, 3, 1); R(g, tail, 0, 4, 2, 2); R(g, body, 7, 2, 2, 2); R(g, '#e8c46a', 9, 3, 1, 1); finish(g); return; }
  const down = p === 'peck' ? 2 : 0, f = walk(p);
  R(g, leg, 4, 6, 1, 2); R(g, leg, 5 + (f % 2), 6, 1, 2);
  O(g, body, 4.5, 4.5, 3.5, 2); R(g, wingc, 3, 3, 3, 2); R(g, bar, 3, 4, 3, 1); R(g, bar, 4, 5, 2, 1); R(g, tail, 0, 4, 2, 2);
  R(g, body, 7, 1 + down, 2, 3); R(g, sheen, 7, 3 + down, 2, 1); R(g, '#c8a08a', 9, 2 + down, 1, 1); R(g, EYE, 8, 1 + down, 1, 1);
  finish(g);
}

/** A sparrow-sized bird: a teardrop with a tail line and one signature patch (a dark cap). */
function bird(g: G, p: Pose): void {
  const body = '#8a6a4a', cap = '#4a3428', breast = '#c8b08a';
  if (p === 'fly') { R(g, body, 1, 3, 4, 1); R(g, body, 4, 2, 2, 1); R(g, cap, 5, 2, 1, 1); R(g, body, 0, 0, 1, 1); R(g, body, 1, 1, 2, 2); R(g, body, 5, 0, 1, 1); R(g, body, 3, 1, 2, 2); finish(g); return; } // wings up in a V
  const down = p === 'peck' ? 1 : 0;
  R(g, body, 1, 2, 4, 2); R(g, breast, 2, 3, 3, 1); R(g, body, 0, 2, 1, 1); R(g, body, 4, 1 + down, 2, 2); R(g, cap, 4, 1 + down, 2, 1); R(g, '#e8c46a', 6, 2 + down, 1, 1);
  R(g, '#5a4030', 2, 4, 1, 2); R(g, '#5a4030', 3 + (walk(p) % 2), 4, 1, 2);
  finish(g);
}

/** A gull in flight, seen from below: white body, grey wings that flap, black tips. */
function gull(g: G, p: Pose): void {
  // v0.12: a shallow "M" in flight (wrists high, black tips lower), a grey back and a white body
  // with a cool grey shadow so it shows on pale sand (vault bird study). The old frames read as a line.
  const white = '#f4f2ec', shade = '#c8ccd4', grey = '#9ea4ae', tip = '#2a2a30', bill = '#e8c44a', up = walk(p) % 2;
  R(g, white, 5, 3, 5, 2); R(g, shade, 5, 4, 5, 1); R(g, white, 10, 3, 1, 1); R(g, bill, 11, 3, 1, 1); R(g, white, 3, 3, 2, 1); // body, head, bill, tail
  if (up) { // wings up: inner wing rises to the wrist, outer wing falls to a black tip
    R(g, grey, 4, 2, 2, 1); R(g, grey, 3, 1, 2, 1); R(g, grey, 1, 1, 2, 1); R(g, tip, 0, 2, 2, 1);
    R(g, grey, 9, 2, 2, 1); R(g, grey, 10, 1, 2, 1); R(g, grey, 12, 1, 2, 1); R(g, tip, 13, 2, 2, 1);
  } else { // wings down: a gentle droop, tips lowest
    R(g, grey, 3, 4, 2, 1); R(g, grey, 1, 5, 2, 1); R(g, tip, 0, 6, 1, 1);
    R(g, grey, 10, 4, 2, 1); R(g, grey, 12, 5, 2, 1); R(g, tip, 14, 6, 1, 1);
  }
  finish(g);
}

const DRAW: Record<SmallAnimal, (g: G, p: Pose) => void> = { horse, donkey, goat, cat, chicken, crab, pigeon, bird, gull };

/** Draws one animal in one pose into a canvas context sized SMALL_SIZE (+2 for the outline, translated 1 px). */
export const drawSmall = (kind: SmallAnimal, g: G, pose: Pose): void => DRAW[kind](g, pose);
