import * as THREE from 'three';
import { createSignTexture } from './textures';
import {
  CharacterVisual,
  createStylizedCharacterVisual,
} from './characters';
import {
  AnimalKind,
  CharacterId,
  CharacterProfile,
  CheatDefinition,
  GirlfriendProfile,
  VehicleKind,
} from './types';

export type { CharacterVisual };

export const GIRLFRIENDS: GirlfriendProfile[] = [
  {
    id: 'riya',
    name: 'Riya Sharma',
    title: 'Sunset Fashion Model',
    district: 'Grove Boulevard',
    perkDesc: '50% Affinity: Sweetheart Gifts (+$2,500) & Free Medkit',
    portrait: '/images/gf-riya.jpg',
    homePos: { x: 138, z: 108 },
    dateSpot: { x: -168, z: 18 },
    dateSpotName: 'Santa Playa Sunset Pier',
    dressHex: 0xdc2626,
    skinHex: 0xd99b72,
    hairHex: 0x1c120d,
    accentHex: 0xf59e0b,
  },
  {
    id: 'camila',
    name: 'Camila Vega',
    title: 'Club Suvan VIP & Racer',
    district: 'Downtown Plaza',
    perkDesc: '50% Affinity: Free Nitro Refill & Instant Respray',
    portrait: '/images/gf-camila.jpg',
    homePos: { x: 20, z: 38 },
    dateSpot: { x: -134, z: -20 },
    dateSpotName: 'Starlight Beach Boardwalk',
    dressHex: 0xd97706,
    skinHex: 0xc98862,
    hairHex: 0x171412,
    accentHex: 0xfbbf24,
  },
  {
    id: 'ananya',
    name: 'Ananya Kapoor',
    title: 'Suvan Hills Actress',
    district: 'Vinewood Terrace',
    perkDesc: '50% Affinity: VIP Police Bailout (Clears Heat)',
    portrait: '/images/gf-ananya.jpg',
    homePos: { x: -16, z: -132 },
    dateSpot: { x: -10, z: -162 },
    dateSpotName: 'Suvan City Hillside Overlook',
    dressHex: 0x059669,
    skinHex: 0xe3b18a,
    hairHex: 0x171412,
    accentHex: 0xf5f5f4,
  },
];

export const PROTAGONISTS: Record<CharacterId, CharacterProfile> = {
  marcus: {
    id: 'marcus',
    name: 'Marcus',
    role: 'Street Wheelman',
    abilityName: 'Driving Focus',
    abilityDesc: 'Slow-motion precision driving & razor-sharp cornering.',
    accentHex: '#22c55e',
    shirtHex: 0x227a46,
    pantsHex: 0x2b3e58,
    skinHex: 0x7c4f35,
    startPos: { x: 136, z: 116 },
    personalVehicle: 'sabre',
    personalColor: 0x1f8a52,
  },
  dante: {
    id: 'dante',
    name: 'Dante',
    role: 'Heist Mastermind',
    abilityName: 'Bullet Time',
    abilityDesc: 'Slow-motion gunplay for pinpoint headshots and takedowns.',
    accentHex: '#38bdf8',
    shirtHex: 0x1e293b,
    pantsHex: 0x0f172a,
    skinHex: 0xd9a074,
    startPos: { x: 26, z: 32 },
    personalVehicle: 'infernus',
    personalColor: 0xf8fafc,
  },
  vince: {
    id: 'vince',
    name: 'Vince',
    role: 'Wildcard Enforcer',
    abilityName: 'Red Mist Rage',
    abilityDesc: 'Double weapon damage & heavy armor resistance.',
    accentHex: '#f97316',
    shirtHex: 0x991b1b,
    pantsHex: 0x44403c,
    skinHex: 0xe6b58f,
    startPos: { x: -130, z: -18 },
    personalVehicle: 'rancher',
    personalColor: 0xb91c1c,
  },
  lucia: {
    id: 'lucia',
    name: 'Lucia',
    role: 'Vice & Desert Runner',
    abilityName: 'Eagle Eye',
    abilityDesc: 'Sharp-shooter slow-mo focus & 1.6x weapon damage.',
    accentHex: '#f43f5e',
    shirtHex: 0xf4f4f5,
    pantsHex: 0x2563eb,
    skinHex: 0xc68b67,
    startPos: { x: 40, z: -24 },
    personalVehicle: 'banshee',
    personalColor: 0xe11d48,
  },
  elena: {
    id: 'elena',
    name: 'Elena',
    role: 'Capital VIP & Courier',
    abilityName: 'Acrobatic Blitz',
    abilityDesc: 'High-agility focus & rapid reload tempo.',
    accentHex: '#a855f7',
    shirtHex: 0xec4899,
    pantsHex: 0x1e293b,
    skinHex: 0xd9a074,
    startPos: { x: 12, z: 22 },
    personalVehicle: 'comet',
    personalColor: 0xa855f7,
  },
};

export interface VehicleVisual {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  paintMat: THREE.MeshPhysicalMaterial;
  brakeLightMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  headlightBeam?: THREE.Mesh;
  frontWheelPivots: THREE.Group[];
  wheelMeshes: THREE.Group[];
  sirenRedMat?: THREE.MeshStandardMaterial;
  sirenBlueMat?: THREE.MeshStandardMaterial;
  mainRotor?: THREE.Group;
  tailRotor?: THREE.Group;
  propeller?: THREE.Group;
  frontArmPivot?: THREE.Group;
  frontBucketPivot?: THREE.Group;
  backhoePivot?: THREE.Group;
  backhoeDipperPivot?: THREE.Group;
  riderSlot?: THREE.Group;
}

export interface VehicleSpec {
  name: string;
  kind: VehicleKind;
  color: number;
  maxSpeed: number;
  accel: number;
  turnRate: number;
  length: number;
  width: number;
  maxHealth: number;
  isHelicopter?: boolean;
  isAirplane?: boolean;
  isBoat?: boolean;
  isRail?: boolean;
  isBike?: boolean;
  isLuxury?: boolean;
  hasHydraulics?: boolean;
  fuelBurnRate: number; // % tank consumed per second at full load (0 for cycle & electric metro)
}

