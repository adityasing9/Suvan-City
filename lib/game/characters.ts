import * as THREE from 'three';
import { CharacterId, WeaponId } from './types';

export type CharacterArchetype =
  | 'protagonist'
  | 'enemy'
  | 'police_officer'
  | 'woman_glam'
  | 'woman_beach_chic'
  | 'woman_sundress'
  | 'woman_athleisure'
  | 'woman_chic'
  | 'man_exec'
  | 'man_streetwear'
  | 'man_coastal'
  | 'man_skater'
  | 'construction_worker';

export interface CharacterVisual {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
  sleeveMat: THREE.MeshStandardMaterial;
  innerShirtMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  pistolMesh?: THREE.Group;
  smgMesh?: THREE.Group;
  shotgunMesh?: THREE.Group;
  rifleMesh?: THREE.Group;
  rpgMesh?: THREE.Group;
  extinguisherMesh?: THREE.Group;
  protagonistLooks?: Record<CharacterId, THREE.Object3D[]>;
  heartCrystal?: THREE.Mesh;
  drinkGlassMesh?: THREE.Group;
  shadowMesh?: THREE.Mesh;
}

export type RomancePose =
  | 'none'
  | 'talk'
  | 'flirt'
  | 'drinks'
  | 'kiss'
  | 'tipsy'
  | 'carry_holder'
  | 'carried'
  | 'work';

interface SharedCharGeos {
  cranium: THREE.SphereGeometry;
  jaw: THREE.SphereGeometry;
  neck: THREE.CylinderGeometry;
  ear: THREE.SphereGeometry;
  nose: THREE.ConeGeometry;
  eyeSclera: THREE.SphereGeometry;
  eyeIris: THREE.SphereGeometry;
  eyebrow: THREE.BoxGeometry;
  lip: THREE.BoxGeometry;
  torsoMale: THREE.CylinderGeometry;
  torsoFemale: THREE.CylinderGeometry;
  pelvis: THREE.CylinderGeometry;
  belt: THREE.CylinderGeometry;
  buckle: THREE.BoxGeometry;
  innerChest: THREE.BoxGeometry;
  lapel: THREE.BoxGeometry;
  collar: THREE.TorusGeometry;
  skirt: THREE.CylinderGeometry;
  shoulderCap: THREE.SphereGeometry;
  upperArm: THREE.CylinderGeometry;
  sleeveCap: THREE.CylinderGeometry;
  elbow: THREE.SphereGeometry;
  forearm: THREE.CylinderGeometry;
  wristBand: THREE.CylinderGeometry;
  hand: THREE.SphereGeometry;
  thigh: THREE.CylinderGeometry;
  knee: THREE.SphereGeometry;
  shin: THREE.CylinderGeometry;
  shoeUpper: THREE.BoxGeometry;
  shoeToe: THREE.SphereGeometry;
  shoeSole: THREE.BoxGeometry;
  shadowPlane: THREE.PlaneGeometry;
}

let _geos: SharedCharGeos | null = null;

function getSharedGeos(): SharedCharGeos {
  if (_geos) return _geos;
  _geos = {
    cranium: new THREE.SphereGeometry(0.145, 14, 12),
    jaw: new THREE.SphereGeometry(0.104, 10, 8),
    neck: new THREE.CylinderGeometry(0.062, 0.074, 0.14, 10),
    ear: new THREE.SphereGeometry(0.032, 8, 6),
    nose: new THREE.ConeGeometry(0.024, 0.062, 6),
    eyeSclera: new THREE.SphereGeometry(0.022, 8, 6),
    eyeIris: new THREE.SphereGeometry(0.013, 8, 6),
    eyebrow: new THREE.BoxGeometry(0.052, 0.014, 0.018),
    lip: new THREE.BoxGeometry(0.058, 0.013, 0.018),
    torsoMale: new THREE.CylinderGeometry(0.215, 0.168, 0.47, 12),
    torsoFemale: new THREE.CylinderGeometry(0.18, 0.145, 0.44, 12),
    pelvis: new THREE.CylinderGeometry(0.172, 0.162, 0.21, 12),
    belt: new THREE.CylinderGeometry(0.178, 0.178, 0.048, 12),
    buckle: new THREE.BoxGeometry(0.062, 0.056, 0.024),
    innerChest: new THREE.BoxGeometry(0.16, 0.42, 0.06),
    lapel: new THREE.BoxGeometry(0.072, 0.34, 0.038),
    collar: new THREE.TorusGeometry(0.095, 0.024, 6, 14),
    skirt: new THREE.CylinderGeometry(0.165, 0.275, 0.48, 14),
    shoulderCap: new THREE.SphereGeometry(0.096, 10, 8),
    upperArm: new THREE.CylinderGeometry(0.076, 0.064, 0.28, 10),
    sleeveCap: new THREE.CylinderGeometry(0.084, 0.076, 0.22, 10),
    elbow: new THREE.SphereGeometry(0.06, 8, 8),
    forearm: new THREE.CylinderGeometry(0.06, 0.046, 0.26, 10),
    wristBand: new THREE.CylinderGeometry(0.052, 0.052, 0.032, 10),
    hand: new THREE.SphereGeometry(0.052, 8, 8),
    thigh: new THREE.CylinderGeometry(0.095, 0.074, 0.4, 10),
    knee: new THREE.SphereGeometry(0.07, 8, 8),
    shin: new THREE.CylinderGeometry(0.072, 0.055, 0.4, 10),
    shoeUpper: new THREE.BoxGeometry(0.125, 0.092, 0.22),
    shoeToe: new THREE.SphereGeometry(0.062, 8, 6),
    shoeSole: new THREE.BoxGeometry(0.132, 0.032, 0.27),
    shadowPlane: new THREE.PlaneGeometry(1.12, 1.12),
  };
  return _geos;
}

const darkGunMat = new THREE.MeshStandardMaterial({
  color: '#27272a',
  roughness: 0.32,
  metalness: 0.84,
});
const darkGripMat = new THREE.MeshStandardMaterial({
  color: '#18181b',
  roughness: 0.65,
  metalness: 0.2,
});
const chromeGunMat = new THREE.MeshStandardMaterial({
  color: '#d4d4d8',
  roughness: 0.18,
  metalness: 0.92,
});
const woodGunMat = new THREE.MeshStandardMaterial({
  color: '#78350f',
  roughness: 0.7,
  metalness: 0.05,
});
const oliveRpgMat = new THREE.MeshStandardMaterial({
  color: '#3f6212',
  roughness: 0.55,
  metalness: 0.35,
});
const goldMetalMat = new THREE.MeshStandardMaterial({
  color: '#f59e0b',
  roughness: 0.2,
  metalness: 0.92,
});
const silverMetalMat = new THREE.MeshStandardMaterial({
  color: '#e2e8f0',
  roughness: 0.22,
  metalness: 0.88,
});
const scleraMat = new THREE.MeshStandardMaterial({
  color: '#f8fafc',
  roughness: 0.2,
  metalness: 0.0,
});
const irisMat = new THREE.MeshStandardMaterial({
  color: '#1c1917',
  roughness: 0.12,
  metalness: 0.1,
});
const lensDarkMat = new THREE.MeshStandardMaterial({
  color: '#0f172a',
  roughness: 0.1,
  metalness: 0.85,
});
const lensAmberMat = new THREE.MeshStandardMaterial({
  color: '#451a03',
  roughness: 0.1,
  metalness: 0.82,
});
const soleWhiteMat = new THREE.MeshStandardMaterial({
  color: '#f5f5f4',
  roughness: 0.72,
  metalness: 0.02,
});
const beltLeatherMat = new THREE.MeshStandardMaterial({
  color: '#1c1917',
  roughness: 0.65,
  metalness: 0.1,
});

