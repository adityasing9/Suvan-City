import * as THREE from 'three';
import { DistrictId, Vec2 } from './types';
import { WorldTextures, createSignTexture } from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  minY?: number;
  disabled?: boolean;
}

export interface DestructibleBuilding {
  id: string;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
  maxH: number;
  group: THREE.Group;
  rubbleGroup: THREE.Group;
  colliders: ColliderBox[];
  health: number;
  maxHealth: number;
  destroyed: boolean;
  collapseProgress: number;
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

export interface ConstructionSiteData {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  progress: number; // 0..100
  stagesGroup: THREE.Group;
  stageMeshes: THREE.Object3D[];
  craneArm?: THREE.Group;
  trolley?: THREE.Group;
  mixerDrum?: THREE.Mesh;
}

export interface BuildingWorkerSpot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  patrolRadius: number;
  buildingName: string;
  role?: 'worker' | 'dancer';
}

export interface CableCarSystemData {
  cabin: THREE.Group;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
}

export interface WorldData {
  root: THREE.Group;
  colliders: ColliderBox[];
  destructibleBuildings: DestructibleBuilding[];
  clubAnimMats: THREE.MeshStandardMaterial[];
  ramps: StuntRamp[];
  sprayZones: PayNSprayZone[];
  stashes: CashStash[];
  hydrants: HydrantProp[];
  pickups: StreetPickup[];
  constructionSites: ConstructionSiteData[];
  workerSpots: BuildingWorkerSpot[];
  cableCar: CableCarSystemData;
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
export const VENTURAS_ROAD_X = [280, 360, 440];
export const VENTURAS_ROAD_Z = [-120, -40, 40, 120];
export const SOUTHPORT_ROAD_X = [-120, -40, 40];
export const SOUTHPORT_ROAD_Z = [260, 340, 420];
export const NORTHWOOD_ROAD_X = [-40, 40, 120];
export const NORTHWOOD_ROAD_Z = [-440, -360, -280];
export const TRAIN_STATIONS = [
  { x: 149, z: -320, name: 'Northwood Rail Station' },
  { x: 149, z: 8, name: 'Suvan Central Rail' },
  { x: 149, z: 340, name: 'Southport Rail Terminal' },
] as const;
export const METRO_STATIONS = [
  { x: 0, z: -51, name: 'Downtown Metro Station' },
  { x: 360, z: -51, name: 'Venturas Metro Station' },
  { x: 456, z: -51, name: 'Airport Metro Station' },
] as const;
export const HOSPITAL_POS = { x: -68, z: -56, name: 'Suvan Capital General Hospital' } as const;
export const POLICE_STATION_POS = { x: 0, z: -76, name: 'Suvan Police HQ (LSPD)' } as const;
export const ARMY_BASE_POS = { x: 80, z: -80, name: 'Fort Suvan Army Base' } as const;
export const PETROL_PUMPS = [
  { x: 95, z: 16, name: 'Suvan Central Petrol Pump' },
  { x: 335, z: 95, name: 'Venturas Highway Petrol Pump' },
  { x: -15, z: -385, name: 'Northwood Hill Petrol Pump' },
  { x: 490, z: -125, name: 'Suvan Airport Aviation Fuel Bay' },
] as const;
export interface ShopSpot {
  id: 'burger' | 'mart' | 'ammu' | 'cafe';
  name: string;
  x: number;
  z: number;
  cost: number;
  desc: string;
  color: number;
}
export const SHOP_SPOTS: ShopSpot[] = [
  { id: 'burger', name: 'Burger Shot', x: 58, z: 22, cost: 45, desc: '+45 Health Meal', color: 0xf97316 },
  { id: 'mart', name: '24/7 SuperMart', x: 136, z: 98, cost: 65, desc: '+50 Health & +30 Armor', color: 0x22c55e },
  { id: 'ammu', name: 'Ammu-Nation Store', x: -22, z: 58, cost: 250, desc: '+150 Ammo & +3 Rockets', color: 0xf59e0b },
  { id: 'cafe', name: 'Suvan Roast Cafe', x: 342, z: 58, cost: 35, desc: '+35 Health & Stamina', color: 0x38bdf8 },
];
export const SHOWROOM_SPOTS = [
  { id: 'tata', name: 'Tata Motors Showroom', short: 'TATA', x: -15, z: 68, color: '#2563eb' },
  { id: 'mahindra', name: 'Mahindra 4x4 Showroom', short: 'M&M', x: 15, z: 68, color: '#dc2626' },
  { id: 'luxury', name: 'Suvan Luxury Motors', short: 'LUX', x: -15, z: 92, color: '#f59e0b' },
  { id: 'express', name: 'Quick-Commerce Hub', short: 'Z/B', x: 15, z: 92, color: '#a855f7' },
  { id: 'ecommerce', name: 'Venturas Logistics & Auto Mall', short: 'HUB', x: 400, z: 0, color: '#facc15' },
  { id: 'tankers', name: 'Oil & Dairy Tanker Depot', short: 'TNK', x: 0, z: 300, color: '#f97316' },
] as const;
export const CONSTRUCTION_SITE_COORDS = [
  { id: 'capital_tower', name: 'Capital High-Rise Site', short: 'JCB', x: 66, z: 14 },
  { id: 'venturas_tech', name: 'Venturas Tech Tower Site', short: 'JCB', x: 320, z: -80 },
  { id: 'southport_cargo', name: 'Southport Terminal Site', short: 'JCB', x: -80, z: 380 },
  { id: 'northwood_resort', name: 'Northwood Resort Site', short: 'JCB', x: 80, z: -400 },
] as const;
export const LAKES = [
  { id: 'vinewood_lake', name: 'Vinewood Emerald Lake', x: 98, z: -236, r: 19, waterY: -0.45 },
  { id: 'northwood_lake', name: 'Northwood Mirror Lake', x: 108, z: -478, r: 21, waterY: -0.45 },
  { id: 'desert_oasis_lake', name: 'Suvan Oasis Blue Lake', x: 468, z: 318, r: 25, waterY: -0.25 },
] as const;
export const CINEMA_SPOTS = [
  { id: 'imax', name: 'Suvan Imperial IMAX Cinema', x: -94, z: 24 },
  { id: 'drivein', name: 'Venturas Starlight Drive-In', x: 304, z: 80 },
] as const;
export const TELECOM_SPOTS = [
  { id: 'jio_capital', brand: 'jio' as const, name: 'Jio Digital Life Store', short: 'JIO', x: -94, z: -102, color: '#2563eb' },
  { id: 'jio_southport', brand: 'jio' as const, name: 'Jio Plaza 5G Southport', short: 'JIO', x: -95, z: 325, color: '#2563eb' },
  { id: 'airtel_venturas', brand: 'airtel' as const, name: 'Airtel 5G Store Venturas', short: 'AIR', x: 385, z: -55, color: '#ef4444' },
  { id: 'airtel_southport', brand: 'airtel' as const, name: 'Airtel Xstream Hub', short: 'AIR', x: -15, z: 405, color: '#ef4444' },
] as const;
export const CLUB_SPOTS = [
  { id: 'club_suvan', name: 'Club Suvan VIP', x: 95, z: -26, yaw: Math.PI },
  { id: 'club_inferno', name: 'Venturas Inferno Club', x: 304, z: 106, yaw: 0 },
] as const;
export const PARTY_HOUSE_POS = { x: 12, z: -228, name: 'Suvan VIP Pool Party House' } as const;
export const FIRE_CENTER_POS = { x: -92, z: -55, name: 'Suvan Fire & Extinguisher Center' } as const;
export const CABLE_CAR_STATIONS = {
  base: { x: 16, z: -422, name: 'Northwood Cableway Base' },
  summit: { x: 22, z: -512, name: 'Mount Suvan Summit Terminal' },
} as const;
export const ROAD_WIDTH = 24;
export const WATER_LEVEL_OCEAN = -2.25;
export const WATER_LEVEL_RIVER = -2.15;
export const WATER_LEVEL_NORTH_RIVER = -2.05;
export const PLAYABLE_MIN_X = -195;
export const PLAYABLE_MAX_X = 610;
export const PLAYABLE_MIN_Z = -530;
export const PLAYABLE_MAX_Z = 445;

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function mountainRoadElevationAt(z: number): number {
  if (z >= -440) return 0;
  return smoothstep01((-440 - z) / 68) * 14.5;
}

function bridgeDeckProfile(
  coord: number,
  rampStart: number,
  spanStart: number,
  spanEnd: number,
  rampEnd: number,
  deckHeight: number
): number {
  if (coord <= rampStart || coord >= rampEnd) return 0;
  if (coord < spanStart) {
    return smoothstep01((coord - rampStart) / (spanStart - rampStart)) * deckHeight;
  }
  if (coord <= spanEnd) return deckHeight;
  return smoothstep01((rampEnd - coord) / (rampEnd - spanEnd)) * deckHeight;
}

export function railwayElevationAt(z: number): number {
  return bridgeDeckProfile(z, 142, 178, 234, 272, 7.0);
}

export function bridgeSurfaceHeightAt(x: number, z: number): number {
  let h = 0;
  // Inter-City Suspension Bridge (z = 40, x = 158..272)
  if (Math.abs(z - 40) <= ROAD_WIDTH * 0.5 + 0.5 && x >= 158 && x <= 272) {
    h = Math.max(h, bridgeDeckProfile(x, 158, 184, 252, 272, 7.0));
  }
  // Southport Causeway Bridge (x = -40, z = 148..252)
  if (Math.abs(x + 40) <= ROAD_WIDTH * 0.5 + 0.5 && z >= 148 && z <= 252) {
    h = Math.max(h, bridgeDeckProfile(z, 148, 178, 234, 252, 7.0));
  }
  // Steel Railway Trestle Bridge (x = 156, z = 142..272)
  if (Math.abs(x - 156) <= 3.6 && z >= 142 && z <= 272) {
    h = Math.max(h, railwayElevationAt(z));
  }
  // Paleto Creek Bridge (z = -360, x = -114..-50)
  if (Math.abs(z + 360) <= 6.2 && x >= -114 && x <= -50) {
    h = Math.max(h, bridgeDeckProfile(x, -114, -92, -62, -50, 5.6));
  }
  return h;
}

function rawTerrainHeightAt(x: number, z: number): number {
  let h = 0;

  // Santa Playa western slope down to sandy beach and lowered Pacific seabed
  if (x < -142) {
    const t = Math.min(1, (-142 - x) / 42);
    h -= t * t * 3.8;
  }

  // Eastport Channel beneath the elevated Inter-City Suspension Bridge (continuous deep bed)
  if (x > 175 && x < 268) {
    const edge = Math.min((x - 175) / 14, (268 - x) / 14, 1);
    h -= Math.max(0, edge) * 3.8;
  }

  // South Bay River connecting Pacific Ocean (-260) to Eastport River (268) beneath bridges
  if (z > 168 && z < 248 && x > -260 && x < 268) {
    const edge = Math.min((z - 168) / 14, (248 - z) / 14, 1);
    h -= Math.max(0, edge) * 3.8;
  }

  // Northwood Alpine Riverbed along x = -76 (z = -460..-140) beneath Paleto Creek Bridge
  if (z < -140 && z > -460 && x > -96 && x < -56) {
    const edge = Math.min((x + 96) / 8, (-56 - x) / 8, (-140 - z) / 14, (z + 460) / 14, 1);
    h -= Math.max(0, edge) * 3.5;
  }

  // Suvan Desert gentle rolling dunes (SE x = 350..535, z = 155..410, outside East Valley Village)
  if (x > 350 && x < 535 && z > 155 && z < 410) {
    const dune = Math.sin(x * 0.045) * Math.cos(z * 0.04) * 2.2 + Math.sin((x + z) * 0.025) * 1.4;
    const edge = Math.min((x - 350) / 18, (535 - x) / 18, (z - 155) / 18, (410 - z) / 18, 1);
    h += Math.max(0, edge) * (1.2 + dune);
  }

  // Vinewood Hills ridge between z = -148 and z = -268 (carved flat for x = 40 Pass, x = 156 Rail, z = -200 Hill Range Scenic Road & x = ±120 connectors)
  const onHillConn =
    z >= -216 && z <= -148 && (Math.abs(x + 120) <= 20 || Math.abs(x - 120) <= 20);
  if (
    z < -148 &&
    z > -268 &&
    x < 170 &&
    Math.abs(x - 40) > 36 &&
    Math.abs(x - 156) > 18 &&
    Math.abs(z + 200) > 22 &&
    !onHillConn
  ) {
    const mid = 1 - Math.abs(z + 208) / 60;
    const tz = Math.max(0, Math.min(1, mid * 1.4));
    const txRoad = Math.min(1, (Math.abs(x - 40) - 36) / 28);
    const txRail = Math.min(1, (Math.abs(x - 156) - 18) / 14);
    const txWest = Math.min(1, Math.abs(Math.abs(x + 120) - 20) / 14 + (Math.abs(x + 120) <= 20 ? 0 : 1));
    const tzHill = Math.min(1, Math.max(0, (Math.abs(z + 200) - 22) / 16));
    const tx = Math.min(txRoad, txRail, Math.max(0.25, txWest));
    const ridge = Math.sin(x * 0.025) * 4.5 + Math.cos(x * 0.011 + 0.8) * 5.5;
    h += tz * tz * tzHill * tx * (20 + ridge);
  }

  // Mount Suvan Drivable Alpine Climbing Highway, Ridge Switchback & Summit Loop (x = -40..84, z = -440..-528)
  if (z < -440 && z >= -532 && x >= -48 && x <= 86) {
    h = Math.max(h, mountainRoadElevationAt(z));
  }
  // Steep sculpted alpine mountain ridges flanking the climbing road (playable off-road for Monster Truck!)
  if (z < -450 && z > -535 && x > -46 && x < 84) {
    const roadClearEast = Math.min(1, Math.max(0, (Math.abs(x - 40) - 13) / 14));
    const roadClearWest = Math.min(1, Math.max(0, (Math.abs(x + 28) - 13) / 14));
    const summitClear = Math.min(1, Math.max(0, (-502 - z > 0 ? 0 : Math.abs(z + 512) - 14) / 10));
    const ridgeBand = Math.min(roadClearEast, roadClearWest);
    if (z > -500) {
      const m = ridgeBand * smoothstep01((-450 - z) / 28) * smoothstep01((z + 510) / 18);
      h += m * (11 + Math.sin(x * 0.08 + z * 0.06) * 3.5);
    } else if (Math.abs(x - 40) > 22 && Math.abs(x + 28) > 16 && z < -502) {
      h += ridgeBand * summitClear * 6.5;
    }
  }

  // Carved Lake Beds (Vinewood Emerald Lake, Northwood Mirror Lake & Suvan Desert Oasis Lake)
  for (const lk of LAKES) {
    const d = Math.hypot(x - lk.x, z - lk.z);
    if (d < lk.r + 7) {
      const bowl = smoothstep01((lk.r + 6 - d) / 10);
      h -= bowl * 2.8;
    }
  }

  // Far northern, eastern & southern foothills beyond Mount Suvan, Airport and Southport
  if (z < -530) {
    const tz = Math.min(1, (-530 - z) / 65);
    h += tz * tz * (22 + Math.sin(x * 0.025) * 4);
  }
  if (x > 610) {
    const tx = Math.min(1, (x - 610) / 75);
    h += tx * tx * (18 + Math.sin(z * 0.03) * 4);
  }
  if (z > 445) {
    const tz = Math.min(1, (z - 445) / 75);
    h += tz * tz * (16 + Math.cos(x * 0.028) * 4);
  }

  return h;
}

export function riverbedHeightAt(x: number, z: number): number {
  return rawTerrainHeightAt(x, z);
}

export function isNavigableWaterAt(x: number, z: number): boolean {
  // Western Pacific Ocean
  if (x < -170 && z >= PLAYABLE_MIN_Z && z <= PLAYABLE_MAX_Z) return true;
  // South Bay Channel (under Southport Causeway & Steel Railway Trestle Bridge)
  if (z > 171 && z < 245 && x > -260 && x < 265) return true;
  // Eastport Channel (under Inter-City Suspension Bridge)
  if (x > 178 && x < 265 && z > -455 && z < 435) return true;
  // Northwood Alpine River (under Paleto Creek Bridge)
  if (x > -93 && x < -59 && z < -145 && z > -455) return true;
  // Scenic Lakes (Vinewood, Northwood Mirror & Suvan Oasis)
  for (const lk of LAKES) {
    if (Math.hypot(x - lk.x, z - lk.z) < lk.r - 1.5) return true;
  }
  return false;
}

export function groundHeightAt(x: number, z: number): number {
  // Santa Playa Wooden Pier deck elevation
  if (x < -142 && x > -226 && Math.abs(z - 18) < 7.5) {
    return 0.72;
  }

  // Santa Playa Marina Dock & boat-level boarding pontoon (z = 134..142, x = -180..-144)
  if (Math.abs(z - 138) <= 4.2 && x <= -144 && x >= -180) {
    if (x >= -164) return 0.3;
    if (x >= -173.5) {
      const t = (-164 - x) / 9.5;
      return 0.3 - t * 1.8;
    }
    return -1.5;
  }

  const base = rawTerrainHeightAt(x, z);
  const bridge = bridgeSurfaceHeightAt(x, z);
  return Math.max(base, bridge);
}

export function isOnPavedRoad(x: number, z: number): boolean {
  const halfW = ROAD_WIDTH * 0.5 + 1.5;
  // Suvan City grid
  if (x >= -132 && x <= 146 && z >= -132 && z <= 132) {
    if (ROAD_X.some((rx) => Math.abs(x - rx) <= halfW)) return true;
    if (ROAD_Z.some((rz) => Math.abs(z - rz) <= halfW)) return true;
  }
  // Grove Cul-de-Sac circle
  if (Math.hypot(x - 146, z - 120) <= 19) return true;
  // Inter-City Suspension Bridge
  if (x >= 120 && x <= 280 && Math.abs(z - 40) <= halfW) return true;
  // Venturas City grid & runway
  if (x >= 270 && x <= 450 && z >= -130 && z <= 130) {
    if (VENTURAS_ROAD_X.some((rx) => Math.abs(x - rx) <= halfW)) return true;
    if (VENTURAS_ROAD_Z.some((rz) => Math.abs(z - rz) <= halfW)) return true;
  }
  if (x >= 448 && x <= 600 && z >= -385 && z <= 145) return true;
  // Southport Causeway & Harbor grid
  if (z >= 120 && z <= 260 && Math.abs(x + 40) <= halfW) return true;
  if (x >= -130 && x <= 50 && z >= 250 && z <= 430) {
    if (SOUTHPORT_ROAD_X.some((rx) => Math.abs(x - rx) <= halfW)) return true;
    if (SOUTHPORT_ROAD_Z.some((rz) => Math.abs(z - rz) <= halfW)) return true;
  }
  // Northwood Pass & Valley grid + Hill Range Scenic Loop (z = -200, x = -120..120 & x = ±120 connectors)
  if (z >= -280 && z <= -120 && Math.abs(x - 40) <= halfW) return true;
  if (x >= -132 && x <= 132 && Math.abs(z + 200) <= halfW) return true;
  if (z >= -212 && z <= -120 && (Math.abs(x + 120) <= halfW || Math.abs(x - 120) <= halfW)) return true;
  if (x >= -50 && x <= 130 && z >= -450 && z <= -270) {
    if (NORTHWOOD_ROAD_X.some((rx) => Math.abs(x - rx) <= halfW)) return true;
    if (NORTHWOOD_ROAD_Z.some((rz) => Math.abs(z - rz) <= halfW)) return true;
  }
  // Paleto Creek Village bridge & lane (z = -360, x = -155..-40)
  if (x >= -155 && x <= -40 && Math.abs(z + 360) <= halfW) return true;
  // Mount Suvan Alpine Climbing Highway & Summit Loop
  if (z <= -440 && z >= -524) {
    if (Math.abs(x - 40) <= halfW || Math.abs(x + 28) <= halfW) return true;
    if (Math.abs(z + 512) <= halfW && x >= -40 && x <= 78) return true;
    if (Math.hypot(x - 35, z + 512) <= 20) return true;
  }
  // East Valley Village road (x = 280, z = 120..290 & z = 270, x = 275..345)
  if (z >= 120 && z <= 290 && Math.abs(x - 280) <= halfW) return true;
  if (x >= 275 && x <= 345 && Math.abs(z - 270) <= halfW) return true;
  return false;
}

export function getDistrictAt(x: number, z: number): { id: DistrictId; name: string } {
  if (x >= 448 && z <= 145) return { id: 'airport', name: 'Suvan Intl Airport' };
  if (x >= 345 && z >= 155) return { id: 'desert', name: 'Suvan Desert' };
  if (x >= 268 && z >= 180) return { id: 'east_village', name: 'East Valley Village' };
  if (x >= 268) return { id: 'venturas', name: 'Venturas City' };
  if (x >= 175) return { id: 'highway', name: 'Inter-City Bridge' };
  if (z >= 250) return { id: 'southport', name: 'Southport Harbor' };
  if (z >= 168 && x > -140 && x < 160) return { id: 'highway', name: 'Southport Causeway' };
  if (z <= -268 && x <= -98) return { id: 'paleto_village', name: 'Paleto Creek Village' };
  if (z <= -268) return { id: 'northwood', name: 'Northwood Valley' };
  if (x < -105) return { id: 'beach', name: 'Santa Playa Beach' };
  if (z < -95) return { id: 'hills', name: 'Vinewood Hills' };
  if (x > 65 && z > 55) return { id: 'grove', name: 'Grove Cul-de-Sac' };
  return { id: 'downtown', name: 'Downtown Suvan (Capital)' };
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
  const destructibleBuildings: DestructibleBuilding[] = [];
  const clubAnimMats: THREE.MeshStandardMaterial[] = [];
  const ramps: StuntRamp[] = [];
  const sprayZones: PayNSprayZone[] = [];
  const stashes: CashStash[] = [];
  const constructionSites: ConstructionSiteData[] = [];
  const workerSpots: BuildingWorkerSpot[] = [];
  const emissiveBuildingMats: THREE.MeshStandardMaterial[] = [];
  const streetLampMats: THREE.MeshStandardMaterial[] = [];
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // 1. CONTINUOUS TERRAIN BASE (extends far beyond all 4 cities into natural horizon)
  const terrainGeo = track(new THREE.PlaneGeometry(1500, 1500, 110, 110));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cSand = new THREE.Color('#dfc28c');
  const cCity = new THREE.Color('#7a7d5e');
  const cVenturas = new THREE.Color('#96825c');
  const cSouthport = new THREE.Color('#6a7378');
  const cNorthwood = new THREE.Color('#5a754b');
  const cHills = new THREE.Color('#9c7b52');
  const cGrove = new THREE.Color('#6f854d');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const wx = vx + 150;
    const vz = posAttr.getZ(i);
    // Compute smooth terrain height excluding elevated pier & bridges
    const vy = rawTerrainHeightAt(wx, vz);
    posAttr.setY(i, vy);

    if (wx < -130 || (wx >= 345 && vz >= 155)) {
      tmpColor.copy(cSand);
    } else if (
      (wx > 175 && wx < 268) ||
      (vz > 168 && vz < 248 && wx > -260 && wx < 268) ||
      (vz < -140 && vz > -460 && wx > -96 && wx < -56)
    ) {
      tmpColor.copy(cSand);
    } else if (
      (vz < -148 && vz > -268 && wx < 170 && Math.abs(wx - 40) > 36 && Math.abs(wx - 156) > 18) ||
      wx > 610 ||
      vz > 442 ||
      vz < -522 ||
      (vz < -452 && wx > -44 && wx < 84 && Math.abs(wx - 40) > 13 && Math.abs(wx + 28) > 13 && Math.abs(vz + 512) > 15)
    ) {
      tmpColor.copy(cHills);
    } else if (wx >= 268) {
      tmpColor.copy(cVenturas);
    } else if (vz >= 250) {
      tmpColor.copy(cSouthport);
    } else if (vz <= -268) {
      tmpColor.copy(cNorthwood);
    } else if (wx > 65 && vz > 55) {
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
  terrainMesh.position.x = 150;
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // Dry flat sandy beach promenade overlay before coastal slope down to ocean
  const beachGeo = track(new THREE.PlaneGeometry(24, 420));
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
  beachStrip.position.set(-131, 0.015, 0);
  beachStrip.receiveShadow = true;
  root.add(beachStrip);

  // 2. SHIMMERING PACIFIC OCEAN & FLOWING RIVERS (animated currents, ripples & bank foam)
  const oceanUniforms = { uTime: { value: 0 } };
  const oceanGeo = track(new THREE.PlaneGeometry(420, 1100, 48, 64));
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = track(
    new THREE.MeshStandardMaterial({
      color: '#176882',
      roughness: 0.16,
      metalness: 0.52,
      envMapIntensity: 1.45,
    })
  );
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec3 vWaterPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float wave = sin(transformed.x * 0.14 + uTime * 1.5) * 0.22
                    + cos(transformed.z * 0.11 + uTime * 1.15) * 0.18;
         transformed.y += wave;
         vWaterPos = transformed;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec3 vWaterPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float swell = sin(vWaterPos.x * 0.22 + uTime * 1.6) * cos(vWaterPos.z * 0.18 - uTime * 1.2);
         float crest = smoothstep(0.55, 0.92, swell);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.72, 0.82), 0.25 + 0.25 * swell);
         diffuseColor.rgb += vec3(0.55, 0.75, 0.8) * crest * 0.28;`
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(-372, WATER_LEVEL_OCEAN, 0);
  oceanMesh.receiveShadow = true;
  root.add(oceanMesh);

  // Flowing River Material (directional scrolling currents + riverbank whitewater foam)
  const riverMat = track(
    new THREE.MeshStandardMaterial({
      color: '#19788e',
      roughness: 0.14,
      metalness: 0.48,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.92,
    })
  );
  riverMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec2 vRiverUv;
         varying vec3 vRiverPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vRiverUv = uv;
         float ripple = sin(transformed.x * 0.35 + uTime * 2.4) * 0.08
                      + cos(transformed.z * 0.28 - uTime * 2.8) * 0.08;
         transformed.y += ripple;
         vRiverPos = transformed;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec2 vRiverUv;
         varying vec3 vRiverPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float flowA = sin(vRiverUv.x * 26.0 + vRiverUv.y * 52.0 - uTime * 3.6);
         float flowB = cos(vRiverUv.x * 18.0 - vRiverUv.y * 44.0 + uTime * 2.9);
         float streak = smoothstep(0.45, 0.95, (flowA + flowB) * 0.5);
         float bankDist = abs(vRiverUv.x - 0.5) * 2.0;
         float bankFoam = smoothstep(0.76, 0.98, bankDist) * (0.55 + 0.45 * sin(vRiverUv.y * 80.0 - uTime * 4.2));
         vec3 deepCol = vec3(0.07, 0.36, 0.48);
         vec3 shallowCol = vec3(0.16, 0.58, 0.68);
         diffuseColor.rgb = mix(deepCol, shallowCol, 0.35 + 0.45 * bankDist);
         diffuseColor.rgb += vec3(0.45, 0.78, 0.85) * streak * 0.22;
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.96, 0.98), clamp(bankFoam * 0.65, 0.0, 0.75));`
      );
  };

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
  const blockPadGeo = track(new THREE.BoxGeometry(54, 0.24, 54));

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

  // Shared rubble geometry/materials for JCB-destructible buildings (Zero runtime alloc!)
  const rubbleSlabMat = track(new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.94 }));
  const rubbleChunkMat = track(new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 }));
  const rebarSteelMat = track(new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75, metalness: 0.5 }));
  const rubbleChunkGeo = track(new THREE.BoxGeometry(2.6, 1.35, 2.2));
  const rubbleBeamGeo = track(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 5));

  const createBuildingRubble = (cx: number, baseY: number, cz: number, w: number, d: number): THREE.Group => {
    const rGroup = new THREE.Group();
    rGroup.position.set(cx, baseY, cz);
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.92, 0.45, d * 0.92)), rubbleSlabMat);
    pad.position.y = 0.22;
    pad.receiveShadow = true;
    rGroup.add(pad);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const chunk = new THREE.Mesh(rubbleChunkGeo, rubbleChunkMat);
      chunk.position.set(Math.cos(ang) * w * 0.22, 0.72 + (i % 2) * 0.35, Math.sin(ang) * d * 0.22);
      chunk.rotation.set(0.25 * i, ang, 0.18 * (i % 3));
      const beam = new THREE.Mesh(rubbleBeamGeo, rebarSteelMat);
      beam.position.set(Math.cos(ang) * w * 0.16, 1.25, Math.sin(ang) * d * 0.16);
      beam.rotation.set(0.45, ang, -0.35);
      rGroup.add(chunk, beam);
    }
    rGroup.visible = false;
    root.add(rGroup);
    return rGroup;
  };

  // Helper: Composite Multi-Part Tower / Building (Destructible by JCB!)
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
    const bCollider: ColliderBox = {
      minX: cx - (w + 0.8) * 0.5,
      maxX: cx + (w + 0.8) * 0.5,
      minZ: cz - (d + 0.8) * 0.5,
      maxZ: cz + (d + 0.8) * 0.5,
      maxY: baseY + h + 2,
    };
    colliders.push(bCollider);

    // Populate rooftop builders & exterior steel-scaffold maintenance crews on major towers!
    if (h >= 24) {
      workerSpots.push({
        x: cx - w * 0.22,
        y: baseY + h + 0.72,
        z: cz + d * 0.22,
        yaw: 0.4,
        patrolRadius: Math.min(3.5, w * 0.18),
        buildingName: 'City High-Rise Roof',
      });
    }
    if (withHelipad) {
      // Attach visible 2-tier steel exterior construction scaffold inside building group so it collapses together!
      const scaffMat = track(new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.55, metalness: 0.45 }));
      const deckMat = track(new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.8 }));
      const deckY = h * 0.52;
      const sz = d * 0.5 + 1.8;
      const deck = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.8, 0.35, 2.8)), deckMat);
      deck.position.set(0, deckY, sz);
      deck.castShadow = true;
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.8, 0.9, 0.12)), scaffMat);
      rail.position.set(0, deckY + 0.65, sz + 1.35);
      [-w * 0.36, w * 0.36].forEach((px) => {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, h * 0.58, 6)), scaffMat);
        post.position.set(px, h * 0.29, sz + 1.25);
        group.add(post);
      });
      group.add(deck, rail);
      workerSpots.push({
        x: cx - 1.4,
        y: baseY + deckY + 0.18,
        z: cz + sz + 0.1,
        yaw: Math.PI,
        patrolRadius: w * 0.2,
        buildingName: 'Building Exterior Scaffold',
      });
    }

    destructibleBuildings.push({
      id: `tower_${Math.round(cx)}_${Math.round(cz)}`,
      name: withHelipad ? 'Suvan Skyscraper' : 'City Building',
      x: cx,
      z: cz,
      w,
      d,
      maxH: h + 6,
      group,
      rubbleGroup: createBuildingRubble(cx, baseY, cz, w, d),
      colliders: [bCollider],
      health: 100,
      maxHealth: 100,
      destroyed: false,
      collapseProgress: 0,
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
    const houseCollider: ColliderBox = {
      minX: cx - 6.8,
      maxX: cx + 6.8,
      minZ: cz - 6.8,
      maxZ: cz + 6.8,
      maxY: baseY + wallH + 3.5,
    };
    colliders.push(houseCollider);
    destructibleBuildings.push({
      id: `house_${Math.round(cx)}_${Math.round(cz)}`,
      name: isGroveHouse ? 'Neighborhood House' : 'Stucco Residence',
      x: cx,
      z: cz,
      w,
      d,
      maxH: wallH + 4,
      group,
      rubbleGroup: createBuildingRubble(cx, baseY, cz, w, d),
      colliders: [houseCollider],
      health: 70,
      maxHealth: 70,
      destroyed: false,
      collapseProgress: 0,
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

  // Helper: Drive-Through Petrol Pump Station (13m illuminated canopy + dual fuel pumps + bay ring)
  const addPetrolPumpStation = (cx: number, cz: number) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const roofCol = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 }));
    const accentAmber = track(
      new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.85 })
    );
    const pumpRed = track(new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }));
    const slabMat = track(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 }));
    const pillarGeo = track(new THREE.BoxGeometry(0.55, 5.2, 0.55));

    const baseSlab = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.14, 12)), slabMat);
    baseSlab.position.y = 0.07;
    baseSlab.receiveShadow = true;
    g.add(baseSlab);

    [[-5.8, -4.4], [5.8, -4.4], [-5.8, 4.4], [5.8, 4.4]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(pillarGeo, roofCol);
      col.position.set(px, 2.6, pz);
      g.add(col);
    });

    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(13.6, 0.85, 10.2)), roofCol);
    canopy.position.set(0, 5.55, 0);
    canopy.castShadow = true;
    g.add(canopy);
    const neonTrim = new THREE.Mesh(track(new THREE.BoxGeometry(13.9, 0.36, 10.5)), accentAmber);
    neonTrim.position.set(0, 5.55, 0);
    g.add(neonTrim);

    [-2.4, 2.4].forEach((ix) => {
      const island = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.35, 3.6)), roofCol);
      island.position.set(ix, 0.2, 0);
      const disp = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 2.0, 1.3)), pumpRed);
      disp.position.set(ix, 1.2, 0);
      const screen = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.55, 0.8)), accentAmber);
      screen.position.set(ix, 1.65, 0);
      g.add(island, disp, screen);
      colliders.push({
        minX: cx + ix - 0.75,
        maxX: cx + ix + 0.75,
        minZ: cz - 1.8,
        maxZ: cz + 1.8,
        maxY: 2.5,
      });
    });

    const fuelRing = new THREE.Mesh(
      track(new THREE.RingGeometry(2.6, 3.6, 28)),
      track(new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.82, side: THREE.DoubleSide }))
    );
    fuelRing.rotation.x = -Math.PI / 2;
    fuelRing.position.set(0, 0.16, 0);
    g.add(fuelRing);
    root.add(g);
  };

  // Helper: Modern Glass-Curtain Auto Showroom / E-Commerce Fulfillment Hub (local +Z = front apron)
  const addShowroomOrHub = (
    cx: number,
    cz: number,
    yaw: number,
    brandLabel: string,
    bgHex: string,
    fgHex: string,
    accentHex: string,
    fontPx = 56
  ) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);
    group.rotation.y = yaw;

    const w = 20;
    const h = 7.6;
    const d = 13;
    const wallMat = track(
      new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.38, metalness: 0.55 })
    );
    const showroomGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        emissive: accentHex,
        emissiveIntensity: 0.16,
        roughness: 0.1,
        metalness: 0.78,
      })
    );
    const accentTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.85,
        roughness: 0.28,
      })
    );
    const signTex = track(createSignTexture(brandLabel, bgHex, fgHex, accentHex, 4, fontPx));
    const signMat = track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: accentHex,
        emissiveIntensity: 0.25,
        roughness: 0.25,
      })
    );

    // Structural frame & panoramic glass facade on front (+Z)
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), wallMat);
    shell.position.y = h * 0.5;
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);

    const glassCurtain = new THREE.Mesh(track(new THREE.BoxGeometry(w - 1.6, h - 1.8, 0.3)), showroomGlassMat);
    glassCurtain.position.set(0, (h - 1.0) * 0.5, d * 0.5 + 0.02);
    group.add(glassCurtain);

    // Overhanging showroom fascia canopy & illuminated brand header sign
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(w + 1.2, 1.1, 4.4)), wallMat);
    canopy.position.set(0, h - 0.1, d * 0.5 + 1.7);
    canopy.castShadow = true;
    group.add(canopy);

    const fasciaStrip = new THREE.Mesh(track(new THREE.BoxGeometry(w + 1.3, 0.24, 4.5)), accentTrimMat);
    fasciaStrip.position.set(0, h - 0.65, d * 0.5 + 1.7);
    group.add(fasciaStrip);

    const roofSign = new THREE.Mesh(track(new THREE.PlaneGeometry(w - 1.0, 2.8)), signMat);
    roofSign.position.set(0, h + 1.45, d * 0.5 + 3.2);
    const signBack = new THREE.Mesh(track(new THREE.BoxGeometry(w - 0.8, 3.0, 0.35)), wallMat);
    signBack.position.set(0, h + 1.45, d * 0.5 + 2.98);
    group.add(signBack, roofSign);

    // Illuminated vehicle display plinth strip right in front of the showroom
    const apron = new THREE.Mesh(
      track(new THREE.PlaneGeometry(w - 0.6, 5.5)),
      track(new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.65, metalness: 0.2 }))
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.08, d * 0.5 + 3.1);
    const apronGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(w - 1.6, 0.4)), accentTrimMat);
    apronGlow.rotation.x = -Math.PI / 2;
    apronGlow.position.set(0, 0.1, d * 0.5 + 0.6);
    group.add(apron, apronGlow);

    root.add(group);
    colliders.push({
      minX: cx - w * 0.5 - 0.4,
      maxX: cx + w * 0.5 + 0.4,
      minZ: cz - d * 0.5 - 0.4,
      maxZ: cz + d * 0.5 + 0.4,
      maxY: baseY + h + 3.2,
    });
  };

  // Helper: Oil & Milk Tanker Silos + Pipe Loading Gantry Depot
  const addTankerDepot = (cx: number, cz: number) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);

    const slabMat = track(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.86 }));
    const tankSteelMat = track(
      new THREE.MeshPhysicalMaterial({ color: '#e2e8f0', roughness: 0.24, metalness: 0.82, clearcoat: 0.7 })
    );
    const hazardMat = track(
      new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.55 })
    );
    const dairyBlueMat = track(
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45 })
    );
    const signTex = track(createSignTexture('OIL & MILK TANKERS', '#18181b', '#f8fafc', '#f97316', 4, 48));
    const signMat = track(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 }));

    const slab = new THREE.Mesh(track(new THREE.PlaneGeometry(50, 48)), slabMat);
    slab.rotation.x = -Math.PI / 2;
    slab.position.y = 0.08;
    slab.receiveShadow = true;
    group.add(slab);

    // Oil Storage Silos (West pair) & Chilled Milk Silos (East pair)
    [-12, 12].forEach((sx, idx) => {
      const bandMat = idx === 0 ? hazardMat : dairyBlueMat;
      [-7, 7].forEach((sz) => {
        const silo = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 4.4, 13, 18)), tankSteelMat);
        silo.position.set(sx, 6.5, sz);
        silo.castShadow = true;
        const band = new THREE.Mesh(track(new THREE.CylinderGeometry(4.52, 4.52, 1.4, 18)), bandMat);
        band.position.set(sx, 9.6, sz);
        group.add(silo, band);
      });
      colliders.push({
        minX: cx + sx - 4.6,
        maxX: cx + sx + 4.6,
        minZ: cz - 11.6,
        maxZ: cz + 11.6,
        maxY: baseY + 13.5,
      });
    });

    // Overhead center loading rack + dual-sided gantry marquee
    const rack = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.9, 5)), slabMat);
    rack.position.set(0, 6.8, 0);
    group.add(rack);
    [[-6.5, 0], [6.5, 0]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 6.8, 8)), hazardMat);
      post.position.set(px, 3.4, pz);
      group.add(post);
    });
    const signF = new THREE.Mesh(track(new THREE.PlaneGeometry(13.2, 2.8)), signMat);
    signF.position.set(0, 8.6, 2.55);
    const signB = new THREE.Mesh(track(new THREE.PlaneGeometry(13.2, 2.8)), signMat);
    signB.rotation.y = Math.PI;
    signB.position.set(0, 8.6, -2.55);
    group.add(signF, signB);

    root.add(group);
  };

  // Helper: Real Multi-Craft 3D Construction Site (Active Tower Crane + Trolley Girder, Rotating Cement Mixer, Rebar, Cones, Barriers & Rising Floors)
  const addConstructionSite = (
    id: string,
    name: string,
    cx: number,
    cz: number,
    sizeW: number,
    sizeD: number
  ) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);
    group.position.set(cx, baseY, cz);

    const gravelMat = track(new THREE.MeshStandardMaterial({ color: '#78716c', roughness: 0.96 }));
    const concreteMat = track(new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.82 }));
    const brickCoreMat = track(new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.88 }));
    const girderMat = track(new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45, metalness: 0.55 }));
    const glassStageMat = track(
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.72 })
    );
    const craneMat = track(new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.38, metalness: 0.45 }));
    const dirtMat = track(new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.96 }));
    const rebarMat = track(new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.6, metalness: 0.68 }));
    const beaconGlowMat = track(new THREE.MeshStandardMaterial({ color: '#fb923c', emissive: '#f97316', emissiveIntensity: 1.8 }));
    const signTex = track(createSignTexture('CONSTRUCTION SITE', '#18181b', '#facc15', '#f59e0b', 4, 48));
    const signMat = track(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }));

    const pad = new THREE.Mesh(track(new THREE.PlaneGeometry(sizeW, sizeD)), gravelMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    group.add(pad);

    // Perimeter yellow safety jersey barriers & orange safety cones (open front entry for JCB!)
    [-sizeW * 0.44, sizeW * 0.44].forEach((bx) => {
      const sideBarrier = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 1.0, sizeD * 0.78)), girderMat);
      sideBarrier.position.set(bx, 0.5, 0);
      sideBarrier.castShadow = true;
      group.add(sideBarrier);
    });
    const backBarrier = new THREE.Mesh(track(new THREE.BoxGeometry(sizeW * 0.88, 1.0, 0.65)), girderMat);
    backBarrier.position.set(0, 0.5, -sizeD * 0.44);
    group.add(backBarrier);

    const coneGeo = track(new THREE.ConeGeometry(0.28, 0.78, 8));
    [[-sizeW * 0.36, sizeD * 0.42], [sizeW * 0.36, sizeD * 0.42], [-sizeW * 0.18, sizeD * 0.42], [sizeW * 0.18, sizeD * 0.42]].forEach(([kx, kz]) => {
      const cone = new THREE.Mesh(coneGeo, girderMat);
      cone.position.set(kx, 0.4, kz);
      group.add(cone);
    });

    const workRing = new THREE.Mesh(
      track(new THREE.RingGeometry(Math.min(sizeW, sizeD) * 0.36, Math.min(sizeW, sizeD) * 0.42, 28)),
      track(new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.85, side: THREE.DoubleSide }))
    );
    workRing.rotation.x = -Math.PI / 2;
    workRing.position.y = 0.12;
    group.add(workRing);

    // Real construction material yard: dirt mounds, stacked H-beams, palletized red bricks & rotating concrete mixer
    const dirtPile = new THREE.Mesh(track(new THREE.ConeGeometry(2.9, 1.85, 9)), dirtMat);
    dirtPile.position.set(sizeW * 0.28, 0.9, sizeD * 0.25);
    const dirtPile2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.9, 1.25, 8)), concreteMat);
    dirtPile2.position.set(sizeW * 0.18, 0.6, sizeD * 0.32);
    const beamStack = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.65, 1.6)), girderMat);
    beamStack.position.set(-sizeW * 0.28, 0.38, sizeD * 0.18);
    const brickPallet = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.2, 2.0)), brickCoreMat);
    brickPallet.position.set(-sizeW * 0.28, 0.6, sizeD * 0.02);
    group.add(dirtPile, dirtPile2, beamStack, brickPallet);

    const mixerGroup = new THREE.Group();
    mixerGroup.position.set(sizeW * 0.26, 0, -sizeD * 0.22);
    const mixerBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.55, 1.9)), concreteMat);
    mixerBase.position.y = 0.32;
    const mixerDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.22, 2.5, 12)), craneMat);
    mixerDrum.rotation.z = Math.PI * 0.34;
    mixerDrum.position.set(0.2, 1.45, 0);
    const mixerBand = new THREE.Mesh(track(new THREE.TorusGeometry(1.08, 0.12, 6, 14)), girderMat);
    mixerDrum.add(mixerBand);
    mixerGroup.add(mixerBase, mixerDrum);
    group.add(mixerGroup);

    const siteSign = new THREE.Mesh(track(new THREE.PlaneGeometry(8.5, 2.1)), signMat);
    siteSign.position.set(-sizeW * 0.22, 2.2, sizeD * 0.45);
    const signPost = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 2.2, 0.25)), girderMat);
    signPost.position.set(-sizeW * 0.22, 1.2, sizeD * 0.45 - 0.14);
    group.add(signPost, siteSign);

    // Tall Yellow Tower Crane + Moving Trolley Carriage + Hanging I-Beam Girder + Red Aviation Beacon!
    const craneMast = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 23, 1.15)), craneMat);
    craneMast.position.set(-sizeW * 0.26, 11.5, -sizeD * 0.24);
    craneMast.castShadow = true;
    const craneCab = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.8, 1.9)), girderMat);
    craneCab.position.set(-sizeW * 0.26, 22.0, -sizeD * 0.24);
    const craneArm = new THREE.Group();
    craneArm.position.set(-sizeW * 0.26, 23.2, -sizeD * 0.24);
    const jib = new THREE.Mesh(track(new THREE.BoxGeometry(16.5, 0.85, 0.95)), craneMat);
    jib.position.set(5.2, 0, 0);
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.6, 1.6)), concreteMat);
    counter.position.set(-3.4, -0.2, 0);
    const mastBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 8, 8)), beaconGlowMat);
    mastBeacon.position.set(0, 1.25, 0);
    const trolley = new THREE.Group();
    trolley.position.set(8.5, -0.5, 0);
    const trolleyCarriage = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.55, 1.2)), girderMat);
    const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 8.2, 6)), rebarMat);
    cable.position.set(0, -4.1, 0);
    const hoistedGirder = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.48, 0.65)), girderMat);
    hoistedGirder.position.set(0, -8.3, 0);
    trolley.add(trolleyCarriage, cable, hoistedGirder);
    craneArm.add(jib, counter, mastBeacon, trolley);
    group.add(craneMast, craneCab, craneArm);
    colliders.push({
      minX: cx - sizeW * 0.26 - 0.8,
      maxX: cx - sizeW * 0.26 + 0.8,
      minZ: cz - sizeD * 0.24 - 0.8,
      maxZ: cz - sizeD * 0.24 + 0.8,
      maxY: baseY + 23,
    });

    const coreW = sizeW * 0.36;
    const coreD = sizeD * 0.36;
    const stagesGroup = new THREE.Group();
    stagesGroup.position.set(0, 0, -sizeD * 0.08);
    group.add(stagesGroup);
    const stageMeshes: THREE.Object3D[] = [];

    // Stage 1: Excavated Foundation Pad + Concrete Footings + Steel Rebar Cages & Corner H-Beams
    const st1 = new THREE.Group();
    const found = new THREE.Mesh(track(new THREE.BoxGeometry(coreW, 1.2, coreD)), concreteMat);
    found.position.y = 0.6;
    st1.add(found);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 5.4, 0.55)), girderMat);
      col.position.set(px * (coreW * 0.44), 3.1, pz * (coreD * 0.44));
      const rebar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 6.2, 6)), rebarMat);
      rebar.position.set(px * (coreW * 0.24), 3.4, pz * (coreD * 0.24));
      st1.add(col, rebar);
    });
    st1.visible = true;
    stagesGroup.add(st1);
    stageMeshes.push(st1);

    // Stage 2: Poured Concrete Ground Deck + Exterior Yellow Scaffolding Ladder Frame
    const st2 = new THREE.Group();
    const deck1 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW, 0.8, coreD)), concreteMat);
    deck1.position.y = 5.6;
    const walls1 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.88, 4.4, coreD * 0.88)), concreteMat);
    walls1.position.y = 3.2;
    const extScaff = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 1.08, 0.35, 1.8)), craneMat);
    extScaff.position.set(0, 5.8, coreD * 0.52);
    st2.add(deck1, walls1, extScaff);
    st2.visible = false;
    stagesGroup.add(st2);
    stageMeshes.push(st2);

    // Stage 3: Structural Steel 2nd Floor + Red Brick Masonry Shaft + Concrete Slab
    const st3 = new THREE.Group();
    const brick2 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.82, 4.8, coreD * 0.82)), brickCoreMat);
    brick2.position.y = 8.4;
    const floor2 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.94, 5.0, coreD * 0.94)), girderMat);
    floor2.position.y = 8.4;
    floor2.scale.set(0.95, 0.25, 0.95);
    const slab2 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW, 0.7, coreD)), concreteMat);
    slab2.position.y = 11.1;
    st3.add(brick2, floor2, slab2);
    st3.visible = false;
    stagesGroup.add(st3);
    stageMeshes.push(st3);

    // Stage 4: Reflective Glass Curtain Floors + Top Structural Roof Deck
    const st4 = new THREE.Group();
    const floor3 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.88, 5.5, coreD * 0.88)), glassStageMat);
    floor3.position.y = 14.0;
    const slab3 = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.96, 0.7, coreD * 0.96)), concreteMat);
    slab3.position.y = 17.0;
    st4.add(floor3, slab3);
    st4.visible = false;
    stagesGroup.add(st4);
    stageMeshes.push(st4);

    // Stage 5: Completed Penthouse Crown, Illuminated Roof & Architectural Mast
    const st5 = new THREE.Group();
    const pent = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.76, 4.4, coreD * 0.76)), concreteMat);
    pent.position.y = 19.5;
    const crown = new THREE.Mesh(track(new THREE.BoxGeometry(coreW * 0.84, 0.8, coreD * 0.84)), craneMat);
    crown.position.y = 22.0;
    const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.28, 6.2, 8)), girderMat);
    spire.position.y = 25.2;
    st5.add(pent, crown, spire);
    st5.visible = false;
    stagesGroup.add(st5);
    stageMeshes.push(st5);

    root.add(group);
    colliders.push({
      minX: cx - coreW * 0.5,
      maxX: cx + coreW * 0.5,
      minZ: cz - sizeD * 0.08 - coreD * 0.5,
      maxZ: cz - sizeD * 0.08 + coreD * 0.5,
      maxY: baseY + 6,
    });

    workerSpots.push(
      {
        x: cx - sizeW * 0.25,
        y: baseY + 0.1,
        z: cz + sizeD * 0.26,
        yaw: 0.6,
        patrolRadius: 2.2,
        buildingName: name,
      },
      {
        x: cx + sizeW * 0.24,
        y: baseY + 0.1,
        z: cz - sizeD * 0.18,
        yaw: -1.1,
        patrolRadius: 2.0,
        buildingName: name,
      },
      {
        x: cx + coreW * 0.12,
        y: baseY + 1.22,
        z: cz - sizeD * 0.08,
        yaw: 2.2,
        patrolRadius: 1.5,
        buildingName: `${name} Deck`,
      }
    );

    constructionSites.push({
      id,
      name,
      x: cx,
      z: cz,
      radius: Math.max(sizeW, sizeD) * 0.65,
      progress: 0,
      stagesGroup,
      stageMeshes,
      craneArm,
      trolley,
      mixerDrum,
    });
  };

  // Helper: 5G Telecom Lattice Mast Tower (Jio True 5G / Airtel 5G Plus)
  const addTelecom5GTower = (cx: number, cz: number, label: string, accentHex: string) => {
    const g = new THREE.Group();
    const gy = groundHeightAt(cx, cz);
    g.position.set(cx, gy, cz);
    const steelMat = track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.72, roughness: 0.35 }));
    const glowMat = track(
      new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 1.5, roughness: 0.2 })
    );
    const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 2.2, 26, 4)), steelMat);
    tower.position.y = 13;
    tower.castShadow = true;
    const dishRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.9, 0.22, 8, 18)), glowMat);
    dishRing.rotation.x = Math.PI / 2;
    dishRing.position.y = 22.5;
    const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 8, 8)), glowMat);
    beacon.position.y = 26.5;
    const signTex = track(createSignTexture(label, '#09090b', '#ffffff', accentHex, 4, 48));
    const signMat = track(new THREE.MeshStandardMaterial({ map: signTex, emissive: accentHex, emissiveIntensity: 0.25 }));
    const bSignF = new THREE.Mesh(track(new THREE.PlaneGeometry(6.8, 1.9)), signMat);
    bSignF.position.set(0, 17, 1.35);
    const bSignB = new THREE.Mesh(track(new THREE.PlaneGeometry(6.8, 1.9)), signMat);
    bSignB.rotation.y = Math.PI;
    bSignB.position.set(0, 17, -1.35);
    g.add(tower, dishRing, beacon, bSignF, bSignB);
    root.add(g);
    colliders.push({ minX: cx - 1.8, maxX: cx + 1.8, minZ: cz - 1.8, maxZ: cz + 1.8, maxY: gy + 26 });
  };

  // Helper: Neon Nightclub with Velvet-Rope VIP Entry, Rooftop Disco Prism & Animated Clubgoers
  const addNightclub = (cx: number, cz: number, yaw: number, name: string, primaryHex: string, secondaryHex: string) => {
    const g = new THREE.Group();
    const gy = groundHeightAt(cx, cz);
    g.position.set(cx, gy, cz);
    g.rotation.y = yaw;
    const wallMat = track(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.32, metalness: 0.6 }));
    const neon1 = track(new THREE.MeshStandardMaterial({ color: primaryHex, emissive: primaryHex, emissiveIntensity: 1.4 }));
    const neon2 = track(new THREE.MeshStandardMaterial({ color: secondaryHex, emissive: secondaryHex, emissiveIntensity: 1.25 }));
    clubAnimMats.push(neon1, neon2);
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(20, 8.8, 14)), wallMat);
    shell.position.y = 4.4;
    shell.castShadow = true;
    const bandTop = new THREE.Mesh(track(new THREE.BoxGeometry(20.4, 0.42, 14.4)), neon1);
    bandTop.position.y = 8.4;
    const bandMid = new THREE.Mesh(track(new THREE.BoxGeometry(20.3, 0.35, 14.3)), neon2);
    bandMid.position.y = 4.6;
    const discoPrism = new THREE.Mesh(track(new THREE.OctahedronGeometry(2.6, 0)), neon1);
    discoPrism.position.set(0, 11.4, 0);
    const carpet = new THREE.Mesh(
      track(new THREE.PlaneGeometry(4.4, 7.6)),
      track(new THREE.MeshStandardMaterial({ color: '#be123c', roughness: 0.78 }))
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.1, 10.6);
    const signTex = track(createSignTexture(name, '#09090b', '#ffffff', primaryHex, 4, 46));
    const sign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(16, 2.8)),
      track(new THREE.MeshStandardMaterial({ map: signTex, emissive: primaryHex, emissiveIntensity: 0.35 }))
    );
    sign.position.set(0, 6.8, 7.12);
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(1.7, 2.5, 24)),
      track(new THREE.MeshBasicMaterial({ color: primaryHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide }))
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.14, 11.0);
    g.add(shell, bandTop, bandMid, discoPrism, carpet, sign, ring);
    root.add(g);
    colliders.push({ minX: cx - 10.2, maxX: cx + 10.2, minZ: cz - 7.4, maxZ: cz + 7.4, maxY: gy + 9.2 });

    // Clubgoers dancing outside the VIP velvet-rope entrance!
    const fX = Math.sin(yaw);
    const fZ = Math.cos(yaw);
    const rX = Math.cos(yaw);
    const rZ = -Math.sin(yaw);
    [-4.2, 4.2, -2.0].forEach((side, idx) => {
      const dist = idx === 2 ? 9.2 : 8.6;
      workerSpots.push({
        x: cx + fX * dist + rX * side,
        y: gy + 0.1,
        z: cz + fZ * dist + rZ * side,
        yaw: yaw + idx * 0.4,
        patrolRadius: 0,
        buildingName: name,
        role: 'dancer',
      });
    });
  };

  // Helper: Luxury Pool Party House Villa (Infinity Pool, DJ Booth, Pulsing Dance Deck & Guests)
  const addPartyHouse = (cx: number, cz: number, name: string) => {
    const g = new THREE.Group();
    const gy = groundHeightAt(cx, cz);
    g.position.set(cx, gy, cz);
    const villaMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
    const deckMat = track(new THREE.MeshStandardMaterial({ color: '#1e1b4b', roughness: 0.38, metalness: 0.3 }));
    const pNeon1 = track(new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#9333ea', emissiveIntensity: 1.35 }));
    const pNeon2 = track(new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 1.25 }));
    clubAnimMats.push(pNeon1, pNeon2);

    const terrace = new THREE.Mesh(track(new THREE.BoxGeometry(30, 0.35, 24)), deckMat);
    terrace.position.y = 0.16;
    terrace.receiveShadow = true;
    const mansion = new THREE.Mesh(track(new THREE.BoxGeometry(22, 7.6, 11)), villaMat);
    mansion.position.set(0, 3.95, -5.5);
    mansion.castShadow = true;
    const upperRoof = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.65, 13)), villaMat);
    upperRoof.position.set(0, 8.05, -5.0);
    const glassBalcony = new THREE.Mesh(track(new THREE.BoxGeometry(19, 3.2, 0.28)), glassLobbyMat);
    glassBalcony.position.set(0, 5.2, 0.05);
    const pool = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.25, 7.5)), pNeon2);
    pool.position.set(-4.5, 0.25, 5.2);
    const djBooth = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 2.4, 2.5)), pNeon1);
    djBooth.position.set(8.5, 1.35, 3.5);
    const signTex = track(createSignTexture('PARTY HOUSE • SUVAN VIP', '#1e1b4b', '#fde047', '#ec4899', 4, 44));
    const sign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(18, 2.8)),
      track(new THREE.MeshStandardMaterial({ map: signTex, emissive: '#ec4899', emissiveIntensity: 0.3 }))
    );
    sign.position.set(0, 9.6, 1.52);
    const partyRing = new THREE.Mesh(
      track(new THREE.RingGeometry(1.8, 2.6, 24)),
      track(new THREE.MeshBasicMaterial({ color: '#c026d3', transparent: true, opacity: 0.85, side: THREE.DoubleSide }))
    );
    partyRing.rotation.x = -Math.PI / 2;
    partyRing.position.set(4.5, 0.36, 9.2);
    g.add(terrace, mansion, upperRoof, glassBalcony, pool, djBooth, sign, partyRing);
    root.add(g);
    colliders.push({ minX: cx - 11.2, maxX: cx + 11.2, minZ: cz - 11.2, maxZ: cz - 0.1, maxY: gy + 8.6 });

    [
      [5.5, 6.2],
      [8.2, 6.8],
      [6.4, 8.4],
      [10.2, 4.8],
      [-0.5, 8.8],
    ].forEach(([dx, dz], idx) => {
      workerSpots.push({
        x: cx + dx,
        y: gy + 0.34,
        z: cz + dz,
        yaw: idx * 1.1,
        patrolRadius: 0,
        buildingName: name,
        role: 'dancer',
      });
    });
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

      // Block (0, 0): Downtown Suvan (Capital City) + Capitol Dome + Central Fountain
      if (bx === 0 && bz === 0) {
        addTowerBuilding(-16, -15, 16, 16, 56, 1, true);
        addTowerBuilding(16, -15, 15, 15, 44, 0, false);
        // Golden Capitol Dome atop Capital City Hall
        const capDome = new THREE.Mesh(
          track(new THREE.SphereGeometry(7.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
          track(new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.25, metalness: 0.82 }))
        );
        capDome.position.set(16, 44, -15);
        root.add(capDome);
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

      // Block (-80, -80): Suvan Capital General Hospital + Jio Digital Life Store + Fire Extinguisher Center
      if (bx === -80 && bz === -80) {
        addShowroomOrHub(-94, -94, Math.PI, 'JIO DIGITAL LIFE', '#1e3a8a', '#ffffff', '#ef4444', 50);

        // Suvan Fire & Extinguisher Center (SW corner -92, -64 facing south z = -40 boulevard)
        const fWallMat = track(new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.58 }));
        const fTrimMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.42 }));
        const fBeaconMat = track(new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.6 }));
        const fBody = new THREE.Mesh(track(new THREE.BoxGeometry(17, 7.6, 12)), fWallMat);
        fBody.position.set(-92, 3.8, -64);
        fBody.castShadow = true;
        const fRoof = new THREE.Mesh(track(new THREE.BoxGeometry(17.6, 0.8, 12.6)), fTrimMat);
        fRoof.position.set(-92, 7.8, -64);
        const fTower = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 13.5, 3.8)), fWallMat);
        fTower.position.set(-98, 6.75, -67);
        fTower.castShadow = true;
        const fDome = new THREE.Mesh(track(new THREE.SphereGeometry(0.85, 10, 8)), fBeaconMat);
        fDome.position.set(-98, 14.1, -67);
        [-95, -89].forEach((bxPos) => {
          const door = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 4.6, 0.3)), glassLobbyMat);
          door.position.set(bxPos, 2.3, -57.9);
          root.add(door);
        });
        // Outdoor Rack of 6 Pressurized Red Fire Extinguisher Cylinders + Nozzle Cones!
        const extMetalMat = track(new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.7 }));
        for (let ei = 0; ei < 6; ei++) {
          const ex = -95.2 + ei * 1.25;
          const cyl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 10)), fWallMat);
          cyl.position.set(ex, 0.72, -57.1);
          const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.28, 8)), extMetalMat);
          neck.position.set(ex, 1.48, -57.1);
          root.add(cyl, neck);
        }
        const fSignTex = track(createSignTexture('FIRE EXTINGUISHER CENTER', '#7f1d1d', '#ffffff', '#facc15', 4, 40));
        const fSign = new THREE.Mesh(
          track(new THREE.PlaneGeometry(15.6, 2.2)),
          track(new THREE.MeshStandardMaterial({ map: fSignTex, emissive: '#ef4444', emissiveIntensity: 0.25 }))
        );
        fSign.position.set(-92, 6.2, -57.88);
        const firePad = new THREE.Mesh(
          track(new THREE.RingGeometry(1.8, 2.7, 24)),
          track(new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.85, side: THREE.DoubleSide }))
        );
        firePad.rotation.x = -Math.PI / 2;
        firePad.position.set(FIRE_CENTER_POS.x, 0.14, FIRE_CENTER_POS.z);
        root.add(fBody, fRoof, fTower, fDome, fSign, firePad);
        colliders.push({ minX: -100.8, maxX: -83.2, minZ: -70.4, maxZ: -57.6, maxY: 8.5 });

        const hospMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }));
        const crossMat = track(
          new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.85 })
        );
        const hospBody = new THREE.Mesh(track(new THREE.BoxGeometry(24, 14, 18)), hospMat);
        hospBody.position.set(-68, 7, -72);
        hospBody.castShadow = true;
        root.add(hospBody);
        const crossV = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 6.2, 0.4)), crossMat);
        crossV.position.set(-68, 10, -62.8);
        const crossH = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 2.2, 0.4)), crossMat);
        crossH.position.set(-68, 10, -62.8);
        root.add(crossV, crossH);
        const healPad = new THREE.Mesh(
          track(new THREE.RingGeometry(1.8, 2.7, 24)),
          track(new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.78, side: THREE.DoubleSide }))
        );
        healPad.rotation.x = -Math.PI / 2;
        healPad.position.set(HOSPITAL_POS.x, 0.14, HOSPITAL_POS.z);
        root.add(healPad);
        colliders.push({ minX: -80, maxX: -56, minZ: -81, maxZ: -63, maxY: 14 });
        continue;
      }

      // Block (-80, 80): Suvan Central Park
      if (bx === -80 && bz === 80) {
        const lawn = new THREE.Mesh(
          track(new THREE.PlaneGeometry(54, 54)),
          track(new THREE.MeshStandardMaterial({ color: '#4d7c3f', roughness: 0.92 }))
        );
        lawn.rotation.x = -Math.PI / 2;
        lawn.position.set(-80, 0.15, 80);
        lawn.receiveShadow = true;
        root.add(lawn);
        const gazebo = new THREE.Mesh(track(new THREE.ConeGeometry(5.5, 3.2, 8)), roofMat);
        gazebo.position.set(-80, 5.2, 80);
        root.add(gazebo);
        const gBase = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 4.6, 0.5, 8)), warmStuccoMat);
        gBase.position.set(-80, 0.4, 80);
        root.add(gBase);
        continue;
      }

      // Block (-80, 0): Downtown West + Suvan Imperial IMAX Cinema + Pay 'n' Spray Garage
      if (bx === -80 && bz === 0) {
        addTowerBuilding(-94, -15, 15, 15, 28, 4, false);
        addTowerBuilding(-66, -15, 14, 14, 36, 0, true);
        addShowroomOrHub(-94, 15, 0, 'SUVAN IMAX CINEMA', '#7f1d1d', '#fef08a', '#f59e0b', 48);
        const booth = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.8, 2.2)), glassLobbyMat);
        booth.position.set(-94, 1.4, 23.8);
        const ticketRing = new THREE.Mesh(
          track(new THREE.RingGeometry(1.5, 2.2, 20)),
          track(new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.8, side: THREE.DoubleSide }))
        );
        ticketRing.rotation.x = -Math.PI / 2;
        ticketRing.position.set(-94, 0.14, 26);
        root.add(booth, ticketRing);
        addPayNSpray(-65, 16, 0, "Beachside Pay 'n' Spray");
        continue;
      }

      // Block (0, -80): Suvan Police HQ (LSPD Precinct)
      if (bx === 0 && bz === -80) {
        const pdWallMat = track(new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.6 }));
        const pdTrimMat = track(new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 }));
        const pdGlowMat = track(
          new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 })
        );
        const hqBody = new THREE.Mesh(track(new THREE.BoxGeometry(26, 13, 18)), pdWallMat);
        hqBody.position.set(0, 6.5, -92);
        hqBody.castShadow = true;
        root.add(hqBody);
        const hqTrim = new THREE.Mesh(track(new THREE.BoxGeometry(26.6, 1.4, 18.6)), pdTrimMat);
        hqTrim.position.set(0, 12.8, -92);
        root.add(hqTrim);
        const lspdBand = new THREE.Mesh(track(new THREE.BoxGeometry(22, 1.2, 0.5)), pdGlowMat);
        lspdBand.position.set(0, 10.6, -82.8);
        root.add(lspdBand);
        const sirenRedRoof = new THREE.Mesh(
          track(new THREE.BoxGeometry(1.4, 0.7, 1.4)),
          track(new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.5 }))
        );
        sirenRedRoof.position.set(-4.5, 13.8, -83.5);
        const sirenBlueRoof = new THREE.Mesh(
          track(new THREE.BoxGeometry(1.4, 0.7, 1.4)),
          track(new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#2563eb', emissiveIntensity: 1.5 }))
        );
        sirenBlueRoof.position.set(4.5, 13.8, -83.5);
        root.add(sirenRedRoof, sirenBlueRoof);
        const dutyPad = new THREE.Mesh(
          track(new THREE.RingGeometry(1.8, 2.7, 24)),
          track(new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.82, side: THREE.DoubleSide }))
        );
        dutyPad.rotation.x = -Math.PI / 2;
        dutyPad.position.set(POLICE_STATION_POS.x, 0.14, POLICE_STATION_POS.z);
        root.add(dutyPad);
        colliders.push({ minX: -13, maxX: 13, minZ: -101, maxZ: -83, maxY: 14 });
        continue;
      }

      // Block (80, -80): Fort Suvan Army Base
      if (bx === 80 && bz === -80) {
        const armyMat = track(new THREE.MeshStandardMaterial({ color: '#4d5b3c', roughness: 0.78 }));
        const bunkerMat = track(new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.85 }));
        const padMat = track(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 }));
        const apron = new THREE.Mesh(track(new THREE.PlaneGeometry(50, 50)), padMat);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(80, 0.16, -80);
        apron.receiveShadow = true;
        root.add(apron);
        const bunker = new THREE.Mesh(track(new THREE.BoxGeometry(22, 8.5, 14)), armyMat);
        bunker.position.set(82, 4.25, -96);
        bunker.castShadow = true;
        root.add(bunker);
        const radarBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.2, 2.6, 5, 10)), bunkerMat);
        radarBase.position.set(88, 11, -96);
        const radarDish = new THREE.Mesh(track(new THREE.SphereGeometry(3.0, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)), pdTrimPlaceholderMat());
        function pdTrimPlaceholderMat() {
          return track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.5 }));
        }
        radarDish.position.set(88, 13.5, -96);
        radarDish.rotation.x = 0.5;
        root.add(radarBase, radarDish);
        const tower = new THREE.Mesh(track(new THREE.BoxGeometry(5, 14, 5)), armyMat);
        tower.position.set(62, 7, -64);
        tower.castShadow = true;
        root.add(tower);
        colliders.push({ minX: 71, maxX: 93, minZ: -103, maxZ: -89, maxY: 9 });
        colliders.push({ minX: 59.5, maxX: 64.5, minZ: -66.5, maxZ: -61.5, maxY: 14 });
        continue;
      }

      // Block (0, 80): Downtown Auto Showrooms Mall (Tata Motors, Mahindra 4x4, Luxury Motors & Quick-Commerce)
      if (bx === 0 && bz === 80) {
        addShowroomOrHub(-15, 68, Math.PI, 'TATA MOTORS', '#0f172a', '#e0f2fe', '#2563eb', 58);
        addShowroomOrHub(15, 68, Math.PI, 'MAHINDRA 4x4', '#18181b', '#fecaca', '#dc2626', 54);
        addShowroomOrHub(-15, 92, 0, 'SUVAN LUXURY', '#0c0a09', '#fde68a', '#f59e0b', 54);
        addShowroomOrHub(15, 92, 0, 'ZEPTO • BLINKIT', '#3b0764', '#fef08a', '#ec4899', 48);
        continue;
      }

      // Other city blocks: varied architectural skyline clusters
      const seed = bxIdx * 7 + bzIdx * 13;
      const isNorth = bz < 0;
      const isBeachside = bx < 0;
      const h1 = isNorth ? 26 + (seed % 18) : isBeachside ? 18 + (seed % 12) : 22 + (seed % 20);
      const h2 = isNorth ? 32 + ((seed * 3) % 16) : 16 + ((seed * 5) % 14);
      const h3 = 14 + ((seed * 7) % 16);

      // Block (80, 0): Club Suvan VIP Nightclub + Capital Construction + Petrol Pump
      addTowerBuilding(bx - 16, bz - 15, 15, 14, h1, (seed + 0) % facadeMats.length, h1 > 34);
      if (bx === 80 && bz === 0) {
        addNightclub(95, -15, Math.PI, 'CLUB SUVAN VIP', '#ec4899', '#38bdf8');
        addConstructionSite('capital_tower', 'Capital High-Rise Site', 66, 14, 18, 18);
        addPetrolPumpStation(95, 16);
      } else {
        addTowerBuilding(bx + 15, bz - 15, 14, 15, h2, (seed + 1) % facadeMats.length, h2 > 34);
        addTowerBuilding(bx - 15, bz + 15, 15, 14, h3, (seed + 2) % facadeMats.length, false);
        addTowerBuilding(bx + 15, bz + 15, 14, 14, 18 + (seed % 14), (seed + 3) % facadeMats.length, false);
      }
    }
  }

  // Extra Grove Cul-de-Sac houses framing the iconic turnaround circle
  addBungalow(170, 102, -Math.PI * 0.72, true);
  addBungalow(171, 138, -Math.PI * 0.28, true);
  addBungalow(146, 150, Math.PI, true);

  // 3B. ELEVATED INTER-CITY SUSPENSION BRIDGE & LOWERED FLOWING RIVERS
  const channelMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(96, 900, 24, 64)), riverMat);
  channelMesh.rotation.x = -Math.PI / 2;
  channelMesh.position.set(221.5, WATER_LEVEL_RIVER, -10);
  root.add(channelMesh);

  // Flowing Northwood Alpine River (x = -76, z = -460..-140)
  const northRiverMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(36, 320, 14, 36)), riverMat);
  northRiverMesh.rotation.x = -Math.PI / 2;
  northRiverMesh.position.set(-76, WATER_LEVEL_NORTH_RIVER, -300);
  root.add(northRiverMesh);

  const bridgeAsphaltMat = track(
    new THREE.MeshStandardMaterial({ color: '#33363c', roughness: 0.86, metalness: 0.06 })
  );
  const bridgeCenterLineMat = track(
    new THREE.MeshBasicMaterial({ color: '#facc15' })
  );
  const bridgeEdgeLineMat = track(
    new THREE.MeshBasicMaterial({ color: '#e5e7eb' })
  );
  const bridgePierMat = track(
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.78, metalness: 0.18 })
  );

  const addArchedBridge = (opts: {
    axis: 'x' | 'z';
    fixedCoord: number;
    rampStart: number;
    spanStart: number;
    spanEnd: number;
    rampEnd: number;
    deckHeight: number;
    width: number;
    railOffset: number;
    segments: number;
    deckMat: THREE.Material;
    railMat: THREE.Material;
    pierCoords: number[];
    skipGuardrails?: boolean;
    paintLaneLines?: boolean;
  }) => {
    const segSpan = (opts.rampEnd - opts.rampStart) / opts.segments;
    for (let i = 0; i < opts.segments; i++) {
      const a = opts.rampStart + i * segSpan;
      const b = a + segSpan;
      const mid = (a + b) * 0.5;
      const ya = bridgeDeckProfile(a, opts.rampStart, opts.spanStart, opts.spanEnd, opts.rampEnd, opts.deckHeight);
      const yb = bridgeDeckProfile(b, opts.rampStart, opts.spanStart, opts.spanEnd, opts.rampEnd, opts.deckHeight);
      const ym = (ya + yb) * 0.5;
      const dy = yb - ya;
      const len = Math.hypot(segSpan, dy) + 0.18;
      const slope = Math.atan2(dy, segSpan);
      const minYGuard = Math.min(ya, yb);
      const maxYGuard = Math.max(ya, yb);

      const deckGeo =
        opts.axis === 'x'
          ? track(new THREE.BoxGeometry(len, 0.72, opts.width))
          : track(new THREE.BoxGeometry(opts.width, 0.72, len));
      const segMesh = new THREE.Mesh(deckGeo, opts.deckMat);
      if (opts.axis === 'x') {
        segMesh.position.set(mid, ym - 0.32, opts.fixedCoord);
        segMesh.rotation.z = slope;
      } else {
        segMesh.position.set(opts.fixedCoord, ym - 0.32, mid);
        segMesh.rotation.x = -slope;
      }
      segMesh.receiveShadow = true;
      segMesh.castShadow = true;
      root.add(segMesh);

      if (opts.paintLaneLines) {
        const lineGeo =
          opts.axis === 'x'
            ? track(new THREE.BoxGeometry(len * 0.76, 0.03, 0.34))
            : track(new THREE.BoxGeometry(0.34, 0.03, len * 0.76));
        const centerLine = new THREE.Mesh(lineGeo, bridgeCenterLineMat);
        if (opts.axis === 'x') {
          centerLine.position.set(mid, ym + 0.045, opts.fixedCoord);
          centerLine.rotation.z = slope;
        } else {
          centerLine.position.set(opts.fixedCoord, ym + 0.045, mid);
          centerLine.rotation.x = -slope;
        }
        root.add(centerLine);

        const edgeGeo =
          opts.axis === 'x'
            ? track(new THREE.BoxGeometry(len, 0.03, 0.28))
            : track(new THREE.BoxGeometry(0.28, 0.03, len));
        [-(opts.railOffset - 0.8), opts.railOffset - 0.8].forEach((eOff) => {
          const edgeStripe = new THREE.Mesh(edgeGeo, bridgeEdgeLineMat);
          if (opts.axis === 'x') {
            edgeStripe.position.set(mid, ym + 0.045, opts.fixedCoord + eOff);
            edgeStripe.rotation.z = slope;
          } else {
            edgeStripe.position.set(opts.fixedCoord + eOff, ym + 0.045, mid);
            edgeStripe.rotation.x = -slope;
          }
          root.add(edgeStripe);
        });
      }

      if (!opts.skipGuardrails) {
        const railGeo =
          opts.axis === 'x'
            ? track(new THREE.BoxGeometry(len, 1.15, 0.55))
            : track(new THREE.BoxGeometry(0.55, 1.15, len));
        [-opts.railOffset, opts.railOffset].forEach((rOff) => {
          const rail = new THREE.Mesh(railGeo, opts.railMat);
          if (opts.axis === 'x') {
            rail.position.set(mid, ym + 0.6, opts.fixedCoord + rOff);
            rail.rotation.z = slope;
            if (maxYGuard > 0.35) {
              colliders.push({
                minX: a,
                maxX: b,
                minZ: opts.fixedCoord + rOff - 0.5,
                maxZ: opts.fixedCoord + rOff + 0.5,
                minY: minYGuard - 0.4,
                maxY: maxYGuard + 2.2,
              });
            }
          } else {
            rail.position.set(opts.fixedCoord + rOff, ym + 0.6, mid);
            rail.rotation.x = -slope;
            if (maxYGuard > 0.35) {
              colliders.push({
                minX: opts.fixedCoord + rOff - 0.5,
                maxX: opts.fixedCoord + rOff + 0.5,
                minZ: a,
                maxZ: b,
                minY: minYGuard - 0.4,
                maxY: maxYGuard + 2.2,
              });
            }
          }
          rail.castShadow = true;
          root.add(rail);
        });
      }
    }

    const pierOffset = Math.max(1.8, opts.width * 0.34);
    for (const pc of opts.pierCoords) {
      const py = bridgeDeckProfile(pc, opts.rampStart, opts.spanStart, opts.spanEnd, opts.rampEnd, opts.deckHeight);
      const pierH = py + 4.8;
      [-pierOffset, pierOffset].forEach((pOff) => {
        const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, pierH, 1.9)), bridgePierMat);
        if (opts.axis === 'x') {
          pier.position.set(pc, py - pierH * 0.5 - 0.3, opts.fixedCoord + pOff);
        } else {
          pier.position.set(opts.fixedCoord + pOff, py - pierH * 0.5 - 0.3, pc);
        }
        pier.castShadow = true;
        root.add(pier);
      });
    }
  };

  // West flat road connector from Suvan grid (x = 130) to bridge ramp (x = 158)
  const bridgeApproachGeo = track(new THREE.PlaneGeometry(32, ROAD_WIDTH));
  bridgeApproachGeo.rotateX(-Math.PI / 2);
  const bridgeApproachMesh = new THREE.Mesh(bridgeApproachGeo, roadMatEW);
  bridgeApproachMesh.position.set(144, 0.042, 40);
  bridgeApproachMesh.receiveShadow = true;
  root.add(bridgeApproachMesh);

  addArchedBridge({
    axis: 'x',
    fixedCoord: 40,
    rampStart: 158,
    spanStart: 184,
    spanEnd: 252,
    rampEnd: 272,
    deckHeight: 7.0,
    width: ROAD_WIDTH,
    railOffset: 10.8,
    segments: 18,
    deckMat: bridgeAsphaltMat,
    railMat: metalTrimMat,
    pierCoords: [174, 266],
    paintLaneLines: true,
  });

  const bridgeTowerMat = track(
    new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.45, metalness: 0.42 })
  );
  const bridgeCableMat = track(
    new THREE.MeshStandardMaterial({ color: '#d4d4d8', roughness: 0.35, metalness: 0.85 })
  );

  const towerLegGeo = track(new THREE.BoxGeometry(1.9, 34, 1.9));
  const towerBeamGeo = track(new THREE.BoxGeometry(1.5, 1.5, 24.4));
  [190, 252].forEach((tx) => {
    [-11.4, 11.4].forEach((tzOff) => {
      const leg = new THREE.Mesh(towerLegGeo, bridgeTowerMat);
      leg.position.set(tx, 12.6, 40 + tzOff);
      leg.castShadow = true;
      root.add(leg);
      colliders.push({
        minX: tx - 1.1,
        maxX: tx + 1.1,
        minZ: 40 + tzOff - 1.1,
        maxZ: 40 + tzOff + 1.1,
        maxY: 30,
      });
    });
    [18, 28].forEach((ty) => {
      const beam = new THREE.Mesh(towerBeamGeo, bridgeTowerMat);
      beam.position.set(tx, ty, 40);
      root.add(beam);
    });
  });

  // Suspension main cables + backstay anchor cables spanning above elevated deck
  const spanCableGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 62, 6));
  spanCableGeo.rotateZ(Math.PI / 2);
  const backstayLen = Math.hypot(30, 27);
  const backstayGeo = track(new THREE.CylinderGeometry(0.12, 0.12, backstayLen, 6));
  backstayGeo.rotateZ(Math.PI / 2);
  [-11.4, 11.4].forEach((tzOff) => {
    const spanCable = new THREE.Mesh(spanCableGeo, bridgeCableMat);
    spanCable.position.set(221, 28.4, 40 + tzOff);
    root.add(spanCable);

    const westStay = new THREE.Mesh(backstayGeo, bridgeCableMat);
    westStay.position.set(175, 15.2, 40 + tzOff);
    westStay.rotation.z = Math.atan2(27, 30);
    root.add(westStay);

    const eastStay = new THREE.Mesh(backstayGeo, bridgeCableMat);
    eastStay.position.set(264, 15.2, 40 + tzOff);
    eastStay.rotation.z = -Math.atan2(27, 30);
    root.add(eastStay);
  });

  // 3C. VENTURAS CITY (Second City East of Inter-City Bridge: x = 280..440, z = -120..120)
  const venturasNSGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 256));
  venturasNSGeo.rotateX(-Math.PI / 2);
  for (const rx of VENTURAS_ROAD_X) {
    const mesh = new THREE.Mesh(venturasNSGeo, roadMatNS);
    mesh.position.set(rx, 0.04, 0);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  const venturasEWGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 176));
  venturasEWGeo.rotateX(-Math.PI / 2);
  for (const rz of VENTURAS_ROAD_Z) {
    const mesh = new THREE.Mesh(venturasEWGeo, roadMatEW);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(360, 0.042, rz);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  for (const rx of VENTURAS_ROAD_X) {
    for (const rz of VENTURAS_ROAD_Z) {
      const mesh = new THREE.Mesh(interGeo, intersectionMat);
      mesh.position.set(rx, 0.055, rz);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }

  const venturasBlockX = [320, 400];
  const venturasBlockZ = [-80, 0, 80];
  venturasBlockX.forEach((bx, bxIdx) => {
    venturasBlockZ.forEach((bz, bzIdx) => {
      const pad = new THREE.Mesh(blockPadGeo, sidewalkMat);
      pad.position.set(bx, 0.06, bz);
      pad.receiveShadow = true;
      root.add(pad);

      // Block (360, 0) area: Venturas Pay 'n' Spray + Casino Plaza
      if (bx === 320 && bz === 0) {
        addTowerBuilding(304, -15, 16, 15, 42, 0, true);
        addTowerBuilding(335, -15, 15, 16, 36, 4, true);
        addTowerBuilding(304, 15, 15, 15, 28, 2, false);
        addPayNSpray(335, 16, 0, "Venturas Pay 'n' Spray");
        return;
      }

      // Leave NE block (400, -80) corner open for Venturas Helipad + Airtel 5G Store
      if (bx === 400 && bz === -80) {
        addTowerBuilding(385, -95, 15, 14, 32, 1, true);
        addShowroomOrHub(385, -65, 0, 'AIRTEL 5G STORE', '#7f1d1d', '#ffffff', '#f8fafc', 50);
        return;
      }

      // Block (400, 0): Venturas E-Commerce, Quick-Commerce & Indian Auto Showrooms Mall
      if (bx === 400 && bz === 0) {
        addShowroomOrHub(385, -14, Math.PI, 'ZEPTO • BLINKIT', '#2e1065', '#fef08a', '#facc15', 48);
        addShowroomOrHub(415, -14, Math.PI, 'AMAZON • BIGBASKET', '#0f172a', '#e0f2fe', '#65a30d', 42);
        addShowroomOrHub(385, 14, 0, 'FLIPKART EKART', '#1e3a8a', '#fef08a', '#fbbf24', 50);
        addShowroomOrHub(415, 14, 0, 'TATA • MAHINDRA', '#09090b', '#f8fafc', '#38bdf8', 50);
        return;
      }
      // Block (320, -80): Venturas Tech Tower Construction Zone
      if (bx === 320 && bz === -80) {
        addConstructionSite('venturas_tech', 'Venturas Tech Tower Site', 320, -80, 42, 42);
        return;
      }

      const seed = (bxIdx + 5) * 11 + (bzIdx + 3) * 17;
      if (bx === 320 && bz === 80) {
        // Starlight Drive-In Cinema (NW quadrant 304, 65 facing south drive-in court)
        const screenStand = new THREE.Mesh(track(new THREE.BoxGeometry(22, 11, 2.2)), roofMat);
        screenStand.position.set(304, 6.2, 58);
        screenStand.castShadow = true;
        const screenTex = track(createSignTexture('STARLIGHT DRIVE-IN CINEMA', '#020617', '#38bdf8', '#f43f5e', 4, 42));
        const screenFace = new THREE.Mesh(
          track(new THREE.PlaneGeometry(20, 8.6)),
          track(new THREE.MeshStandardMaterial({ map: screenTex, emissive: '#38bdf8', emissiveIntensity: 0.35 }))
        );
        screenFace.position.set(304, 6.4, 59.2);
        const court = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 24)), bridgeAsphaltMat);
        court.rotation.x = -Math.PI / 2;
        court.position.set(304, 0.08, 72);
        const booth = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 2.8, 2.6)), glassLobbyMat);
        booth.position.set(304, 1.4, 83);
        const driveRing = new THREE.Mesh(
          track(new THREE.RingGeometry(1.6, 2.3, 20)),
          track(new THREE.MeshBasicMaterial({ color: '#ec4899', transparent: true, opacity: 0.8, side: THREE.DoubleSide }))
        );
        driveRing.rotation.x = -Math.PI / 2;
        driveRing.position.set(304, 0.14, 80);
        root.add(screenStand, screenFace, court, booth, driveRing);
        colliders.push({ minX: 293, maxX: 315, minZ: 56.5, maxZ: 60.5, maxY: 12 });
      } else {
        addTowerBuilding(bx - 16, bz - 15, 15, 15, 28 + (seed % 22), seed % facadeMats.length, true);
      }
      addTowerBuilding(bx + 15, bz - 15, 15, 15, 24 + ((seed * 3) % 18), (seed + 1) % facadeMats.length, true);
      if (bx !== 320 || bz !== 80) {
        addTowerBuilding(bx - 15, bz + 15, 15, 14, 20 + ((seed * 5) % 16), (seed + 2) % facadeMats.length, false);
      }
      if (bx === 320 && bz === 80) {
        addNightclub(304, 95, 0, 'VENTURAS INFERNO', '#a855f7', '#f59e0b');
        addPetrolPumpStation(335, 95);
      } else {
        addTowerBuilding(bx + 15, bz + 15, 14, 15, 22 + ((seed * 7) % 18), (seed + 3) % facadeMats.length, false);
      }
    });
  });

  // Venturas Helipad at (408, -92)
  const vHeliGroup = new THREE.Group();
  vHeliGroup.position.set(408, 0.06, -92);
  const vPadSlab = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 9.2, 0.35, 24)), roofMat);
  vPadSlab.receiveShadow = true;
  vHeliGroup.add(vPadSlab);
  const vPadRing = new THREE.Mesh(
    track(new THREE.RingGeometry(6.8, 7.6, 28)),
    track(new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide }))
  );
  vPadRing.rotation.x = -Math.PI / 2;
  vPadRing.position.y = 0.2;
  vHeliGroup.add(vPadRing);
  root.add(vHeliGroup);

  // 3D. SOUTHPORT HARBOR (City #3 South: x = -120..40, z = 260..420) & LOWERED SOUTH BAY RIVER (Ocean <-> Eastport)
  const southBayMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(76, 520, 20, 44)), riverMat);
  southBayMesh.rotation.x = -Math.PI / 2;
  southBayMesh.rotation.z = Math.PI / 2;
  southBayMesh.position.set(-15, WATER_LEVEL_RIVER, 209);
  root.add(southBayMesh);

  // Santa Playa Marina Boat Dock + sloped boat-level pontoon (x = -164..-176, z = 138)
  const marinaDock = new THREE.Mesh(
    track(new THREE.BoxGeometry(20, 0.35, 8)),
    track(new THREE.MeshStandardMaterial({ color: '#8b633c', roughness: 0.88 }))
  );
  marinaDock.position.set(-154, 0.12, 138);
  marinaDock.receiveShadow = true;
  root.add(marinaDock);
  const marinaRamp = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.5, 0.28, 6.2)),
    track(new THREE.MeshStandardMaterial({ color: '#785330', roughness: 0.88 }))
  );
  marinaRamp.position.set(-168.5, -0.78, 138);
  marinaRamp.rotation.z = Math.atan2(1.8, 10.2);
  root.add(marinaRamp);
  const marinaPontoon = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.5, 0.36, 7.5)),
    track(new THREE.MeshStandardMaterial({ color: '#8b633c', roughness: 0.85 }))
  );
  marinaPontoon.position.set(-176, -1.68, 138);
  root.add(marinaPontoon);

  // 3E-AIRPORT. SUVAN INTERNATIONAL AIRPORT (Expanded Mega-Airport East of Venturas: x = 448..600, z = -385..145)
  const airportTarmacMat = track(
    new THREE.MeshStandardMaterial({ color: '#27292e', roughness: 0.86, metalness: 0.05 })
  );
  const runwayAsphaltMat = track(
    new THREE.MeshStandardMaterial({ color: '#1e2024', roughness: 0.88, metalness: 0.06 })
  );
  const airportApron = new THREE.Mesh(track(new THREE.PlaneGeometry(152, 530)), airportTarmacMat);
  airportApron.rotation.x = -Math.PI / 2;
  airportApron.position.set(524, 0.035, -120);
  airportApron.receiveShadow = true;
  root.add(airportApron);

  // Main Jumbo Super-Runway 01L/19R (38m wide x 500m long at x = 524, z = -370..130)
  const runwayMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(38, 500)), runwayAsphaltMat);
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(524, 0.05, -120);
  runwayMesh.receiveShadow = true;
  root.add(runwayMesh);

  // Parallel Heavy Runway 01R/19L (32m wide x 420m long at x = 574, z = -330..90)
  const runway2Mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(32, 420)), runwayAsphaltMat);
  runway2Mesh.rotation.x = -Math.PI / 2;
  runway2Mesh.position.set(574, 0.05, -120);
  runway2Mesh.receiveShadow = true;
  root.add(runway2Mesh);

  // 3 Cross Taxiways linking Terminal/Hangars (x = 468) -> Runway 01L (524) -> Runway 01R (574)
  const taxiYellowMat = track(new THREE.MeshBasicMaterial({ color: '#f59e0b' }));
  [-245, -85, 75].forEach((tz) => {
    const taxi = new THREE.Mesh(track(new THREE.PlaneGeometry(118, 16)), airportTarmacMat);
    taxi.rotation.x = -Math.PI / 2;
    taxi.position.set(531, 0.042, tz);
    taxi.receiveShadow = true;
    const taxiLine = new THREE.Mesh(track(new THREE.PlaneGeometry(114, 0.7)), taxiYellowMat);
    taxiLine.rotation.x = -Math.PI / 2;
    taxiLine.position.set(531, 0.06, tz);
    root.add(taxi, taxiLine);
  });

  const stripeMat = track(new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
  // Main Runway 01L Centerline Dashes, Side Edge Stripes & Piano-Key Thresholds
  const dashGeo = track(new THREE.PlaneGeometry(1.15, 11));
  dashGeo.rotateX(-Math.PI / 2);
  for (let rz = -342; rz <= 104; rz += 22) {
    const dash = new THREE.Mesh(dashGeo, stripeMat);
    dash.position.set(524, 0.065, rz);
    root.add(dash);
  }
  const sideStripeGeo1 = track(new THREE.PlaneGeometry(0.65, 492));
  sideStripeGeo1.rotateX(-Math.PI / 2);
  [506.2, 541.8].forEach((sx) => {
    const s = new THREE.Mesh(sideStripeGeo1, stripeMat);
    s.position.set(sx, 0.065, -120);
    root.add(s);
  });
  const pianoGeo = track(new THREE.PlaneGeometry(2.1, 14));
  pianoGeo.rotateX(-Math.PI / 2);
  [-360, 120].forEach((tz) => {
    for (let px = -14; px <= 14; px += 4.6) {
      if (Math.abs(px) < 1.5) continue;
      const bar = new THREE.Mesh(pianoGeo, stripeMat);
      bar.position.set(524 + px, 0.066, tz);
      root.add(bar);
    }
  });

  // Parallel Runway 01R Markings
  const dashGeo2 = track(new THREE.PlaneGeometry(0.95, 9.5));
  dashGeo2.rotateX(-Math.PI / 2);
  for (let rz = -304; rz <= 66; rz += 22) {
    const dash = new THREE.Mesh(dashGeo2, stripeMat);
    dash.position.set(574, 0.065, rz);
    root.add(dash);
  }
  const threshGeo2 = track(new THREE.PlaneGeometry(24, 2.4));
  threshGeo2.rotateX(-Math.PI / 2);
  [-322, 82].forEach((tz) => {
    const th = new THREE.Mesh(threshGeo2, stripeMat);
    th.position.set(574, 0.065, tz);
    root.add(th);
  });

  // Runway Edge Lights (amber sides + green thresholds + red approach strobes)
  const edgeLightMat = track(
    new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 1.8 })
  );
  const threshLightMat = track(
    new THREE.MeshStandardMaterial({ color: '#bbf7d0', emissive: '#22c55e', emissiveIntensity: 2.0 })
  );
  const approachRedMat = track(
    new THREE.MeshStandardMaterial({ color: '#fecaca', emissive: '#ef4444', emissiveIntensity: 2.2 })
  );
  const rLightGeo = track(new THREE.SphereGeometry(0.32, 6, 6));
  for (let rz = -366; rz <= 126; rz += 22) {
    const isEnd = rz === -366 || rz >= 120;
    [504, 544].forEach((rx) => {
      const l = new THREE.Mesh(rLightGeo, isEnd ? threshLightMat : edgeLightMat);
      l.position.set(rx, 0.28, rz);
      root.add(l);
    });
  }
  for (let rz = -324; rz <= 84; rz += 24) {
    const isEnd = rz === -324 || rz >= 80;
    [557.2, 590.8].forEach((rx) => {
      const l = new THREE.Mesh(rLightGeo, isEnd ? threshLightMat : edgeLightMat);
      l.position.set(rx, 0.28, rz);
      root.add(l);
    });
  }
  // High-visibility Approach Lead-In Light Bars outside North & South Runway ends
  [-378, 138].forEach((az) => {
    for (let ax = 510; ax <= 538; ax += 7) {
      const l = new THREE.Mesh(rLightGeo, approachRedMat);
      l.position.set(ax, 0.34, az);
      root.add(l);
    }
  });

  // Airport Aviation Petrol Pump Bay (x = 490, z = -125)
  addPetrolPumpStation(490, -125);

  // Airport Terminal Concourse (x = 468, z = -32)
  const termMat = track(new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.42, metalness: 0.25 }));
  const termGlassMat = track(new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.7 }));
  const terminal = new THREE.Mesh(track(new THREE.BoxGeometry(18, 10, 44)), termMat);
  terminal.position.set(466, 5, -32);
  terminal.castShadow = true;
  root.add(terminal);
  const termGlass = new THREE.Mesh(track(new THREE.BoxGeometry(18.4, 5.5, 38)), termGlassMat);
  termGlass.position.set(466, 5.2, -32);
  root.add(termGlass);
  colliders.push({ minX: 457, maxX: 475, minZ: -54, maxZ: -10, maxY: 10 });

  // ATC Control Tower (x = 468, z = 14)
  const atcShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(2.4, 3.2, 26, 10)), termMat);
  atcShaft.position.set(468, 13, 14);
  atcShaft.castShadow = true;
  root.add(atcShaft);
  const atcCab = new THREE.Mesh(track(new THREE.CylinderGeometry(5.2, 3.6, 4.2, 10)), termGlassMat);
  atcCab.position.set(468, 27.5, 14);
  root.add(atcCab);
  const atcRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.6, 2.2, 10)), roofMat);
  atcRoof.position.set(468, 30.6, 14);
  root.add(atcRoof);
  colliders.push({ minX: 464.5, maxX: 471.5, minZ: 10.5, maxZ: 17.5, maxY: 30 });

  // Aircraft Hangars (South Hangars z = 56 & 94 + Widebody Jumbo Hangar #3 at z = -170)
  const hangarMat = track(new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.65, metalness: 0.45 }));
  [56, 94].forEach((hz) => {
    const hangar = new THREE.Mesh(track(new THREE.BoxGeometry(22, 11, 24)), hangarMat);
    hangar.position.set(468, 5.5, hz);
    hangar.castShadow = true;
    root.add(hangar);
    colliders.push({ minX: 457, maxX: 479, minZ: hz - 12, maxZ: hz + 12, maxY: 11 });
  });
  const jumboHangar = new THREE.Mesh(track(new THREE.BoxGeometry(26, 14, 34)), hangarMat);
  jumboHangar.position.set(468, 7, -170);
  jumboHangar.castShadow = true;
  root.add(jumboHangar);
  colliders.push({ minX: 455, maxX: 481, minZ: -187, maxZ: -153, maxY: 14 });

  // 3F. CLEAR INTER-CITY RAILWAY TRACK (split around elevated South Bay Railway Trestle Bridge)
  const railBedMat = track(new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.92 }));
  const addFlatRailSegment = (zStart: number, zEnd: number) => {
    const len = zEnd - zStart;
    const mid = (zStart + zEnd) * 0.5;
    const bed = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.24, len)), railBedMat);
    bed.position.set(156, 0.08, mid);
    root.add(bed);
    const steelGeo = track(new THREE.BoxGeometry(0.2, 0.2, len));
    [-1.25, 1.25].forEach((rxOff) => {
      const r = new THREE.Mesh(steelGeo, metalTrimMat);
      r.position.set(156 + rxOff, 0.26, mid);
      root.add(r);
    });
  };
  addFlatRailSegment(-440, 142);
  addFlatRailSegment(272, 420);

  // Elevated Steel Railway Trestle Bridge across South Bay River (z = 142..272 at x = 156, 7m high!)
  const railDeckMat = track(
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.5, metalness: 0.65 })
  );
  addArchedBridge({
    axis: 'z',
    fixedCoord: 156,
    rampStart: 142,
    spanStart: 178,
    spanEnd: 234,
    rampEnd: 272,
    deckHeight: 7.0,
    width: 6.4,
    railOffset: 3.1,
    segments: 16,
    deckMat: railDeckMat,
    railMat: metalTrimMat,
    pierCoords: [168, 246],
    skipGuardrails: true,
  });
  // Elevated steel side rails & overhead truss frame over the center river span (7m high)
  [-1.25, 1.25].forEach((rxOff) => {
    const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.22, 56)), metalTrimMat);
    topRail.position.set(156 + rxOff, 7.12, 206);
    root.add(topRail);
  });
  [-2.9, 2.9].forEach((rxOff) => {
    const trussTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 0.45, 56)), metalTrimMat);
    trussTop.position.set(156 + rxOff, 11.4, 206);
    root.add(trussTop);
    for (let pz = 180; pz <= 232; pz += 13) {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 4.4, 0.35)), metalTrimMat);
      post.position.set(156 + rxOff, 9.2, pz);
      root.add(post);
    }
  });
  for (let pz = 180; pz <= 232; pz += 13) {
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(6.1, 0.35, 0.35)), metalTrimMat);
    cross.position.set(156, 11.4, pz);
    root.add(cross);
  }

  // 3G. ELEVATED SKY METRO MONORAIL (y = 14.0, z = -40, x = -125..468) + PORTAL ARCHES & STATIONS
  const metroBeam = new THREE.Mesh(
    track(new THREE.BoxGeometry(595, 1.15, 2.8)),
    track(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.65 }))
  );
  metroBeam.position.set(171, 13.8, -40);
  metroBeam.castShadow = true;
  root.add(metroBeam);

  // Portal arches straddling the z = -40 boulevard cleanly (legs outside the 16m road!)
  const metroLegGeo = track(new THREE.CylinderGeometry(0.55, 0.72, 14.2, 8));
  const metroCrossGeo = track(new THREE.BoxGeometry(1.1, 0.9, 19.6));
  [-100, -20, 60, 140, 185, 258, 320, 400, 456].forEach((mx) => {
    [-49.5, -30.5].forEach((mz) => {
      const leg = new THREE.Mesh(metroLegGeo, warmStuccoMat);
      leg.position.set(mx, 6.9, mz);
      root.add(leg);
    });
    const cross = new THREE.Mesh(metroCrossGeo, warmStuccoMat);
    cross.position.set(mx, 13.4, -40);
    root.add(cross);
  });

  // Elevated Metro Stations (Downtown x = 0, Venturas x = 360, Airport x = 456) + Ground Boarding Kiosks
  const stationPadMat = track(
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  const railPadMat = track(
    new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  METRO_STATIONS.forEach((ms) => {
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.45, 7.2)), termGlassMat);
    canopy.position.set(ms.x, 17.6, -40);
    root.add(canopy);
    const plat = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.4, 5.4)), termMat);
    plat.position.set(ms.x, 13.9, -43.5);
    root.add(plat);
    // Ground-level elevator shaft & boarding pad at z = -51
    const shaft = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 14.2, 3.2)), termGlassMat);
    shaft.position.set(ms.x, 7.1, -48.5);
    root.add(shaft);
    const pad = new THREE.Mesh(track(new THREE.RingGeometry(1.6, 2.5, 24)), stationPadMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(ms.x, 0.12, ms.z);
    root.add(pad);
  });

  // 3 Train Stations along x = 156 Railway
  TRAIN_STATIONS.forEach((ts) => {
    const plat = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 0.75, 28)), termMat);
    plat.position.set(ts.x, 0.38, ts.z);
    plat.receiveShadow = true;
    root.add(plat);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.35, 24)), hangarMat);
    roof.position.set(ts.x, 4.4, ts.z);
    roof.castShadow = true;
    root.add(roof);
    [-9, 9].forEach((pz) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 4.0, 6)), metalTrimMat);
      post.position.set(ts.x - 1.5, 2.2, ts.z + pz);
      root.add(post);
    });
    const pad = new THREE.Mesh(track(new THREE.RingGeometry(1.6, 2.5, 24)), railPadMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(ts.x - 1.2, 0.78, ts.z);
    root.add(pad);
  });

  // 3H. RURAL VILLAGES: PALETO CREEK VILLAGE (NW x = -132, z = -360) & EAST VALLEY VILLAGE (SE x = 305, z = 270)
  // West ground road from Paleto village (x = -158..-113) + Elevated Paleto Creek Bridge (x = -114..-50)
  const fencePostMat = track(new THREE.MeshStandardMaterial({ color: '#6b472b', roughness: 0.94 }));
  const paletoWestGeo = track(new THREE.PlaneGeometry(46, 12));
  paletoWestGeo.rotateX(-Math.PI / 2);
  const paletoWestRoad = new THREE.Mesh(paletoWestGeo, roadMatEW);
  paletoWestRoad.position.set(-135, 0.05, -360);
  paletoWestRoad.receiveShadow = true;
  root.add(paletoWestRoad);
  addArchedBridge({
    axis: 'x',
    fixedCoord: -360,
    rampStart: -114,
    spanStart: -92,
    spanEnd: -62,
    rampEnd: -50,
    deckHeight: 5.6,
    width: 12,
    railOffset: 5.4,
    segments: 12,
    deckMat: bridgeAsphaltMat,
    railMat: fencePostMat,
    pierCoords: [-98, -54],
    paintLaneLines: true,
  });

  // Rural Village Off-Road Dirt Trails + Fences & Hay Bales (Paleto Creek & East Valley)
  const dirtTrailMat = track(
    new THREE.MeshStandardMaterial({ color: '#8f6b43', roughness: 0.96, metalness: 0.0 })
  );
  const hayMat = track(new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.92 }));

  const addDirtSegment = (x: number, z: number, len: number, width: number, yaw: number) => {
    const geo = track(new THREE.PlaneGeometry(width, len));
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, dirtTrailMat);
    m.position.set(x, 0.035, z);
    m.rotation.y = yaw;
    m.receiveShadow = true;
    root.add(m);
  };

  // Paleto Creek Off-Road Countryside Dirt Trails (NW)
  addDirtSegment(-162, -360, 74, 11, 0);
  addDirtSegment(-142, -396, 48, 10, Math.PI * 0.5);
  addDirtSegment(-142, -324, 48, 10, Math.PI * 0.5);
  addDirtSegment(-176, -342, 42, 9, -0.35);

  // East Valley Village Off-Road Desert Dirt Trails (SE)
  addDirtSegment(344, 270, 72, 11, 0);
  addDirtSegment(324, 304, 52, 10, Math.PI * 0.5);
  addDirtSegment(324, 236, 52, 10, Math.PI * 0.5);
  addDirtSegment(364, 255, 44, 9, 0.42);

  // Rural wooden fence runs & golden hay bales framing village off-road tracks
  [
    { x: -169, z: -346 },
    { x: -169, z: -374 },
    { x: -124, z: -328 },
    { x: 352, z: 256 },
    { x: 352, z: 286 },
    { x: 294, z: 300 },
  ].forEach((hb) => {
    const bale = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10)), hayMat);
    bale.rotation.z = Math.PI / 2;
    bale.position.set(hb.x, 1.05, hb.z);
    root.add(bale);
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.3, 4.6)), fencePostMat);
    post.position.set(hb.x + (hb.x < 0 ? -2.2 : 2.2), 0.65, hb.z);
    root.add(post);
  });

  addBungalow(-132, -338, 0, true);
  addBungalow(-152, -338, 0, true);
  addBungalow(-132, -382, Math.PI, true);
  addBungalow(-152, -382, Math.PI, true);

  // East Valley Village road south from Venturas (x = 280, z = 120..280) & lane (z = 270)
  const evRoadNSGeo = track(new THREE.PlaneGeometry(12, 168));
  evRoadNSGeo.rotateX(-Math.PI / 2);
  const evRoadNS = new THREE.Mesh(evRoadNSGeo, roadMatNS);
  evRoadNS.position.set(280, 0.045, 204);
  evRoadNS.receiveShadow = true;
  root.add(evRoadNS);
  const evRoadEWGeo = track(new THREE.PlaneGeometry(72, 12));
  evRoadEWGeo.rotateX(-Math.PI / 2);
  const evRoadEW = new THREE.Mesh(evRoadEWGeo, roadMatEW);
  evRoadEW.position.set(312, 0.05, 270);
  evRoadEW.receiveShadow = true;
  root.add(evRoadEW);

  addBungalow(304, 248, 0, true);
  addBungalow(326, 248, 0, true);
  addBungalow(304, 292, Math.PI, true);
  addBungalow(326, 292, Math.PI, true);

  // North ground connector (z = 128..149) + Elevated Southport Causeway Bridge (z = 148..252, 7m high!)
  const causewayApproachGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 24));
  causewayApproachGeo.rotateX(-Math.PI / 2);
  const causewayApproach = new THREE.Mesh(causewayApproachGeo, roadMatNS);
  causewayApproach.position.set(-40, 0.042, 138);
  causewayApproach.receiveShadow = true;
  root.add(causewayApproach);

  addArchedBridge({
    axis: 'z',
    fixedCoord: -40,
    rampStart: 148,
    spanStart: 178,
    spanEnd: 234,
    rampEnd: 252,
    deckHeight: 7.0,
    width: ROAD_WIDTH,
    railOffset: 10.8,
    segments: 16,
    deckMat: bridgeAsphaltMat,
    railMat: metalTrimMat,
    pierCoords: [168, 246],
    paintLaneLines: true,
  });

  const southNSGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 176));
  southNSGeo.rotateX(-Math.PI / 2);
  for (const rx of SOUTHPORT_ROAD_X) {
    const mesh = new THREE.Mesh(southNSGeo, roadMatNS);
    mesh.position.set(rx, 0.04, 340);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  const southEWGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 176));
  southEWGeo.rotateX(-Math.PI / 2);
  for (const rz of SOUTHPORT_ROAD_Z) {
    const mesh = new THREE.Mesh(southEWGeo, roadMatEW);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(-40, 0.042, rz);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  for (const rx of SOUTHPORT_ROAD_X) {
    for (const rz of SOUTHPORT_ROAD_Z) {
      const mesh = new THREE.Mesh(interGeo, intersectionMat);
      mesh.position.set(rx, 0.055, rz);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }

  [-80, 0].forEach((bx, bxIdx) => {
    [300, 380].forEach((bz, bzIdx) => {
      const pad = new THREE.Mesh(blockPadGeo, sidewalkMat);
      pad.position.set(bx, 0.06, bz);
      pad.receiveShadow = true;
      root.add(pad);

      if (bx === -80 && bz === 300) {
        addTowerBuilding(-95, 285, 16, 15, 20, 3, false);
        addTowerBuilding(-65, 285, 15, 14, 24, 1, false);
        addShowroomOrHub(-95, 315, 0, 'JIO PLAZA 5G', '#1e3a8a', '#ffffff', '#ef4444', 56);
        addPayNSpray(-65, 315, 0, "Southport Pay 'n' Spray");
        return;
      }
      if (bx === 0 && bz === 380) {
        addTowerBuilding(-15, 365, 15, 14, 26, 2, false);
        addShowroomOrHub(-15, 395, 0, 'AIRTEL XSTREAM HUB', '#991b1b', '#ffffff', '#f8fafc', 48);
        return;
      }
      if (bx === 0 && bz === 300) {
        addTankerDepot(0, 300);
        return;
      }
      if (bx === -80 && bz === 380) {
        addConstructionSite('southport_cargo', 'Southport Terminal Site', -80, 380, 40, 40);
        return;
      }
      const seed = (bxIdx + 2) * 13 + (bzIdx + 4) * 19;
      addTowerBuilding(bx - 15, bz - 15, 15, 15, 16 + (seed % 18), seed % facadeMats.length, false);
      addTowerBuilding(bx + 15, bz - 15, 15, 14, 22 + ((seed * 3) % 14), (seed + 1) % facadeMats.length, true);
      addTowerBuilding(bx - 15, bz + 15, 14, 15, 14 + ((seed * 5) % 12), (seed + 2) % facadeMats.length, false);
      addTowerBuilding(bx + 15, bz + 15, 15, 14, 18 + ((seed * 7) % 16), (seed + 3) % facadeMats.length, false);
    });
  });

  // Southport Helipad at (14, 388)
  const sHeliGroup = new THREE.Group();
  sHeliGroup.position.set(14, 0.06, 388);
  const sPadSlab = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 9.2, 0.35, 24)), roofMat);
  sPadSlab.receiveShadow = true;
  sHeliGroup.add(sPadSlab);
  const sPadRing = new THREE.Mesh(
    track(new THREE.RingGeometry(6.8, 7.6, 28)),
    track(new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide }))
  );
  sPadRing.rotation.x = -Math.PI / 2;
  sPadRing.position.y = 0.2;
  sHeliGroup.add(sPadRing);
  root.add(sHeliGroup);

  // Hill Range Scenic Loop Road through Vinewood Hills (z = -200, x = -120..120 & west/east connectors)
  const hillRoadEWGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 256));
  hillRoadEWGeo.rotateX(-Math.PI / 2);
  const hillRoadEW = new THREE.Mesh(hillRoadEWGeo, roadMatEW);
  hillRoadEW.rotation.y = Math.PI / 2;
  hillRoadEW.position.set(0, 0.048, -200);
  hillRoadEW.receiveShadow = true;
  root.add(hillRoadEW);

  const hillConnNSGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 96));
  hillConnNSGeo.rotateX(-Math.PI / 2);
  [-120, 120].forEach((hx) => {
    const conn = new THREE.Mesh(hillConnNSGeo, roadMatNS);
    conn.position.set(hx, 0.046, -160);
    conn.receiveShadow = true;
    root.add(conn);
  });
  [-120, 40, 120].forEach((hx) => {
    const inter = new THREE.Mesh(interGeo, intersectionMat);
    inter.position.set(hx, 0.058, -200);
    inter.receiveShadow = true;
    root.add(inter);
  });

  // 3E. NORTHWOOD VALLEY (City #4 North: x = -40..120, z = -440..-280) & MOUNTAIN PASS HIGHWAY
  const passHighwayGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 162));
  passHighwayGeo.rotateX(-Math.PI / 2);
  const passHighway = new THREE.Mesh(passHighwayGeo, roadMatNS);
  passHighway.position.set(40, 0.045, -200);
  passHighway.receiveShadow = true;
  root.add(passHighway);

  const passRailGeo = track(new THREE.BoxGeometry(0.5, 0.9, 144));
  [-8.6, 8.6].forEach((rxOff) => {
    const rail = new THREE.Mesh(passRailGeo, metalTrimMat);
    rail.position.set(40 + rxOff, 0.45, -200);
    root.add(rail);
  });

  const northNSGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 176));
  northNSGeo.rotateX(-Math.PI / 2);
  for (const rx of NORTHWOOD_ROAD_X) {
    const mesh = new THREE.Mesh(northNSGeo, roadMatNS);
    mesh.position.set(rx, 0.04, -360);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  const northEWGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, 176));
  northEWGeo.rotateX(-Math.PI / 2);
  for (const rz of NORTHWOOD_ROAD_Z) {
    const mesh = new THREE.Mesh(northEWGeo, roadMatEW);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(40, 0.042, rz);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  for (const rx of NORTHWOOD_ROAD_X) {
    for (const rz of NORTHWOOD_ROAD_Z) {
      const mesh = new THREE.Mesh(interGeo, intersectionMat);
      mesh.position.set(rx, 0.055, rz);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }

  [0, 80].forEach((bx, bxIdx) => {
    [-400, -320].forEach((bz, bzIdx) => {
      const pad = new THREE.Mesh(blockPadGeo, sidewalkMat);
      pad.position.set(bx, 0.06, bz);
      pad.receiveShadow = true;
      root.add(pad);

      if (bx === 80 && bz === -320) {
        addBungalow(95, -335, Math.PI, true);
        addTowerBuilding(65, -335, 14, 14, 22, 4, false);
        addPayNSpray(72, -305, 0, "Northwood Pay 'n' Spray");
        return;
      }
      if (bx === 0 && bz === -400) {
        addBungalow(15, -385, 0, true);
        addPetrolPumpStation(-15, -385);
        return;
      }
      if (bx === 80 && bz === -400) {
        addConstructionSite('northwood_resort', 'Northwood Resort Site', 80, -400, 38, 38);
        return;
      }
      const seed = (bxIdx + 7) * 11 + (bzIdx + 2) * 13;
      addBungalow(bx - 15, bz - 15, 0, true);
      addTowerBuilding(bx + 15, bz - 15, 14, 14, 18 + (seed % 14), seed % facadeMats.length, false);
      addBungalow(bx - 15, bz + 15, Math.PI, true);
      addTowerBuilding(bx + 15, bz + 15, 14, 14, 16 + ((seed * 3) % 12), (seed + 2) % facadeMats.length, false);
    });
  });

  // Northwood Helipad at (-16, -408)
  const nHeliGroup = new THREE.Group();
  nHeliGroup.position.set(-16, 0.06, -408);
  const nPadSlab = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 9.2, 0.35, 24)), roofMat);
  nPadSlab.receiveShadow = true;
  nHeliGroup.add(nPadSlab);
  const nPadRing = new THREE.Mesh(
    track(new THREE.RingGeometry(6.8, 7.6, 28)),
    track(new THREE.MeshBasicMaterial({ color: '#a855f7', side: THREE.DoubleSide }))
  );
  nPadRing.rotation.x = -Math.PI / 2;
  nPadRing.position.y = 0.2;
  nHeliGroup.add(nPadRing);
  root.add(nHeliGroup);

  // 3H. MOUNT SUVAN ALPINE CLIMBING ROADS, SUMMIT OVERLOOK & AERIAL CABLE CAR
  const addSegmentedMountainRoad = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    width: number,
    steps: number,
    guardrails = true
  ) => {
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const mx0 = x0 + (x1 - x0) * t0;
      const mz0 = z0 + (z1 - z0) * t0;
      const mx1 = x0 + (x1 - x0) * t1;
      const mz1 = z0 + (z1 - z0) * t1;
      const y0 = groundHeightAt(mx0, mz0);
      const y1 = groundHeightAt(mx1, mz1);
      const cx = (mx0 + mx1) * 0.5;
      const cz = (mz0 + mz1) * 0.5;
      const cy = (y0 + y1) * 0.5 + 0.08;
      const horizLen = Math.hypot(mx1 - mx0, mz1 - mz0);
      const slopeLen = Math.hypot(horizLen, y1 - y0) + 0.25;
      const yaw = Math.atan2(mx1 - mx0, mz1 - mz0);
      const pitch = Math.atan2(y1 - y0, horizLen);

      const segGroup = new THREE.Group();
      segGroup.position.set(cx, cy, cz);
      segGroup.rotation.order = 'YXZ';
      segGroup.rotation.y = yaw;
      segGroup.rotation.x = -pitch;

      const deck = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.16, slopeLen)), roadMatNS);
      deck.receiveShadow = true;
      const centerStripe = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.45, slopeLen * 0.72)),
        bridgeCenterLineMat
      );
      centerStripe.rotation.x = -Math.PI / 2;
      centerStripe.position.y = 0.095;
      segGroup.add(deck, centerStripe);
      if (guardrails) {
        [-width * 0.46, width * 0.46].forEach((rxOff) => {
          const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.75, slopeLen)), metalTrimMat);
          rail.position.set(rxOff, 0.44, 0);
          segGroup.add(rail);
        });
      }
      root.add(segGroup);
    }
  };
  addSegmentedMountainRoad(40, -440, 40, -512, 18, 12, true);
  addSegmentedMountainRoad(-28, -440, -28, -512, 18, 12, true);
  addSegmentedMountainRoad(-34, -512, 74, -512, 18, 8, true);

  const summitY = groundHeightAt(35, -512);
  const summitPlaza = new THREE.Mesh(track(new THREE.CylinderGeometry(18, 19, 0.4, 24)), culMat);
  summitPlaza.position.set(35, summitY + 0.05, -512);
  summitPlaza.receiveShadow = true;
  root.add(summitPlaza);

  const cBase = CABLE_CAR_STATIONS.base;
  const cSum = CABLE_CAR_STATIONS.summit;
  const cBaseY = groundHeightAt(cBase.x, cBase.z);
  const cSumY = groundHeightAt(cSum.x, cSum.z);
  const cableMat = track(new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.8, roughness: 0.35 }));
  const cabRedMat = track(new THREE.MeshPhysicalMaterial({ color: '#dc2626', roughness: 0.25, clearcoat: 1.0 }));
  const stationWallMat = track(new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 }));

  [
    { x: cBase.x, y: cBaseY, z: cBase.z, label: 'CABLE CAR BASE' },
    { x: cSum.x, y: cSumY, z: cSum.z, label: 'MT SUVAN SUMMIT' },
  ].forEach((st) => {
    const plat = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.5, 10)), culMat);
    plat.position.set(st.x, st.y + 0.25, st.z);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(11, 0.7, 10.5)), stationWallMat);
    roof.position.set(st.x, st.y + 6.2, st.z);
    [-4.4, 4.4].forEach((px) => {
      const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 6.0, 0.45)), metalTrimMat);
      col.position.set(st.x + px, st.y + 3.0, st.z);
      root.add(col);
    });
    const padRing = new THREE.Mesh(
      track(new THREE.RingGeometry(1.7, 2.4, 20)),
      track(new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.85, side: THREE.DoubleSide }))
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(st.x, st.y + 0.55, st.z);
    const sTex = track(createSignTexture(st.label, '#18181b', '#fef08a', '#dc2626', 4, 46));
    const sPlaq = new THREE.Mesh(
      track(new THREE.PlaneGeometry(8.2, 2.0)),
      track(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.35 }))
    );
    sPlaq.position.set(st.x, st.y + 7.4, st.z + 5.28);
    root.add(plat, roof, padRing, sPlaq);
  });

  [0.33, 0.67].forEach((t) => {
    const px = cBase.x + (cSum.x - cBase.x) * t;
    const pz = cBase.z + (cSum.z - cBase.z) * t;
    const gy = groundHeightAt(px, pz);
    const cy = cBaseY + (cSumY - cBaseY) * t + 5.5;
    const h = Math.max(4, cy - gy);
    const pylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, h, 0.9)), metalTrimMat);
    pylon.position.set(px, gy + h * 0.5, pz);
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.45, 0.6)), metalTrimMat);
    cross.position.set(px, cy, pz);
    root.add(pylon, cross);
  });
  const spanDist = Math.hypot(cSum.x - cBase.x, cSumY - cBaseY, cSum.z - cBase.z);
  const cMidX = (cBase.x + cSum.x) * 0.5;
  const cMidY = (cBaseY + cSumY) * 0.5 + 5.6;
  const cMidZ = (cBase.z + cSum.z) * 0.5;
  const cYaw = Math.atan2(cSum.x - cBase.x, cSum.z - cBase.z);
  const cPitch = Math.atan2(cSumY - cBaseY, Math.hypot(cSum.x - cBase.x, cSum.z - cBase.z));
  [-1.1, 1.1].forEach((offX) => {
    const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, spanDist, 6)), cableMat);
    cable.position.set(cMidX + Math.cos(cYaw) * offX, cMidY, cMidZ - Math.sin(cYaw) * offX);
    cable.rotation.order = 'YXZ';
    cable.rotation.y = cYaw;
    cable.rotation.x = Math.PI / 2 - cPitch;
    root.add(cable);
  });

  const cableCabin = new THREE.Group();
  const hanger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 6)), metalTrimMat);
  hanger.position.y = 2.0;
  const bogie = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.35, 1.2)), cableMat);
  bogie.position.y = 3.1;
  const cabBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.1, 3.2)), cabRedMat);
  cabBody.position.y = 0.0;
  cabBody.castShadow = true;
  const cabWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.66, 1.0, 2.5)), glassLobbyMat);
  cabWin.position.y = 0.25;
  cableCabin.add(hanger, bogie, cabBody, cabWin);
  cableCabin.position.set(cBase.x, cBaseY + 2.5, cBase.z);
  root.add(cableCabin);

  // 3I. ROADSIDE & HIGHWAY ADVERTISING BILLBOARDS
  const billboardPoleMat = track(new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.38 }));
  const addAdvertisingBillboard = (
    cx: number,
    cz: number,
    yaw: number,
    headline: string,
    bgHex: string,
    fgHex: string,
    borderHex: string,
    fontPx = 46
  ) => {
    const gy = groundHeightAt(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, gy, cz);
    g.rotation.y = yaw;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.42, 7.6, 8)), billboardPoleMat);
    pole.position.y = 3.8;
    pole.castShadow = true;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(12.4, 3.6, 0.45)), billboardPoleMat);
    frame.position.y = 8.4;
    frame.castShadow = true;
    const tex = track(createSignTexture(headline, bgHex, fgHex, borderHex, 4, fontPx));
    const faceMat = track(new THREE.MeshStandardMaterial({ map: tex, emissive: borderHex, emissiveIntensity: 0.22, roughness: 0.3 }));
    const faceF = new THREE.Mesh(track(new THREE.PlaneGeometry(11.8, 3.1)), faceMat);
    faceF.position.set(0, 8.4, 0.25);
    const faceB = new THREE.Mesh(track(new THREE.PlaneGeometry(11.8, 3.1)), faceMat);
    faceB.rotation.y = Math.PI;
    faceB.position.set(0, 8.4, -0.25);
    g.add(pole, frame, faceF, faceB);
    root.add(g);
    colliders.push({ minX: cx - 0.7, maxX: cx + 0.7, minZ: cz - 0.7, maxZ: cz + 0.7, maxY: gy + 7 });
  };
  addAdvertisingBillboard(56, 26, Math.PI * 0.25, 'ZEPTO 10 MIN • FASTEST', '#3b0764', '#ffffff', '#ec4899', 48);
  addAdvertisingBillboard(148, 56, -Math.PI * 0.5, 'BLINKIT • EXPRESS COURIER', '#facc15', '#18181b', '#16a34a', 46);
  addAdvertisingBillboard(-56, -26, Math.PI * 0.25, 'TATA SAFARI • SUVAN SPEC', '#0f172a', '#e0f2fe', '#2563eb', 46);
  addAdvertisingBillboard(-26, 108, 0, 'MAHINDRA THAR • 4X4 PEAKS', '#7f1d1d', '#fef2f2', '#ef4444', 46);
  addAdvertisingBillboard(164, 24, -Math.PI * 0.5, 'SUVAN IMAX • NOW PLAYING', '#18181b', '#fde047', '#f59e0b', 48);
  addAdvertisingBillboard(272, 56, Math.PI * 0.5, 'AMAZON • FLIPKART EKART', '#1e3a8a', '#fef08a', '#38bdf8', 46);
  addAdvertisingBillboard(344, -24, 0, 'OIL & DAIRY MILK TANKERS', '#1e293b', '#f8fafc', '#f97316', 44);
  addAdvertisingBillboard(448, -68, -Math.PI * 0.5, 'SUVAN AIR • AT-400 JUMBO', '#0f172a', '#ffffff', '#38bdf8', 46);
  addAdvertisingBillboard(56, -270, Math.PI * 0.25, 'BIGFOOT • CONQUER PEAKS', '#450a0a', '#fef08a', '#ef4444', 46);
  addAdvertisingBillboard(-56, 268, 0, 'JCB 3DX • CITY BUILDERS', '#18181b', '#facc15', '#f59e0b', 48);
  addAdvertisingBillboard(108, 60, -Math.PI * 0.5, 'JIO TRUE 5G • FASTEST FIBER', '#1e3a8a', '#ffffff', '#ef4444', 44);
  addAdvertisingBillboard(268, -28, Math.PI * 0.5, 'AIRTEL XSTREAM • 5G PLUS', '#991b1b', '#ffffff', '#f8fafc', 44);

  // 3J. 5G TELECOM LATTICE TOWERS (JIO & AIRTEL) & SUVAN VIP POOL PARTY HOUSE
  addTelecom5GTower(104, -64, 'JIO TRUE 5G', '#2563eb');
  addTelecom5GTower(426, -64, 'AIRTEL 5G+', '#ef4444');
  addPartyHouse(PARTY_HOUSE_POS.x, PARTY_HOUSE_POS.z, PARTY_HOUSE_POS.name);

  // 3K. EXPANDED CITY DISTRICTS (Bigger Suvan Capital, Venturas, Southport & Northwood Skylines)
  // Suvan Capital South Waterfront Towers (z = 148)
  [
    [-100, 148, 16, 14, 28, 0, false],
    [-64, 148, 15, 14, 34, 2, true],
    [-15, 148, 16, 15, 42, 1, true],
    [16, 148, 15, 14, 32, 3, false],
    [66, 148, 16, 14, 38, 4, true],
    [98, 148, 15, 14, 26, 0, false],
  ].forEach(([tx, tz, tw, td, th, tm, heli]) => {
    addTowerBuilding(tx as number, tz as number, tw as number, td as number, th as number, tm as number, heli as boolean);
  });

  // Venturas City North & South High-Rise Expansion (z = -142 & z = 142)
  [
    [298, -142, 16, 15, 38, 1, true],
    [338, -142, 16, 14, 46, 0, true],
    [384, -142, 15, 15, 34, 4, false],
    [422, -142, 15, 14, 40, 2, true],
    [298, 142, 16, 14, 32, 3, false],
    [338, 142, 15, 15, 42, 1, true],
    [384, 142, 16, 14, 36, 0, false],
    [422, 142, 15, 14, 28, 2, false],
  ].forEach(([tx, tz, tw, td, th, tm, heli]) => {
    addTowerBuilding(tx as number, tz as number, tw as number, td as number, th as number, tm as number, heli as boolean);
  });

  // Southport Harbor Expansion (z = 436) & Northwood Valley Alpine Lodges
  [
    [-96, 436, 16, 14, 24, 3, false],
    [-64, 436, 15, 14, 30, 1, false],
    [0, 436, 16, 14, 26, 2, false],
    [32, 436, 15, 14, 22, 0, false],
    [16, -264, 14, 13, 22, 4, false],
    [66, -264, 14, 13, 26, 2, false],
  ].forEach(([tx, tz, tw, td, th, tm, heli]) => {
    addTowerBuilding(tx as number, tz as number, tw as number, td as number, th as number, tm as number, heli as boolean);
  });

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

  // Pier wooden pilings extending down into lowered ocean seabed
  const pilingGeo = track(new THREE.CylinderGeometry(0.45, 0.5, 5.6, 8));
  for (let px = -148; px >= -222; px -= 12) {
    [-6.2, 6.2].forEach((pz) => {
      const p = new THREE.Mesh(pilingGeo, woodPostMat);
      p.position.set(px, -2.2, 18 + pz);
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

  // 6. STUNT JUMP RAMPS (Cleared from roads)
  const rampSpecs: StuntRamp[] = [];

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

  // 7B. INSTANCED LUSH OAK / BROADLEAF TREES (Parks, Grove, Riverbanks & Southport)
  const oakPositions: Vec2[] = [];
  // Grove Cul-de-Sac & Downtown Plaza Park
  [
    { x: 136, z: 148 },
    { x: 158, z: 146 },
    { x: 174, z: 120 },
    { x: 112, z: 98 },
    { x: 2, z: 2 },
    { x: 28, z: 2 },
    { x: 2, z: 28 },
    { x: 28, z: 28 },
  ].forEach((p) => oakPositions.push(p));
  // Eastport Riverbanks (west & east banks outside bridge)
  for (let z = -220; z <= 220; z += 36) {
    if (Math.abs(z - 40) > 20) {
      oakPositions.push({ x: 168, z }, { x: 271, z: z + 14 });
    }
  }
  // Southport Harbor parks & South Bay riverbanks
  for (let x = -110; x <= 30; x += 35) {
    if (Math.abs(x + 40) > 18) {
      oakPositions.push({ x, z: 164 }, { x, z: 251 });
    }
  }
  for (let z = 275; z <= 415; z += 42) {
    oakPositions.push({ x: -132, z }, { x: 52, z });
  }
  // East Valley Village & Southern Rolling Hills Forest (keep dirt trails clear)
  for (let x = 294; x <= 430; x += 22) {
    for (let z = 148; z <= 390; z += 26) {
      const nearDirt = x >= 290 && x <= 372 && z >= 225 && z <= 316;
      if (!nearDirt && Math.abs(z - 270) > 28 && Math.abs(x - 280) > 16) {
        oakPositions.push({ x: x + ((z * 7) % 9) - 4, z: z + ((x * 5) % 9) - 4 });
      }
    }
  }

  const oakTrunkGeo = track(new THREE.CylinderGeometry(0.28, 0.44, 4.4, 7));
  oakTrunkGeo.translate(0, 2.2, 0);
  const oakCanopy1Geo = track(new THREE.DodecahedronGeometry(2.35, 1));
  oakCanopy1Geo.translate(0, 5.4, 0);
  const oakCanopy2Geo = track(new THREE.DodecahedronGeometry(1.75, 1));
  oakCanopy2Geo.translate(1.1, 6.2, 0.8);
  const oakLeafMat = track(
    new THREE.MeshStandardMaterial({ color: '#3f7d34', roughness: 0.84, metalness: 0.02 })
  );

  const oakTrunkInst = new THREE.InstancedMesh(oakTrunkGeo, trunkMat, oakPositions.length);
  const oakC1Inst = new THREE.InstancedMesh(oakCanopy1Geo, oakLeafMat, oakPositions.length);
  const oakC2Inst = new THREE.InstancedMesh(oakCanopy2Geo, oakLeafMat, oakPositions.length);
  oakTrunkInst.castShadow = true;
  oakC1Inst.castShadow = true;

  const oakTint = new THREE.Color();
  for (let i = 0; i < oakPositions.length; i++) {
    const p = oakPositions[i];
    const gy = groundHeightAt(p.x, p.z);
    const scale = 0.85 + ((i * 29) % 35) / 100;
    dummy.position.set(p.x, gy - 0.1, p.z);
    dummy.rotation.set(0, (i * 2.1) % (Math.PI * 2), 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    oakTrunkInst.setMatrixAt(i, dummy.matrix);
    oakC1Inst.setMatrixAt(i, dummy.matrix);
    oakC2Inst.setMatrixAt(i, dummy.matrix);
    oakTint.setHSL(0.29 + ((i % 7) - 3) * 0.015, 0.46, 0.31 + (i % 4) * 0.03);
    oakC1Inst.setColorAt(i, oakTint);
    oakC2Inst.setColorAt(i, oakTint);
  }
  oakTrunkInst.instanceMatrix.needsUpdate = true;
  oakC1Inst.instanceMatrix.needsUpdate = true;
  oakC2Inst.instanceMatrix.needsUpdate = true;
  if (oakC1Inst.instanceColor) oakC1Inst.instanceColor.needsUpdate = true;
  if (oakC2Inst.instanceColor) oakC2Inst.instanceColor.needsUpdate = true;
  oakTrunkInst.computeBoundingSphere();
  oakC1Inst.computeBoundingSphere();
  oakC2Inst.computeBoundingSphere();
  root.add(oakTrunkInst, oakC1Inst, oakC2Inst);

  // 7C. INSTANCED ALPINE PINE CONIFERS (Northwood Valley, Riverbanks & Vinewood Hills)
  const pinePositions: Vec2[] = [];
  // Northwood Alpine Riverbanks (east & west banks along x = -76)
  for (let z = -445; z <= -155; z += 26) {
    pinePositions.push({ x: -102, z }, { x: -53, z: z + 12 });
  }
  // Northwood Valley perimeter & Mountain Pass canyon shoulders (clear of z = -200 Hill Range Road)
  for (let z = -255; z <= -155; z += 24) {
    if (Math.abs(z + 200) > 18 && Math.hypot(14 - PARTY_HOUSE_POS.x, z - PARTY_HOUSE_POS.z) > 22) {
      pinePositions.push({ x: 14, z });
    }
    if (Math.abs(z + 10 + 200) > 18) {
      pinePositions.push({ x: 66, z: z + 10 });
    }
  }
  for (let x = -30; x <= 120; x += 28) {
    pinePositions.push({ x, z: -454 }, { x: x + 12, z: -268 });
  }
  for (let z = -430; z <= -290; z += 34) {
    pinePositions.push({ x: 134, z });
  }
  // Dense Northwood, Paleto Creek & Himalayan Foothills Pine Forest (keep off-road dirt loop, lakes & mountain roads clear)
  for (let x = -182; x <= 136; x += 22) {
    for (let z = -505; z <= -255; z += 24) {
      const nearNorthwoodRoad =
        x >= -48 &&
        x <= 128 &&
        z >= -448 &&
        z <= -272 &&
        (Math.abs(x + 40) < 16 ||
          Math.abs(x - 40) < 16 ||
          Math.abs(x - 120) < 16 ||
          Math.abs(z + 440) < 16 ||
          Math.abs(z + 360) < 16 ||
          Math.abs(z + 280) < 16);
      const nearMountainRoad =
        z <= -435 &&
        (Math.abs(x - 40) < 16 ||
          Math.abs(x + 28) < 16 ||
          (Math.abs(z + 512) < 18 && x >= -40 && x <= 84));
      const inLake = LAKES.some((lk) => Math.hypot(x - lk.x, z - lk.z) < lk.r + 5);
      const nearPaleto = x <= -106 && z >= -408 && z <= -314;
      const nearRiver = x >= -100 && x <= -52;
      const nearPass = Math.abs(x - 40) < 16 || Math.abs(x - 156) < 14;
      if (!nearNorthwoodRoad && !nearMountainRoad && !inLake && !nearPaleto && !nearRiver && !nearPass) {
        pinePositions.push({ x: x + ((z * 3) % 7) - 3, z: z + ((x * 7) % 7) - 3 });
      }
    }
  }
  // Vinewood Hills Rolling Forest (west & east slopes, keep z = -200 Hill Range Road, lakes & ±120 connectors clear)
  for (let x = -125; x <= 130; x += 26) {
    for (let z = -245; z <= -165; z += 26) {
      const inLake = LAKES.some((lk) => Math.hypot(x - lk.x, z - lk.z) < lk.r + 4);
      if (
        !inLake &&
        Math.abs(x - 40) > 38 &&
        Math.abs(x - 156) > 20 &&
        Math.abs(x + 76) > 22 &&
        Math.abs(z + 200) > 18 &&
        Math.abs(x + 120) > 16 &&
        Math.abs(x - 120) > 16
      ) {
        pinePositions.push({ x, z });
      }
    }
  }

  const pineTrunkGeo = track(new THREE.CylinderGeometry(0.22, 0.36, 4.0, 6));
  pineTrunkGeo.translate(0, 2.0, 0);
  const pineTier1Geo = track(new THREE.ConeGeometry(2.6, 4.2, 7));
  pineTier1Geo.translate(0, 5.2, 0);
  const pineTier2Geo = track(new THREE.ConeGeometry(2.05, 3.6, 7));
  pineTier2Geo.translate(0, 7.3, 0);
  const pineTier3Geo = track(new THREE.ConeGeometry(1.35, 3.0, 7));
  pineTier3Geo.translate(0, 9.2, 0);
  const pineMat = track(
    new THREE.MeshStandardMaterial({ color: '#275937', roughness: 0.86, metalness: 0.02 })
  );

  const pineTrunkInst = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pinePositions.length);
  const pineT1Inst = new THREE.InstancedMesh(pineTier1Geo, pineMat, pinePositions.length);
  const pineT2Inst = new THREE.InstancedMesh(pineTier2Geo, pineMat, pinePositions.length);
  const pineT3Inst = new THREE.InstancedMesh(pineTier3Geo, pineMat, pinePositions.length);
  pineTrunkInst.castShadow = true;
  pineT1Inst.castShadow = true;

  const pineTint = new THREE.Color();
  for (let i = 0; i < pinePositions.length; i++) {
    const p = pinePositions[i];
    const gy = groundHeightAt(p.x, p.z);
    const scale = 0.85 + ((i * 31) % 45) / 100;
    dummy.position.set(p.x, gy - 0.1, p.z);
    dummy.rotation.set(0, (i * 1.3) % (Math.PI * 2), 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    pineTrunkInst.setMatrixAt(i, dummy.matrix);
    pineT1Inst.setMatrixAt(i, dummy.matrix);
    pineT2Inst.setMatrixAt(i, dummy.matrix);
    pineT3Inst.setMatrixAt(i, dummy.matrix);
    pineTint.setHSL(0.36 + ((i % 5) - 2) * 0.015, 0.42, 0.22 + (i % 4) * 0.025);
    pineT1Inst.setColorAt(i, pineTint);
    pineT2Inst.setColorAt(i, pineTint);
    pineT3Inst.setColorAt(i, pineTint);
  }
  pineTrunkInst.instanceMatrix.needsUpdate = true;
  pineT1Inst.instanceMatrix.needsUpdate = true;
  pineT2Inst.instanceMatrix.needsUpdate = true;
  pineT3Inst.instanceMatrix.needsUpdate = true;
  if (pineT1Inst.instanceColor) pineT1Inst.instanceColor.needsUpdate = true;
  if (pineT2Inst.instanceColor) pineT2Inst.instanceColor.needsUpdate = true;
  if (pineT3Inst.instanceColor) pineT3Inst.instanceColor.needsUpdate = true;
  pineTrunkInst.computeBoundingSphere();
  pineT1Inst.computeBoundingSphere();
  pineT2Inst.computeBoundingSphere();
  pineT3Inst.computeBoundingSphere();
  root.add(pineTrunkInst, pineT1Inst, pineT2Inst, pineT3Inst);

  // 7D. HIMALAYAN SNOW-CAPPED MOUNTAINS, ROLLING HILLS & CASCADING WATERFALLS
  const rockMat = track(
    new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.92, metalness: 0.04 })
  );
  const snowMat = track(
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65, metalness: 0.05 })
  );
  const greenHillMat = track(
    new THREE.MeshStandardMaterial({ color: '#4d7c3f', roughness: 0.9, metalness: 0.02 })
  );

  // Towering Himalayan Peaks behind the Mount Suvan Drivable Peaks (z = -542..-568)
  const himalayanPeaks: [number, number, number, number][] = [
    [-165, -545, 58, 92],
    [-108, -542, 52, 84],
    [-76, -536, 42, 64], // Cliff behind Himalayan Glacier Falls
    [-25, -552, 66, 118],
    [45, -564, 72, 132],
    [118, -550, 62, 108],
    [185, -540, 56, 94],
    [221, -502, 44, 68], // Cliff behind Eastport Gorge Falls
    [275, -532, 64, 112],
    [350, -525, 58, 96],
  ];
  himalayanPeaks.forEach(([px, pz, rad, h], idx) => {
    const base = new THREE.Mesh(track(new THREE.ConeGeometry(rad, h, 7)), rockMat);
    base.position.set(px, h * 0.42, pz);
    base.rotation.y = idx * 0.7;
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const snowCap = new THREE.Mesh(track(new THREE.ConeGeometry(rad * 0.48, h * 0.46, 7)), snowMat);
    snowCap.position.set(px, h * 0.69, pz);
    snowCap.rotation.y = idx * 0.7;
    root.add(snowCap);
  });

  // Rolling Green Foothills around East Valley, Paleto Creek & Vinewood
  [
    [-165, -245, 34, 22],
    [-175, -420, 36, 26],
    [385, 290, 42, 24],
    [360, 370, 38, 20],
    [665, -240, 48, 32],
    [670, 145, 48, 32],
  ].forEach(([hx, hz, rad, h]) => {
    const hill = new THREE.Mesh(track(new THREE.ConeGeometry(rad, h, 9)), greenHillMat);
    hill.position.set(hx, h * 0.35, hz);
    hill.receiveShadow = true;
    root.add(hill);
  });

  // Animated Cascading Waterfall Shader (vertical whitewater ribbons + mist)
  const waterfallMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 0.28,
      roughness: 0.18,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  waterfallMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n varying vec2 vWfUv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vWfUv = uv;`);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n uniform float uTime;\n varying vec2 vWfUv;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float stream = sin(vWfUv.x * 28.0 + sin(vWfUv.y * 8.0 + uTime * 3.0)) * 0.5 + 0.5;
         float cascade = sin(vWfUv.y * 34.0 + uTime * 7.5) * 0.5 + 0.5;
         float foam = smoothstep(0.35, 0.95, stream * 0.6 + cascade * 0.5);
         vec3 waterBlue = vec3(0.22, 0.68, 0.86);
         vec3 whiteFoam = vec3(0.94, 0.99, 1.0);
         diffuseColor.rgb = mix(waterBlue, whiteFoam, foam * 0.85);`
      );
  };

  const wfPoolMat = track(
    new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  [
    { x: -76, z: -468, width: 26, height: 42 }, // Himalayan Glacier Falls -> Northwood River
    { x: 221.5, z: -468, width: 34, height: 48 }, // Eastport Gorge Falls -> Eastport River
  ].forEach((wf) => {
    const curtain = new THREE.Mesh(track(new THREE.PlaneGeometry(wf.width, wf.height, 8, 12)), waterfallMat);
    curtain.position.set(wf.x, wf.height * 0.45, wf.z);
    curtain.rotation.x = 0.22;
    root.add(curtain);

    const splash = new THREE.Mesh(track(new THREE.RingGeometry(wf.width * 0.25, wf.width * 0.65, 24)), wfPoolMat);
    splash.rotation.x = -Math.PI / 2;
    splash.position.set(wf.x, WATER_LEVEL_NORTH_RIVER + 0.08, wf.z + 10);
    root.add(splash);
  });

  // 7E. WALK-UP SHOPS & SUVAN DESERT (Cacti, Boulders & Desert Oasis)
  SHOP_SPOTS.forEach((sh) => {
    const sy = groundHeightAt(sh.x, sh.z);
    const kiosk = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.2, 4.2, 5.2)),
      track(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 }))
    );
    kiosk.position.set(sh.x, sy + 2.1, sh.z);
    kiosk.castShadow = true;
    root.add(kiosk);
    const awning = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.6, 0.6, 2.4)),
      track(new THREE.MeshStandardMaterial({ color: sh.color, emissive: sh.color, emissiveIntensity: 0.65 }))
    );
    awning.position.set(sh.x, sy + 3.4, sh.z + 2.2);
    root.add(awning);
    const pad = new THREE.Mesh(
      track(new THREE.RingGeometry(1.3, 2.0, 20)),
      track(new THREE.MeshBasicMaterial({ color: sh.color, transparent: true, opacity: 0.78, side: THREE.DoubleSide }))
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(sh.x, sy + 0.14, sh.z + 3.8);
    root.add(pad);
    colliders.push({ minX: sh.x - 3.1, maxX: sh.x + 3.1, minZ: sh.z - 2.6, maxZ: sh.z + 2.6, maxY: 4.5 });
  });

  // Scenic 3D Freshwater & Desert Oasis Lakes (recessed beds + animated water surface + piers)
  LAKES.forEach((lk) => {
    const lakeWater = new THREE.Mesh(track(new THREE.CircleGeometry(lk.r, 32)), riverMat);
    lakeWater.rotation.x = -Math.PI / 2;
    lakeWater.position.set(lk.x, lk.waterY, lk.z);
    root.add(lakeWater);

    const dockDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.32, 8.2)), woodDeckMat);
    dockDeck.position.set(lk.x, lk.waterY + 0.48, lk.z + lk.r - 1.5);
    dockDeck.receiveShadow = true;
    root.add(dockDeck);
  });

  // Desert Saguaro Cacti around Suvan Oasis Blue Lake (keep lake & roads clear)
  const cactusMat = track(new THREE.MeshStandardMaterial({ color: '#3f6e33', roughness: 0.85 }));
  const cactusTrunkGeo = track(new THREE.CylinderGeometry(0.28, 0.34, 4.2, 7));
  cactusTrunkGeo.translate(0, 2.1, 0);
  const cactusArmGeo = track(new THREE.CylinderGeometry(0.18, 0.2, 1.8, 6));
  cactusArmGeo.translate(0.55, 2.7, 0);
  const cactusSpots: Vec2[] = [];
  for (let x = 360; x <= 520; x += 28) {
    for (let z = 170; z <= 395; z += 32) {
      if (Math.hypot(x - 468, z - 318) > 30) {
        cactusSpots.push({ x: x + ((z * 5) % 11) - 5, z: z + ((x * 3) % 11) - 5 });
      }
    }
  }
  const cInst = new THREE.InstancedMesh(cactusTrunkGeo, cactusMat, cactusSpots.length);
  const cArmInst = new THREE.InstancedMesh(cactusArmGeo, cactusMat, cactusSpots.length);
  cactusSpots.forEach((cp, i) => {
    dummy.position.set(cp.x, groundHeightAt(cp.x, cp.z) - 0.1, cp.z);
    dummy.rotation.set(0, (i * 1.9) % (Math.PI * 2), 0);
    dummy.scale.setScalar(0.85 + (i % 4) * 0.15);
    dummy.updateMatrix();
    cInst.setMatrixAt(i, dummy.matrix);
    cArmInst.setMatrixAt(i, dummy.matrix);
  });
  cInst.instanceMatrix.needsUpdate = true;
  cArmInst.instanceMatrix.needsUpdate = true;
  root.add(cInst, cArmInst);

  // 8. INSTANCED STREETLAMPS ALONG AVENUES
  const lampPositions: Vec2[] = [];
  for (const rx of [...ROAD_X, ...VENTURAS_ROAD_X]) {
    for (let z = -100; z <= 100; z += 40) {
      lampPositions.push({ x: rx + 9.2, z: z + 20 });
    }
  }
  for (const rx of SOUTHPORT_ROAD_X) {
    for (let z = 280; z <= 400; z += 40) {
      lampPositions.push({ x: rx + 9.2, z });
    }
  }
  for (const rx of NORTHWOOD_ROAD_X) {
    for (let z = -420; z <= -300; z += 40) {
      lampPositions.push({ x: rx + 9.2, z });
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

  // 9. 12 HIDDEN SPINNING GOLDEN CASH STASHES ($500 each)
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
    { x: 320, z: -80 }, // Venturas North Casino Plaza
    { x: 400, z: 80 }, // Venturas South Resort Strip
    { x: -80, z: 380 }, // Southport Container Yard
    { x: 0, z: 300 }, // Southport Pier Plaza
    { x: 0, z: -320 }, // Northwood Timber Lodge
    { x: 80, z: -400 }, // Northwood Alpine Ridge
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
  const skyGeo = track(new THREE.SphereGeometry(880, 32, 20));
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
  skyDome.position.x = 120;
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
    destructibleBuildings,
    clubAnimMats,
    ramps,
    sprayZones,
    stashes,
    hydrants,
    pickups,
    constructionSites,
    workerSpots,
    cableCar: {
      cabin: cableCabin,
      startX: cBase.x,
      startY: cBaseY + 2.5,
      startZ: cBase.z,
      endX: cSum.x,
      endY: cSumY + 2.5,
      endZ: cSum.z,
    },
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