export const CHEAT_CODES: CheatDefinition[] = [
  {
    code: 'HESOYAM',
    aliases: ['HESOYAM', 'MONEY'],
    label: 'Full Health, Armor & +$250,000',
    description: 'Restores health, armor, repairs current car, and adds $250,000 cash.',
  },
  {
    code: 'AEZAKMI',
    aliases: ['AEZAKMI', 'NOCOPS'],
    label: 'Never Wanted Toggle',
    description: 'Instantly clears all wanted stars and toggles police immunity.',
  },
  {
    code: 'UZUMYMW',
    aliases: ['UZUMYMW', 'GUNS', 'WEAPON'],
    label: 'All Weapons + Carbine + RPG + 999 Ammo',
    description: 'Unlocks Carbine Rifle & RPG Launcher with 999 ammo and 25 rockets.',
  },
  {
    code: 'LUXURY',
    aliases: ['LUXURY', 'PDNEJOH', 'SUPERCAR'],
    label: 'Spawn Infernus GT Luxury Supercar',
    description: 'Drops a 150 MPH gold-trimmed Infernus GT hypercar right ahead.',
  },
  {
    code: 'BIKE',
    aliases: ['BIKE', 'NRG500', 'MOTO'],
    label: 'Spawn NRG-500 Superbike',
    description: 'Drops a lean-steering NRG-500 racing motorcycle right ahead.',
  },
  {
    code: 'CHOPPER',
    aliases: ['CHOPPER', 'OHDUDE', 'HELI'],
    label: 'Spawn Maverick Helicopter',
    description: 'Spawns a flyable Maverick chopper nearby.',
  },
  {
    code: 'LOWRIDER',
    aliases: ['LOWRIDER', 'VOODOO'],
    label: 'Spawn Voodoo Hydraulic Lowrider',
    description: 'Spawns a Grove classic hydraulic lowrider.',
  },
  {
    code: 'TRACTOR',
    aliases: ['TRACTOR', 'SWARAJ', 'DESI'],
    label: 'Spawn Swaraj 855 Indian Tractor',
    description: 'Drops an iconic open-canopy Indian tractor with heavy bullbar right ahead.',
  },
  {
    code: 'MAXHEAT',
    aliases: ['MAXHEAT', 'BRINGITON'],
    label: 'Instant 5-Star Police Chaos',
    description: 'Triggers maximum 5-star LSPD pursuit.',
  },
  {
    code: 'CUDA',
    aliases: ['CUDA', 'HEMI', 'PLYMOUTH'],
    label: "Spawn 1971 Plymouth Hemi 'Cuda",
    description: "Drops a full-detail 1971 Plymouth Hemi 'Cuda muscle car right ahead.",
  },
  {
    code: 'FERRARI',
    aliases: ['FERRARI', 'DAYTONA', 'SP3'],
    label: 'Spawn Ferrari Daytona SP3',
    description: 'Drops a compressed 200 MPH Ferrari Daytona SP3 hypercar right ahead.',
  },
  {
    code: 'FIGHTERJET',
    aliases: ['FIGHTERJET', 'JET', 'HYDRA'],
    label: 'Spawn F-22 Suvan Fighter Jet',
    description: 'Drops an armed supersonic Fighter Jet with cannon/missiles right ahead.',
  },
  {
    code: 'TANK',
    aliases: ['TANK', 'RHINO', 'AIWPRTON'],
    label: 'Spawn Rhino Army Battle Tank',
    description: 'Drops an armored Army Battle Tank with explosive main cannon right ahead.',
  },
  {
    code: 'HUMVEE',
    aliases: ['HUMVEE', 'ARMY', 'PATRIOT'],
    label: 'Spawn Army Humvee 4x4',
    description: 'Drops a tactical military Humvee with roof turret right ahead.',
  },
  {
    code: 'AMBULANCE',
    aliases: ['AMBULANCE', 'EMS', 'MEDIC'],
    label: 'Spawn Suvan EMS Ambulance',
    description: 'Drops an emergency paramedic Ambulance right ahead (+45 HP on entry).',
  },
  {
    code: 'ELITA',
    aliases: ['ELITA', 'ARCEE', 'CYBERBIKE', 'ROTF'],
    label: 'Spawn Elita-1 Superbike',
    description: 'Drops the custom magenta Elita-1 racing superbike right ahead.',
  },
  {
    code: 'REDBULL',
    aliases: ['REDBULL', 'KAMAZ', 'DAKAR'],
    label: 'Spawn Red Bull Kamaz Dakar Truck',
    description: 'Drops the Red Bull #500 Kamaz-Master 43509 Dakar rally truck right ahead.',
  },
  {
    code: 'JUMBO',
    aliases: ['JUMBO', 'AT400', 'CONCORDE', 'AIRLINER', 'BIGJET'],
    label: 'Spawn Suvan AT-400 Jumbo Jet',
    description: 'Drops the massive 4-engine widebody Jumbo Jet airliner (highest fuel burn) ahead.',
  },
  {
    code: 'MILKTANK',
    aliases: ['MILKTANK', 'MILKTANKER', 'MILK', 'DAIRY', 'AMUL'],
    label: 'Spawn Dairy Milk Tanker',
    description: 'Drops a pressurized stainless-steel Dairy Milk Tanker truck right ahead.',
  },
  {
    code: 'OILTANK',
    aliases: ['OILTANK', 'OILTANKER', 'OIL', 'FUELTRUCK', 'PETROLTRUCK'],
    label: 'Spawn Oil Fuel Tanker',
    description: 'Drops a heavy-duty Fuel Oil Tanker hauler truck right ahead.',
  },
  {
    code: 'ZEPTO',
    aliases: ['ZEPTO', '10MIN'],
    label: 'Spawn Zepto 10-Min Van',
    description: 'Drops a purple-and-pink Zepto 10-minute rapid delivery van ahead.',
  },
  {
    code: 'BLINKIT',
    aliases: ['BLINKIT'],
    label: 'Spawn Blinkit Courier Van',
    description: 'Drops a yellow-and-black Blinkit 10-minute express courier van ahead.',
  },
  {
    code: 'BIGBASKET',
    aliases: ['BIGBASKET', 'BB', 'GROCERY'],
    label: 'Spawn BigBasket Fresh Truck',
    description: 'Drops a refrigerated green BigBasket grocery delivery truck ahead.',
  },
  {
    code: 'AMAZON',
    aliases: ['AMAZON', 'PRIME', 'COURIER', 'DELIVERY'],
    label: 'Spawn Amazon Prime Courier Van',
    description: 'Drops a Prime high-roof parcel courier van loaded with packages ahead.',
  },
  {
    code: 'FLIPKART',
    aliases: ['FLIPKART', 'EKART', 'PARCEL'],
    label: 'Spawn Flipkart Ekart Truck',
    description: 'Drops a cobalt-and-yellow Flipkart Ekart parcel courier truck ahead.',
  },
  {
    code: 'TATA',
    aliases: ['TATA', 'SAFARI', 'HARRIER', 'NEXON'],
    label: 'Spawn Tata Safari Dark SUV',
    description: 'Drops the showroom-spec Tata Safari Dark flagship SUV right ahead.',
  },
  {
    code: 'MAHINDRA',
    aliases: ['MAHINDRA', 'THAR', 'SCORPIO', 'ROXX'],
    label: 'Spawn Mahindra Thar 4x4',
    description: 'Drops a Napoli Red Mahindra Thar 4x4 off-road SUV right ahead.',
  },
  {
    code: 'JCB',
    aliases: ['JCB', 'EXCAVATOR', 'DIGGER', 'BACKHOE', 'BUILDER'],
    label: 'Spawn JCB 3DX Excavator',
    description: 'Drops a yellow JCB 3DX Backhoe Loader right ahead to perform construction!',
  },
  {
    code: 'MONSTER',
    aliases: ['MONSTER', 'BIGFOOT', 'MT', 'MONSTERTRUCK'],
    label: 'Spawn Bigfoot 4x4 Monster Truck',
    description: 'Drops a lifted 8.8L Bigfoot 4x4 Monster Truck engineered for Mount Suvan!',
  },
  {
    code: 'JIO',
    aliases: ['JIO', 'JIO5G', 'RELIANCE', 'JIOFIBER'],
    label: 'Spawn Jio True 5G Express Van',
    description: 'Drops a Royal Blue Jio True 5G Fiber & Telecom EV van right ahead.',
  },
  {
    code: 'AIRTEL',
    aliases: ['AIRTEL', 'AIRTEL5G', 'XSTREAM', 'BHARTI'],
    label: 'Spawn Airtel 5G Plus Fleet Van',
    description: 'Drops a Red Airtel 5G Plus Xstream telecom service van right ahead.',
  },
  {
    code: 'FIRETRUCK',
    aliases: ['FIRETRUCK', 'FIRE', 'LSFD', 'EXTINGUISHER'],
    label: 'Spawn LSFD Fire Engine + Extinguisher',
    description: 'Drops a Suvan LSFD Fire Engine with roof water cannon & equips your Fire Extinguisher!',
  },
];

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  sabre: {
    name: 'Sabre GT',
    kind: 'sabre',
    color: 0x227a46,
    maxSpeed: 38,
    accel: 23,
    turnRate: 2.35,
    length: 4.5,
    width: 2.05,
    maxHealth: 100,
    fuelBurnRate: 0.13,
  },
  voodoo: {
    name: 'Voodoo Lowrider',
    kind: 'voodoo',
    color: 0x15803d,
    maxSpeed: 33,
    accel: 18,
    turnRate: 2.25,
    length: 4.9,
    width: 2.15,
    maxHealth: 110,
    hasHydraulics: true,
    fuelBurnRate: 0.16,
  },
  banshee: {
    name: 'Banshee 900R',
    kind: 'banshee',
    color: 0xc92a2a,
    maxSpeed: 50,
    accel: 33,
    turnRate: 2.68,
    length: 4.35,
    width: 2.08,
    maxHealth: 90,
    isLuxury: true,
    fuelBurnRate: 0.28,
  },
  infernus: {
    name: 'Infernus GT Luxury',
    kind: 'infernus',
    color: 0xf4f1ea, // Pearl ivory luxury hypercar with gold accents
    maxSpeed: 68,
    accel: 46,
    turnRate: 2.9,
    length: 4.65,
    width: 2.22,
    maxHealth: 135,
    isLuxury: true,
    fuelBurnRate: 0.52,
  },
  comet: {
    name: 'Comet SR Turbo',
    kind: 'comet',
    color: 0xf59e0b, // Sunset gold coastal sports coupe
    maxSpeed: 58,
    accel: 42,
    turnRate: 3.05,
    length: 4.38,
    width: 2.12,
    maxHealth: 115,
    isLuxury: true,
    fuelBurnRate: 0.27,
  },
  kuruma: {
    name: 'Armored Kuruma',
    kind: 'kuruma',
    color: 0x27272a, // Tactical matte gunmetal armored heist sedan
    maxSpeed: 45,
    accel: 27,
    turnRate: 2.55,
    length: 4.62,
    width: 2.14,
    maxHealth: 260,
    fuelBurnRate: 0.18,
  },
  dominator: {
    name: 'Dominator GTX',
    kind: 'dominator',
    color: 0xb91c1c, // Widebody racing crimson muscle car
    maxSpeed: 53,
    accel: 36,
    turnRate: 2.52,
    length: 4.72,
    width: 2.18,
    maxHealth: 145,
    isLuxury: true,
    fuelBurnRate: 0.36,
  },
  tractor: {
    name: 'Swaraj 855 Indian Tractor',
    kind: 'tractor',
    color: 0xdc2626, // Classic Indian Mahindra/Swaraj crimson red
    maxSpeed: 16,
    accel: 11,
    turnRate: 2.2,
    length: 4.1,
    width: 2.24,
    maxHealth: 260,
    fuelBurnRate: 0.17,
  },
  nrg500: {
    name: 'NRG-500 Superbike',
    kind: 'nrg500',
    color: 0xe11d48, // Racing crimson superbike
    maxSpeed: 62,
    accel: 48,
    turnRate: 3.2,
    length: 2.35,
    width: 0.88,
    maxHealth: 75,
    isBike: true,
    isLuxury: true,
    fuelBurnRate: 0.14,
  },
  sanchez: {
    name: 'Sanchez Street Bike',
    kind: 'sanchez',
    color: 0xf59e0b, // Sunset amber dirtbike
    maxSpeed: 41,
    accel: 29,
    turnRate: 3.25,
    length: 2.28,
    width: 0.86,
    maxHealth: 85,
    isBike: true,
    fuelBurnRate: 0.09,
  },
  cruiser: {
    name: 'LSPD Interceptor',
    kind: 'cruiser',
    color: 0x1a1c20,
    maxSpeed: 43,
    accel: 26,
    turnRate: 2.48,
    length: 4.65,
    width: 2.08,
    maxHealth: 120,
    fuelBurnRate: 0.21,
  },
  rancher: {
    name: 'Canyon Rancher',
    kind: 'rancher',
    color: 0xc97b2b,
    maxSpeed: 26,
    accel: 14,
    turnRate: 2.0,
    length: 4.85,
    width: 2.2,
    maxHealth: 145,
    fuelBurnRate: 0.22,
  },
  taxi: {
    name: 'Suvan City Cab',
    kind: 'taxi',
    color: 0xe3a81e,
    maxSpeed: 31,
    accel: 17,
    turnRate: 2.3,
    length: 4.5,
    width: 2.02,
    maxHealth: 100,
    fuelBurnRate: 0.11,
  },
  maverick: {
    name: 'Maverick Chopper',
    kind: 'maverick',
    color: 0x1e3a5f,
    maxSpeed: 46,
    accel: 22,
    turnRate: 2.1,
    length: 6.4,
    width: 2.4,
    maxHealth: 160,
    isHelicopter: true,
    fuelBurnRate: 0.58,
  },
  aeroplane: {
    name: 'Pacific Prop Jet',
    kind: 'aeroplane',
    color: 0xf8fafc,
    maxSpeed: 64,
    accel: 28,
    turnRate: 1.75,
    length: 7.4,
    width: 7.8,
    maxHealth: 170,
    isAirplane: true,
    fuelBurnRate: 0.64,
  },
  ship: {
    name: 'Harbor Cruiser',
    kind: 'ship',
    color: 0x0284c7,
    maxSpeed: 36,
    accel: 18,
    turnRate: 1.8,
    length: 7.2,
    width: 2.6,
    maxHealth: 180,
    isBoat: true,
    fuelBurnRate: 0.32,
  },
  truck: {
    name: 'Hauler Semi Truck',
    kind: 'truck',
    color: 0xb91c1c,
    maxSpeed: 31,
    accel: 14,
    turnRate: 1.65,
    length: 6.8,
    width: 2.45,
    maxHealth: 240,
    fuelBurnRate: 0.34,
  },
  cycle: {
    name: 'BMX Cruiser',
    kind: 'cycle',
    color: 0x22c55e,
    maxSpeed: 21,
    accel: 16,
    turnRate: 3.4,
    length: 1.9,
    width: 0.72,
    maxHealth: 65,
    isBike: true,
    fuelBurnRate: 0,
  },
  train: {
    name: 'Suvan Freight Express',
    kind: 'train',
    color: 0xb45309,
    maxSpeed: 42,
    accel: 16,
    turnRate: 0,
    length: 36,
    width: 3.2,
    maxHealth: 999,
    isRail: true,
    fuelBurnRate: 0.24,
  },
  metro: {
    name: 'Sky Metro Monorail',
    kind: 'metro',
    color: 0x0ea5e9,
    maxSpeed: 48,
    accel: 22,
    turnRate: 0,
    length: 36,
    width: 3.0,
    maxHealth: 999,
    isRail: true,
    fuelBurnRate: 0,
  },
  cuda: {
    name: "1971 Hemi 'Cuda",
    kind: 'cuda',
    color: 0xea580c,
    maxSpeed: 54,
    accel: 31,
    turnRate: 2.55,
    length: 4.8,
    width: 2.05,
    maxHealth: 135,
    isLuxury: true,
    hasHydraulics: true,
    fuelBurnRate: 0.35,
  },
  ferrari: {
    name: 'Ferrari Daytona SP3',
    kind: 'ferrari',
    color: 0xdc2626,
    maxSpeed: 68,
    accel: 38,
    turnRate: 2.75,
    length: 4.7,
    width: 2.05,
    maxHealth: 130,
    isLuxury: true,
    fuelBurnRate: 0.50,
  },
  bus: {
    name: 'Brisbane LightTram Bus',
    kind: 'bus',
    color: 0x0284c7,
    maxSpeed: 32,
    accel: 14,
    turnRate: 1.5,
    length: 11.5,
    width: 2.55,
    maxHealth: 280,
    fuelBurnRate: 0.26,
  },
  aston: {
    name: 'Aston Martin Vantage GTE',
    kind: 'aston',
    color: 0x16a34a,
    maxSpeed: 64,
    accel: 35,
    turnRate: 2.7,
    length: 4.6,
    width: 2.05,
    maxHealth: 135,
    isLuxury: true,
    fuelBurnRate: 0.42,
  },
  c63: {
    name: 'Mercedes C63 LBWorks',
    kind: 'c63',
    color: 0xf8fafc,
    maxSpeed: 58,
    accel: 33,
    turnRate: 2.6,
    length: 4.7,
    width: 2.05,
    maxHealth: 135,
    isLuxury: true,
    fuelBurnRate: 0.38,
  },
  kamaz: {
    name: 'Red Bull Kamaz Dakar Truck',
    kind: 'kamaz',
    color: 0x2563eb,
    maxSpeed: 44,
    accel: 22,
    turnRate: 1.9,
    length: 6.8,
    width: 2.5,
    maxHealth: 260,
    isLuxury: true,
    fuelBurnRate: 0.40,
  },
  hellcat: {
    name: 'Dodge Challenger Hellcat',
    kind: 'hellcat',
    color: 0xdc2626,
    maxSpeed: 60,
    accel: 34,
    turnRate: 2.55,
    length: 4.9,
    width: 2.05,
    maxHealth: 140,
    isLuxury: true,
    hasHydraulics: true,
    fuelBurnRate: 0.46,
  },
  muscle: {
    name: 'Classic Source Coupe',
    kind: 'muscle',
    color: 0xf59e0b,
    maxSpeed: 50,
    accel: 28,
    turnRate: 2.45,
    length: 4.6,
    width: 2.0,
    maxHealth: 130,
    fuelBurnRate: 0.30,
  },
  diablo: {
    name: 'Lamborghini Diablo GT',
    kind: 'diablo',
    color: 0xeab308,
    maxSpeed: 67,
    accel: 37,
    turnRate: 2.7,
    length: 4.5,
    width: 2.05,
    maxHealth: 130,
    isLuxury: true,
    fuelBurnRate: 0.48,
  },
  fighterjet: {
    name: 'F-22 Suvan Fighter Jet',
    kind: 'fighterjet',
    color: 0x475569,
    maxSpeed: 108,
    accel: 48,
    turnRate: 2.3,
    length: 7.4,
    width: 5.2,
    maxHealth: 260,
    isAirplane: true,
    isLuxury: true,
    fuelBurnRate: 1.10,
  },
  tank: {
    name: 'Rhino Battle Tank',
    kind: 'tank',
    color: 0x3f4d34,
    maxSpeed: 28,
    accel: 18,
    turnRate: 1.85,
    length: 6.4,
    width: 3.1,
    maxHealth: 500,
    fuelBurnRate: 0.78,
  },
  humvee: {
    name: 'Army Humvee 4x4',
    kind: 'humvee',
    color: 0x4b5332,
    maxSpeed: 46,
    accel: 28,
    turnRate: 2.45,
    length: 4.8,
    width: 2.25,
    maxHealth: 220,
    fuelBurnRate: 0.44,
  },
  ambulance: {
    name: 'Suvan EMS Ambulance',
    kind: 'ambulance',
    color: 0xf8fafc,
    maxSpeed: 54,
    accel: 32,
    turnRate: 2.55,
    length: 5.5,
    width: 2.25,
    maxHealth: 220,
    fuelBurnRate: 0.20,
  },
  elita: {
    name: 'Elita-1 Superbike',
    kind: 'elita',
    color: 0xe83e8c,
    maxSpeed: 64,
    accel: 42,
    turnRate: 3.35,
    length: 2.35,
    width: 0.9,
    maxHealth: 115,
    isBike: true,
    isLuxury: true,
    fuelBurnRate: 0.15,
  },
  jumbojet: {
    name: 'Suvan AT-400 Jumbo Jet',
    kind: 'jumbojet',
    color: 0xf8fafc,
    maxSpeed: 96,
    accel: 34,
    turnRate: 1.55,
    length: 14.5,
    width: 15.6,
    maxHealth: 420,
    isAirplane: true,
    isLuxury: true,
    fuelBurnRate: 1.85,
  },
  milktanker: {
    name: 'Suvan Dairy Milk Tanker',
    kind: 'milktanker',
    color: 0xf8fafc,
    maxSpeed: 31,
    accel: 14,
    turnRate: 1.65,
    length: 8.6,
    width: 2.55,
    maxHealth: 210,
    fuelBurnRate: 0.42,
  },
  oiltanker: {
    name: 'Bharat Fuel Oil Tanker',
    kind: 'oiltanker',
    color: 0xdc2626,
    maxSpeed: 30,
    accel: 13,
    turnRate: 1.55,
    length: 9.0,
    width: 2.6,
    maxHealth: 240,
    fuelBurnRate: 0.56,
  },
  zepto: {
    name: 'Zepto 10-Min Delivery Van',
    kind: 'zepto',
    color: 0x6d28d9,
    maxSpeed: 42,
    accel: 30,
    turnRate: 2.75,
    length: 4.25,
    width: 1.88,
    maxHealth: 110,
    fuelBurnRate: 0.08,
  },
  blinkit: {
    name: 'Blinkit Express Courier',
    kind: 'blinkit',
    color: 0xfacc15,
    maxSpeed: 43,
    accel: 31,
    turnRate: 2.8,
    length: 4.3,
    width: 1.88,
    maxHealth: 110,
    fuelBurnRate: 0.12,
  },
  bigbasket: {
    name: 'BigBasket Fresh Truck',
    kind: 'bigbasket',
    color: 0x65a30d,
    maxSpeed: 36,
    accel: 22,
    turnRate: 2.1,
    length: 5.4,
    width: 2.15,
    maxHealth: 155,
    fuelBurnRate: 0.24,
  },
  amazon: {
    name: 'Amazon Prime Courier Van',
    kind: 'amazon',
    color: 0x1e3a8a,
    maxSpeed: 39,
    accel: 25,
    turnRate: 2.2,
    length: 5.65,
    width: 2.1,
    maxHealth: 160,
    fuelBurnRate: 0.22,
  },
  flipkart: {
    name: 'Flipkart Ekart Express',
    kind: 'flipkart',
    color: 0x2563eb,
    maxSpeed: 37,
    accel: 23,
    turnRate: 2.05,
    length: 5.8,
    width: 2.2,
    maxHealth: 165,
    fuelBurnRate: 0.26,
  },
  tata: {
    name: 'Tata Safari Dark SUV',
    kind: 'tata',
    color: 0x0f172a,
    maxSpeed: 47,
    accel: 30,
    turnRate: 2.55,
    length: 4.75,
    width: 2.08,
    maxHealth: 175,
    isLuxury: true,
    fuelBurnRate: 0.25,
  },
  mahindra: {
    name: 'Mahindra Thar 4x4 ROXX',
    kind: 'mahindra',
    color: 0xb91c1c,
    maxSpeed: 45,
    accel: 31,
    turnRate: 2.65,
    length: 4.35,
    width: 2.08,
    maxHealth: 195,
    isLuxury: true,
    fuelBurnRate: 0.28,
  },
  jcb: {
    name: 'JCB 3DX Backhoe Excavator',
    kind: 'jcb',
    color: 0xf59e0b,
    maxSpeed: 24,
    accel: 18,
    turnRate: 2.3,
    length: 5.4,
    width: 2.25,
    maxHealth: 260,
    fuelBurnRate: 0.36,
  },
  monstertruck: {
    name: 'Suvan Bigfoot 4x4 Monster Truck',
    kind: 'monstertruck',
    color: 0xe11d48,
    maxSpeed: 44,
    accel: 32,
    turnRate: 2.75,
    length: 4.9,
    width: 2.7,
    maxHealth: 280,
    isLuxury: true,
    fuelBurnRate: 0.44,
  },
  jio: {
    name: 'Jio True 5G Express Van',
    kind: 'jio',
    color: 0x1d4ed8,
    maxSpeed: 42,
    accel: 31,
    turnRate: 2.55,
    length: 4.5,
    width: 2.02,
    maxHealth: 135,
    fuelBurnRate: 0.09,
  },
  airtel: {
    name: 'Airtel 5G Plus Fleet Van',
    kind: 'airtel',
    color: 0xdc2626,
    maxSpeed: 43,
    accel: 32,
    turnRate: 2.6,
    length: 4.5,
    width: 2.02,
    maxHealth: 135,
    fuelBurnRate: 0.14,
  },
  firetruck: {
    name: 'Suvan LSFD Fire Engine',
    kind: 'firetruck',
    color: 0xdc2626,
    maxSpeed: 39,
    accel: 25,
    turnRate: 2.2,
    length: 7.4,
    width: 2.45,
    maxHealth: 260,
    fuelBurnRate: 0.42,
  },
};

const tireGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.34, 16);
tireGeo.rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10);
rimGeo.rotateZ(Math.PI / 2);
const whitewallGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.35, 14);
whitewallGeo.rotateZ(Math.PI / 2);
const hubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.38, 8);
hubGeo.rotateZ(Math.PI / 2);

const bikeTireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16);
bikeTireGeo.rotateZ(Math.PI / 2);
const bikeRimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.24, 10);
bikeRimGeo.rotateZ(Math.PI / 2);

const tireMat = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.9, metalness: 0.05 });
const rimMat = new THREE.MeshStandardMaterial({ color: '#d6dce2', roughness: 0.22, metalness: 0.88 });
const goldRimMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.16, metalness: 0.94 });
const carbonMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.38, metalness: 0.52 });
const whitewallMat = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.65, metalness: 0.05 });
const chromeMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.14, metalness: 0.94 });
const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#222326', roughness: 0.72, metalness: 0.2 });
const glassMat = new THREE.MeshPhysicalMaterial({
  color: '#192633',
  roughness: 0.08,
  metalness: 0.15,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
});
const whiteDoorMat = new THREE.MeshPhysicalMaterial({
  color: '#f4f4f0',
  roughness: 0.34,
  metalness: 0.1,
  clearcoat: 0.8,
});
const beamMat = new THREE.MeshBasicMaterial({
  color: '#fff3c4',
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
  side: THREE.DoubleSide,
});

function createHeadlightBeamMesh(zFront: number, width = 3.4, length = 12): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, length);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, beamMat);
  mesh.position.set(0, 0.14, zFront + length * 0.5);
  mesh.visible = false;
  return mesh;
}

function createMotorcycleVisual(
  kind: 'nrg500' | 'sanchez' | 'elita',
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const spec = VEHICLE_SPECS[kind];
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.2,
    metalness: 0.65,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#fef08a',
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });

  const isSport = kind === 'nrg500' || kind === 'elita';

  // 1. Engine block & tubular steel frame
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.72), darkTrimMat);
  engine.position.set(0, 0.54, 0.02);
  engine.castShadow = true;
  bodyTilt.add(engine);

  // 2. Sculpted fuel tank & racing fairing
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.78), paintMat);
  tank.position.set(0, 0.9, 0.24);
  tank.rotation.x = -0.14;
  tank.castShadow = true;
  bodyTilt.add(tank);

  if (isSport) {
    // Aerodynamic front cowl & tinted windscreen
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.58, 0.62), paintMat);
    fairing.position.set(0, 0.88, 0.76);
    fairing.rotation.x = 0.22;
    fairing.castShadow = true;
    bodyTilt.add(fairing);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.34), glassMat);
    screen.position.set(0, 1.24, 0.74);
    screen.rotation.x = 0.55;
    bodyTilt.add(screen);
  }

  // 3. Padded saddle seat & tapered tail cowl
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.72), carbonMat);
  seat.position.set(0, 0.84, -0.35);
  bodyTilt.add(seat);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.56), paintMat);
  tail.position.set(0, 0.96, -0.78);
  tail.rotation.x = 0.22;
  bodyTilt.add(tail);

  // 4. Twin chrome exhaust mufflers
  const exGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.88, 8);
  exGeo.rotateX(Math.PI / 2 - 0.14);
  [-0.25, 0.25].forEach((ex) => {
    const pipe = new THREE.Mesh(exGeo, chromeMat);
    pipe.position.set(ex, 0.5, -0.55);
    bodyTilt.add(pipe);
  });

  // 5. Front steering fork + handlebars + front wheel pivot
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0.36, 0.88);

  const forkGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.88, 6);
  [-0.14, 0.14].forEach((fx) => {
    const fork = new THREE.Mesh(forkGeo, chromeMat);
    fork.position.set(fx, 0.36, -0.14);
    fork.rotation.x = -0.36;
    frontPivot.add(fork);
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 6), chromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.76, -0.28);
  frontPivot.add(bar);

  const frontWheelSpin = new THREE.Group();
  frontWheelSpin.add(
    new THREE.Mesh(bikeTireGeo, tireMat),
    new THREE.Mesh(bikeRimGeo, isSport ? goldRimMat : rimMat)
  );
  frontPivot.add(frontWheelSpin);
  bodyTilt.add(frontPivot);

  // 6. Rear swingarm & rear wheel
  const rearWheelSpin = new THREE.Group();
  rearWheelSpin.position.set(0, 0.36, -0.82);
  rearWheelSpin.add(
    new THREE.Mesh(bikeTireGeo, tireMat),
    new THREE.Mesh(bikeRimGeo, isSport ? goldRimMat : rimMat)
  );
  bodyTilt.add(rearWheelSpin);

  // 7. Headlight & Tail brake light + Night headlight cone
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), headlightMat);
  hl.position.set(0, 0.96, 1.04);
  bodyTilt.add(hl);

  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.08), brakeLightMat);
  bl.position.set(0, 1.0, -1.06);
  bodyTilt.add(bl);

  const headlightBeam = createHeadlightBeamMesh(1.1, 2.2, 10);
  bodyTilt.add(headlightBeam);

  // 8. Rider slot (Grove protagonist sits here & leans with bike!)
  const riderSlot = new THREE.Group();
  riderSlot.position.set(0, 0.56, -0.22);
  const riderBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.62, 0.28),
    new THREE.MeshStandardMaterial({ color: '#227a46', roughness: 0.75 })
  );
  riderBody.position.set(0, 0.68, 0.06);
  riderBody.rotation.x = 0.35;
  const riderHelmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshPhysicalMaterial({ color: '#18181b', roughness: 0.16, clearcoat: 1.0 })
  );
  riderHelmet.position.set(0, 1.15, 0.22);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.14), glassMat);
  visor.position.set(0, 1.14, 0.36);
  const riderLegGeo = new THREE.BoxGeometry(0.18, 0.56, 0.22);
  const legMat = new THREE.MeshStandardMaterial({ color: '#2b3e58', roughness: 0.85 });
  [-0.24, 0.24].forEach((lx) => {
    const leg = new THREE.Mesh(riderLegGeo, legMat);
    leg.position.set(lx, 0.16, 0.08);
    leg.rotation.x = -0.45;
    riderSlot.add(leg);
  });
  riderSlot.add(riderBody, riderHelmet, visor);
  riderSlot.visible = false;
  bodyTilt.add(riderSlot);

  // 9. Contact Shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 2.85),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    headlightBeam,
    frontWheelPivots: [frontPivot],
    wheelMeshes: [frontWheelSpin, rearWheelSpin],
    riderSlot,
  };
}

function createLuxurySupercarVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const spec = VEHICLE_SPECS.infernus;
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.12,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#e0f2fe',
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#b91c1c',
    emissive: '#ef4444',
    emissiveIntensity: 0.65,
    roughness: 0.15,
  });

  const bodyLen = spec.length;
  const bodyW = spec.width;

  // 1. Wide carbon-fiber aerodynamic splitter & side skirts
  const splitter = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.1, 0.18, bodyLen + 0.16),
    carbonMat
  );
  splitter.position.set(0, 0.36, 0);
  bodyTilt.add(splitter);

  // 2. Low-slung sculpted wedge body hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.5, bodyLen), paintMat);
  hull.position.set(0, 0.68, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyTilt.add(hull);

  // 3. Aggressive sloped front hood wedge (+Z)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.94, 0.26, 1.35), paintMat);
  nose.position.set(0, 0.88, 1.35);
  nose.rotation.x = 0.16;
  bodyTilt.add(nose);

  // 4. Sculpted side air intake vents (carbon + gold accent blade)
  [-bodyW * 0.5 - 0.02, bodyW * 0.5 + 0.02].forEach((sx) => {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.25), carbonMat);
    intake.position.set(sx, 0.72, -0.35);
    bodyTilt.add(intake);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 1.15), goldRimMat);
    blade.position.set(sx, 0.72, -0.35);
    bodyTilt.add(blade);
  });

  // 5. Teardrop panoramic glass cockpit canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.78, 0.46, 1.95), glassMat);
  canopy.position.set(0, 1.12, -0.05);
  canopy.castShadow = true;
  bodyTilt.add(canopy);

  // Center carbon roof spine & engine louvers over mid-rear V10 bay
  const roofSpine = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.56, 0.08, 1.15), paintMat);
  roofSpine.position.set(0, 1.36, -0.1);
  bodyTilt.add(roofSpine);

  const louver = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 1.12), carbonMat);
  louver.position.set(0, 0.98, -1.45);
  bodyTilt.add(louver);

  // 6. Carbon GT Rear Wing + Gold Endplates
  const wing = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 1.02, 0.08, 0.42), carbonMat);
  wing.position.set(0, 1.34, -bodyLen * 0.45);
  bodyTilt.add(wing);
  [-0.68, 0.68].forEach((wx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.26), carbonMat);
    strut.position.set(wx, 1.12, -bodyLen * 0.44);
    bodyTilt.add(strut);
  });
  [-bodyW * 0.51, bodyW * 0.51].forEach((ex) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.46), goldRimMat);
    endplate.position.set(ex, 1.34, -bodyLen * 0.45);
    bodyTilt.add(endplate);
  });

  // 7. Razor LED Headlights & Full-Width LED Tail Light Bar
  [-0.74, 0.74].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.12), headlightMat);
    hl.position.set(lx, 0.78, bodyLen * 0.5 + 0.02);
    bodyTilt.add(hl);
  });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.88, 0.12, 0.08), brakeLightMat);
  tailBar.position.set(0, 0.84, -bodyLen * 0.5 - 0.02);
  bodyTilt.add(tailBar);

  // 8. Quad gold-tipped center exhausts
  const exGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8);
  exGeo.rotateX(Math.PI / 2);
  [-0.24, -0.08, 0.08, 0.24].forEach((ex) => {
    const p = new THREE.Mesh(exGeo, goldRimMat);
    p.position.set(ex, 0.42, -bodyLen * 0.5 - 0.06);
    bodyTilt.add(p);
  });

  const headlightBeam = createHeadlightBeamMesh(bodyLen * 0.5, 3.8, 14);
  bodyTilt.add(headlightBeam);

  // 9. 4 Wide Forged Gold Alloy Wheels
  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  const wheelX = bodyW * 0.5 - 0.06;
  const frontZ = bodyLen * 0.32;
  const rearZ = -bodyLen * 0.31;

  [
    { x: -wheelX, z: frontZ, front: true },
    { x: wheelX, z: frontZ, front: true },
    { x: -wheelX, z: rearZ, front: false },
    { x: wheelX, z: rearZ, front: false },
  ].forEach((wc) => {
    const pivot = new THREE.Group();
    pivot.position.set(wc.x, 0.41, wc.z);
    const spin = new THREE.Group();
    spin.add(
      new THREE.Mesh(tireGeo, tireMat),
      new THREE.Mesh(rimGeo, goldRimMat),
      new THREE.Mesh(hubGeo, carbonMat)
    );
    pivot.add(spin);
    root.add(pivot);
    wheelMeshes.push(spin);
    if (wc.front) frontWheelPivots.push(pivot);
  });

  // 10. Grounded Contact Shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW + 1.2, bodyLen + 1.3),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.54,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    headlightBeam,
    frontWheelPivots,
    wheelMeshes,
  };
}

function createHelicopterVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.maverick.color,
    roughness: 0.26,
    metalness: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.35, metalness: 0.3 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  const skidGeo = new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8);
  skidGeo.rotateX(Math.PI / 2);
  const strutGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.92, 6);
  [-1.08, 1.08].forEach((sx) => {
    const skid = new THREE.Mesh(skidGeo, chromeMat);
    skid.position.set(sx, 0.1, 0.3);
    bodyTilt.add(skid);

    [-0.9, 1.1].forEach((sz) => {
      const strut = new THREE.Mesh(strutGeo, darkTrimMat);
      strut.position.set(sx * 0.85, 0.55, sz);
      strut.rotation.z = sx > 0 ? 0.25 : -0.25;
      bodyTilt.add(strut);
    });
  });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.48, 3.6), paintMat);
  cabin.position.set(0, 1.65, 0.45);
  cabin.castShadow = true;
  bodyTilt.add(cabin);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 3.65), stripeMat);
  stripe.position.set(0, 1.45, 0.45);
  bodyTilt.add(stripe);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.24, 1.4), glassMat);
  nose.position.set(0, 1.62, 2.45);
  bodyTilt.add(nose);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.72, 2.1), glassMat);
  sideWin.position.set(0, 1.9, 0.9);
  bodyTilt.add(sideWin);

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), headlightMat);
  lamp.position.set(0, 1.05, 3.12);
  bodyTilt.add(lamp);

  const turbine = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 2.1), darkTrimMat);
  turbine.position.set(0, 2.6, 0.1);
  bodyTilt.add(turbine);

  const boomGeo = new THREE.CylinderGeometry(0.18, 0.42, 4.4, 8);
  boomGeo.rotateX(Math.PI / 2);
  const boom = new THREE.Mesh(boomGeo, paintMat);
  boom.position.set(0, 1.92, -3.2);
  boom.castShadow = true;
  bodyTilt.add(boom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 0.72), paintMat);
  tailFin.position.set(0, 2.35, -5.25);
  tailFin.rotation.x = -0.22;
  bodyTilt.add(tailFin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.46), stripeMat);
  hStab.position.set(0, 1.95, -4.1);
  bodyTilt.add(hStab);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.12, 0.3);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 8), chromeMat);
  mast.position.y = -0.18;
  mainRotor.add(mast);

  const bladeGeo = new THREE.BoxGeometry(8.2, 0.06, 0.34);
  const blade1 = new THREE.Mesh(bladeGeo, darkTrimMat);
  const blade2 = new THREE.Mesh(bladeGeo, darkTrimMat);
  blade2.rotation.y = Math.PI / 2;
  const tip1 = new THREE.Mesh(new THREE.BoxGeometry(8.35, 0.07, 0.16), stripeMat);
  mainRotor.add(blade1, blade2, tip1);
  bodyTilt.add(mainRotor);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.22, 2.55, -5.28);
  const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 0.14), stripeMat);
  tailRotor.add(tBlade);
  bodyTilt.add(tailRotor);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 7.6),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes: [],
    mainRotor,
    tailRotor,
  };
}

function createIndianTractorVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? 0xdc2626,
    roughness: 0.34,
    metalness: 0.42,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.65,
    metalness: 0.45,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#facc15', // Classic bright saffron-yellow Indian tractor canopy!
    roughness: 0.72,
    metalness: 0.05,
  });
  const rimYellowMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    roughness: 0.32,
    metalness: 0.6,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const amberLampMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#f59e0b',
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });

  // Heavy lower engine block & iron transmission spine
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 3.25), chassisMat);
  spine.position.set(0, 0.82, 0.05);
  spine.castShadow = true;
  bodyTilt.add(spine);

  // Iconic sculpted Indian tractor narrow hood/bonnet
  const bonnet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.74, 2.05), paintMat);
  bonnet.position.set(0, 1.44, 0.76);
  bonnet.castShadow = true;
  bodyTilt.add(bonnet);

  // Rounded front radiator nose & chrome louvers
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.82, 0.22), darkTrimMat);
  nose.position.set(0, 1.42, 1.82);
  bodyTilt.add(nose);
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.06), chromeMat);
    slat.position.set(0, 1.18 + i * 0.16, 1.94);
    bodyTilt.add(slat);
  }

  // Heavy Desi steel front bullbar bumper (classic Punjab/Haryana modified tractor guard!)
  const bullbarMain = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.22), darkTrimMat);
  bullbarMain.position.set(0, 0.82, 2.12);
  bullbarMain.castShadow = true;
  bodyTilt.add(bullbarMain);
  const bullbarTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.12), chromeMat);
  bullbarTop.position.set(0, 1.32, 2.1);
  bodyTilt.add(bullbarTop);
  [-0.68, 0.68].forEach((bx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.64, 0.14), chromeMat);
    post.position.set(bx, 1.06, 2.1);
    bodyTilt.add(post);
  });

  // Side-mounted round chrome headlights on stalks
  const hlGeo = new THREE.CylinderGeometry(0.15, 0.14, 0.18, 12);
  hlGeo.rotateX(Math.PI / 2);
  [-0.68, 0.68].forEach((lx) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), chromeMat);
    stalk.position.set(lx * 0.82, 1.32, 1.62);
    bodyTilt.add(stalk);

    const lampHousing = new THREE.Mesh(hlGeo, chromeMat);
    lampHousing.position.set(lx, 1.32, 1.66);
    bodyTilt.add(lampHousing);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 12), headlightMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(lx, 1.32, 1.75);
    bodyTilt.add(lens);
  });

  // Tall vertical chrome exhaust silencer pipe with angled top flap
  const silencerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.82, 10), chromeMat);
  silencerBase.position.set(0.58, 1.92, 0.96);
  silencerBase.castShadow = true;
  bodyTilt.add(silencerBase);
  const silencerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.72, 10), chromeMat);
  silencerTip.position.set(0.58, 2.55, 0.96);
  bodyTilt.add(silencerTip);

  // Air intake pre-cleaner stack on the left side of the hood
  const airStack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.54, 8), darkTrimMat);
  airStack.position.set(-0.56, 1.98, 1.18);
  const airCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), chromeMat);
  airCap.position.set(-0.56, 2.28, 1.18);
  bodyTilt.add(airStack, airCap);

  // Wide rear fenders / mudguards with seating rails & lamps
  [-0.95, 0.95].forEach((fx) => {
    const fenderTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 1.48), paintMat);
    fenderTop.position.set(fx, 1.82, -1.04);
    fenderTop.castShadow = true;
    bodyTilt.add(fenderTop);

    const fenderFront = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.12), paintMat);
    fenderFront.position.set(fx, 1.56, -0.32);
    fenderFront.rotation.x = 0.25;
    bodyTilt.add(fenderFront);

    // Chrome passenger grab rail on mudguard
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.18), chromeMat);
    rail.position.set(fx, 2.02, -1.04);
    bodyTilt.add(rail);

    // Rear tail & amber turn lamps
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), brakeLightMat);
    tail.position.set(fx, 1.72, -1.78);
    bodyTilt.add(tail);

    const amber = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), amberLampMat);
    amber.position.set(fx, 1.9, -0.34);
    bodyTilt.add(amber);
  });

  // Open operator deck, high spring seat & angled steering wheel
  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.58), darkTrimMat);
  seatCushion.position.set(0, 1.54, -1.05);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.12), darkTrimMat);
  seatBack.position.set(0, 1.78, -1.32);
  bodyTilt.add(seatCushion, seatBack);

  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 8), darkTrimMat);
  steerCol.rotation.x = -0.45;
  steerCol.position.set(0, 1.84, -0.38);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 16), darkTrimMat);
  steerWheel.rotation.x = Math.PI * 0.36;
  steerWheel.position.set(0, 2.12, -0.52);
  bodyTilt.add(steerCol, steerWheel);

  // Classic 4-post open-air Indian Tractor Sun Canopy Roof!
  const postGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.25, 6);
  [
    [-0.82, -0.48],
    [0.82, -0.48],
    [-0.82, -1.56],
    [0.82, -1.56],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, chromeMat);
    post.position.set(px, 2.42, pz);
    bodyTilt.add(post);
  });
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 1.62), canopyMat);
  canopyRoof.position.set(0, 3.04, -0.96);
  canopyRoof.castShadow = true;
  bodyTilt.add(canopyRoof);
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 1.66), paintMat);
  canopyTrim.position.set(0, 2.98, -0.96);
  bodyTilt.add(canopyTrim);

  // Visible tractor driver inside open cab (shown when driven!)
  const riderSlot = new THREE.Group();
  const driverTorso = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.56, 0.3),
    new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.7 })
  );
  driverTorso.position.set(0, 1.94, -1.04);
  const driverHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#9b6645', roughness: 0.65 })
  );
  driverHead.position.set(0, 2.38, -1.02);
  const turban = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.6 })
  );
  turban.scale.set(1.06, 0.88, 1.12);
  turban.position.set(0, 2.48, -1.02);
  riderSlot.add(driverTorso, driverHead, turban);
  riderSlot.visible = false;
  bodyTilt.add(riderSlot);

  const headlightBeam = createHeadlightBeamMesh(1.9, 3.6, 12);
  bodyTilt.add(headlightBeam);

  // Front steered axle & smaller ribbed front tractor wheels
  const frontAxle = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.16), chassisMat);
  frontAxle.position.set(0, 0.48, 1.48);
  root.add(frontAxle);

  const frontTireGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.24, 16);
  frontTireGeo.rotateZ(Math.PI / 2);
  const frontRimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.26, 10);
  frontRimGeo.rotateZ(Math.PI / 2);

  // Oversized rear agricultural lug wheels (signature Indian tractor silhouette!)
  const rearTireGeo = new THREE.CylinderGeometry(0.86, 0.86, 0.48, 18);
  rearTireGeo.rotateZ(Math.PI / 2);
  const rearRimGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.51, 12);
  rearRimGeo.rotateZ(Math.PI / 2);
  const rearHubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.56, 8);
  rearHubGeo.rotateZ(Math.PI / 2);
  const lugGeo = new THREE.BoxGeometry(0.5, 0.1, 0.14);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];

  // Front pair
  [-0.88, 0.88].forEach((wx) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.46, 1.48);
    const spin = new THREE.Group();
    const tire = new THREE.Mesh(frontTireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(frontRimGeo, rimYellowMat);
    spin.add(tire, rim);
    pivot.add(spin);
    root.add(pivot);
    frontWheelPivots.push(pivot);
    wheelMeshes.push(spin);
  });

  // Huge rear agricultural lug wheels
  [-0.96, 0.96].forEach((wx) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.86, -1.06);
    const spin = new THREE.Group();
    const tire = new THREE.Mesh(rearTireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rearRimGeo, rimYellowMat);
    const hub = new THREE.Mesh(rearHubGeo, paintMat);
    spin.add(tire, rim, hub);
    // 10 chunky mud-grip lugs around each rear tire!
    for (let li = 0; li < 10; li++) {
      const a = (li / 10) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, tireMat);
      lug.position.set(0, Math.sin(a) * 0.86, Math.cos(a) * 0.86);
      lug.rotation.x = -a;
      spin.add(lug);
    }
    pivot.add(spin);
    root.add(pivot);
    wheelMeshes.push(spin);
  });

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 5.2),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.05;
  root.add(shadowPlane);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    headlightBeam,
    frontWheelPivots,
    wheelMeshes,
    riderSlot,
  };
}

