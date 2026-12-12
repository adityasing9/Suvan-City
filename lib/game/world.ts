import * as THREE from 'three';
import { DistrictId, Vec2 } from './types';
import { WorldTextures } from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface StuntRamp {
  x: number;
  z: number;
  yaw: number; // Direction vehicle drives UP the ramp (world forward: sin(yaw), cos(yaw))
  width: number;
  length: number;
  height: number;
  name: string;
}

export interface PayNSprayZone {
  x: number;
  z: number;
  radius: number;
  name: string;
}

export interface CashStash {
  id: number;
  x: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
}

export interface HydrantProp {
  x: number;
  z: number;
  mesh: THREE.Group;
  broken: boolean;
  geyserTimer: number;
}

export interface StreetPickup {
  kind: 'health' | 'armor' | 'ammo';
  x: number;
  z: number;
  mesh: THREE.Group;
  cooldown: number;
}

export interface SkyUniforms {
  uTopColor: { value: THREE.Color };
  uMidColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uStarIntensity: { value: number };
}

export interface WorldData {
  root: THREE.Group;
  colliders: ColliderBox[];
  ramps: StuntRamp[];
  sprayZones: PayNSprayZone[];
  stashes: CashStash[];
  hydrants: HydrantProp[];
  pickups: StreetPickup[];
  skyUniforms: SkyUniforms;
  oceanUniforms: { uTime: { value: number } };
  emissiveBuildingMats: THREE.MeshStandardMaterial[];
  streetLampMats: THREE.MeshStandardMaterial[];
  roadMats: THREE.MeshStandardMaterial[];
  trafficSignalMats: {
    nsRed: THREE.MeshStandardMaterial;
    nsGreen: THREE.MeshStandardMaterial;
    ewRed: THREE.MeshStandardMaterial;
    ewGreen: THREE.MeshStandardMaterial;
  };
  dispose: () => void;
}

// Canonical road grid coordinates (shared with traffic AI & minimap)
export const ROAD_X = [-120, -40, 40, 120];
export const ROAD_Z = [-120, -40, 40, 120];
export const ROAD_WIDTH = 16;
export const PLAYABLE_MIN_X = -195;
export const PLAYABLE_MAX_X = 185;
export const PLAYABLE_MIN_Z = -175;
export const PLAYABLE_MAX_Z = 180;

export function groundHeightAt(x: number, z: number): number {
  // Flat playable city grid & Grove Cul-de-Sac
  let h = 0;

  // Santa Playa western slope down to sandy beach and Pacific seabed
  if (x < -142) {
    const t = Math.min(1, (-142 - x) / 36);
    h -= t * t * 2.2;
  }

  // Vinewood Hills rising gracefully north of the city
  if (z < -148) {
    const tz = Math.min(1, (-148 - z) / 80);
    const ridge = Math.sin(x * 0.025) * 4.5 + Math.cos(x * 0.011 + 0.8) * 5.5;
    h += tz * tz * (24 + ridge);
  }

  // Eastern & Southern desert canyon foothills bounding the city naturally
  if (x > 165) {
    const tx = Math.min(1, (x - 165) / 75);
    h += tx * tx * (18 + Math.sin(z * 0.03) * 4);
  }
  if (z > 165) {
    const tz = Math.min(1, (z - 165) / 75);
    h += tz * tz * (16 + Math.cos(x * 0.028) * 4);
  }

  // Santa Playa Wooden Pier deck elevation
  if (x < -142 && x > -226 && Math.abs(z - 18) < 7.5) {
    return 0.72;
  }

  return h;
}

export function getDistrictAt(x: number, z: number): { id: DistrictId; name: string } {
  if (x < -105) return { id: 'beach', name: 'Santa Playa Beach' };
  if (z < -95) return { id: 'hills', name: 'Vinewood Hills' };
  if (x > 65 && z > 55) return { id: 'grove', name: 'Grove Cul-de-Sac' };
  return { id: 'downtown', name: 'Downtown Los Palma' };
}

export function getRampHeightAt(
  x: number,
  z: number,
  ramps: StuntRamp[]
): { onRamp: boolean; height: number; slopePitch: number; ramp: StuntRamp | null } {
  for (let i = 0; i < ramps.length; i++) {
    const r = ramps[i];
    const dx = x - r.x;
    const dz = z - r.z;
    const sinY = Math.sin(r.yaw);
    const cosY = Math.cos(r.yaw);
    // Project into ramp local frame: localFwd along ramp climb, localRight across width
    const localFwd = dx * sinY + dz * cosY;
    const localRight = dx * cosY - dz * sinY;

    if (
      Math.abs(localRight) <= r.width * 0.5 &&
      localFwd >= -r.length * 0.5 &&
      localFwd <= r.length * 0.5
    ) {
      const progress = (localFwd + r.length * 0.5) / r.length; // 0 at base, 1 at lip
      return {
        onRamp: true,
        height: progress * r.height,
        slopePitch: Math.atan2(r.height, r.length),
        ramp: r,
      };
    }
  }
  return { onRamp: false, height: 0, slopePitch: 0, ramp: null };
}

