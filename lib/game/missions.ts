import * as THREE from 'three';
import { MissionDefinition } from './types';
import { groundHeightAt } from './world';

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'grove_turf',
    title: 'Grove Street Turf',
    giver: 'Sweet',
    district: 'grove',
    summary: 'Cruise to 4 neighborhood corners and tag Grove territory across East Suvan City.',
    rewardCash: 1500,
    rewardRespect: 120,
    startPos: { x: 128, z: 112 },
    markerColor: 0x22c55e,
    type: 'turf',
    checkpoints: [
      { x: 120, z: 40, label: 'Tag Grove Avenue Corner', radius: 8 },
      { x: 40, z: 40, label: 'Tag Midtown Plaza', radius: 8 },
      { x: 40, z: 120, label: 'Tag Southside Strip', radius: 8 },
      { x: 146, z: 120, label: 'Return to Grove Cul-de-Sac', radius: 9 },
    ],
  },
  {
    id: 'ballas_turf',
    title: 'Midtown Turf Takedown',
    giver: 'Big Smoke',
    district: 'downtown',
    summary:
      'Rival purple-crew enforcers locked down Downtown Plaza. Clear all 5 targets on foot (9mm / SMG) or by car.',
    rewardCash: 3200,
    rewardRespect: 240,
    startPos: { x: 80, z: 32 },
    markerColor: 0xd946ef,
    type: 'combat',
    checkpoints: [
      { x: 18, z: 26, label: 'Eliminate 5 Rival Enforcers at Downtown Plaza', radius: 14 },
    ],
  },
  {
    id: 'sunset_sprint',
    title: 'Sunset Boulevard Sprint',
    giver: 'Cesar',
    district: 'downtown',
    summary: 'Rip through an 8-checkpoint coastal street circuit before the clock hits zero.',
    rewardCash: 2500,
    rewardRespect: 180,
    startPos: { x: 30, z: 24 },
    markerColor: 0xf59e0b,
    timeLimitSec: 95,
    type: 'race',
    checkpoints: [
      { x: 40, z: -40, label: 'Checkpoint 1 · Midtown North', radius: 11 },
      { x: -40, z: -120, label: 'Checkpoint 2 · Vinewood Foothills', radius: 11 },
      { x: -120, z: -120, label: 'Checkpoint 3 · Coastal Overlook', radius: 11 },
      { x: -120, z: -40, label: 'Checkpoint 4 · Santa Playa Blvd', radius: 11 },
      { x: -120, z: 40, label: 'Checkpoint 5 · Beachfront Strip', radius: 11 },
      { x: -40, z: 120, label: 'Checkpoint 6 · South Avenue', radius: 11 },
      { x: 40, z: 120, label: 'Checkpoint 7 · East Connector', radius: 11 },
      { x: 40, z: 40, label: 'Finish Line · Downtown Plaza', radius: 11 },
    ],
  },
  {
    id: 'pier_hotwire',
    title: 'Pier Hotwire',
    giver: 'Ryder',
    district: 'beach',
    summary:
      'Jack the crimson Banshee 900R off Santa Playa Pier, shake the LSPD, and park it at Grove.',
    rewardCash: 3500,
    rewardRespect: 250,
    startPos: { x: -110, z: 24 },
    markerColor: 0xef4444,
    type: 'hotwire',
    checkpoints: [
      { x: -186, z: 18, label: 'Steal the Banshee 900R on Santa Playa Pier', radius: 7 },
      { x: 146, z: 120, label: 'Deliver the Banshee to Grove Cul-de-Sac', radius: 10 },
    ],
  },
  {
    id: 'vinewood_drop',
    title: 'Vinewood Supply Drop',
    giver: 'Truth',
    district: 'hills',
    summary:
      'Collect 5 air-dropped supply crates scattered from Vinewood Hills to Santa Playa before time runs out.',
    rewardCash: 3000,
    rewardRespect: 220,
    startPos: { x: -34, z: -112 },
    markerColor: 0x38bdf8,
    timeLimitSec: 115,
    type: 'crates',
    checkpoints: [
      { x: -10, z: -152, label: 'Collect Crate 1 · Vinewood Ridge', radius: 8.5 },
      { x: 120, z: -120, label: 'Collect Crate 2 · Northeast Boulevard', radius: 8.5 },
      { x: 15, z: 28, label: 'Collect Crate 3 · Downtown Plaza', radius: 8.5 },
      { x: -146, z: -36, label: 'Collect Crate 4 · Lifeguard Beach', radius: 8.5 },
      { x: 96, z: 120, label: 'Collect Crate 5 · Grove Entrance', radius: 8.5 },
    ],
  },
  {
    id: 'heat_wave',
    title: 'Heat Wave Evasion',
    giver: 'Tenpenny',
    district: 'downtown',
    summary:
      'Trigger a 3-star LSPD pursuit, survive 30 seconds on the streets, and reach a Pay ’n’ Spray.',
    rewardCash: 4000,
    rewardRespect: 320,
    startPos: { x: -34, z: 32 },
    markerColor: 0xa855f7,
    type: 'evade',
    checkpoints: [
      { x: -65, z: 16, label: "Reach Pay 'n' Spray to lose the LSPD", radius: 8 },
    ],
  },
  {
    id: 'skyline_chopper',
    title: 'Skyline Chopper Run',
    giver: 'Toreno',
    district: 'beach',
    summary:
      'Board the Maverick Helicopter at Santa Playa Helipad and fly through 5 high-altitude skyline rings.',
    rewardCash: 5000,
    rewardRespect: 400,
    startPos: { x: -136, z: 72 },
    markerColor: 0x14b8a6,
    timeLimitSec: 125,
    type: 'chopper',
    checkpoints: [
      { x: -180, z: 18, y: 24, label: 'Sky Ring 1 · Over Santa Playa Pier', radius: 13 },
      { x: -40, z: -35, y: 38, label: 'Sky Ring 2 · Downtown West Spire', radius: 13 },
      { x: -10, z: -165, y: 42, label: 'Sky Ring 3 · Suvan City Hillside Sign', radius: 14 },
      { x: 40, z: 20, y: 48, label: 'Sky Ring 4 · Twin Towers Skyline', radius: 14 },
      { x: 146, z: 120, y: 24, label: 'Sky Ring 5 · Grove Cul-de-Sac Flyover', radius: 14 },
    ],
  },
  {
    id: 'pacific_heist',
    title: 'The Suvan City Bank Score',
    giver: 'Lester',
    district: 'downtown',
    summary:
      'GTA V Bank Heist! Storm Downtown Pacific Bank, clear 6 Armored Guards, grab the $50,000 Vault Loot, and escape 4-Star LSPD to Vinewood Hills.',
    rewardCash: 50000,
    rewardRespect: 800,
    startPos: { x: -8, z: 32 },
    markerColor: 0x10b981,
    type: 'heist',
    checkpoints: [
      { x: 15, z: 22, label: 'Clear 6 Pacific Bank Armored Guards', radius: 12 },
      { x: -10, z: -138, label: 'Deliver Vault Loot to Vinewood Hills Safehouse', radius: 12 },
    ],
  },
];

export interface BeaconVisual {
  group: THREE.Group;
  ring: THREE.Mesh;
  column: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
}

export function createBeaconVisual(colorHex: number, radius = 3.2, height = 22): BeaconVisual {
  const group = new THREE.Group();

  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.52, radius * 0.68, height, 20, 1, true),
    mat
  );
  column.position.y = height * 0.5;
  group.add(column);

  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.72, radius, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  group.add(ring);

  return { group, ring, column, mat };
}

export function positionBeacon(beacon: BeaconVisual, x: number, z: number): void {
  beacon.group.position.set(x, groundHeightAt(x, z), z);
}

export function createSkyRingVisual(): THREE.Group {
  const group = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.45, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
  );
  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.18, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 })
  );
  group.add(outer, inner);
  return group;
}