export function createVehicleVisual(
  kind: VehicleKind,
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  if (kind === 'maverick') {
    return createHelicopterVisual(customColor, contactShadowTex);
  }
  if (kind === 'aeroplane') {
    return createAirplaneVisual(customColor, contactShadowTex);
  }
  if (kind === 'fighterjet') {
    return createFighterJetVisual(customColor, contactShadowTex);
  }
  if (kind === 'jumbojet') {
    return createJumboJetVisual(customColor, contactShadowTex);
  }
  if (kind === 'tank') {
    return createTankVisual(customColor, contactShadowTex);
  }
  if (kind === 'humvee') {
    return createHumveeVisual(customColor, contactShadowTex);
  }
  if (kind === 'ambulance') {
    return createAmbulanceVisual(customColor, contactShadowTex);
  }
  if (kind === 'firetruck') {
    return createFireTruckVisual(customColor, contactShadowTex);
  }
  if (kind === 'ship') {
    return createShipVisual(customColor, contactShadowTex);
  }
  if (kind === 'truck') {
    return createTruckVisual(customColor, contactShadowTex);
  }
  if (kind === 'milktanker' || kind === 'oiltanker') {
    return createTankerTruckVisual(kind === 'oiltanker', customColor, contactShadowTex);
  }
  if (
    kind === 'zepto' ||
    kind === 'blinkit' ||
    kind === 'bigbasket' ||
    kind === 'amazon' ||
    kind === 'flipkart' ||
    kind === 'jio' ||
    kind === 'airtel'
  ) {
    return createDeliveryCourierVisual(kind, customColor, contactShadowTex);
  }
  if (kind === 'tata' || kind === 'mahindra') {
    return createIndianSuvVisual(kind, customColor, contactShadowTex);
  }
  if (kind === 'jcb') {
    return createJcbVisual(customColor, contactShadowTex);
  }
  if (kind === 'monstertruck') {
    return createMonsterTruckVisual(customColor, contactShadowTex);
  }
  if (kind === 'cycle') {
    return createCycleVisual(customColor, contactShadowTex);
  }
  if (kind === 'train' || kind === 'metro') {
    return createRailVehicleVisual(kind === 'metro');
  }
  if (kind === 'nrg500' || kind === 'sanchez' || kind === 'elita') {
    return createMotorcycleVisual(kind, customColor, contactShadowTex);
  }
  if (kind === 'infernus') {
    return createLuxurySupercarVisual(customColor, contactShadowTex);
  }
  if (kind === 'tractor') {
    return createIndianTractorVisual(customColor, contactShadowTex);
  }

  const spec = VEHICLE_SPECS[kind];
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.26,
    metalness: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  const isTruck = kind === 'rancher';
  const isSports = kind === 'banshee' || kind === 'comet';
  const isComet = kind === 'comet';
  const isKuruma = kind === 'kuruma';
  const isDominator = kind === 'dominator';
  const isPolice = kind === 'cruiser';
  const isTaxi = kind === 'taxi';
  const isLowrider = kind === 'voodoo';

  if (isKuruma) {
    paintMat.roughness = 0.56;
    paintMat.metalness = 0.48;
    paintMat.clearcoat = 0.35;
  }

  const bodyLen = spec.length;
  const bodyW = spec.width;

  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.06, 0.34, bodyLen - 0.18),
    isLowrider ? chromeMat : darkTrimMat
  );
  skirt.position.set(0, 0.44, 0);
  bodyTilt.add(skirt);

  const hullH = isTruck ? 0.78 : isSports || isLowrider ? 0.56 : 0.66;
  const hull = new THREE.Mesh(new THREE.BoxGeometry(bodyW, hullH, bodyLen), paintMat);
  hull.position.set(0, 0.58 + hullH * 0.5, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyTilt.add(hull);

  if (isLowrider) {
    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.05, 0.1, bodyLen * 0.94),
      goldRimMat
    );
    goldTrim.position.set(0, 0.86, 0);
    bodyTilt.add(goldTrim);
  }

  if (isPolice) {
    const doorBand = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.03, hullH * 0.96, bodyLen * 0.44),
      whiteDoorMat
    );
    doorBand.position.set(0, 0.58 + hullH * 0.5, -0.05);
    bodyTilt.add(doorBand);
  }

  const cabLen = isTruck ? 1.75 : isSports ? 1.85 : isLowrider ? 2.0 : 2.15;
  const cabH = isTruck ? 0.76 : isSports || isLowrider ? 0.52 : 0.62;
  const cabZ = isTruck ? 0.55 : -0.22;
  const cabW = bodyW * 0.84;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabH, cabLen),
    isPolice || isLowrider ? whiteDoorMat : paintMat
  );
  cabin.position.set(0, 0.58 + hullH + cabH * 0.46, cabZ);
  cabin.castShadow = true;
  bodyTilt.add(cabin);

  const glassWrap = new THREE.Mesh(
    new THREE.BoxGeometry(cabW + 0.04, cabH * 0.72, cabLen * 0.86),
    glassMat
  );
  glassWrap.position.set(0, 0.58 + hullH + cabH * 0.45, cabZ);
  bodyTilt.add(glassWrap);

  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.9, cabH * 0.72, cabLen + 0.05),
    glassMat
  );
  frontGlass.position.set(0, 0.58 + hullH + cabH * 0.45, cabZ);
  bodyTilt.add(frontGlass);

  if (isTruck) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.84, 0.25, 1.85), darkTrimMat);
    bed.position.set(0, 0.58 + hullH + 0.02, -1.28);
    bodyTilt.add(bed);
  }

  const bumperGeo = new THREE.BoxGeometry(bodyW + 0.08, 0.22, 0.22);
  const frontBumper = new THREE.Mesh(bumperGeo, chromeMat);
  frontBumper.position.set(0, 0.48, bodyLen * 0.5 + 0.05);
  bodyTilt.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, chromeMat);
  rearBumper.position.set(0, 0.48, -bodyLen * 0.5 - 0.05);
  bodyTilt.add(rearBumper);

  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW * 0.54, 0.26, 0.08),
    isLowrider ? chromeMat : darkTrimMat
  );
  grille.position.set(0, 0.78, bodyLen * 0.5 + 0.02);
  bodyTilt.add(grille);

  const lightGeo = new THREE.BoxGeometry(0.42, 0.2, 0.08);
  [-bodyW * 0.34, bodyW * 0.34].forEach((lx) => {
    const hl = new THREE.Mesh(lightGeo, headlightMat);
    hl.position.set(lx, 0.84, bodyLen * 0.5 + 0.02);
    bodyTilt.add(hl);

    const bl = new THREE.Mesh(lightGeo, brakeLightMat);
    bl.position.set(lx, 0.86, -bodyLen * 0.5 - 0.02);
    bodyTilt.add(bl);
  });

  const headlightBeam = createHeadlightBeamMesh(bodyLen * 0.5, 3.2, 11);
  bodyTilt.add(headlightBeam);

  const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8);
  exhaustGeo.rotateX(Math.PI / 2);
  [-0.56, 0.56].forEach((ex) => {
    const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
    pipe.position.set(ex, 0.36, -bodyLen * 0.5 - 0.08);
    bodyTilt.add(pipe);
  });

  if (kind === 'sabre') {
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 1.1), darkTrimMat);
    scoop.position.set(0, 0.58 + hullH + 0.06, 1.15);
    bodyTilt.add(scoop);
  }

  // Comet SR Turbo: Frog-eye round headlights, sloped fastback louvers & tall GT carbon wing
  if (isComet) {
    const roundLampGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12);
    roundLampGeo.rotateX(Math.PI / 2);
    [-bodyW * 0.35, bodyW * 0.35].forEach((lx) => {
      const pod = new THREE.Mesh(roundLampGeo, headlightMat);
      pod.position.set(lx, 0.96, bodyLen * 0.45);
      bodyTilt.add(pod);
    });
    const rearSlope = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.92, 0.3, 0.95), paintMat);
    rearSlope.rotation.x = 0.42;
    rearSlope.position.set(0, 0.58 + hullH + 0.24, -1.35);
    bodyTilt.add(rearSlope);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.92, 0.24, 0.26), carbonMat);
    diffuser.position.set(0, 0.46, -bodyLen * 0.49);
    bodyTilt.add(diffuser);
  }

  // Armored Kuruma: Heavy steel ram bullbar, slatted armor plates on all windows & roof rally scoop
  if (isKuruma) {
    const ramBar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.94, 0.44, 0.24), carbonMat);
    ramBar.position.set(0, 0.66, bodyLen * 0.5 + 0.16);
    bodyTilt.add(ramBar);
    [-0.52, 0.52].forEach((rx) => {
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.22), darkTrimMat);
      upright.position.set(rx, 0.72, bodyLen * 0.5 + 0.18);
      bodyTilt.add(upright);
    });

    // Armored window armor shields (narrow tactical vision slit left open!)
    const sideShieldTop = new THREE.Mesh(
      new THREE.BoxGeometry(cabW + 0.08, cabH * 0.32, cabLen * 0.88),
      paintMat
    );
    sideShieldTop.position.set(0, 0.58 + hullH + cabH * 0.68, cabZ);
    bodyTilt.add(sideShieldTop);

    const windshieldArmor = new THREE.Mesh(
      new THREE.BoxGeometry(cabW * 0.92, cabH * 0.34, cabLen + 0.09),
      paintMat
    );
    windshieldArmor.position.set(0, 0.58 + hullH + cabH * 0.66, cabZ);
    bodyTilt.add(windshieldArmor);

    const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.55), carbonMat);
    roofScoop.position.set(0, 0.58 + hullH + cabH + 0.04, cabZ + 0.35);
    bodyTilt.add(roofScoop);

    const rallyWing = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.96, 0.1, 0.38), carbonMat);
    rallyWing.position.set(0, 0.58 + hullH + 0.36, -bodyLen * 0.44);
    bodyTilt.add(rallyWing);
    [-0.78, 0.78].forEach((sx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.36), paintMat);
      fin.position.set(sx, 0.58 + hullH + 0.2, -bodyLen * 0.44);
      bodyTilt.add(fin);
    });
  }

  // Dominator GTX Muscle: Twin white racing stripes, supercharger blower scoop & wide chin splitter
  if (isDominator) {
    const stripeMat = whiteDoorMat;
    [-0.24, 0.24].forEach((sx) => {
      const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, bodyLen * 0.98), stripeMat);
      hoodStripe.position.set(sx, 0.58 + hullH + 0.015, 0);
      bodyTilt.add(hoodStripe);

      const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, cabLen * 0.96), stripeMat);
      roofStripe.position.set(sx, 0.58 + hullH + cabH * 0.96, cabZ);
      bodyTilt.add(roofStripe);
    });

    // Chrome V8 supercharger intake rising out of the hood
    const blowerBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.88), chromeMat);
    blowerBase.position.set(0, 0.58 + hullH + 0.14, 1.05);
    bodyTilt.add(blowerBase);
    const blowerIntake = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.3), darkTrimMat);
    blowerIntake.position.set(0, 0.58 + hullH + 0.25, 1.38);
    bodyTilt.add(blowerIntake);

    const chinSplitter = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.14, 0.12, 0.36), carbonMat);
    chinSplitter.position.set(0, 0.34, bodyLen * 0.5 + 0.08);
    bodyTilt.add(chinSplitter);

    const ducktail = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.96, 0.18, 0.24), carbonMat);
    ducktail.rotation.x = -0.35;
    ducktail.position.set(0, 0.58 + hullH + 0.08, -bodyLen * 0.46);
    bodyTilt.add(ducktail);
  }

  if (isSports) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW * 0.96, 0.09, 0.4),
      isComet ? carbonMat : paintMat
    );
    wing.position.set(0, 0.58 + hullH + (isComet ? 0.44 : 0.34), -bodyLen * 0.44);
    bodyTilt.add(wing);
    [-0.62, 0.62].forEach((sx) => {
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, isComet ? 0.42 : 0.32, 0.24),
        darkTrimMat
      );
      strut.position.set(sx, 0.58 + hullH + (isComet ? 0.21 : 0.16), -bodyLen * 0.44);
      bodyTilt.add(strut);
    });
  }

  let sirenRedMat: THREE.MeshStandardMaterial | undefined;
  let sirenBlueMat: THREE.MeshStandardMaterial | undefined;
  if (isPolice) {
    const barY = 0.58 + hullH + cabH + 0.08;
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 0.32), darkTrimMat);
    barBase.position.set(0, barY - 0.03, cabZ);
    bodyTilt.add(barBase);

    sirenRedMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ff1e1e',
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    sirenBlueMat = new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      emissive: '#2563eb',
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });

    const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.26), sirenRedMat);
    redLamp.position.set(-0.34, barY + 0.06, cabZ);
    bodyTilt.add(redLamp);

    const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.26), sirenBlueMat);
    blueLamp.position.set(0.34, barY + 0.06, cabZ);
    bodyTilt.add(blueLamp);
  }

  if (isTaxi) {
    const signY = 0.58 + hullH + cabH + 0.14;
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.24, 0.3),
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.65,
        roughness: 0.3,
      })
    );
    taxiSign.position.set(0, signY, cabZ);
    bodyTilt.add(taxiSign);
  }

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  const wheelX = bodyW * 0.5 - 0.06;
  const frontZ = bodyLen * 0.31;
  const rearZ = -bodyLen * 0.31;

  [
    { x: -wheelX, z: frontZ, front: true },
    { x: wheelX, z: frontZ, front: true },
    { x: -wheelX, z: rearZ, front: false },
    { x: wheelX, z: rearZ, front: false },
  ].forEach((wc) => {
    const pivot = new THREE.Group();
    pivot.position.set(wc.x, 0.41, wc.z);

    const wheelSpin = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, isLowrider ? goldRimMat : rimMat);
    const hub = new THREE.Mesh(hubGeo, darkTrimMat);
    wheelSpin.add(tire, rim, hub);
    if (isLowrider) {
      wheelSpin.add(new THREE.Mesh(whitewallGeo, whitewallMat));
    }
    pivot.add(wheelSpin);
    root.add(pivot);

    wheelMeshes.push(wheelSpin);
    if (wc.front) frontWheelPivots.push(pivot);
  });

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW + 1.1, bodyLen + 1.2),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.05;
  root.add(shadowPlane);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    headlightBeam,
    frontWheelPivots,
    wheelMeshes,
    sirenRedMat,
    sirenBlueMat,
  };
}

export function createCharacterVisual(
  shirtColor: number,
  pantsColor: number,
  skinColor: number,
  contactShadowTex: THREE.Texture,
  isPlayer = false,
  isEnemy = false
): CharacterVisual {
  return createStylizedCharacterVisual({
    shirtColor,
    pantsColor,
    skinColor,
    contactShadowTex,
    archetype: isPlayer ? 'protagonist' : isEnemy ? 'enemy' : 'man_coastal',
    isPlayer,
    isEnemy,
  });
}

export function createWaypointArrowVisual(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.4,
  });

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.15, 4), mat);
  head.rotation.x = Math.PI / 2;
  head.position.z = 0.55;

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.95), mat);
  shaft.position.z = -0.35;

  group.add(head, shaft);
  return group;
}

function createAirplaneVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.aeroplane.color,
    roughness: 0.22,
    metalness: 0.55,
    clearcoat: 1.0,
  });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.85,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.35,
  });

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 6.2), paintMat);
  fuselage.position.set(0, 1.25, 0);
  fuselage.castShadow = true;
  bodyTilt.add(fuselage);

  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 1.35, 10), stripeMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.22, 3.65);
  bodyTilt.add(nose);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 1.8), glassMat);
  canopy.position.set(0, 1.95, 0.75);
  bodyTilt.add(canopy);

  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 1.55), paintMat);
  mainWing.position.set(0, 1.35, 0.6);
  mainWing.castShadow = true;
  bodyTilt.add(mainWing);

  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.85), stripeMat);
  tailWing.position.set(0, 1.45, -2.75);
  bodyTilt.add(tailWing);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 1.05), stripeMat);
  tailFin.position.set(0, 2.15, -2.65);
  bodyTilt.add(tailFin);

  const propeller = new THREE.Group();
  propeller.position.set(0, 1.22, 4.35);
  const propBlade = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.08), darkTrimMat);
  propeller.add(propBlade);
  bodyTilt.add(propeller);

  const wheelMeshes: THREE.Group[] = [];
  [
    [0, 0.38, 2.3],
    [-1.1, 0.38, -0.5],
    [1.1, 0.38, -0.5],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(bikeTireGeo, tireMat);
    const rim = new THREE.Mesh(bikeRimGeo, rimMat);
    wg.add(tire, rim);
    bodyTilt.add(wg);
    wheelMeshes.push(wg);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 7.6),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes,
    propeller,
  };
}

function createFighterJetVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.fighterjet.color,
    roughness: 0.3,
    metalness: 0.72,
    clearcoat: 0.6,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.7 });
  const canopyGoldMat = new THREE.MeshPhysicalMaterial({
    color: '#d97706',
    roughness: 0.1,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const afterburnerMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#f97316',
    emissiveIntensity: 2.4,
  });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.9 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.45 });

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.92, 6.4), paintMat);
  fuselage.position.set(0, 1.25, -0.2);
  bodyTilt.add(fuselage);

  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.2, 8), trimMat);
  noseCone.rotation.x = Math.PI / 2;
  noseCone.position.set(0, 1.22, 4.0);
  bodyTilt.add(noseCone);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 1.95), canopyGoldMat);
  canopy.position.set(0, 1.82, 1.45);
  bodyTilt.add(canopy);

  // Swept Delta Wings + Twin Canted Vertical Stabilizers + Missiles
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 2.9), paintMat);
    wing.position.set(side * 1.85, 1.2, -0.55);
    wing.rotation.y = side * -0.38;
    bodyTilt.add(wing);

    const vStab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 1.25), trimMat);
    vStab.position.set(side * 0.72, 1.95, -2.55);
    vStab.rotation.z = side * -0.28;
    bodyTilt.add(vStab);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.65, 10), afterburnerMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(side * 0.38, 1.22, -3.55);
    bodyTilt.add(nozzle);

    const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.65, 8), whitewallMat);
    missile.rotation.x = Math.PI / 2;
    missile.position.set(side * 2.55, 1.04, -0.4);
    bodyTilt.add(missile);
  });

  const wheelMeshes: THREE.Group[] = [];
  [
    [0, 0.36, 2.2],
    [-1.15, 0.36, -0.8],
    [1.15, 0.36, -0.8],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.add(new THREE.Mesh(bikeTireGeo, tireMat), new THREE.Mesh(bikeRimGeo, rimMat));
    bodyTilt.add(wg);
    wheelMeshes.push(wg);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 8.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes,
  };
}

function createJumboJetVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.jumbojet.color,
    roughness: 0.2,
    metalness: 0.38,
    clearcoat: 1.0,
  });
  const liveryGoldMat = new THREE.MeshStandardMaterial({
    color: '#d97706',
    roughness: 0.3,
    metalness: 0.65,
  });
  const liveryNavyMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.38,
    metalness: 0.45,
  });
  const cowlMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.22,
    metalness: 0.85,
  });
  const turbineGlowMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#f97316',
    emissiveIntensity: 1.9,
  });
  const cockpitGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#0f172a',
    emissive: '#38bdf8',
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.8,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fffbeb',
    emissive: '#fde68a',
    emissiveIntensity: 1.2,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.8,
  });
  const portGreenMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    emissive: '#16a34a',
    emissiveIntensity: 1.3,
  });

  // Main widebody pressurized cabin cylinder
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.42, 11.4, 16), paintMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, 2.35, -0.3);
  fuselage.castShadow = true;
  bodyTilt.add(fuselage);

  // Tapered tail cone & nose radome
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.46, 2.6, 16), paintMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.28, 6.7);
  nose.castShadow = true;
  bodyTilt.add(nose);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), liveryNavyMat);
  noseTip.position.set(0, 2.22, 7.95);
  bodyTilt.add(noseTip);

  const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 0.36, 2.8, 16), paintMat);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.set(0, 2.48, -7.3);
  bodyTilt.add(tailCone);

  // Iconic 747/AT-400 upper deck hump + curved flight deck visor
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.92, 4.9), paintMat);
  upperDeck.position.set(0, 3.55, 3.65);
  upperDeck.castShadow = true;
  bodyTilt.add(upperDeck);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 1.35), cockpitGlassMat);
  windshield.position.set(0, 3.56, 5.75);
  windshield.rotation.x = 0.25;
  bodyTilt.add(windshield);

  // Suvan Air navy/gold airline cheatline & passenger window strips along both flanks
  [-1, 1].forEach((side) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 11.0), liveryGoldMat);
    stripe.position.set(side * 1.47, 2.35, -0.2);
    const windows = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 9.6), cockpitGlassMat);
    windows.position.set(side * 1.47, 2.74, -0.1);
    bodyTilt.add(stripe, windows);
  });

  // Swept widebody main wings (15.6m span) + upturned winglets + 4 underwing high-bypass turbofans
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 3.2), paintMat);
    wing.position.set(side * 4.2, 2.05, -0.45);
    wing.rotation.y = side * -0.42;
    wing.rotation.z = side * 0.045;
    wing.castShadow = true;
    bodyTilt.add(wing);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.95), liveryNavyMat);
    winglet.position.set(side * 7.65, 2.68, -2.05);
    winglet.rotation.z = side * -0.22;
    bodyTilt.add(winglet);

    const navLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      side < 0 ? brakeLightMat : portGreenMat
    );
    navLight.position.set(side * 7.75, 2.25, -1.9);
    bodyTilt.add(navLight);

    // Dual underwing high-bypass turbofan jet engines per wing (4 engines total!)
    [2.75, 5.15].forEach((ex, idx) => {
      const ez = idx === 0 ? 0.55 : -0.45;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 1.35), darkTrimMat);
      pylon.position.set(side * ex, 1.72, ez - 0.15);
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 2.05, 14), paintMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(side * ex, 1.38, ez);
      pod.castShadow = true;
      const intakeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.28, 14), cowlMat);
      intakeRing.rotation.x = Math.PI / 2;
      intakeRing.position.set(side * ex, 1.38, ez + 0.96);
      const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12), liveryNavyMat);
      fanCore.rotation.x = Math.PI / 2;
      fanCore.position.set(side * ex, 1.38, ez + 0.85);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.42, 12), turbineGlowMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(side * ex, 1.38, ez - 1.05);
      bodyTilt.add(pylon, pod, intakeRing, fanCore, exhaust);
    });

    // Horizontal rear tailplane stabilizers
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 1.45), liveryNavyMat);
    hStab.position.set(side * 1.65, 2.55, -7.25);
    hStab.rotation.y = side * -0.38;
    bodyTilt.add(hStab);
  });

  // Tall swept vertical tail fin with Suvan gold crest
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 2.45), liveryNavyMat);
  tailFin.position.set(0, 4.35, -7.15);
  tailFin.rotation.x = -0.36;
  tailFin.castShadow = true;
  const tailGold = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.25, 1.35), liveryGoldMat);
  tailGold.position.set(0, 4.95, -7.35);
  tailGold.rotation.x = -0.36;
  bodyTilt.add(tailFin, tailGold);

  // Heavy tricycle landing gear struts & bogie tires
  const noseLight = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), headlightMat);
  noseLight.position.set(0, 1.0, 5.65);
  bodyTilt.add(noseLight);

  const wheelMeshes: THREE.Group[] = [];
  [
    [0, 0.48, 5.4],
    [-1.85, 0.52, -0.55],
    [1.85, 0.52, -0.55],
    [-1.85, 0.52, -1.65],
    [1.85, 0.52, -1.65],
  ].forEach(([wx, wy, wz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 6), cowlMat);
    strut.position.set(wx, wy + 0.5, wz);
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wg.add(tire, rim);
    bodyTilt.add(strut, wg);
    wheelMeshes.push(wg);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(15.5, 17.5),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes,
  };
}

function createTankVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.tank.color,
    roughness: 0.72,
    metalness: 0.32,
  });
  const trackMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.9, metalness: 0.2 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: '#36412d', roughness: 0.5, metalness: 0.65 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fff9e6', emissive: '#fde047', emissiveIntensity: 0.7 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.35 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.05, 5.4), paintMat);
  hull.position.set(0, 1.02, 0);
  bodyTilt.add(hull);

  // Heavy Track Sponsons & 6 Road Wheels per Side
  const wheelMeshes: THREE.Group[] = [];
  [-1.28, 1.28].forEach((tx) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 5.65), trackMat);
    skirt.position.set(tx, 0.68, 0);
    bodyTilt.add(skirt);

    for (let k = -2; k <= 2; k++) {
      const wg = new THREE.Group();
      wg.position.set(tx, 0.42, k * 1.05);
      wg.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, darkTrimMat));
      bodyTilt.add(wg);
      wheelMeshes.push(wg);
    }
  });

  // Turret & 120mm Main Cannon Barrel
  const turret = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.88, 2.75), paintMat);
  turret.position.set(0, 1.95, -0.2);
  bodyTilt.add(turret);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.34, 10), barrelMat);
  cupola.position.set(-0.45, 2.52, -0.5);
  bodyTilt.add(cupola);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 4.1, 10), barrelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 1.96, 2.95);
  bodyTilt.add(barrel);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 7.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.5, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes,
  };
}

function createHumveeVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.humvee.color,
    roughness: 0.65,
    metalness: 0.25,
  });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fff9e6', emissive: '#ffebb3', emissiveIntensity: 0.75 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.35 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.85, 4.55), paintMat);
  body.position.set(0, 0.92, 0);
  bodyTilt.add(body);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.76, 2.35), paintMat);
  cab.position.set(0, 1.72, -0.2);
  bodyTilt.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.54, 0.12), glassMat);
  windshield.position.set(0, 1.7, 0.96);
  windshield.rotation.x = -0.22;
  bodyTilt.add(windshield);

  const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 10), darkTrimMat);
  turretRing.position.set(0, 2.18, -0.2);
  const mgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 8), darkTrimMat);
  mgBarrel.rotation.x = Math.PI / 2;
  mgBarrel.position.set(0, 2.34, 0.45);
  bodyTilt.add(turretRing, mgBarrel);

  const bullbar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.42, 0.22), darkTrimMat);
  bullbar.position.set(0, 0.82, 2.32);
  bodyTilt.add(bullbar);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.08, 0.45, 1.48, true],
    [1.08, 0.45, 1.48, true],
    [-1.08, 0.45, -1.45, false],
    [1.08, 0.45, -1.45, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, darkTrimMat));
    spin.scale.setScalar(1.12);
    pivot.add(spin);
    bodyTilt.add(pivot);
    wheelMeshes.push(spin);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 5.6),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
  };
}

function createAmbulanceVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.ambulance.color,
    roughness: 0.28,
    metalness: 0.18,
    clearcoat: 0.9,
  });
  const emsRedMat = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    emissive: '#991b1b',
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const sirenRedMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#ef4444',
    emissiveIntensity: 1.4,
  });
  const sirenBlueMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    emissive: '#38bdf8',
    emissiveIntensity: 1.4,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.85,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.45,
  });

  // Van Cab Front + Wide Paramedic Medical Box Rear
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.35, 1.85), paintMat);
  cab.position.set(0, 1.05, 1.65);
  bodyTilt.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.62, 0.14), glassMat);
  windshield.position.set(0, 1.32, 2.55);
  windshield.rotation.x = -0.18;
  bodyTilt.add(windshield);

  const medBox = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.85, 3.45), paintMat);
  medBox.position.set(0, 1.32, -0.95);
  bodyTilt.add(medBox);

  // Red EMS Stripe Band + Medical Crosses (+) on Left/Right & Roof
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.28, 3.48), emsRedMat);
  stripe.position.set(0, 0.95, -0.95);
  bodyTilt.add(stripe);

  [-1.13, 1.13].forEach((sx) => {
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.22), emsRedMat);
    crossV.position.set(sx, 1.56, -0.95);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.72), emsRedMat);
    crossH.position.set(sx, 1.56, -0.95);
    bodyTilt.add(crossV, crossH);
  });

  // Emergency Lightbar on Med Box Roof + Cab Visor
  const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.36), sirenRedMat);
  barRed.position.set(-0.42, 2.36, 0.45);
  const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.36), sirenBlueMat);
  barBlue.position.set(0.42, 2.36, 0.45);
  bodyTilt.add(barRed, barBlue);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.06, 0.42, 1.82, true],
    [1.06, 0.42, 1.82, true],
    [-1.06, 0.42, -1.68, false],
    [1.06, 0.42, -1.68, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, rimMat));
    pivot.add(spin);
    bodyTilt.add(pivot);
    wheelMeshes.push(spin);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 6.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
    sirenRedMat,
    sirenBlueMat,
  };
}

function createFireTruckVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const spec = VEHICLE_SPECS.firetruck;
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.24,
    metalness: 0.42,
    clearcoat: 0.9,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });
  const sirenRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 });
  const sirenBlueMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.2 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfff9e6, emissive: 0xfde047, emissiveIntensity: 0.9 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.4 });
  const decalMat = new THREE.MeshStandardMaterial({
    map: getBrandSignTex('brand_fire', 'FIRE DEPT 01', '#991b1b', '#ffffff', '#facc15', 50),
    roughness: 0.3,
  });

  // Heavy crew cab + front chrome bumper & radiator grille + long pump/equipment tank body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 7.1), darkTrimMat);
  chassis.position.set(0, 0.56, 0);
  bodyTilt.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.85, 2.3), paintMat);
  cab.position.set(0, 1.65, 2.25);
  cab.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.72, 0.14), glassMat);
  windshield.position.set(0, 1.98, 3.38);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.14), chromeMat);
  grille.position.set(0, 1.2, 3.42);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.34, 0.32), chromeMat);
  bumper.position.set(0, 0.65, 3.55);
  bodyTilt.add(cab, windshield, grille, bumper);

  const tankBody = new THREE.Mesh(new THREE.BoxGeometry(2.36, 1.78, 4.45), paintMat);
  tankBody.position.set(0, 1.62, -1.2);
  tankBody.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 6.95), whiteMat);
  stripe.position.set(0, 1.28, -0.02);
  const pumpPanel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.1), chromeMat);
  pumpPanel.position.set(0, 1.5, 0.35);
  bodyTilt.add(tankBody, stripe, pumpPanel);

  [-1.2, 1.2].forEach((sx) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), decalMat);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sign.position.set(sx, 1.78, -1.8);
    bodyTilt.add(sign);
  });

  // Roof extendable aerial aluminum ladder + rotating water monitor cannon + lightbar
  const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 4.6), chromeMat);
  ladder.position.set(-0.35, 2.66, -1.0);
  const waterCannon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.05, 8), chromeMat);
  waterCannon.rotation.x = Math.PI * 0.42;
  waterCannon.position.set(0.45, 2.78, 1.65);
  const barL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.36), sirenRedMat);
  barL.position.set(-0.5, 2.7, 2.55);
  const barR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.36), sirenBlueMat);
  barR.position.set(0.5, 2.7, 2.55);
  bodyTilt.add(ladder, waterCannon, barL, barR);

  [-0.84, 0.84].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), headlightMat);
    hl.position.set(lx, 1.04, 3.44);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.08), brakeLightMat);
    tl.position.set(lx, 1.12, -3.44);
    bodyTilt.add(hl, tl);
  });

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.16, 0.46, 2.35, true],
    [1.16, 0.46, 2.35, true],
    [-1.16, 0.46, -1.25, false],
    [1.16, 0.46, -1.25, false],
    [-1.16, 0.46, -2.5, false],
    [1.16, 0.46, -2.5, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, chromeMat));
    spin.scale.setScalar(1.12);
    pivot.add(spin);
    bodyTilt.add(pivot);
    wheelMeshes.push(spin);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 8.4),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
    sirenRedMat,
    sirenBlueMat,
  };
}

function createShipVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.ship.color,
    roughness: 0.24,
    metalness: 0.45,
    clearcoat: 1.0,
  });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#e2d3b5', roughness: 0.72 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.85,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.35,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.05, 6.2), paintMat);
  hull.position.set(0, 0.55, -0.2);
  hull.castShadow = true;
  bodyTilt.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.1, 4), paintMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.58, 3.6);
  bodyTilt.add(bow);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.16, 5.6), deckMat);
  deck.position.set(0, 1.12, -0.15);
  bodyTilt.add(deck);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 2.3), whiteDoorMat);
  cabin.position.set(0, 1.72, -0.3);
  cabin.castShadow = true;
  bodyTilt.add(cabin);

  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.52, 1.7), glassMat);
  bridgeGlass.position.set(0, 1.85, 0.05);
  bodyTilt.add(bridgeGlass);

  const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 6), chromeMat);
  radarMast.position.set(0, 2.8, -0.4);
  bodyTilt.add(radarMast);

  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 7.6),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.3, depthWrite: false })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.y = 0.03;
  root.add(wake);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes: [],
  };
}

function createTruckVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.truck.color,
    roughness: 0.3,
    metalness: 0.5,
    clearcoat: 0.9,
  });
  const cargoMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.65, metalness: 0.25 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#ffebb3',
    emissiveIntensity: 0.85,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.35,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.5, 6.7), darkTrimMat);
  chassis.position.set(0, 0.62, 0);
  bodyTilt.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.05, 2.15), paintMat);
  cab.position.set(0, 1.85, 2.1);
  cab.castShadow = true;
  bodyTilt.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.82, 0.14), glassMat);
  windshield.position.set(0, 2.25, 3.16);
  bodyTilt.add(windshield);

  const container = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.35, 4.3), cargoMat);
  container.position.set(0, 2.05, -1.2);
  container.castShadow = true;
  bodyTilt.add(container);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.12, 0.44, 2.25, true],
    [1.12, 0.44, 2.25, true],
    [-1.12, 0.44, -1.2, false],
    [1.12, 0.44, -1.2, false],
    [-1.12, 0.44, -2.4, false],
    [1.12, 0.44, -2.4, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, tireMat);
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    wg.add(tire, rim);
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 7.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
  };
}

const brandSignTexCache = new Map<string, THREE.CanvasTexture>();
function getBrandSignTex(
  key: string,
  text: string,
  bgHex: string,
  fgHex: string,
  accentHex: string,
  fontPx = 62
): THREE.CanvasTexture {
  const existing = brandSignTexCache.get(key);
  if (existing) return existing;
  const tex = createSignTexture(text, bgHex, fgHex, accentHex, 4, fontPx);
  brandSignTexCache.set(key, tex);
  return tex;
}