function buildSunglasses(aviator: boolean): THREE.Group {
  const g = new THREE.Group();
  const frameMat = aviator ? goldMetalMat : darkGripMat;
  const lensMat = aviator ? lensAmberMat : lensDarkMat;

  const lensGeo = aviator
    ? new THREE.CylinderGeometry(0.044, 0.036, 0.012, 10)
    : new THREE.BoxGeometry(0.088, 0.044, 0.014);

  for (const side of [-1, 1] as const) {
    const lens = new THREE.Mesh(lensGeo, lensMat);
    if (aviator) {
      lens.rotation.x = Math.PI / 2;
      lens.scale.set(1.12, 1, 0.95);
    }
    lens.position.set(side * 0.056, 0.015, 0.144);
    g.add(lens);

    // Sleek temple arms reaching back toward ears
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.14), frameMat);
    arm.position.set(side * 0.105, 0.022, 0.075);
    g.add(arm);
  }

  // Nose bridge & top brow bar
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 0.012), frameMat);
  bridge.position.set(0, 0.028, 0.146);
  g.add(bridge);

  if (aviator) {
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.012), frameMat);
    browBar.position.set(0, 0.044, 0.146);
    g.add(browBar);
  }

  return g;
}

function buildMarcusHairAndBeard(hairMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Clean West Coast high-top fade
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.138, 0.095, 14), hairMat);
  top.position.set(0, 0.145, -0.006);
  top.scale.set(0.92, 1, 0.96);
  top.castShadow = true;
  g.add(top);

  const fadeBack = new THREE.Mesh(new THREE.SphereGeometry(0.146, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  fadeBack.position.set(0, 0.035, -0.012);
  fadeBack.scale.set(0.93, 1.0, 0.97);
  g.add(fadeBack);

  // Neat goatee & mustache
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.016, 0.025), hairMat);
  stache.position.set(0, -0.048, 0.134);
  const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), hairMat);
  chinBeard.scale.set(1.15, 0.85, 0.65);
  chinBeard.position.set(0, -0.095, 0.118);
  g.add(stache, chinBeard);
  return g;
}

function buildDanteHairAndStubble(): THREE.Group {
  const g = new THREE.Group();
  const darkHairMat = new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.62, metalness: 0.08 });
  const silverTempleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.65, metalness: 0.12 });
  const stubbleMat = new THREE.MeshStandardMaterial({ color: '#3f352f', roughness: 0.92, metalness: 0.0 });

  // Swept-back tailored Mediterranean hair
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), darkHairMat);
  crown.scale.set(0.96, 0.72, 1.08);
  crown.position.set(0, 0.092, -0.022);
  crown.rotation.x = -0.18;
  crown.castShadow = true;
  g.add(crown);

  // Pompadour front wave
  const wave = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), darkHairMat);
  wave.scale.set(1.25, 0.68, 1.15);
  wave.position.set(0.015, 0.145, 0.045);
  wave.rotation.z = -0.14;
  g.add(wave);

  // Subtle silver temples
  for (const side of [-1, 1] as const) {
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.075, 0.09), silverTempleMat);
    temple.position.set(side * 0.134, 0.048, -0.015);
    g.add(temple);
  }

  // Designer stubble along jawline
  const stubble = new THREE.Mesh(new THREE.SphereGeometry(0.106, 10, 8), stubbleMat);
  stubble.scale.set(0.9, 0.68, 0.88);
  stubble.position.set(0, -0.078, 0.042);
  g.add(stubble);
  return g;
}

function buildVinceHairAndBeard(): THREE.Group {
  const g = new THREE.Group();
  const brownHairMat = new THREE.MeshStandardMaterial({ color: '#3b2314', roughness: 0.88, metalness: 0.02 });

  // Tousled rugged dark brown hair + layered spikes
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.154, 12, 10), brownHairMat);
  base.scale.set(0.98, 0.78, 1.05);
  base.position.set(0, 0.088, -0.018);
  base.castShadow = true;
  g.add(base);

  const tufts = [
    [-0.06, 0.16, 0.03, 0.25, -0.25],
    [0.01, 0.175, 0.05, 0.15, 0.12],
    [0.07, 0.155, 0.02, -0.2, 0.3],
    [-0.08, 0.14, -0.06, -0.3, -0.2],
    [0.06, 0.145, -0.07, -0.25, 0.2],
  ];
  for (const [x, y, z, rx, rz] of tufts) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.095, 6), brownHairMat);
    tuft.position.set(x, y, z);
    tuft.rotation.set(rx, 0, rz);
    g.add(tuft);
  }

  // Sculpted full beard & mustache
  const fullBeard = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 10), brownHairMat);
  fullBeard.scale.set(0.95, 0.96, 0.92);
  fullBeard.position.set(0, -0.088, 0.048);
  g.add(fullBeard);

  const beardTip = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.11, 8), brownHairMat);
  beardTip.rotation.x = Math.PI;
  beardTip.position.set(0, -0.145, 0.065);
  g.add(beardTip);

  return g;
}

function buildLuciaHairAndBandana(hairMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.152, 14, 12), hairMat);
  crown.scale.set(1.02, 0.92, 1.06);
  crown.position.set(0, 0.062, -0.02);
  crown.castShadow = true;
  g.add(crown);

  const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.34, 8), hairMat);
  ponytail.rotation.x = Math.PI * 0.85;
  ponytail.position.set(0, -0.04, -0.18);
  g.add(ponytail);

  const bandanaMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.72 });
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.024, 6, 18), bandanaMat);
  bandana.rotation.x = Math.PI * 0.45;
  bandana.position.set(0, 0.075, -0.01);
  g.add(bandana);

  const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.2, metalness: 0.9 });
  [-0.145, 0.145].forEach((ex) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 12), goldMat);
    hoop.rotation.y = Math.PI / 2;
    hoop.position.set(ex, -0.025, 0);
    g.add(hoop);
  });
  return g;
}

function buildFemaleBobHair(hairMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.154, 14, 12), hairMat);
  crown.scale.set(1.02, 0.92, 1.06);
  crown.position.set(0, 0.062, -0.022);
  crown.castShadow = true;
  g.add(crown);

  // Side framing locks curving neatly around cheeks
  for (const side of [-1, 1] as const) {
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.24, 8), hairMat);
    lock.position.set(side * 0.128, -0.032, 0.005);
    lock.rotation.z = side * -0.08;
    g.add(lock);
  }

  // Back fullness
  const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.22, 12), hairMat);
  backHair.scale.set(1.0, 1, 0.65);
  backHair.position.set(0, -0.035, -0.085);
  g.add(backHair);
  return g;
}

function buildFemalePonytailHair(hairMat: THREE.Material, bandMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), hairMat);
  crown.scale.set(0.98, 0.88, 1.02);
  crown.position.set(0, 0.058, -0.015);
  crown.castShadow = true;
  g.add(crown);

  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.015, 6, 10), bandMat);
  tie.position.set(0, 0.075, -0.155);
  g.add(tie);

  const tailTop = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.056, 0.22, 8), hairMat);
  tailTop.position.set(0, -0.025, -0.195);
  tailTop.rotation.x = 0.28;
  g.add(tailTop);

  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.054, 0.18, 8), hairMat);
  tailTip.rotation.x = Math.PI + 0.18;
  tailTip.position.set(0, -0.2, -0.218);
  g.add(tailTip);
  return g;
}

function buildFemaleLongWavyHair(hairMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.156, 14, 12), hairMat);
  crown.scale.set(1.04, 0.94, 1.08);
  crown.position.set(0, 0.065, -0.02);
  crown.castShadow = true;
  g.add(crown);

  // Flowing shoulder-framing wavy locks on both sides
  for (const side of [-1, 1] as const) {
    const lockUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.28, 8), hairMat);
    lockUpper.position.set(side * 0.132, -0.05, 0.015);
    lockUpper.rotation.z = side * -0.1;
    g.add(lockUpper);

    const lockLower = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.24, 8), hairMat);
    lockLower.position.set(side * 0.145, -0.26, -0.02);
    lockLower.rotation.z = side * 0.08;
    g.add(lockLower);
  }

  // Lush cascading back waves
  const backTop = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.28, 12), hairMat);
  backTop.scale.set(1.05, 1, 0.58);
  backTop.position.set(0, -0.06, -0.095);
  g.add(backTop);

  const backLow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 12), hairMat);
  backLow.scale.set(1.05, 1, 0.52);
  backLow.position.set(0, -0.29, -0.115);
  g.add(backLow);

  return g;
}