export function buildOpenWorld(textures: WorldTextures): WorldData {
  const root = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const ramps: StuntRamp[] = [];
  const sprayZones: PayNSprayZone[] = [];
  const stashes: CashStash[] = [];
  const emissiveBuildingMats: THREE.MeshStandardMaterial[] = [];
  const streetLampMats: THREE.MeshStandardMaterial[] = [];
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // 1. CONTINUOUS TERRAIN BASE (extends far beyond playable zone into natural horizon)
  const terrainGeo = track(new THREE.PlaneGeometry(1100, 1100, 88, 88));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cSand = new THREE.Color('#dfc28c');
  const cCity = new THREE.Color('#7a7d5e');
  const cHills = new THREE.Color('#9c7b52');
  const cGrove = new THREE.Color('#6f854d');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    // Compute smooth terrain height excluding the elevated wooden pier
    let vy = 0;
    if (vx < -142) {
      const t = Math.min(1, (-142 - vx) / 36);
      vy -= t * t * 2.2;
    }
    if (vz < -148) {
      const tz = Math.min(1, (-148 - vz) / 80);
      const ridge = Math.sin(vx * 0.025) * 4.5 + Math.cos(vx * 0.011 + 0.8) * 5.5;
      vy += tz * tz * (24 + ridge);
    }
    if (vx > 165) {
      const tx = Math.min(1, (vx - 165) / 75);
      vy += tx * tx * (18 + Math.sin(vz * 0.03) * 4);
    }
    if (vz > 165) {
      const tz = Math.min(1, (vz - 165) / 75);
      vy += tz * tz * (16 + Math.cos(vx * 0.028) * 4);
    }
    posAttr.setY(i, vy);

    if (vx < -130) {
      tmpColor.copy(cSand);
    } else if (vz < -142 || vx > 162 || vz > 162) {
      tmpColor.copy(cHills);
    } else if (vx > 65 && vz > 55) {
      tmpColor.copy(cGrove);
    } else {
      tmpColor.copy(cCity);
    }
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: textures.grass,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // Sandy beach strip overlay for crisp Santa Playa shoreline
  const beachGeo = track(new THREE.PlaneGeometry(54, 420));
  beachGeo.rotateX(-Math.PI / 2);
  const beachMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.sand,
      roughness: 0.92,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const beachStrip = new THREE.Mesh(beachGeo, beachMat);
  beachStrip.position.set(-148, 0.015, 0);
  beachStrip.receiveShadow = true;
  root.add(beachStrip);

  // 2. SHIMMERING PACIFIC OCEAN (extends to western horizon with onBeforeCompile waves)
  const oceanUniforms = { uTime: { value: 0 } };
  const oceanGeo = track(new THREE.PlaneGeometry(420, 1100, 48, 64));
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1b6d85',
      roughness: 0.22,
      metalness: 0.45,
      envMapIntensity: 1.3,
    })
  );
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float wave = sin(transformed.x * 0.14 + uTime * 1.4) * 0.22
                    + cos(transformed.z * 0.11 + uTime * 1.1) * 0.18;
         transformed.y += wave;`
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(-372, -1.05, 0);
  oceanMesh.receiveShadow = true;
  root.add(oceanMesh);

  // 3. ROAD NETWORK & INTERSECTIONS
  const roadMatNS = track(
    new THREE.MeshStandardMaterial({
      map: textures.roadStraight,
      roughness: 0.84,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const roadTexEW = track(textures.roadStraight.clone());
  roadTexEW.needsUpdate = true;
  roadTexEW.repeat.set(1, 16);
  const roadTexNS = track(textures.roadStraight.clone());
  roadTexNS.needsUpdate = true;
  roadTexNS.repeat.set(1, 16);
  roadMatNS.map = roadTexNS;

  const roadMatEW = track(
    new THREE.MeshStandardMaterial({
      map: roadTexEW,
      roughness: 0.84,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const intersectionMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.roadIntersection,
      roughness: 0.82,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );

  const roadStripGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 260));
  roadStripGeo.rotateX(-Math.PI / 2);

  // North-South Avenues
  for (const rx of ROAD_X) {
    const mesh = new THREE.Mesh(roadStripGeo, roadMatNS);
    mesh.position.set(rx, 0.04, 0);
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // East-West Boulevards
  for (const rz of ROAD_Z) {
    const mesh = new THREE.Mesh(roadStripGeo, roadMatEW);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(0, 0.042, rz);
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // Crosswalk Intersections
  const interGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH + 1, ROAD_WIDTH + 1));
  interGeo.rotateX(-Math.PI / 2);
  for (const rx of ROAD_X) {
    for (const rz of ROAD_Z) {
      const mesh = new THREE.Mesh(interGeo, intersectionMat);
      mesh.position.set(rx, 0.055, rz);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }

  // Iconic Grove Cul-de-Sac turnaround circle at (146, 120)
  const culGeo = track(new THREE.CircleGeometry(19, 32));
  culGeo.rotateX(-Math.PI / 2);
  const culMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2d2c2e',
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const culMesh = new THREE.Mesh(culGeo, culMat);
  culMesh.position.set(146, 0.045, 120);
  culMesh.receiveShadow = true;
  root.add(culMesh);

  // Inner grassy island of Grove Cul-de-Sac
  const culIslandGeo = track(new THREE.CircleGeometry(7.2, 24));
  culIslandGeo.rotateX(-Math.PI / 2);
  const culIslandMat = track(
    new THREE.MeshStandardMaterial({
      color: '#5a783d',
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const culIsland = new THREE.Mesh(culIslandGeo, culIslandMat);
  culIsland.position.set(146, 0.07, 120);
  culIsland.receiveShadow = true;
  root.add(culIsland);

  // Sidewalk city block pads
  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.sidewalk,
      roughness: 0.88,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const blockPadGeo = track(new THREE.BoxGeometry(62, 0.24, 62));

  // Shared materials for architectural trim
  const roofMat = track(new THREE.MeshStandardMaterial({ color: '#47433e', roughness: 0.88, metalness: 0.08 }));
  const metalTrimMat = track(new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.35, metalness: 0.82 }));
  const warmStuccoMat = track(new THREE.MeshStandardMaterial({ color: '#d8c5aa', roughness: 0.85, metalness: 0.0 }));
  const groveGreenMat = track(new THREE.MeshStandardMaterial({ color: '#2f6f44', roughness: 0.72, metalness: 0.05 }));
  const terracottaRoofMat = track(new THREE.MeshStandardMaterial({ color: '#a85334', roughness: 0.82, metalness: 0.04 }));
  const glassLobbyMat = track(
    new THREE.MeshStandardMaterial({ color: '#2b475c', roughness: 0.16, metalness: 0.65 })
  );

  // Create reusable emissive facade materials (night windows light up smoothly)
  const facadeMats = textures.facades.map((tex) => {
    const mat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color('#ffbd59'),
        emissiveMap: textures.facadeEmissive,
        emissiveIntensity: 0.28,
        roughness: 0.52,
        metalness: 0.22,
      })
    );
    emissiveBuildingMats.push(mat);
    return mat;
  });

  // Helper: Composite Multi-Part Tower / Building (4–6 parts + AABB collider)
  const addTowerBuilding = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    matIdx: number,
    withHelipad = false
  ) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);

    // 1. Ground lobby podium (glass & stone contrast)
    const podiumH = Math.min(4.2, h * 0.24);
    const podium = new THREE.Mesh(
      track(new THREE.BoxGeometry(w + 0.8, podiumH, d + 0.8)),
      glassLobbyMat
    );
    podium.position.y = podiumH * 0.5;
    podium.castShadow = true;
    podium.receiveShadow = true;
    group.add(podium);

    // 2. Main tower shaft
    const shaftH = h - podiumH;
    const shaft = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, shaftH, d)),
      facadeMats[matIdx % facadeMats.length]
    );
    shaft.position.y = podiumH + shaftH * 0.5;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    // 3. Rooftop cornice lip
    const cornice = new THREE.Mesh(
      track(new THREE.BoxGeometry(w + 0.9, 0.7, d + 0.9)),
      roofMat
    );
    cornice.position.y = h + 0.35;
    cornice.castShadow = true;
    group.add(cornice);

    // 4. Mechanical penthouse & antenna spire
    const pent = new THREE.Mesh(
      track(new THREE.BoxGeometry(w * 0.45, 2.6, d * 0.45)),
      warmStuccoMat
    );
    pent.position.set(w * 0.14, h + 1.9, -d * 0.12);
    pent.castShadow = true;
    group.add(pent);

    if (withHelipad) {
      const spire = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.12, 0.28, 9, 8)),
        metalTrimMat
      );
      spire.position.set(w * 0.14, h + 7.4, -d * 0.12);
      group.add(spire);
    }

    root.add(group);
    colliders.push({
      minX: cx - (w + 0.8) * 0.5,
      maxX: cx + (w + 0.8) * 0.5,
      minZ: cz - (d + 0.8) * 0.5,
      maxZ: cz + (d + 0.8) * 0.5,
      maxY: baseY + h + 2,
    });
  };

  // Helper: Composite Grove Street Bungalow (5 parts: foundation, stucco body, pitched roof, porch, columns)
  const addBungalow = (cx: number, cz: number, yaw: number, isGroveHouse = false) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);
    group.rotation.y = yaw;

    const w = 12;
    const d = 10;
    const wallH = 4.6;

    const walls = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, wallH, d)),
      isGroveHouse ? groveGreenMat : warmStuccoMat
    );
    walls.position.y = wallH * 0.5;
    walls.castShadow = true;
    walls.receiveShadow = true;
    group.add(walls);

    // Pitched hip roof
    const roof = new THREE.Mesh(
      track(new THREE.ConeGeometry(9.2, 3.4, 4)),
      terracottaRoofMat
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = wallH + 1.65;
    roof.castShadow = true;
    group.add(roof);

    // Front porch overhang & columns
    const porchDeck = new THREE.Mesh(
      track(new THREE.BoxGeometry(w * 0.82, 0.45, 3.0)),
      roofMat
    );
    porchDeck.position.set(0, 0.22, d * 0.5 + 1.4);
    group.add(porchDeck);

    const colGeo = track(new THREE.CylinderGeometry(0.18, 0.18, 3.6, 8));
    [-3.6, 3.6].forEach((px) => {
      const col = new THREE.Mesh(colGeo, warmStuccoMat);
      col.position.set(px, 2.0, d * 0.5 + 2.4);
      group.add(col);
    });

    // Warm lit porch window
    const winMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ffe09e',
        emissive: '#f59e0b',
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    emissiveBuildingMats.push(winMat);
    const winMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 1.8)), winMat);
    winMesh.position.set(0, 2.4, d * 0.5 + 0.04);
    group.add(winMesh);

    root.add(group);
    colliders.push({
      minX: cx - 6.8,
      maxX: cx + 6.8,
      minZ: cz - 6.8,
      maxZ: cz + 6.8,
      maxY: baseY + wallH + 3.5,
    });
  };

  // Helper: Pay 'n' Spray Garage (open drive-through arch!)
  const addPayNSpray = (cx: number, cz: number, yaw: number, name: string) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);
    group.rotation.y = yaw;

    const pillarMat = track(
      new THREE.MeshStandardMaterial({ color: '#1b3a4b', roughness: 0.5, metalness: 0.35 })
    );
    const trimCyan = track(
      new THREE.MeshStandardMaterial({
        color: '#2dd4bf',
        emissive: '#14b8a6',
        emissiveIntensity: 0.9,
        roughness: 0.3,
      })
    );

    // Left & right side walls (leave center 8m wide open for driving through!)
    const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 6.2, 11)), pillarMat);
    leftWall.position.set(-5.6, 3.1, 0);
    leftWall.castShadow = true;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 6.2, 11)), pillarMat);
    rightWall.position.set(5.6, 3.1, 0);
    rightWall.castShadow = true;
    group.add(rightWall);

    // Overhead canopy & neon fascia sign
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(13.8, 1.8, 11.4)), pillarMat);
    canopy.position.set(0, 6.8, 0);
    canopy.castShadow = true;
    group.add(canopy);

    const signMat = track(
      new THREE.MeshStandardMaterial({
        map: textures.signPayNSpray,
        emissive: new THREE.Color('#2dd4bf'),
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    );
    const signFront = new THREE.Mesh(track(new THREE.PlaneGeometry(11, 2.4)), signMat);
    signFront.position.set(0, 7.0, 5.75);
    group.add(signFront);

    const signBack = new THREE.Mesh(track(new THREE.PlaneGeometry(11, 2.4)), signMat);
    signBack.rotation.y = Math.PI;
    signBack.position.set(0, 7.0, -5.75);
    group.add(signBack);

    // Glowing ground repair bay strip
    const bayStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(8.2, 9.6)), trimCyan);
    bayStrip.rotation.x = -Math.PI / 2;
    bayStrip.position.set(0, 0.08, 0);
    group.add(bayStrip);

    root.add(group);
    sprayZones.push({ x: cx, z: cz, radius: 5.5, name });
  };

  // Populate the 3x3 City Blocks between roads (-80, 0, +80)
  const blockCenters = [-80, 0, 80];
  for (let bxIdx = 0; bxIdx < blockCenters.length; bxIdx++) {
    for (let bzIdx = 0; bzIdx < blockCenters.length; bzIdx++) {
      const bx = blockCenters[bxIdx];
      const bz = blockCenters[bzIdx];

      // Sidewalk block pad
      const pad = new THREE.Mesh(blockPadGeo, sidewalkMat);
      pad.position.set(bx, 0.02, bz);
      pad.receiveShadow = true;
      root.add(pad);

      // Block (80, 80): Grove Neighborhood + Safe House & Pay 'n' Spray
      if (bx === 80 && bz === 80) {
        addBungalow(64, 66, 0, true);
        addBungalow(95, 66, 0, true);
        addBungalow(64, 96, Math.PI, false);
        addPayNSpray(95, 96, 0, "Grove Pay 'n' Spray");
        continue;
      }

      // Block (0, 0): Downtown Los Palma Plaza + Iconic Tallest Twin Towers + Central Fountain
      if (bx === 0 && bz === 0) {
        addTowerBuilding(-16, -15, 16, 16, 56, 1, true);
        addTowerBuilding(16, -15, 15, 15, 44, 0, false);
        addTowerBuilding(-16, 17, 14, 14, 34, 2, false);
        // Plaza fountain centerpiece at (15, 16)
        const basin = new THREE.Mesh(
          track(new THREE.CylinderGeometry(7, 7.6, 1.1, 20)),
          warmStuccoMat
        );
        basin.position.set(15, 0.55, 16);
        basin.receiveShadow = true;
        root.add(basin);
        const waterDisc = new THREE.Mesh(
          track(new THREE.CylinderGeometry(6.1, 6.1, 0.9, 20)),
          oceanMat
        );
        waterDisc.position.set(15, 0.65, 16);
        root.add(waterDisc);
        const pillar = new THREE.Mesh(
          track(new THREE.CylinderGeometry(1.1, 1.7, 3.8, 12)),
          warmStuccoMat
        );
        pillar.position.set(15, 2.0, 16);
        root.add(pillar);
        colliders.push({ minX: 8, maxX: 22, minZ: 9, maxZ: 23, maxY: 4 });
        continue;
      }

      // Block (-80, 0): Downtown West + Pay 'n' Spray Garage
      if (bx === -80 && bz === 0) {
        addTowerBuilding(-94, -15, 15, 15, 28, 4, false);
        addTowerBuilding(-66, -15, 14, 14, 36, 0, true);
        addTowerBuilding(-94, 15, 14, 14, 22, 2, false);
        addPayNSpray(-65, 16, 0, "Beachside Pay 'n' Spray");
        continue;
      }

      // Other city blocks: varied architectural skyline clusters
      const seed = bxIdx * 7 + bzIdx * 13;
      const isNorth = bz < 0;
      const isBeachside = bx < 0;
      const h1 = isNorth ? 26 + (seed % 18) : isBeachside ? 18 + (seed % 12) : 22 + (seed % 20);
      const h2 = isNorth ? 32 + ((seed * 3) % 16) : 16 + ((seed * 5) % 14);
      const h3 = 14 + ((seed * 7) % 16);

      addTowerBuilding(bx - 16, bz - 15, 15, 14, h1, (seed + 0) % facadeMats.length, h1 > 34);
      addTowerBuilding(bx + 15, bz - 15, 14, 15, h2, (seed + 1) % facadeMats.length, h2 > 34);
      addTowerBuilding(bx - 15, bz + 15, 15, 14, h3, (seed + 2) % facadeMats.length, false);
      if (bx === 80 && bz === 0) {
        addBungalow(bx + 15, bz + 15, Math.PI, true);
      } else {
        addTowerBuilding(bx + 15, bz + 15, 14, 14, 18 + (seed % 14), (seed + 3) % facadeMats.length, false);
      }
    }
  }

  // Extra Grove Cul-de-Sac houses framing the iconic turnaround circle
  addBungalow(166, 102, -Math.PI * 0.72, true);
  addBungalow(168, 138, -Math.PI * 0.28, true);
  addBungalow(146, 150, Math.PI, true);

  // 4. SANTA PLAYA WOODEN PIER & LIFEGUARD TOWER (West Coast)
  const pierGroup = new THREE.Group();
  const woodDeckMat = track(
    new THREE.MeshStandardMaterial({ color: '#9c734b', roughness: 0.88, metalness: 0.02 })
  );
  const woodPostMat = track(
    new THREE.MeshStandardMaterial({ color: '#5c432c', roughness: 0.92, metalness: 0.0 })
  );
  const pierDeck = new THREE.Mesh(track(new THREE.BoxGeometry(84, 0.45, 15)), woodDeckMat);
  pierDeck.position.set(-184, 0.5, 18);
  pierDeck.receiveShadow = true;
  pierDeck.castShadow = true;
  pierGroup.add(pierDeck);

  // Access ramp from beach promenade up onto pier
  const pierApproach = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.4, 14)), woodDeckMat);
  pierApproach.position.set(-139, 0.25, 18);
  pierApproach.rotation.z = -0.07;
  pierGroup.add(pierApproach);

  // Pier wooden pilings extending down into ocean seabed
  const pilingGeo = track(new THREE.CylinderGeometry(0.45, 0.5, 4.4, 8));
  for (let px = -148; px >= -222; px -= 12) {
    [-6.2, 6.2].forEach((pz) => {
      const p = new THREE.Mesh(pilingGeo, woodPostMat);
      p.position.set(px, -1.6, 18 + pz);
      pierGroup.add(p);
    });
  }

  // Lifeguard tower on Santa Playa sand
  const lgGroup = new THREE.Group();
  lgGroup.position.set(-148, groundHeightAt(-148, -42), -42);
  const lgCabin = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.2, 3.2, 4.2)),
    track(new THREE.MeshStandardMaterial({ color: '#e6eff5', roughness: 0.5 }))
  );
  lgCabin.position.y = 4.6;
  lgCabin.castShadow = true;
  lgGroup.add(lgCabin);
  const lgRoof = new THREE.Mesh(
    track(new THREE.ConeGeometry(3.6, 1.5, 4)),
    track(new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.65 }))
  );
  lgRoof.rotation.y = Math.PI / 4;
  lgRoof.position.y = 6.9;
  lgGroup.add(lgRoof);
  [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([sx, sz]) => {
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 3.4, 6)), woodPostMat);
    leg.position.set(sx, 1.7, sz);
    lgGroup.add(leg);
  });
  pierGroup.add(lgGroup);
  root.add(pierGroup);

  // 5. VINEWOOD-STYLE "SAN PALMA" HILLSIDE LANDMARK SIGN
  const signGroup = new THREE.Group();
  const signX = -10;
  const signZ = -192;
  const signGroundY = groundHeightAt(signX, signZ);
  signGroup.position.set(signX, signGroundY, signZ);

  const board = new THREE.Mesh(
    track(new THREE.BoxGeometry(58, 12.5, 1.2)),
    track(
      new THREE.MeshStandardMaterial({
        map: textures.signSanPalma,
        roughness: 0.45,
        metalness: 0.12,
      })
    )
  );
  board.position.y = 11.5;
  board.castShadow = true;
  signGroup.add(board);

  const strutGeo = track(new THREE.CylinderGeometry(0.32, 0.38, 11, 6));
  for (let sx = -24; sx <= 24; sx += 8) {
    const strut = new THREE.Mesh(strutGeo, metalTrimMat);
    strut.position.set(sx, 4.5, -0.8);
    signGroup.add(strut);
  }
  root.add(signGroup);

  // 6. STUNT JUMP RAMPS (6 Iconic Ramps around San Palma)
  const rampSpecs: StuntRamp[] = [
    { x: -120, z: -80, yaw: Math.PI, width: 8, length: 14, height: 3.6, name: 'Beach Blvd Launch' },
    { x: 0, z: 40, yaw: Math.PI * 0.5, width: 7.5, length: 14, height: 3.8, name: 'Downtown Plaza Jump' },
    { x: 40, z: -80, yaw: 0, width: 7.5, length: 14, height: 3.6, name: 'Midtown Overpass' },
    { x: 120, z: 0, yaw: 0, width: 7.5, length: 14, height: 3.5, name: 'Grove Alley Kick' },
    { x: -206, z: 18, yaw: -Math.PI * 0.5, width: 7.5, length: 13, height: 3.2, name: 'Santa Playa Pier Leap' },
    { x: -40, z: -120, yaw: Math.PI * 0.5, width: 8, length: 14, height: 3.8, name: 'Vinewood Foothill Ramp' },
  ];

  const rampMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.stuntRamp,
      roughness: 0.72,
      metalness: 0.14,
    })
  );

  for (const r of rampSpecs) {
    ramps.push(r);
    // Custom wedge ExtrudeGeometry for smooth drive-up ramp
    const shape = new THREE.Shape();
    shape.moveTo(-r.length * 0.5, 0);
    shape.lineTo(r.length * 0.5, 0);
    shape.lineTo(r.length * 0.5, r.height);
    shape.closePath();

    const wedgeGeo = track(
      new THREE.ExtrudeGeometry(shape, { depth: r.width, bevelEnabled: false })
    );
    // ExtrudeGeometry extrudes along +Z, profile in XY -> rotate so X is +Z forward and Z is width
    wedgeGeo.translate(0, 0, -r.width * 0.5);
    wedgeGeo.rotateY(-Math.PI / 2);

    const mesh = new THREE.Mesh(wedgeGeo, rampMat);
    mesh.position.set(r.x, groundHeightAt(r.x, r.z) + 0.04, r.z);
    mesh.rotation.y = r.yaw;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // 7. INSTANCED CALIFORNIA PALM TREES (Multi-part trunk + lush frond crown)
  const palmPositions: Vec2[] = [];
  // Line major boulevards & Santa Playa coast
  for (let z = -135; z <= 135; z += 27) {
    palmPositions.push({ x: -134, z });
    palmPositions.push({ x: -106, z: z + 10 });
    palmPositions.push({ x: 135, z });
  }
  for (let x = -130; x <= 130; x += 32) {
    palmPositions.push({ x, z: -136 });
    palmPositions.push({ x: x + 12, z: 136 });
  }
  // Grove cul-de-sac center palm + Vinewood hillside palms
  palmPositions.push({ x: 146, z: 120 });
  for (let i = 0; i < 24; i++) {
    const px = -145 + i * 13;
    const pz = -155 - ((i * 19) % 28);
    palmPositions.push({ x: px, z: pz });
  }

  const trunkGeo = track(new THREE.CylinderGeometry(0.24, 0.44, 11, 7));
  trunkGeo.translate(0, 5.5, 0);
  const trunkMat = track(
    new THREE.MeshStandardMaterial({ color: '#7a5c41', roughness: 0.92, metalness: 0.0 })
  );

  // Layered multi-frond palm crown built from merged tapered blades
  const frondGeo = track(new THREE.ConeGeometry(3.8, 2.2, 7, 1, true));
  frondGeo.scale(1, 0.65, 1);
  frondGeo.translate(0, 10.7, 0);
  const frondMat = track(
    new THREE.MeshStandardMaterial({
      color: '#467a36',
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  const upperFrondGeo = track(new THREE.ConeGeometry(2.6, 1.8, 6, 1, true));
  upperFrondGeo.translate(0, 11.7, 0);

  const palmCount = palmPositions.length;
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCount);
  const frondInst = new THREE.InstancedMesh(frondGeo, frondMat, palmCount);
  const upperFrondInst = new THREE.InstancedMesh(upperFrondGeo, frondMat, palmCount);
  trunkInst.castShadow = true;
  frondInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const palmTint = new THREE.Color();
  for (let i = 0; i < palmCount; i++) {
    const p = palmPositions[i];
    const gy = groundHeightAt(p.x, p.z);
    const scale = 0.86 + ((i * 37) % 30) / 100; // ±15% natural scale variation
    const tiltX = (((i * 17) % 11) - 5) * 0.015;
    const tiltZ = (((i * 23) % 11) - 5) * 0.015;

    dummy.position.set(p.x, gy - 0.1, p.z);
    dummy.rotation.set(tiltX, (i * 1.7) % (Math.PI * 2), tiltZ);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(i, dummy.matrix);
    frondInst.setMatrixAt(i, dummy.matrix);
    upperFrondInst.setMatrixAt(i, dummy.matrix);

    palmTint.setHSL(0.27 + ((i % 7) - 3) * 0.012, 0.44, 0.34 + (i % 5) * 0.02);
    frondInst.setColorAt(i, palmTint);
    upperFrondInst.setColorAt(i, palmTint);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  frondInst.instanceMatrix.needsUpdate = true;
  upperFrondInst.instanceMatrix.needsUpdate = true;
  if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
  if (upperFrondInst.instanceColor) upperFrondInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  frondInst.computeBoundingSphere();
  upperFrondInst.computeBoundingSphere();
  root.add(trunkInst, frondInst, upperFrondInst);

  // 8. INSTANCED STREETLAMPS ALONG AVENUES
  const lampPositions: Vec2[] = [];
  for (const rx of ROAD_X) {
    for (let z = -100; z <= 100; z += 40) {
      lampPositions.push({ x: rx + 9.2, z: z + 20 });
    }
  }
  const poleGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 6));
  poleGeo.translate(0, 3.8, 0);
  const poleMat = track(new THREE.MeshStandardMaterial({ color: '#474c52', roughness: 0.45, metalness: 0.72 }));

  const bulbGeo = track(new THREE.BoxGeometry(0.85, 0.28, 0.45));
  bulbGeo.translate(-0.7, 7.5, 0);
  const bulbMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffdf9e',
      emissive: '#ffaa3b',
      emissiveIntensity: 0.85,
      roughness: 0.25,
    })
  );
  streetLampMats.push(bulbMat);

  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
  for (let i = 0; i < lampPositions.length; i++) {
    const lp = lampPositions[i];
    dummy.position.set(lp.x, groundHeightAt(lp.x, lp.z), lp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);
    bulbInst.setMatrixAt(i, dummy.matrix);
  }
  poleInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  poleInst.computeBoundingSphere();
  bulbInst.computeBoundingSphere();
  root.add(poleInst, bulbInst);

  // 9. 10 HIDDEN SPINNING GOLDEN CASH STASHES ($500 each)
  const stashCoords: Vec2[] = [
    { x: 146, z: 120 }, // Grove cul-de-sac center island
    { x: 15, z: 26 }, // Downtown Plaza fountain edge
    { x: -220, z: 18 }, // End of Santa Playa Pier
    { x: -148, z: -49 }, // By Lifeguard Tower
    { x: -10, z: -160 }, // Below San Palma Hillside Sign
    { x: 95, z: 54 }, // Grove alley
    { x: -80, z: -120 }, // North-West intersection corner
    { x: 120, z: -120 }, // North-East ridge boulevard
    { x: -40, z: 120 }, // South boulevard palm strip
    { x: 40, z: -40 }, // Midtown crosswalk island
  ];

  const stashBodyMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#d97706',
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.85,
    })
  );
  const stashRingMat = track(
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  const stashBoxGeo = track(new THREE.BoxGeometry(1.1, 0.72, 0.38));
  const stashHandleGeo = track(new THREE.TorusGeometry(0.24, 0.05, 6, 12, Math.PI));
  const stashGlowGeo = track(new THREE.RingGeometry(0.95, 1.35, 20));
  stashGlowGeo.rotateX(-Math.PI / 2);

  stashCoords.forEach((sc, idx) => {
    const g = new THREE.Group();
    const gy = groundHeightAt(sc.x, sc.z);
    g.position.set(sc.x, gy, sc.z);

    const caseMesh = new THREE.Mesh(stashBoxGeo, stashBodyMat);
    caseMesh.position.y = 1.15;
    g.add(caseMesh);

    const handle = new THREE.Mesh(stashHandleGeo, metalTrimMat);
    handle.position.y = 1.52;
    g.add(handle);

    const ring = new THREE.Mesh(stashGlowGeo, stashRingMat);
    ring.position.y = 0.14;
    g.add(ring);

    root.add(g);
    stashes.push({ id: idx, x: sc.x, z: sc.z, mesh: g, collected: false });
  });

  // 10. GRADIENT CALIFORNIA SKY DOME (Sunset/Noon/Night + Glowing Sun Disc + Stars)
  const skyUniforms: SkyUniforms = {
    uTopColor: { value: new THREE.Color('#2c3259') },
    uMidColor: { value: new THREE.Color('#c86843') },
    uHorizonColor: { value: new THREE.Color('#f2aa6b') },
    uSunDir: { value: new THREE.Vector3(-0.78, 0.24, 0.34).normalize() },
    uSunColor: { value: new THREE.Color('#fff2c2') },
    uStarIntensity: { value: 0.0 },
  };
  const skyGeo = track(new THREE.SphereGeometry(520, 32, 20));
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: skyUniforms.uTopColor,
        uMidColor: skyUniforms.uMidColor,
        uHorizonColor: skyUniforms.uHorizonColor,
        uSunDir: skyUniforms.uSunDir,
        uSunColor: skyUniforms.uSunColor,
        uStarIntensity: skyUniforms.uStarIntensity,
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uStarIntensity;
        varying vec3 vWorldDir;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float sunHalo = pow(sunDot, 12.0) * 0.35;
          float sunDisc = smoothstep(0.9965, 0.9988, sunDot);
          col += uSunColor * (sunHalo + sunDisc * 1.35) * (1.0 - uStarIntensity * 0.8);

          if (uStarIntensity > 0.01 && h > 0.08) {
            vec3 cell = floor(dir * 190.0);
            float n = hash31(cell);
            float star = step(0.9962, n) * smoothstep(0.08, 0.35, h) * uStarIntensity;
            col += vec3(0.92, 0.96, 1.0) * star;
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyDome);

  // 11. SANTA PLAYA HELIPAD (for Maverick Helicopter at x=-144, z=72)
  const heliGroup = new THREE.Group();
  const hx = -144;
  const hz = 72;
  heliGroup.position.set(hx, groundHeightAt(hx, hz) + 0.06, hz);
  const padSlab = new THREE.Mesh(
    track(new THREE.CylinderGeometry(8.5, 9.2, 0.35, 24)),
    roofMat
  );
  padSlab.receiveShadow = true;
  heliGroup.add(padSlab);

  const padRing = new THREE.Mesh(
    track(new THREE.RingGeometry(6.8, 7.6, 28)),
    track(new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide }))
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.y = 0.2;
  heliGroup.add(padRing);

  const hBarMat = track(new THREE.MeshBasicMaterial({ color: '#fef08a' }));
  const hLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.06, 6.2)), hBarMat);
  hLeft.position.set(-2.1, 0.2, 0);
  const hRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.06, 6.2)), hBarMat);
  hRight.position.set(2.1, 0.2, 0);
  const hCross = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.06, 0.75)), hBarMat);
  hCross.position.set(0, 0.2, 0);
  heliGroup.add(hLeft, hRight, hCross);
  root.add(heliGroup);

  // 12. KNOCKABLE FIRE HYDRANTS (Erupt into water geysers when struck!)
  const hydrants: HydrantProp[] = [];
  const hydrantCoords: Vec2[] = [
    { x: 110, z: 110 },
    { x: 110, z: 30 },
    { x: 30, z: 50 },
    { x: 30, z: -30 },
    { x: -30, z: 50 },
    { x: -30, z: -30 },
    { x: -110, z: 30 },
    { x: -110, z: -50 },
    { x: 50, z: 110 },
    { x: -50, z: -110 },
  ];
  const hydrantRedMat = track(
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.42, metalness: 0.35 })
  );
  const hydBodyGeo = track(new THREE.CylinderGeometry(0.22, 0.26, 0.92, 10));
  const hydCapGeo = track(new THREE.SphereGeometry(0.24, 10, 8));
  const hydNozzleGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.54, 8));
  hydNozzleGeo.rotateZ(Math.PI / 2);

  for (const hc of hydrantCoords) {
    const hg = new THREE.Group();
    hg.position.set(hc.x, groundHeightAt(hc.x, hc.z), hc.z);
    const body = new THREE.Mesh(hydBodyGeo, hydrantRedMat);
    body.position.y = 0.46;
    body.castShadow = true;
    const cap = new THREE.Mesh(hydCapGeo, metalTrimMat);
    cap.position.y = 0.94;
    const noz = new THREE.Mesh(hydNozzleGeo, metalTrimMat);
    noz.position.y = 0.68;
    hg.add(body, cap, noz);
    root.add(hg);
    hydrants.push({ x: hc.x, z: hc.z, mesh: hg, broken: false, geyserTimer: 0 });
  }

  // 13. SPINNING STREET PICKUPS (Health Medkits, Body Armor, Ammo Crates)
  const pickups: StreetPickup[] = [];
  const pickupSpecs: { kind: StreetPickup['kind']; x: number; z: number }[] = [
    { kind: 'health', x: 138, z: 106 }, // Grove Safe House yard
    { kind: 'armor', x: 148, z: 132 }, // Grove Cul-de-Sac
    { kind: 'ammo', x: 126, z: 104 }, // Grove Driveway
    { kind: 'health', x: 26, z: 16 }, // Downtown Plaza
    { kind: 'armor', x: -58, z: 26 }, // West Downtown
    { kind: 'ammo', x: -130, z: 28 }, // Santa Playa Pier entrance
  ];

  const healthMat = track(
    new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#16a34a',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    })
  );
  const armorMat = track(
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    })
  );
  const ammoMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#d97706',
      emissiveIntensity: 0.6,
      roughness: 0.3,
    })
  );

  for (const ps of pickupSpecs) {
    const pg = new THREE.Group();
    pg.position.set(ps.x, groundHeightAt(ps.x, ps.z) + 1.05, ps.z);

    if (ps.kind === 'health') {
      const bar1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.28, 0.26)), healthMat);
      const bar2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.85, 0.26)), healthMat);
      pg.add(bar1, bar2);
    } else if (ps.kind === 'armor') {
      const shield = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.5, 0)), armorMat);
      pg.add(shield);
    } else {
      const crate = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.52, 0.52)), ammoMat);
      pg.add(crate);
    }

    root.add(pg);
    pickups.push({ kind: ps.kind, x: ps.x, z: ps.z, mesh: pg, cooldown: 0 });
  }

  // 14. REALISTIC INTERSECTION TRAFFIC LIGHTS (Cantilever poles + cycling N-S / E-W signals)
  const signalPoleMat = track(
    new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.42, metalness: 0.78 })
  );
  const signalHousingMat = track(
    new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.55, metalness: 0.25 })
  );
  const amberLensMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 0.35,
      roughness: 0.2,
    })
  );
  const nsRed = track(
    new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 0.15,
      roughness: 0.2,
    })
  );
  const nsGreen = track(
    new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#22c55e',
      emissiveIntensity: 2.0,
      roughness: 0.2,
    })
  );
  const ewRed = track(
    new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 2.0,
      roughness: 0.2,
    })
  );
  const ewGreen = track(
    new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#22c55e',
      emissiveIntensity: 0.15,
      roughness: 0.2,
    })
  );

  const tlMastGeo = track(new THREE.CylinderGeometry(0.13, 0.17, 6.8, 7));
  const tlArmGeo = track(new THREE.CylinderGeometry(0.08, 0.1, 5.4, 6));
  tlArmGeo.rotateZ(Math.PI / 2);
  const tlBoxGeo = track(new THREE.BoxGeometry(0.42, 1.25, 0.34));
  const tlLensGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 8));
  tlLensGeo.rotateX(Math.PI / 2);

  const buildTrafficPole = (
    x: number,
    z: number,
    rotY: number,
    redMat: THREE.MeshStandardMaterial,
    greenMat: THREE.MeshStandardMaterial
  ) => {
    const g = new THREE.Group();
    g.position.set(x, groundHeightAt(x, z), z);
    g.rotation.y = rotY;

    const mast = new THREE.Mesh(tlMastGeo, signalPoleMat);
    mast.position.y = 3.4;
    mast.castShadow = true;
    g.add(mast);

    const arm = new THREE.Mesh(tlArmGeo, signalPoleMat);
    arm.position.set(2.6, 6.45, 0);
    g.add(arm);

    const box = new THREE.Mesh(tlBoxGeo, signalHousingMat);
    box.position.set(4.5, 6.0, 0);
    g.add(box);

    const redLens = new THREE.Mesh(tlLensGeo, redMat);
    redLens.position.set(4.5, 6.36, 0);
    const amberLens = new THREE.Mesh(tlLensGeo, amberLensMat);
    amberLens.position.set(4.5, 6.0, 0);
    const greenLens = new THREE.Mesh(tlLensGeo, greenMat);
    greenLens.position.set(4.5, 5.64, 0);
    g.add(redLens, amberLens, greenLens);

    root.add(g);
  };

  // Place traffic signals cleanly on sidewalk corners at the 8 key central/avenue intersections
  const signalIntersections: [number, number][] = [
    [-40, -40],
    [40, -40],
    [-40, 40],
    [40, 40],
    [-120, 40],
    [120, 40],
    [40, 120],
    [-40, -120],
  ];
  for (const [rx, rz] of signalIntersections) {
    // North-South facing cantilever on SE corner
    buildTrafficPole(rx + 9.4, rz + 9.4, Math.PI, nsRed, nsGreen);
    // East-West facing cantilever on NW corner
    buildTrafficPole(rx - 9.4, rz - 9.4, -Math.PI * 0.5, ewRed, ewGreen);
  }

  return {
    root,
    colliders,
    ramps,
    sprayZones,
    stashes,
    hydrants,
    pickups,
    skyUniforms,
    oceanUniforms,
    emissiveBuildingMats,
    streetLampMats,
    roadMats: [roadMatNS, roadMatEW, intersectionMat, culMat],
    trafficSignalMats: { nsRed, nsGreen, ewRed, ewGreen },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