function createTankerTruckVisual(
  isOil: boolean,
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const spec = VEHICLE_SPECS[isOil ? 'oiltanker' : 'milktanker'];
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.28,
    metalness: 0.5,
    clearcoat: 0.9,
  });
  const tankShellMat = new THREE.MeshPhysicalMaterial({
    color: isOil ? '#dc2626' : '#f1f5f9',
    roughness: 0.16,
    metalness: isOil ? 0.45 : 0.85,
    clearcoat: 1.0,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: isOil ? '#facc15' : '#0284c7',
    roughness: 0.3,
    metalness: 0.35,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: isOil ? '#f97316' : '#38bdf8',
    emissive: isOil ? '#ea580c' : '#0284c7',
    emissiveIntensity: 0.75,
  });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fff9e6', emissive: '#ffebb3', emissiveIntensity: 0.9 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.4 });
  const placardMat = new THREE.MeshStandardMaterial({
    map: getBrandSignTex(
      isOil ? 'oil_placard' : 'milk_placard',
      isOil ? 'FUEL OIL TANKER' : 'PURE DAIRY MILK',
      isOil ? '#991b1b' : '#0284c7',
      isOil ? '#fef08a' : '#ffffff',
      isOil ? '#f59e0b' : '#e0f2fe',
      50
    ),
    roughness: 0.32,
  });

  // Heavy chassis frame rails & cab-over tractor unit
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.46, 8.2), darkTrimMat);
  chassis.position.set(0, 0.58, -0.15);
  bodyTilt.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.34, 2.25, 2.2), paintMat);
  cab.position.set(0, 1.92, 2.85);
  cab.castShadow = true;
  bodyTilt.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.86, 0.14), glassMat);
  windshield.position.set(0, 2.34, 3.94);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 0.12), chromeMat);
  grille.position.set(0, 1.32, 3.96);
  const cabBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 0.36), hazardMat);
  cabBeacon.position.set(0, 3.16, 2.9);
  bodyTilt.add(windshield, grille, cabBeacon);

  // Dual vertical chrome exhaust stacks behind cab
  [-1.08, 1.08].forEach((sx) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), chromeMat);
    stack.position.set(sx, 2.45, 1.62);
    bodyTilt.add(stack);
  });

  // Pressurized cylindrical tank + dome endcaps + chrome stiffening rings + brand placard panels
  const tankCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 5.4, 18), tankShellMat);
  tankCyl.rotation.x = Math.PI / 2;
  tankCyl.position.set(0, 2.02, -1.35);
  tankCyl.castShadow = true;
  const frontDome = new THREE.Mesh(new THREE.SphereGeometry(1.14, 14, 10), tankShellMat);
  frontDome.scale.set(1, 1, 0.45);
  frontDome.position.set(0, 2.02, 1.35);
  const rearDome = new THREE.Mesh(new THREE.SphereGeometry(1.14, 14, 10), tankShellMat);
  rearDome.scale.set(1, 1, 0.45);
  rearDome.position.set(0, 2.02, -4.05);
  bodyTilt.add(tankCyl, frontDome, rearDome);

  [-3.2, -1.35, 0.5].forEach((rz) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 8, 20), rz === -1.35 ? stripeMat : chromeMat);
    band.position.set(0, 2.02, rz);
    bodyTilt.add(band);
  });

  // Top fill hatch walkway & side tank placards
  const topHatch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 4.4), chromeMat);
  topHatch.position.set(0, 3.24, -1.35);
  const valveBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.36), darkTrimMat);
  valveBox.position.set(0, 0.95, -4.18);
  bodyTilt.add(topHatch, valveBox);

  [-1, 1].forEach((side) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.88), placardMat);
    sign.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    sign.position.set(side * 1.2, 2.05, -1.35);
    bodyTilt.add(sign);
  });

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.16, 0.44, 2.95, true],
    [1.16, 0.44, 2.95, true],
    [-1.16, 0.44, -1.1, false],
    [1.16, 0.44, -1.1, false],
    [-1.16, 0.44, -2.35, false],
    [1.16, 0.44, -2.35, false],
    [-1.16, 0.44, -3.55, false],
    [1.16, 0.44, -3.55, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, chromeMat));
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 9.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return { root, bodyTilt, paintMat, brakeLightMat, headlightMat, frontWheelPivots, wheelMeshes };
}

function createDeliveryCourierVisual(
  kind: 'zepto' | 'blinkit' | 'bigbasket' | 'amazon' | 'flipkart' | 'jio' | 'airtel',
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const brandThemes: Record<
    typeof kind,
    { label: string; bg: string; fg: string; accent: string; box: string; font: number }
  > = {
    zepto: { label: 'ZEPTO 10 MIN', bg: '#4c1d95', fg: '#ffffff', accent: '#ec4899', box: '#5b21b6', font: 58 },
    blinkit: { label: 'BLINKIT EXPRESS', bg: '#facc15', fg: '#18181b', accent: '#16a34a', box: '#eab308', font: 50 },
    bigbasket: { label: 'BIGBASKET FRESH', bg: '#3f6212', fg: '#ffffff', accent: '#a3e635', box: '#f8fafc', font: 48 },
    amazon: { label: 'AMAZON PRIME', bg: '#1e3a8a', fg: '#ffffff', accent: '#38bdf8', box: '#334155', font: 54 },
    flipkart: { label: 'FLIPKART EKART', bg: '#1d4ed8', fg: '#fde047', accent: '#fbbf24', box: '#1e40af', font: 48 },
    jio: { label: 'JIO TRUE 5G', bg: '#1e3a8a', fg: '#ffffff', accent: '#ef4444', box: '#1d4ed8', font: 58 },
    airtel: { label: 'AIRTEL 5G PLUS', bg: '#991b1b', fg: '#ffffff', accent: '#f8fafc', box: '#dc2626', font: 50 },
  };
  const cfg = brandThemes[kind];
  const isCompact = kind === 'zepto' || kind === 'blinkit' || kind === 'jio' || kind === 'airtel';

  const spec = VEHICLE_SPECS[kind];
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.25,
    metalness: 0.35,
    clearcoat: 0.9,
  });
  const cargoMat = new THREE.MeshStandardMaterial({ color: cfg.box, roughness: 0.42, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: cfg.accent,
    emissive: cfg.accent,
    emissiveIntensity: 0.45,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: getBrandSignTex(`brand_${kind}`, cfg.label, cfg.bg, cfg.fg, cfg.accent, cfg.font),
    roughness: 0.28,
  });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fde68a', emissiveIntensity: 0.9 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.4 });

  const bodyLen = isCompact ? 4.1 : 5.45;
  const boxH = isCompact ? 1.55 : 2.15;
  const boxW = isCompact ? 1.84 : 2.08;

  const cab = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.08, 1.35, 1.45), paintMat);
  cab.position.set(0, 1.05, bodyLen * 0.5 - 0.72);
  cab.castShadow = true;
  bodyTilt.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.24, 0.58, 0.12), glassMat);
  windshield.position.set(0, 1.32, bodyLen * 0.5 - 0.02);
  windshield.rotation.x = -0.18;
  bodyTilt.add(windshield);

  const cargoLen = bodyLen - 1.35;
  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, cargoLen), cargoMat);
  cargoBox.position.set(0, 0.46 + boxH * 0.5, -0.7);
  cargoBox.castShadow = true;
  bodyTilt.add(cargoBox);

  const accentStripe = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.05, 0.16, bodyLen - 0.25), accentMat);
  accentStripe.position.set(0, 0.68, -0.05);
  bodyTilt.add(accentStripe);

  // Backlit brand decals on both flanks & roof express courier pod
  [-1, 1].forEach((side) => {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(cargoLen - 0.3, boxH * 0.55), signMat);
    decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    decal.position.set(side * (boxW * 0.5 + 0.02), 0.52 + boxH * 0.52, -0.7);
    bodyTilt.add(decal);
  });

  const roofPod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.95), accentMat);
  roofPod.position.set(0, 0.46 + boxH + 0.12, 0.2);
  bodyTilt.add(roofPod);
  if (kind === 'jio' || kind === 'airtel') {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 8), darkTrimMat);
    mast.position.set(0, 0.46 + boxH + 0.56, -0.75);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.16, 0.24, 14), accentMat);
    dish.rotation.x = Math.PI * 0.36;
    dish.position.set(0, 0.46 + boxH + 0.92, -0.72);
    bodyTilt.add(mast, dish);
  }

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.06, 0.28, 0.24), darkTrimMat);
  bumper.position.set(0, 0.42, bodyLen * 0.5 + 0.04);
  bodyTilt.add(bumper);

  [-0.65, 0.65].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), headlightMat);
    hl.position.set(lx, 0.72, bodyLen * 0.5 + 0.02);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.06), brakeLightMat);
    tl.position.set(lx, 0.82, -bodyLen * 0.5 + 0.02);
    bodyTilt.add(hl, tl);
  });

  const wzF = bodyLen * 0.5 - 0.75;
  const wzR = -bodyLen * 0.5 + 0.85;
  const wxOff = boxW * 0.5 - 0.02;
  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-wxOff, 0.4, wzF, true],
    [wxOff, 0.4, wzF, true],
    [-wxOff, 0.4, wzR, false],
    [wxOff, 0.4, wzR, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, rimMat));
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(boxW + 1.0, bodyLen + 1.0),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.46, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return { root, bodyTilt, paintMat, brakeLightMat, headlightMat, frontWheelPivots, wheelMeshes };
}

function createMonsterTruckVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const spec = VEHICLE_SPECS.monstertruck;
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.24,
    metalness: 0.62,
    clearcoat: 0.85,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82, metalness: 0.28 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.94, metalness: 0.08 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1622,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 0.95,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde047,
    emissiveIntensity: 0.9,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: 0xef4444,
    emissiveIntensity: 0.25,
  });
  const decalMat = new THREE.MeshBasicMaterial({
    map: getBrandSignTex('brand_monster', 'BIGFOOT 4X4', '#e11d48', '#ffffff', '#fde047', 56),
  });

  // Towering tubular monster suspension cradle + solid front/rear differential axles
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.34, 4.35), darkTrimMat);
  frame.position.set(0, 1.38, 0);
  bodyTilt.add(frame);

  for (const az of [1.56, -1.56]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.35, 10), darkTrimMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.94, az);
    const diffBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), darkTrimMat);
    diffBall.position.set(0, 0.94, az);
    bodyTilt.add(axle, diffBall);
    for (const sx of [-0.72, 0.72]) {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.92, 8), chromeMat);
      coil.position.set(sx, 1.35, az);
      coil.rotation.z = sx > 0 ? -0.16 : 0.16;
      bodyTilt.add(coil);
    }
  }

  // High-clearance lifted V8 pickup body, flared fenders & diamond cargo bed
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.72, 4.65), paintMat);
  lowerBody.position.set(0, 1.98, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  bodyTilt.add(lowerBody);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 1.48), paintMat);
  hood.position.set(0, 2.42, 1.48);
  const supercharger = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.64), chromeMat);
  supercharger.position.set(0, 2.66, 1.56);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.56, 0.12), chromeMat);
  grille.position.set(0, 2.02, 2.36);
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.24, 0.32), chromeMat);
  frontBumper.position.set(0, 1.56, 2.44);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.24, 0.28), chromeMat);
  rearBumper.position.set(0, 1.56, -2.42);
  bodyTilt.add(hood, supercharger, grille, frontBumper, rearBumper);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.82, 1.55), paintMat);
  cab.position.set(0, 2.74, 0.22);
  cab.castShadow = true;
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.58, 1.36), glassMat);
  cabGlass.position.set(0, 2.75, 0.22);
  bodyTilt.add(cab, cabGlass);

  // Heavy roll cage + 4 glowing roof floodlights + vertical chrome stacks
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.18), darkTrimMat);
  lightBar.position.set(0, 3.24, 0.56);
  bodyTilt.add(lightBar);
  [-0.56, -0.19, 0.19, 0.56].forEach((lx) => {
    const flood = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), headlightMat);
    flood.rotation.x = Math.PI / 2;
    flood.position.set(lx, 3.34, 0.58);
    bodyTilt.add(flood);
  });
  [-0.78, 0.78].forEach((sx) => {
    const rollPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), chromeMat);
    rollPole.position.set(sx, 2.66, -0.78);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.28, 8), chromeMat);
    stack.position.set(sx, 2.72, -1.06);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.48), decalMat);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sign.position.set(sx > 0 ? 1.06 : -1.06, 2.02, -0.2);
    bodyTilt.add(rollPole, stack, sign);
  });

  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), headlightMat);
    hl.position.set(lx, 2.04, 2.36);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), brakeLightMat);
    tl.position.set(lx, 2.04, -2.35);
    bodyTilt.add(hl, tl);
  });

  // Colossal 0.94m-radius mud tires with deep chrome beadlock rims!
  const bigTireGeo = new THREE.CylinderGeometry(0.94, 0.94, 0.72, 16);
  bigTireGeo.rotateZ(Math.PI / 2);
  const bigRimGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.76, 12);
  bigRimGeo.rotateZ(Math.PI / 2);
  const lugBandGeo = new THREE.CylinderGeometry(0.96, 0.96, 0.24, 16);
  lugBandGeo.rotateZ(Math.PI / 2);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-1.18, 0.94, 1.56, true],
    [1.18, 0.94, 1.56, true],
    [-1.18, 0.94, -1.56, false],
    [1.18, 0.94, -1.56, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    wg.add(
      new THREE.Mesh(bigTireGeo, tireMat),
      new THREE.Mesh(bigRimGeo, chromeMat),
      new THREE.Mesh(lugBandGeo, tireMat)
    );
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 5.8),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
  };
}

function createJcbVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.jcb.color,
    roughness: 0.34,
    metalness: 0.35,
    clearcoat: 0.6,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#f97316',
    emissiveIntensity: 1.6,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fffbeb',
    emissive: '#fde68a',
    emissiveIntensity: 1.0,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.45,
  });
  const decalMat = new THREE.MeshStandardMaterial({
    map: getBrandSignTex('brand_jcb', 'JCB 3DX', '#f59e0b', '#09090b', '#18181b', 64),
    roughness: 0.32,
  });

  // Heavy lower tractor frame, diesel engine hood, glazed ROPS cab & beacon
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.56, 3.85), darkTrimMat);
  chassis.position.set(0, 0.72, 0);
  bodyTilt.add(chassis);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.92, 1.55), paintMat);
  hood.position.set(0, 1.44, 0.95);
  hood.castShadow = true;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.7, 0.12), darkTrimMat);
  grille.position.set(0, 1.4, 1.74);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.95, 8), darkTrimMat);
  stack.position.set(0.45, 2.25, 1.15);
  bodyTilt.add(hood, grille, stack);

  [-0.52, 0.52].forEach((sx) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.44), decalMat);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sign.position.set(sx > 0 ? 0.78 : -0.78, 1.48, 0.95);
    bodyTilt.add(sign);
  });

  const cabFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.48, 1.5), darkTrimMat);
  cabFrame.position.set(0, 2.1, -0.45);
  cabFrame.castShadow = true;
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.12, 1.28), glassMat);
  cabGlass.position.set(0, 2.12, -0.45);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.2, 1.66), paintMat);
  cabRoof.position.set(0, 2.9, -0.45);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10), beaconMat);
  beacon.position.set(0, 3.1, -0.45);
  bodyTilt.add(cabFrame, cabGlass, cabRoof, beacon);

  // Articulated Front Loader Arms & Bulldozer Bucket (rotates during excavation/grading!)
  const frontArmPivot = new THREE.Group();
  frontArmPivot.position.set(0, 1.35, 0.45);
  [-0.9, 0.9].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 2.1), paintMat);
    arm.position.set(ax, -0.15, 0.95);
    arm.rotation.x = 0.34;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), chromeMat);
    piston.rotation.x = Math.PI * 0.42;
    piston.position.set(ax, 0.15, 0.65);
    frontArmPivot.add(arm, piston);
  });
  const frontBucketPivot = new THREE.Group();
  frontBucketPivot.position.set(0, -0.68, 2.08);
  const frontBucket = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.68, 0.85), darkTrimMat);
  frontBucket.position.set(0, 0, 0.06);
  frontBucket.rotation.x = 0.22;
  frontBucket.castShadow = true;
  const bucketEdge = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.1, 0.2), chromeMat);
  bucketEdge.position.set(0, -0.28, 0.44);
  frontBucketPivot.add(frontBucket, bucketEdge);
  frontArmPivot.add(frontBucketPivot);
  bodyTilt.add(frontArmPivot);

  // Articulated Rear Backhoe Boom, Dipper Stick & Toothed Digging Bucket + Outriggers
  [-0.86, 0.86].forEach((ox) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.22), paintMat);
    leg.position.set(ox, 0.56, -1.78);
    leg.rotation.z = ox < 0 ? 0.18 : -0.18;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.34), darkTrimMat);
    foot.position.set(ox * 1.12, 0.22, -1.78);
    bodyTilt.add(leg, foot);
  });

  const backhoePivot = new THREE.Group();
  backhoePivot.position.set(0, 1.15, -1.88);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.85, 0.34), paintMat);
  boom.position.set(0, 0.82, -0.35);
  boom.rotation.x = -0.38;
  const backhoeDipperPivot = new THREE.Group();
  backhoeDipperPivot.position.set(0, 1.56, -0.72);
  const dipper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.28), darkTrimMat);
  dipper.position.set(0, -0.68, -0.35);
  dipper.rotation.x = 0.48;
  const digBucket = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.72), darkTrimMat);
  digBucket.position.set(0, -1.42, -0.72);
  digBucket.rotation.x = -0.25;
  digBucket.castShadow = true;
  backhoeDipperPivot.add(dipper, digBucket);
  backhoePivot.add(boom, backhoeDipperPivot);
  bodyTilt.add(backhoePivot);

  [-0.56, 0.56].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.06), headlightMat);
    hl.position.set(lx, 2.75, 0.34);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), brakeLightMat);
    tl.position.set(lx, 1.05, -1.94);
    bodyTilt.add(hl, tl);
  });

  // Front steerable loader wheels & large rear tractor lug drive wheels
  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [
    [-0.98, 0.44, 1.25, true, 1.05],
    [0.98, 0.44, 1.25, true, 1.05],
    [-1.02, 0.62, -1.02, false, 1.48],
    [1.02, 0.62, -1.02, false, 1.48],
  ].forEach(([wx, wy, wz, isFront, scl]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, paintMat));
    wg.scale.setScalar(scl as number);
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 6.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
    frontArmPivot,
    frontBucketPivot,
    backhoePivot,
    backhoeDipperPivot,
  };
}

function createIndianSuvVisual(
  kind: 'tata' | 'mahindra',
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const isThar = kind === 'mahindra';
  const spec = VEHICLE_SPECS[kind];
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? spec.color,
    roughness: 0.16,
    metalness: 0.62,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: isThar ? '#18181b' : '#0f172a',
    roughness: 0.65,
    metalness: 0.2,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#e0f2fe',
    emissiveIntensity: 1.25,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.45,
  });

  const bodyLen = isThar ? 4.2 : 4.65;
  const bodyW = 1.98;

  // Rugged ladder frame / SUV lower stance + muscular body & glasshouse
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.1, 0.36, bodyLen - 0.15), darkTrimMat);
  chassis.position.set(0, 0.56, 0);
  bodyTilt.add(chassis);

  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.72, bodyLen), paintMat);
  lowerBody.position.set(0, 1.02, 0);
  lowerBody.castShadow = true;
  bodyTilt.add(lowerBody);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(isThar ? bodyW - 0.24 : bodyW - 0.22, isThar ? 0.82 : 0.74, isThar ? 2.3 : 2.75),
    isThar ? roofMat : paintMat
  );
  cabin.position.set(0, 1.72, -0.45);
  cabin.castShadow = true;
  bodyTilt.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.32, 0.64, 0.1), glassMat);
  windshield.position.set(0, 1.66, isThar ? 0.68 : 0.92);
  windshield.rotation.x = isThar ? -0.16 : -0.44;
  bodyTilt.add(windshield);

  if (isThar) {
    // Mahindra Thar signature 7-slot vertical chrome grille, round LED halos, flared fenders, spare tire & roof bar
    for (let s = -3; s <= 3; s++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), chromeMat);
      slot.position.set(s * 0.16, 1.05, bodyLen * 0.5 + 0.04);
      bodyTilt.add(slot);
    }
    [-0.68, 0.68].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), headlightMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 1.05, bodyLen * 0.5 + 0.03);
      bodyTilt.add(lamp);
    });
    const roofLed = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 0.14), headlightMat);
    roofLed.position.set(0, 2.2, 0.64);
    const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 14), tireMat);
    spareTire.rotation.x = Math.PI / 2;
    spareTire.position.set(0, 1.15, -bodyLen * 0.5 - 0.14);
    bodyTilt.add(roofLed, spareTire);
  } else {
    // Tata Safari flagship Humanity Line chrome grille, connected LED DRL bar & roof rails
    const humanityLine = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.08), chromeMat);
    humanityLine.position.set(0, 1.12, bodyLen * 0.5 + 0.03);
    const drlBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.06), headlightMat);
    drlBar.position.set(0, 1.24, bodyLen * 0.5 + 0.03);
    const panoRoof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 1.85), glassMat);
    panoRoof.position.set(0, 2.1, -0.5);
    bodyTilt.add(humanityLine, drlBar, panoRoof);
    [-0.78, 0.78].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 2.1), chromeMat);
      rail.position.set(rx, 2.14, -0.45);
      bodyTilt.add(rail);
    });
  }

  // Rear LED tail lamps
  [-0.74, 0.74].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), brakeLightMat);
    tl.position.set(tx, 1.06, -bodyLen * 0.5 - 0.02);
    bodyTilt.add(tl);
  });

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  const wzF = isThar ? 1.42 : 1.56;
  const wzR = isThar ? -1.42 : -1.56;
  [
    [-0.98, 0.46, wzF, true],
    [0.98, 0.46, wzF, true],
    [-0.98, 0.46, wzR, false],
    [0.98, 0.46, wzR, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx as number, wy as number, wz as number);
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, chromeMat));
    wg.scale.setScalar(isThar ? 1.12 : 1.06);
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (isFront) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW + 1.1, bodyLen + 1.1),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.48, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return { root, bodyTilt, paintMat, brakeLightMat, headlightMat, frontWheelPivots, wheelMeshes };
}

function createCycleVisual(
  customColor: number | undefined,
  contactShadowTex: THREE.Texture
): VehicleVisual {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? VEHICLE_SPECS.cycle.color,
    roughness: 0.28,
    metalness: 0.65,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', emissive: '#fef08a', emissiveIntensity: 0.5 });
  const brakeLightMat = new THREE.MeshStandardMaterial({ color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.35 });

  const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.15), paintMat);
  frameBar.position.set(0, 0.72, 0);
  bodyTilt.add(frameBar);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.32), darkTrimMat);
  seat.position.set(0, 0.92, -0.35);
  bodyTilt.add(seat);

  const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.08), chromeMat);
  handleBar.position.set(0, 1.02, 0.55);
  bodyTilt.add(handleBar);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Group[] = [];
  [0.62, -0.62].forEach((wz, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.36, wz);
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(bikeTireGeo, tireMat);
    const rim = new THREE.Mesh(bikeRimGeo, chromeMat);
    wg.add(tire, rim);
    pivot.add(wg);
    bodyTilt.add(pivot);
    wheelMeshes.push(wg);
    if (idx === 0) frontWheelPivots.push(pivot);
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 2.0),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.38, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots,
    wheelMeshes,
  };
}

export function createParagliderWingVisual(): THREE.Group {
  const group = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#f97316',
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const lineMat = new THREE.MeshBasicMaterial({ color: '#e5e7eb' });

  const centerWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.65), canopyMat);
  centerWing.position.set(0, 3.05, 0);
  centerWing.castShadow = true;
  group.add(centerWing);

  [-2.25, 2.25].forEach((wx) => {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.35), accentMat);
    tip.position.set(wx, 2.82, -0.1);
    tip.rotation.z = wx < 0 ? 0.28 : -0.28;
    group.add(tip);
  });

  [
    [-1.4, -0.5],
    [1.4, -0.5],
    [-1.4, 0.5],
    [1.4, 0.5],
  ].forEach(([lx, lz]) => {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 4), lineMat);
    line.position.set(lx * 0.65, 2.1, lz * 0.6);
    line.rotation.z = lx < 0 ? -0.35 : 0.35;
    group.add(line);
  });

  return group;
}

export function createTrainVisual(isMetro: boolean): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: isMetro ? '#0ea5e9' : '#b45309',
    roughness: 0.28,
    metalness: 0.65,
    clearcoat: 0.9,
  });
  const carMat = new THREE.MeshStandardMaterial({
    color: isMetro ? '#e2e8f0' : '#334155',
    roughness: 0.42,
    metalness: 0.45,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: isMetro ? '#38bdf8' : '#fbbf24',
    emissiveIntensity: 1.4,
  });

  // Lead locomotive + 2 passenger/freight cars
  const loco = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.4, 11), bodyMat);
  loco.position.set(0, 2.0, 12.5);
  loco.castShadow = true;
  group.add(loco);

  const headlight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.2), glowMat);
  headlight.position.set(0, 2.2, 18.05);
  group.add(headlight);

  [-0.5, -13.5].forEach((cz) => {
    const car = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.2, 11.5), carMat);
    car.position.set(0, 1.9, cz);
    car.castShadow = true;
    group.add(car);
    if (isMetro) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.45, 9.6), glowMat);
      strip.position.set(0, 2.3, cz);
      group.add(strip);
    }
  });

  return group;
}

function createRailVehicleVisual(isMetro: boolean): VehicleVisual {
  const root = createTrainVisual(isMetro);
  const bodyTilt = new THREE.Group();
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: isMetro ? '#0ea5e9' : '#b45309',
    roughness: 0.28,
    metalness: 0.65,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#fbbf24',
    emissiveIntensity: 1.4,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: '#991b1b',
    emissive: '#ef4444',
    emissiveIntensity: 0.4,
  });
  return {
    root,
    bodyTilt,
    paintMat,
    brakeLightMat,
    headlightMat,
    frontWheelPivots: [],
    wheelMeshes: [],
  };
}

export interface AnimalVisual {
  root: THREE.Group;
  legs: THREE.Mesh[];
  wings?: THREE.Mesh[];
}

export function createAnimalVisual(kind: AnimalKind): AnimalVisual {
  const root = new THREE.Group();
  const legs: THREE.Mesh[] = [];
  const wings: THREE.Mesh[] = [];

  if (kind === 'bird') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
    const wingMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.55), bodyMat);
    root.add(body);
    [-0.45, 0.45].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.28), wingMat);
      wing.position.set(wx, 0.05, 0);
      root.add(wing);
      wings.push(wing);
    });
    return { root, legs, wings };
  }

  const colorMap: Record<Exclude<AnimalKind, 'bird'>, string> = {
    deer: '#9a5b2c',
    cow: '#f5f5f4',
    camel: '#d4a359',
    dog: '#b47844',
  };
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorMap[kind], roughness: 0.86 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.85 });

  const scale = kind === 'dog' ? 0.52 : kind === 'camel' ? 1.25 : 1.0;
  const bodyW = 0.65 * scale;
  const bodyH = 0.58 * scale;
  const bodyL = 1.25 * scale;
  const legH = 0.68 * scale;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), bodyMat);
  torso.position.set(0, legH + bodyH * 0.45, 0);
  torso.castShadow = true;
  root.add(torso);

  if (kind === 'cow') {
    const spot = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, bodyH * 0.6, bodyL * 0.42), darkMat);
    spot.position.set(0, legH + bodyH * 0.5, 0.1);
    root.add(spot);
  } else if (kind === 'camel') {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 6), bodyMat);
    hump.position.set(0, legH + bodyH * 0.95, 0);
    root.add(hump);
  }

  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(0.24 * scale, (kind === 'camel' ? 0.72 : 0.42) * scale, 0.24 * scale),
    bodyMat
  );
  neck.position.set(0, legH + bodyH * 0.82, bodyL * 0.45);
  neck.rotation.x = 0.32;
  root.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3 * scale, 0.28 * scale, 0.42 * scale), bodyMat);
  head.position.set(0, legH + bodyH * (kind === 'camel' ? 1.28 : 1.08), bodyL * 0.62);
  root.add(head);

  if (kind === 'deer') {
    [-0.1, 0.1].forEach((ax) => {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.45, 5), darkMat);
      antler.position.set(ax, legH + bodyH * 1.38, bodyL * 0.56);
      antler.rotation.z = ax < 0 ? 0.35 : -0.35;
      root.add(antler);
    });
  }

  const legGeo = new THREE.BoxGeometry(0.14 * scale, legH, 0.14 * scale);
  [
    [-bodyW * 0.34, legH * 0.5, bodyL * 0.36],
    [bodyW * 0.34, legH * 0.5, bodyL * 0.36],
    [-bodyW * 0.34, legH * 0.5, -bodyL * 0.36],
    [bodyW * 0.34, legH * 0.5, -bodyL * 0.36],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, bodyMat);
    leg.position.set(lx, ly, lz);
    root.add(leg);
    legs.push(leg);
  });

  return { root, legs };
}