function buildStreetCap(capMat: THREE.Material, backwards = false): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capMat
  );
  dome.position.set(0, 0.055, 0);
  dome.scale.set(0.96, 0.92, 1.02);
  dome.castShadow = true;
  g.add(dome);

  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.15), capMat);
  brim.position.set(0, 0.068, backwards ? -0.145 : 0.145);
  brim.rotation.x = backwards ? -0.1 : 0.1;
  g.add(brim);
  return g;
}

function buildKnitBeanie(beanieMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.154, 12, 10), beanieMat);
  crown.scale.set(0.98, 0.95, 1.08);
  crown.position.set(0, 0.095, -0.022);
  crown.castShadow = true;
  g.add(crown);

  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.03, 8, 16), beanieMat);
  cuff.rotation.x = Math.PI * 0.48;
  cuff.position.set(0, 0.055, -0.005);
  g.add(cuff);
  return g;
}

function buildPoliceCap(): THREE.Group {
  const g = new THREE.Group();
  const capNavyMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.48,
    metalness: 0.14,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: '#09090b',
    roughness: 0.16,
    metalness: 0.65,
  });

  // Peaked LSPD officer crown
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.142, 0.085, 14), capNavyMat);
  crown.position.set(0, 0.138, -0.006);
  crown.scale.set(0.98, 1, 1.06);
  crown.castShadow = true;
  g.add(crown);

  // Cap band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.146, 0.038, 14), visorMat);
  band.position.set(0, 0.082, -0.004);
  g.add(band);

  // Shiny curved police visor
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.135), visorMat);
  brim.position.set(0, 0.072, 0.142);
  brim.rotation.x = 0.18;
  g.add(brim);

  // Gold LSPD cap shield emblem
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), goldMetalMat);
  badge.scale.set(0.85, 1.2, 0.45);
  badge.position.set(0, 0.125, 0.146);
  g.add(badge);

  return g;
}

function buildConstructionHardHat(): THREE.Group {
  const g = new THREE.Group();
  const hatMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.25,
    metalness: 0.15,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#f97316',
    roughness: 0.35,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hatMat
  );
  dome.position.set(0, 0.068, 0);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.045, 0.28), stripeMat);
  ridge.position.set(0, 0.195, 0);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.02, 14), hatMat);
  brim.scale.set(1.0, 1.0, 1.18);
  brim.position.set(0, 0.064, 0.02);
  g.add(dome, ridge, brim);
  return g;
}

export interface CreateCharacterOptions {
  shirtColor: number;
  pantsColor: number;
  skinColor: number;
  contactShadowTex: THREE.Texture;
  archetype?: CharacterArchetype;
  hairColor?: number;
  shoeColor?: number;
  accentColor?: number;
  hasSunglasses?: boolean;
  isPlayer?: boolean;
  isEnemy?: boolean;
  isGirlfriend?: boolean;
}

export function createStylizedCharacterVisual(opts: CreateCharacterOptions): CharacterVisual {
  const geos = getSharedGeos();
  const isPlayer = Boolean(opts.isPlayer || opts.archetype === 'protagonist');
  const isPolice = opts.archetype === 'police_officer';
  const isGirlfriend = Boolean(opts.isGirlfriend);
  let heartCrystal: THREE.Mesh | undefined;
  const isEnemy = Boolean(opts.isEnemy || opts.archetype === 'enemy' || isPolice);
  const archetype: CharacterArchetype =
    opts.archetype ?? (isPlayer ? 'protagonist' : isEnemy ? 'enemy' : 'man_coastal');

  const isFemale =
    archetype === 'woman_glam' ||
    archetype === 'woman_beach_chic' ||
    archetype === 'woman_sundress' ||
    archetype === 'woman_athleisure' ||
    archetype === 'woman_chic';

  const root = new THREE.Group();
  root.scale.setScalar(1.48);
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor,
    roughness: 0.62,
    metalness: 0.0,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: opts.shirtColor,
    roughness: 0.72,
    metalness: 0.04,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xf3ead8 : opts.shirtColor,
    roughness: 0.7,
    metalness: 0.03,
  });
  const innerShirtMat = new THREE.MeshStandardMaterial({
    color: isEnemy ? 0x18181b : 0xf5f5f4,
    roughness: 0.76,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    roughness: 0.82,
    metalness: 0.03,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: opts.shoeColor ?? (isFemale ? 0xf5f5f4 : isEnemy ? 0x18181b : 0xe7e5e4),
    roughness: 0.55,
    metalness: 0.08,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor ?? 0x1c1917,
    roughness: 0.78,
    metalness: 0.04,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor ?? (isEnemy ? 0xc026d3 : 0xf59e0b),
    roughness: 0.45,
    metalness: 0.25,
  });

  // --- SCULPTED PELVIS, BELT & TORSO ---
  const hipWidthScale = archetype === 'woman_glam' || archetype === 'woman_beach_chic' ? 1.18 : isFemale ? 1.12 : 1.14;
  const dressLike =
    archetype === 'woman_sundress' ||
    archetype === 'woman_glam' ||
    archetype === 'woman_beach_chic';
  const pelvis = new THREE.Mesh(
    geos.pelvis,
    archetype === 'woman_sundress' || archetype === 'woman_glam' ? shirtMat : pantsMat
  );
  pelvis.scale.set(hipWidthScale, 1, 0.76);
  pelvis.position.y = 0.92;
  pelvis.castShadow = true;
  bodyGroup.add(pelvis);

  if (archetype === 'woman_glam') {
    // Sleek gold waist accent belt on evening gown
    const glamBelt = new THREE.Mesh(geos.belt, goldMetalMat);
    glamBelt.scale.set(hipWidthScale * 0.96, 0.65, 0.78);
    glamBelt.position.y = 1.03;
    bodyGroup.add(glamBelt);
  } else if (!dressLike && archetype !== 'woman_athleisure') {
    const belt = new THREE.Mesh(geos.belt, beltLeatherMat);
    belt.scale.set(hipWidthScale + 0.02, 1, 0.77);
    belt.position.y = 1.01;
    bodyGroup.add(belt);

    const buckle = new THREE.Mesh(geos.buckle, isPlayer ? goldMetalMat : silverMetalMat);
    buckle.position.set(0, 1.01, 0.136);
    bodyGroup.add(buckle);
  }

  const torso = new THREE.Mesh(isFemale ? geos.torsoFemale : geos.torsoMale, shirtMat);
  torso.scale.set(isFemale ? 1.06 : 1.18, 1, isFemale ? 0.7 : 0.72);
  torso.position.y = 1.24;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Midriff strip for woman_beach_chic (crop top + chic fitted skirt)
  if (archetype === 'woman_beach_chic') {
    const midriff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.148, 0.156, 0.14, 12),
      skinMat
    );
    midriff.scale.set(1.04, 1, 0.72);
    midriff.position.y = 1.06;
    bodyGroup.add(midriff);
  }

  // Gold pendant necklace for glamorous ladies & girlfriends
  if (archetype === 'woman_glam' || archetype === 'woman_beach_chic') {
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.011, 6, 16), goldMetalMat);
    necklace.rotation.x = Math.PI * 0.45;
    necklace.position.set(0, 1.44, 0.078);
    bodyGroup.add(necklace);
  }

  // Tailored layered inner shirt & open jacket lapels for protagonists, executives, streetwear & enemies
  const hasOpenJacket =
    isPlayer ||
    (isEnemy && !isPolice) ||
    archetype === 'man_exec' ||
    archetype === 'man_streetwear' ||
    archetype === 'woman_chic' ||
    archetype === 'man_skater';

  if (hasOpenJacket) {
    const innerChest = new THREE.Mesh(geos.innerChest, innerShirtMat);
    innerChest.position.set(0, 1.25, 0.125);
    bodyGroup.add(innerChest);

    for (const side of [-1, 1] as const) {
      const lapel = new THREE.Mesh(geos.lapel, shirtMat);
      lapel.position.set(side * 0.105, 1.27, 0.138);
      lapel.rotation.z = side * -0.14;
      bodyGroup.add(lapel);
    }

    const collar = new THREE.Mesh(geos.collar, shirtMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(0, 1.465, -0.01);
    bodyGroup.add(collar);
  }

  // Uniformed LSPD Police Officer chest badge, collar, tactical belt pouches & radio mic
  if (isPolice) {
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.022), goldMetalMat);
    badge.position.set(0.095, 1.33, 0.156);
    bodyGroup.add(badge);

    const namePlate = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.024, 0.018), silverMetalMat);
    namePlate.position.set(-0.095, 1.33, 0.156);
    bodyGroup.add(namePlate);

    const collar = new THREE.Mesh(geos.collar, shirtMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(0, 1.465, -0.01);
    bodyGroup.add(collar);

    // Tactical duty belt pouches
    for (const px of [-0.17, 0.17]) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.065), darkGripMat);
      pouch.position.set(px, 1.0, 0.09);
      bodyGroup.add(pouch);
    }
  }

  // Flowing sculpted sundress / cocktail skirt
  if (archetype === 'woman_sundress') {
    const skirt = new THREE.Mesh(geos.skirt, shirtMat);
    skirt.scale.set(1.08, 1, 0.8);
    skirt.position.y = 0.78;
    skirt.castShadow = true;
    bodyGroup.add(skirt);
  } else if (archetype === 'woman_glam' || archetype === 'woman_beach_chic') {
    // Chic fitted mini/cocktail skirt silhouette
    const miniSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.172, 0.21, 0.34, 14),
      archetype === 'woman_glam' ? shirtMat : pantsMat
    );
    miniSkirt.scale.set(1.12, 1, 0.8);
    miniSkirt.position.y = 0.8;
    miniSkirt.castShadow = true;
    bodyGroup.add(miniSkirt);
  }

  // --- NECK & SCULPTED HEAD WITH EXPRESSIVE FACE ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.62, 0.005);
  bodyGroup.add(headGroup);

  const neck = new THREE.Mesh(geos.neck, skinMat);
  neck.position.set(0, -0.12, -0.005);
  headGroup.add(neck);

  const cranium = new THREE.Mesh(geos.cranium, skinMat);
  cranium.scale.set(0.92, 1.06, 0.96);
  cranium.position.set(0, 0.015, 0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(geos.jaw, skinMat);
  jaw.scale.set(isFemale ? 0.78 : 0.88, 0.82, 0.92);
  jaw.position.set(0, -0.068, 0.032);
  jaw.castShadow = true;
  headGroup.add(jaw);

  // Ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(geos.ear, skinMat);
    ear.scale.set(0.55, 1.15, 0.8);
    ear.position.set(side * 0.132, 0.0, -0.008);
    headGroup.add(ear);
  }

  // Sculpted nose
  const nose = new THREE.Mesh(geos.nose, skinMat);
  nose.rotation.x = Math.PI * 0.36;
  nose.position.set(0, -0.015, 0.145);
  headGroup.add(nose);

  // Eyes (sclera + dark iris) and eyebrows
  for (const side of [-1, 1] as const) {
    const eye = new THREE.Mesh(geos.eyeSclera, scleraMat);
    eye.position.set(side * 0.048, 0.016, 0.124);
    eye.scale.set(1.1, 0.82, 0.6);
    headGroup.add(eye);

    const iris = new THREE.Mesh(geos.eyeIris, irisMat);
    iris.position.set(side * 0.048, 0.016, 0.135);
    headGroup.add(iris);

    const brow = new THREE.Mesh(geos.eyebrow, hairMat);
    brow.position.set(side * 0.049, 0.048, 0.126);
    brow.rotation.z = side * (isEnemy ? -0.16 : -0.06);
    headGroup.add(brow);
  }

  // Subtle mouth / lips
  const lipColor = isFemale ? 0xb4536a : 0x6b3e33;
  const lipMat = new THREE.MeshStandardMaterial({ color: lipColor, roughness: 0.55, metalness: 0.0 });
  const lip = new THREE.Mesh(geos.lip, lipMat);
  lip.position.set(0, -0.068, 0.124);
  headGroup.add(lip);

  // --- PROTAGONIST MULTI-OUTFIT ACCESSORIES OR ARCHETYPE HAIR/ACCESSORIES ---
  let protagonistLooks: Record<CharacterId, THREE.Object3D[]> | undefined;

  if (isPlayer) {
    // 1) Marcus Look: High-top fade + goatee + dark shades + gold curb chain
    const marcusHair = buildMarcusHairAndBeard(hairMat);
    const marcusShades = buildSunglasses(false);
    const marcusChain = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 6, 16), goldMetalMat);
    marcusChain.rotation.x = Math.PI * 0.44;
    marcusChain.position.set(0, 1.43, 0.095);
    const marcusMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 10), goldMetalMat);
    marcusMedallion.rotation.x = Math.PI / 2;
    marcusMedallion.position.set(0, 1.33, 0.155);
    const marcusChainGroup = new THREE.Group();
    marcusChainGroup.add(marcusChain, marcusMedallion);
    headGroup.add(marcusHair, marcusShades);
    bodyGroup.add(marcusChainGroup);

    // 2) Dante Look: Swept hair with silver temples + stubble + gold aviators + sky-blue silk pocket square
    const danteHair = buildDanteHairAndStubble();
    const danteShades = buildSunglasses(true);
    const pocketSquare = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.032, 0.015),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35, metalness: 0.1 })
    );
    pocketSquare.position.set(0.115, 1.32, 0.152);
    pocketSquare.rotation.z = -0.18;
    headGroup.add(danteHair, danteShades);
    bodyGroup.add(pocketSquare);

    // 3) Vince Look: Tousled dark brown hair + full sculpted beard + silver dog tags
    const vinceHair = buildVinceHairAndBeard();
    const dogTagChain = new THREE.Group();
    const tagCord = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.008, 6, 14), silverMetalMat);
    tagCord.rotation.x = Math.PI * 0.42;
    tagCord.position.set(0, 1.42, 0.095);
    const tagPlate = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.044, 0.008), silverMetalMat);
    tagPlate.position.set(0, 1.32, 0.154);
    dogTagChain.add(tagCord, tagPlate);
    headGroup.add(vinceHair);
    bodyGroup.add(dogTagChain);

    // 4) Lucia Look: Dark ponytail + red bandana + gold hoops + sleek sunglasses
    const luciaHair = buildLuciaHairAndBandana(hairMat);
    const luciaShades = buildSunglasses(false);
    headGroup.add(luciaHair, luciaShades);

    protagonistLooks = {
      marcus: [marcusHair, marcusShades, marcusChainGroup],
      dante: [danteHair, danteShades, pocketSquare],
      vince: [vinceHair, dogTagChain],
      lucia: [luciaHair, luciaShades],
      elena: [luciaHair],
    };

    // Start visible as Marcus
    for (const obj of protagonistLooks.dante) obj.visible = false;
    for (const obj of protagonistLooks.vince) obj.visible = false;
    for (const obj of protagonistLooks.lucia) obj.visible = false;
  } else if (isPolice) {
    // LSPD Patrol Officer: peaked police cap with gold emblem, tactical aviators & blue LSPD marker
    const cap = buildPoliceCap();
    const shades = buildSunglasses(true);
    headGroup.add(cap, shades);

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: '#3b82f6' })
    );
    marker.position.set(0, 2.24, 0);
    bodyGroup.add(marker);
  } else if (archetype === 'construction_worker') {
    // Building Construction Worker: OSHA safety helmet + reflective vest stripes + tool belt
    headGroup.add(buildConstructionHardHat());
    const hiVisMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#ea580c',
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    const reflectMat = new THREE.MeshStandardMaterial({
      color: '#bef264',
      emissive: '#a3e635',
      emissiveIntensity: 0.35,
      roughness: 0.28,
    });
    const vestChest = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.44, 0.26), hiVisMat);
    vestChest.position.set(0, 1.14, 0);
    const reflectStrip1 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.055, 0.275), reflectMat);
    reflectStrip1.position.set(0, 1.04, 0);
    const reflectStrip2 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.055, 0.275), reflectMat);
    reflectStrip2.position.set(0, 1.24, 0);
    bodyGroup.add(vestChest, reflectStrip1, reflectStrip2);
  } else if (isEnemy) {
    // Rival Gang Enforcer: purple street headband + bandana + dark shades + tactical diamond marker
    const hair = buildMarcusHairAndBeard(hairMat);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.144, 0.024, 6, 16),
      new THREE.MeshStandardMaterial({
        color: '#c026d3',
        emissive: '#a21caf',
        emissiveIntensity: 0.32,
        roughness: 0.55,
      })
    );
    band.rotation.x = Math.PI * 0.48;
    band.position.set(0, 0.068, 0);
    const shades = buildSunglasses(false);
    headGroup.add(hair, band, shades);

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    marker.position.set(0, 2.28, 0);
    bodyGroup.add(marker);
  } else {
    // Stylized Suvan City Pedestrians & Glamorous Girlfriends
    if (archetype === 'woman_glam' || archetype === 'woman_beach_chic') {
      headGroup.add(buildFemaleLongWavyHair(hairMat));
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(true));
      // Gold drop earrings
      for (const side of [-1, 1] as const) {
        const earring = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), goldMetalMat);
        earring.position.set(side * 0.136, -0.04, 0.0);
        headGroup.add(earring);
      }
      if (isGirlfriend) {
        // Floating glowing rose-pink heart crystal beacon above girlfriend!
        const heartMarker = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          new THREE.MeshBasicMaterial({ color: '#f43f5e' })
        );
        heartMarker.scale.set(1.1, 1.15, 0.6);
        heartMarker.position.set(0, 2.28, 0);
        bodyGroup.add(heartMarker);
        heartCrystal = heartMarker;
      }
    } else if (archetype === 'woman_sundress' || archetype === 'woman_chic') {
      headGroup.add(buildFemaleBobHair(hairMat));
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(true));
    } else if (archetype === 'woman_athleisure') {
      headGroup.add(buildFemalePonytailHair(hairMat, accentMat));
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(false));
    } else if (archetype === 'man_exec') {
      headGroup.add(buildDanteHairAndStubble());
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(true));
    } else if (archetype === 'man_streetwear') {
      headGroup.add(buildStreetCap(accentMat, true));
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(false));
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.013, 6, 14), goldMetalMat);
      chain.rotation.x = Math.PI * 0.44;
      chain.position.set(0, 1.42, 0.092);
      bodyGroup.add(chain);
    } else if (archetype === 'man_skater') {
      headGroup.add(buildKnitBeanie(accentMat));
    } else {
      // man_coastal
      headGroup.add(buildMarcusHairAndBeard(hairMat));
      if (opts.hasSunglasses) headGroup.add(buildSunglasses(true));
    }
  }

  // --- ARTICULATED SHOULDERS, ARMS, ELBOWS & HANDS ---
  const longSleeves =
    isPlayer ||
    (isEnemy && !isPolice) ||
    archetype === 'man_exec' ||
    archetype === 'man_streetwear' ||
    archetype === 'woman_chic' ||
    archetype === 'man_skater';

  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    const xOff = isFemale ? 0.235 : 0.285;
    pivot.position.set(side * xOff, 1.41, 0);

    const sleeveless =
      archetype === 'woman_sundress' ||
      archetype === 'woman_glam' ||
      archetype === 'woman_beach_chic';
    const shoulderMat = sleeveless ? skinMat : sleeveMat;
    const shoulder = new THREE.Mesh(geos.shoulderCap, shoulderMat);
    shoulder.scale.setScalar(isFemale ? 0.84 : 1.0);
    pivot.add(shoulder);

    const upperArmMat = sleeveless ? skinMat : sleeveMat;
    const upper = new THREE.Mesh(
      longSleeves ? geos.upperArm : geos.upperArm,
      upperArmMat
    );
    upper.position.y = -0.145;
    upper.scale.setScalar(isFemale ? 0.84 : 1.0);
    upper.castShadow = true;
    pivot.add(upper);

    if (!longSleeves && !sleeveless) {
      // Crisp short sleeve cuff over upper arm
      const sleeve = new THREE.Mesh(geos.sleeveCap, sleeveMat);
      sleeve.position.y = -0.095;
      sleeve.scale.setScalar(isFemale ? 0.86 : 1.0);
      pivot.add(sleeve);
    }

    const elbow = new THREE.Mesh(geos.elbow, longSleeves ? sleeveMat : skinMat);
    elbow.position.y = -0.285;
    elbow.scale.setScalar(isFemale ? 0.84 : 1.0);
    pivot.add(elbow);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.y = -0.285;
    pivot.add(forearmPivot);

    const forearm = new THREE.Mesh(geos.forearm, longSleeves ? sleeveMat : skinMat);
    forearm.position.y = -0.135;
    forearm.scale.setScalar(isFemale ? 0.84 : 1.0);
    forearm.castShadow = true;
    forearmPivot.add(forearm);

    if (side === -1 && (isPlayer || archetype === 'man_exec')) {
      const watch = new THREE.Mesh(geos.wristBand, isPlayer ? goldMetalMat : silverMetalMat);
      watch.position.y = -0.245;
      forearmPivot.add(watch);
    }

    const hand = new THREE.Mesh(geos.hand, skinMat);
    hand.scale.set(0.85, 1.15, 0.95);
    hand.position.set(0, -0.285, 0.01);
    forearmPivot.add(hand);

    bodyGroup.add(pivot);
    return { pivot, forearmPivot };
  };

  const leftArmBuilt = makeArm(-1);
  const rightArmBuilt = makeArm(1);
  const leftArm = leftArmBuilt.pivot;
  const rightArm = rightArmBuilt.pivot;
  const leftForearm = leftArmBuilt.forearmPivot;
  const rightForearm = rightArmBuilt.forearmPivot;

  // --- WEAPONS ATTACHED TO RIGHT FOREARM HAND ---
  let pistolMesh: THREE.Group | undefined;
  let smgMesh: THREE.Group | undefined;
  let shotgunMesh: THREE.Group | undefined;
  let rifleMesh: THREE.Group | undefined;
  let rpgMesh: THREE.Group | undefined;
  let extinguisherMesh: THREE.Group | undefined;

  if (isPlayer || isEnemy) {
    pistolMesh = new THREE.Group();
    pistolMesh.position.set(0, -0.31, 0.14);
    const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.28), darkGunMat);
    const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.082), darkGripMat);
    pGrip.position.set(0, -0.09, -0.075);
    pistolMesh.add(pSlide, pGrip);
    pistolMesh.visible = isEnemy;
    rightForearm.add(pistolMesh);

    if (isPlayer) {
      smgMesh = new THREE.Group();
      smgMesh.position.set(0, -0.31, 0.18);
      const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.125, 0.42), darkGunMat);
      const sMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.075), darkGripMat);
      sMag.position.set(0, -0.15, 0.04);
      const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 6), chromeGunMat);
      sBarrel.rotation.x = Math.PI / 2;
      sBarrel.position.set(0, 0.02, 0.28);
      smgMesh.add(sBody, sMag, sBarrel);
      smgMesh.visible = false;
      rightForearm.add(smgMesh);

      shotgunMesh = new THREE.Group();
      shotgunMesh.position.set(0, -0.3, 0.24);
      const sgStock = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.125, 0.34), woodGunMat);
      sgStock.position.set(0, -0.035, -0.25);
      const sgBody = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.11, 0.4), darkGunMat);
      const sgPump = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.22), woodGunMat);
      sgPump.position.set(0, -0.028, 0.26);
      const sgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 8), chromeGunMat);
      sgBarrel.rotation.x = Math.PI / 2;
      sgBarrel.position.set(0, 0.028, 0.32);
      shotgunMesh.add(sgStock, sgBody, sgPump, sgBarrel);
      shotgunMesh.visible = false;
      rightForearm.add(shotgunMesh);

      rpgMesh = new THREE.Group();
      rpgMesh.position.set(0.05, -0.24, 0.22);
      const rpgTube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.34, 10), oliveRpgMat);
      rpgTube.rotation.x = Math.PI / 2;
      const rpgCone = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.32, 10), oliveRpgMat);
      rpgCone.rotation.x = Math.PI / 2;
      rpgCone.position.set(0, 0, 0.82);
      const rpgExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.2, 10), darkGunMat);
      rpgExhaust.rotation.x = Math.PI / 2;
      rpgExhaust.position.set(0, 0, -0.72);
      rpgMesh.add(rpgTube, rpgCone, rpgExhaust);
      rpgMesh.visible = false;
      rightForearm.add(rpgMesh);

      // Handheld pressurized crimson CO2 Fire Extinguisher cylinder + wide black discharge horn
      extinguisherMesh = new THREE.Group();
      extinguisherMesh.position.set(0.02, -0.32, 0.22);
      const extMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.3, metalness: 0.35 });
      const extTank = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.44, 10), extMat);
      extTank.position.set(0, -0.06, -0.04);
      const extValve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.1, 8), chromeGunMat);
      extValve.position.set(0, 0.18, -0.04);
      const extHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.022, 0.26, 8), darkGripMat);
      extHorn.rotation.x = Math.PI / 2;
      extHorn.position.set(0, 0.18, 0.12);
      extinguisherMesh.add(extTank, extValve, extHorn);
      extinguisherMesh.visible = false;
      rightForearm.add(extinguisherMesh);
    }

    if (isPlayer || isPolice) {
      rifleMesh = new THREE.Group();
      rifleMesh.position.set(0, -0.3, 0.26);
      const rfStock = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.26), darkGripMat);
      rfStock.position.set(0, -0.02, -0.25);
      const rfBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.52), darkGunMat);
      const rfMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.085), darkGripMat);
      rfMag.rotation.x = 0.2;
      rfMag.position.set(0, -0.17, 0.08);
      const rfScope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), darkGunMat);
      rfScope.rotation.x = Math.PI / 2;
      rfScope.position.set(0, 0.1, -0.02);
      const rfBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 8), chromeGunMat);
      rfBarrel.rotation.x = Math.PI / 2;
      rfBarrel.position.set(0, 0.02, 0.44);
      rifleMesh.add(rfStock, rfBody, rfMag, rfScope, rfBarrel);
      rifleMesh.visible = false;
      rightForearm.add(rifleMesh);
    }
  }

  // Sculpted cocktail glass prop in right hand for player & girlfriends (visible during Drinks toast!)
  let drinkGlassMesh: THREE.Group | undefined;
  if (isPlayer || isGirlfriend) {
    drinkGlassMesh = new THREE.Group();
    drinkGlassMesh.position.set(0, -0.32, 0.08);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.85,
    });
    const drinkLiquidMat = new THREE.MeshStandardMaterial({
      color: isGirlfriend ? 0xf43f5e : 0xf59e0b,
      emissive: isGirlfriend ? 0x9f1239 : 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.014, 10), stemMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.11, 8), stemMat);
    stem.position.y = 0.055;
    const cup = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.11, 12, 1, true), stemMat);
    cup.rotation.x = Math.PI;
    cup.position.y = 0.145;
    const liquid = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.075, 10), drinkLiquidMat);
    liquid.rotation.x = Math.PI;
    liquid.position.y = 0.142;
    drinkGlassMesh.add(base, stem, cup, liquid);
    drinkGlassMesh.visible = false;
    rightForearm.add(drinkGlassMesh);
  }

  // --- ARTICULATED LEGS, KNEES & SCULPTED FOOTWEAR ---
  const bareLegs =
    archetype === 'woman_sundress' ||
    archetype === 'woman_glam' ||
    archetype === 'woman_beach_chic';
  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (isFemale ? 0.108 : 0.125), 0.86, 0);

    const thigh = new THREE.Mesh(geos.thigh, bareLegs ? skinMat : pantsMat);
    thigh.position.y = -0.2;
    thigh.scale.setScalar(isFemale ? 0.92 : 1.0);
    thigh.castShadow = true;
    pivot.add(thigh);

    const knee = new THREE.Mesh(geos.knee, bareLegs ? skinMat : pantsMat);
    knee.position.y = -0.4;
    knee.scale.setScalar(isFemale ? 0.9 : 1.0);
    pivot.add(knee);

    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.4;
    pivot.add(shinPivot);

    const shin = new THREE.Mesh(geos.shin, bareLegs ? skinMat : pantsMat);
    shin.position.y = -0.2;
    shin.scale.setScalar(isFemale ? 0.88 : 1.0);
    shin.castShadow = true;
    shinPivot.add(shin);

    // Sculpted sneaker / boot / loafer with rounded toe box & contrasting sole
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.41, 0.04);
    const upper = new THREE.Mesh(geos.shoeUpper, shoeMat);
    const toe = new THREE.Mesh(geos.shoeToe, shoeMat);
    toe.scale.set(1.0, 0.72, 1.12);
    toe.position.set(0, -0.012, 0.11);
    const sole = new THREE.Mesh(geos.shoeSole, isEnemy || archetype === 'man_exec' ? beltLeatherMat : soleWhiteMat);
    sole.position.set(0, -0.054, 0.022);
    shoeGroup.add(upper, toe, sole);
    shinPivot.add(shoeGroup);

    bodyGroup.add(pivot);
    return { pivot, shinPivot };
  };

  const leftLegBuilt = makeLeg(-1);
  const rightLegBuilt = makeLeg(1);

  // Grounding contact shadow disc
  const shadow = new THREE.Mesh(
    geos.shadowPlane,
    new THREE.MeshBasicMaterial({
      map: opts.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  root.add(shadow);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    leftLeg: leftLegBuilt.pivot,
    rightLeg: rightLegBuilt.pivot,
    leftShin: leftLegBuilt.shinPivot,
    rightShin: rightLegBuilt.shinPivot,
    shirtMat,
    sleeveMat,
    innerShirtMat,
    pantsMat,
    shoeMat,
    skinMat,
    hairMat,
    accentMat,
    pistolMesh,
    smgMesh,
    shotgunMesh,
    rifleMesh,
    rpgMesh,
    extinguisherMesh,
    protagonistLooks,
    heartCrystal,
    drinkGlassMesh,
    shadowMesh: shadow,
  };
}

/**
 * Dynamically swaps the 3D player character's tailored wardrobe, hairstyle,
 * beard/stubble, eyewear, and accessories to match Marcus, Dante, or Vince.
 */
export function applyProtagonistLook(vis: CharacterVisual, id: CharacterId): void {
  if (id === 'marcus') {
    vis.shirtMat.color.setHex(0x1f7a44); // Grove emerald varsity jacket
    vis.sleeveMat.color.setHex(0xf3ead8); // Cream varsity sleeves
    vis.innerShirtMat.color.setHex(0xf8fafc); // Crisp white tee
    vis.pantsMat.color.setHex(0x28384e); // Indigo streetwear denim
    vis.shoeMat.color.setHex(0xf5f5f4); // Fresh white high-tops
    vis.skinMat.color.setHex(0x7c4f35);
    vis.hairMat.color.setHex(0x171412);
  } else if (id === 'dante') {
    vis.shirtMat.color.setHex(0x1e293b); // Tailored midnight-navy blazer
    vis.sleeveMat.color.setHex(0x1e293b); // Matching blazer sleeves
    vis.innerShirtMat.color.setHex(0xf8fafc); // Crisp white dress shirt
    vis.pantsMat.color.setHex(0x0f172a); // Tailored dark slacks
    vis.shoeMat.color.setHex(0x1c1917); // Polished leather oxfords
    vis.skinMat.color.setHex(0xd9a074);
    vis.hairMat.color.setHex(0x171717);
  } else if (id === 'lucia') {
    vis.shirtMat.color.setHex(0xf4f4f5); // White fitted cropped top
    vis.sleeveMat.color.setHex(0xc68b67); // Sleeveless arms (skin tone)
    vis.innerShirtMat.color.setHex(0xf4f4f5);
    vis.pantsMat.color.setHex(0x2563eb); // Classic denim blue jeans
    vis.shoeMat.color.setHex(0xdc2626); // Red & black high-top sneakers
    vis.skinMat.color.setHex(0xc68b67);
    vis.hairMat.color.setHex(0x1c1412);
  } else if (id === 'elena') {
    vis.shirtMat.color.setHex(0xec4899);
    vis.sleeveMat.color.setHex(0xd9a074);
    vis.innerShirtMat.color.setHex(0xf8fafc);
    vis.pantsMat.color.setHex(0x1e293b);
    vis.shoeMat.color.setHex(0xf43f5e);
    vis.skinMat.color.setHex(0xd9a074);
    vis.hairMat.color.setHex(0x1c1412);
  } else {
    // Vince
    vis.shirtMat.color.setHex(0x292524); // Dark leather biker vest
    vis.sleeveMat.color.setHex(0x991b1b); // Crimson-oxblood flannel sleeves
    vis.innerShirtMat.color.setHex(0x9ca3af); // Heather grey henley
    vis.pantsMat.color.setHex(0x44403c); // Utility cargo pants
    vis.shoeMat.color.setHex(0x5c3a21); // Heavy combat boots
    vis.skinMat.color.setHex(0xe4b28a);
    vis.hairMat.color.setHex(0x3b2314);
  }

  if (vis.protagonistLooks) {
    for (const key of ['marcus', 'dante', 'vince', 'lucia', 'elena'] as CharacterId[]) {
      const active = key === id;
      for (const obj of vis.protagonistLooks[key]) {
        obj.visible = active;
      }
    }
  }
}

/**
 * Curated Suvan City sidewalk pedestrian styles with glamorous coastal ladies
 * and vibrant West Coast street fashion.
 */
export const PEDESTRIAN_PRESETS: {
  archetype: CharacterArchetype;
  shirtColor: number;
  pantsColor: number;
  skinColor: number;
  hairColor: number;
  shoeColor: number;
  accentColor: number;
  hasSunglasses: boolean;
}[] = [
  {
    archetype: 'woman_glam',
    shirtColor: 0xe11d48, // Sunset ruby evening cocktail dress
    pantsColor: 0xe11d48,
    skinColor: 0xd99b72,
    hairColor: 0x1a120d,
    shoeColor: 0xf59e0b, // Gold heels
    accentColor: 0xfbbf24,
    hasSunglasses: false,
  },
  {
    archetype: 'woman_beach_chic',
    shirtColor: 0xf472b6, // Hot rose sunset crop top
    pantsColor: 0xf8fafc, // Crisp white coastal mini skirt
    skinColor: 0xe6b58f,
    hairColor: 0x452b17,
    shoeColor: 0xf43f5e,
    accentColor: 0xf59e0b,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_sundress',
    shirtColor: 0xf43f5e, // Coral sunset sundress
    pantsColor: 0xf43f5e,
    skinColor: 0xe3b18a,
    hairColor: 0x3f2414,
    shoeColor: 0xfef3c7,
    accentColor: 0xf59e0b,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_glam',
    shirtColor: 0x7c3aed, // Electric violet club dress
    pantsColor: 0x7c3aed,
    skinColor: 0xc68860,
    hairColor: 0x171412,
    shoeColor: 0xf8fafc,
    accentColor: 0xfbbf24,
    hasSunglasses: false,
  },
  {
    archetype: 'man_streetwear',
    shirtColor: 0x16a34a, // West Coast green jacket
    pantsColor: 0x1e293b,
    skinColor: 0x7c4f35,
    hairColor: 0x171412,
    shoeColor: 0xf5f5f4,
    accentColor: 0xf59e0b,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_beach_chic',
    shirtColor: 0x06b6d4, // Pacific turquoise beach top
    pantsColor: 0x18181b, // Sleek black skirt
    skinColor: 0xd9a074,
    hairColor: 0x261a12,
    shoeColor: 0xf59e0b,
    accentColor: 0x38bdf8,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_athleisure',
    shirtColor: 0x0ea5e9, // Pacific cyan crop jacket
    pantsColor: 0x18181b, // Sleek joggers
    skinColor: 0xc98d63,
    hairColor: 0x1c1917,
    shoeColor: 0xf43f5e,
    accentColor: 0x38bdf8,
    hasSunglasses: false,
  },
  {
    archetype: 'man_exec',
    shirtColor: 0x334155, // Slate downtown blazer
    pantsColor: 0x1e293b,
    skinColor: 0xebb995,
    hairColor: 0x261c15,
    shoeColor: 0x1c1917,
    accentColor: 0x38bdf8,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_chic',
    shirtColor: 0xd97706, // Golden caramel blazer
    pantsColor: 0xf5f5f4, // Cream tailored trousers
    skinColor: 0x8d5a3b,
    hairColor: 0x171412,
    shoeColor: 0x451a03,
    accentColor: 0xfbbf24,
    hasSunglasses: true,
  },
  {
    archetype: 'man_coastal',
    shirtColor: 0x14b8a6, // Turquoise beach shirt
    pantsColor: 0xd6c7b2, // Sand chinos
    skinColor: 0xd9a074,
    hairColor: 0x452b17,
    shoeColor: 0xf5f5f4,
    accentColor: 0xf59e0b,
    hasSunglasses: true,
  },
  {
    archetype: 'woman_glam',
    shirtColor: 0xf59e0b, // Sunset gold evening gown
    pantsColor: 0xf59e0b,
    skinColor: 0x8d5a3b,
    hairColor: 0x141210,
    shoeColor: 0xfef3c7,
    accentColor: 0xfbbf24,
    hasSunglasses: false,
  },
  {
    archetype: 'man_skater',
    shirtColor: 0x991b1b, // Burgundy streetwear overshirt
    pantsColor: 0x374151,
    skinColor: 0xf0c4a0,
    hairColor: 0x5c3a21,
    shoeColor: 0x18181b,
    accentColor: 0xd97706,
    hasSunglasses: false,
  },
];

/**
 * Zero-GC articulated humanoid animation for walking, sprinting, aiming, and breathing.
 */
export function animateCharacterVisual(
  vis: CharacterVisual,
  walkPhase: number,
  isMoving: boolean,
  isSprinting: boolean,
  weapon: WeaponId | 'enemy_pistol',
  punchTimer: number,
  elapsedSec: number,
  romancePose: RomancePose = 'none'
): void {
  const amp = isMoving ? (isSprinting ? 0.78 : 0.52) : 0;
  const sinW = Math.sin(walkPhase);
  const swing = sinW * amp;

  // Reset romance body/head tilts before applying current frame pose
  vis.bodyGroup.rotation.x = 0;
  vis.bodyGroup.rotation.z = 0;
  vis.headGroup.rotation.x = 0;
  vis.headGroup.rotation.z = 0;
  vis.rightArm.rotation.z = 0;

  if (vis.drinkGlassMesh) {
    vis.drinkGlassMesh.visible = romancePose === 'drinks';
  }

  // Thigh swing
  vis.leftLeg.rotation.x = swing;
  vis.rightLeg.rotation.x = -swing;

  // Natural knee flex (bends backward during lift/trailing phase)
  const leftKneeBend = isMoving ? Math.max(0, -sinW) * (isSprinting ? 0.92 : 0.58) : 0.03;
  const rightKneeBend = isMoving ? Math.max(0, sinW) * (isSprinting ? 0.92 : 0.58) : 0.03;
  vis.leftShin.rotation.x = leftKneeBend;
  vis.rightShin.rotation.x = rightKneeBend;

  // Natural stride vertical bounce + subtle idle breathing
  if (isMoving) {
    vis.bodyGroup.position.y = Math.abs(Math.cos(walkPhase)) * (isSprinting ? 0.075 : 0.04);
    vis.bodyGroup.rotation.y = -sinW * (isSprinting ? 0.11 : 0.06);
    vis.headGroup.rotation.y = sinW * 0.04;
  } else {
    vis.bodyGroup.position.y = Math.sin(elapsedSec * 2.2) * 0.012;
    vis.bodyGroup.rotation.y = 0;
    vis.headGroup.rotation.y = Math.sin(elapsedSec * 0.9) * 0.05;
  }

  // Expressive Romance & Nightlife 3D Acting Poses
  if (romancePose === 'carried') {
    // Cradled horizontally in bridal-carry arms, legs gracefully bent, arms around partner's neck!
    const breathe = Math.sin(elapsedSec * 3.0) * 0.03;
    vis.bodyGroup.position.y = 0.02 + breathe;
    vis.bodyGroup.rotation.z = Math.PI * 0.44;
    vis.bodyGroup.rotation.x = 0.12;
    vis.bodyGroup.rotation.y = 0;
    vis.headGroup.rotation.z = -0.34;
    vis.headGroup.rotation.x = -0.14;
    vis.headGroup.rotation.y = 0.28 + Math.sin(elapsedSec * 2.2) * 0.08;
    vis.leftLeg.rotation.x = -0.45;
    vis.leftShin.rotation.x = 0.85;
    vis.rightLeg.rotation.x = -0.62;
    vis.rightShin.rotation.x = 0.96;
    vis.leftArm.rotation.x = -1.25;
    vis.leftArm.rotation.z = 0.25;
    vis.leftForearm.rotation.x = -0.78;
    vis.rightArm.rotation.x = -1.18;
    vis.rightArm.rotation.z = -0.18;
    vis.rightForearm.rotation.x = -0.72;
    return;
  }

  if (romancePose === 'carry_holder') {
    // Player walks normally on legs while both arms cradle forward holding girlfriend securely!
    vis.bodyGroup.rotation.x = -0.05;
    vis.headGroup.rotation.x = 0.08;
    vis.leftArm.rotation.x = -1.16;
    vis.leftArm.rotation.z = 0.22;
    vis.leftForearm.rotation.x = -0.76;
    vis.rightArm.rotation.x = -1.16;
    vis.rightArm.rotation.z = -0.22;
    vis.rightForearm.rotation.x = -0.76;
    return;
  }

  if (romancePose === 'kiss') {
    // Intimate lean-in embrace & gentle sway!
    const sway = Math.sin(elapsedSec * 3.1) * 0.05;
    vis.bodyGroup.rotation.x = 0.14;
    vis.bodyGroup.rotation.z = sway;
    vis.headGroup.rotation.x = 0.08;
    vis.headGroup.rotation.z = 0.16;
    vis.headGroup.rotation.y = -0.1;
    vis.leftArm.rotation.x = -1.02;
    vis.leftArm.rotation.z = 0.24;
    vis.leftForearm.rotation.x = -0.68;
    vis.rightArm.rotation.x = -1.08;
    vis.rightArm.rotation.z = -0.24;
    vis.rightForearm.rotation.x = -0.72;
    return;
  }

  if (romancePose === 'drinks') {
    // Raise glass in a celebratory sunset toast, sip, and sway cheerfully!
    const sip = Math.sin(elapsedSec * 3.4) * 0.5 + 0.5;
    vis.bodyGroup.rotation.z = Math.sin(elapsedSec * 2.1) * 0.07;
    vis.headGroup.rotation.x = -0.06 - sip * 0.14;
    vis.headGroup.rotation.z = Math.sin(elapsedSec * 2.4) * 0.08;
    vis.rightArm.rotation.x = -1.08 - sip * 0.48;
    vis.rightArm.rotation.z = -0.14;
    vis.rightForearm.rotation.x = -0.58 - sip * 0.45;
    vis.leftArm.rotation.x = -0.18 + Math.sin(elapsedSec * 2.6) * 0.12;
    vis.leftArm.rotation.z = 0.15;
    vis.leftForearm.rotation.x = -0.35;
    return;
  }

  if (romancePose === 'flirt') {
    // Playful shoulder sway, charming wave & warm head tilt
    vis.bodyGroup.rotation.y = Math.sin(elapsedSec * 3.2) * 0.18;
    vis.bodyGroup.rotation.z = Math.sin(elapsedSec * 2.4) * 0.065;
    vis.headGroup.rotation.z = 0.14 * Math.sin(elapsedSec * 2.2);
    vis.headGroup.rotation.y = Math.sin(elapsedSec * 3.0) * 0.12;
    vis.rightArm.rotation.x = -0.85 + Math.sin(elapsedSec * 5.2) * 0.18;
    vis.rightArm.rotation.z = -0.22;
    vis.rightForearm.rotation.x = -0.75 + Math.sin(elapsedSec * 5.8) * 0.25;
    vis.leftArm.rotation.x = -0.25;
    vis.leftArm.rotation.z = 0.28;
    vis.leftForearm.rotation.x = -0.72;
    return;
  }

  if (romancePose === 'talk') {
    // Natural expressive conversation hand gestures & nodding
    const talkWave = Math.sin(elapsedSec * 6.5);
    vis.headGroup.rotation.x = Math.sin(elapsedSec * 5.0) * 0.09;
    vis.headGroup.rotation.y = Math.sin(elapsedSec * 2.6) * 0.1;
    vis.rightArm.rotation.x = -0.55 + talkWave * 0.16;
    vis.rightForearm.rotation.x = -0.62 - Math.abs(talkWave) * 0.22;
    vis.leftArm.rotation.x = -0.45 - talkWave * 0.14;
    vis.leftForearm.rotation.x = -0.55 + talkWave * 0.15;
    return;
  }

  if (romancePose === 'work') {
    // Active building construction motion: rhythmic hammering / fastening / welding check!
    const hammer = Math.sin(elapsedSec * 7.2);
    vis.bodyGroup.rotation.x = 0.09 + Math.max(0, hammer) * 0.05;
    vis.headGroup.rotation.x = 0.14;
    vis.headGroup.rotation.y = Math.sin(elapsedSec * 1.6) * 0.18;
    vis.rightArm.rotation.x = -1.15 + hammer * 0.65;
    vis.rightForearm.rotation.x = -0.55 + hammer * 0.35;
    vis.leftArm.rotation.x = -0.68 - hammer * 0.14;
    vis.leftForearm.rotation.x = -0.45;
    return;
  }

  if (romancePose === 'tipsy') {
    // Classic GTA tipsy acting: wobbly torso sway, loose arms & giggling head tilt
    const wobble = Math.sin(elapsedSec * 2.6);
    vis.bodyGroup.rotation.z = wobble * 0.14;
    vis.bodyGroup.rotation.x = Math.cos(elapsedSec * 1.9) * 0.06;
    vis.headGroup.rotation.z = -wobble * 0.16;
  }

  // Arms & elbows
  const hasGun = weapon !== 'fists';
  const twoHanded = weapon === 'shotgun' || weapon === 'rifle' || weapon === 'rpg' || weapon === 'extinguisher';

  if (punchTimer > 0) {
    vis.rightArm.rotation.x = -1.48;
    vis.rightForearm.rotation.x = -0.18;
    vis.leftArm.rotation.x = -0.55;
    vis.leftForearm.rotation.x = -0.75;
  } else if (hasGun) {
    vis.rightArm.rotation.x = weapon === 'rpg' ? -1.35 : weapon === 'extinguisher' ? -1.12 : -1.18;
    vis.rightForearm.rotation.x = -0.18;
    if (twoHanded) {
      vis.leftArm.rotation.x = -1.05;
      vis.leftArm.rotation.z = 0.28;
      vis.leftForearm.rotation.x = -0.55;
    } else {
      vis.leftArm.rotation.x = -swing * 0.65 - 0.15;
      vis.leftArm.rotation.z = 0;
      vis.leftForearm.rotation.x = -0.35;
    }
  } else {
    vis.leftArm.rotation.z = romancePose === 'tipsy' ? 0.18 : 0;
    vis.rightArm.rotation.z = romancePose === 'tipsy' ? -0.18 : 0;
    vis.leftArm.rotation.x = -swing * 0.8;
    vis.rightArm.rotation.x = swing * 0.8;
    const elbowBase = isMoving ? (isSprinting ? -0.85 : -0.32) : -0.1;
    vis.leftForearm.rotation.x = elbowBase - Math.max(0, -sinW) * (isMoving ? 0.35 : 0);
    vis.rightForearm.rotation.x = elbowBase - Math.max(0, sinW) * (isMoving ? 0.35 : 0);
  }
}
