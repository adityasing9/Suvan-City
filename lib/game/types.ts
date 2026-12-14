export type GameMode = 'title' | 'playing' | 'paused' | 'wasted' | 'busted';

export type TimeOfDay = 'sunset' | 'noon' | 'night';

export type WeatherMode = 'clear' | 'rain';

export type CameraMode =
  | 'medium'
  | 'far'
  | 'first_person'
  | 'close'
  | 'cinematic'
  | 'top_down';

export type DistrictId =
  | 'grove'
  | 'downtown'
  | 'beach'
  | 'hills'
  | 'highway'
  | 'venturas'
  | 'southport'
  | 'northwood'
  | 'airport'
  | 'paleto_village'
  | 'east_village'
  | 'desert';

export type AnimalKind = 'deer' | 'cow' | 'camel' | 'dog' | 'bird';

export type CharacterId = 'marcus' | 'dante' | 'vince' | 'lucia' | 'elena';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  abilityName: string;
  abilityDesc: string;
  accentHex: string;
  shirtHex: number;
  pantsHex: number;
  skinHex: number;
  startPos: Vec2;
  personalVehicle: VehicleKind;
  personalColor: number;
}

export type VehicleKind =
  | 'sabre'
  | 'banshee'
  | 'infernus'
  | 'comet'
  | 'kuruma'
  | 'dominator'
  | 'tractor'
  | 'nrg500'
  | 'sanchez'
  | 'cruiser'
  | 'rancher'
  | 'taxi'
  | 'voodoo'
  | 'maverick'
  | 'aeroplane'
  | 'ship'
  | 'truck'
  | 'cycle'
  | 'train'
  | 'metro'
  | 'cuda'
  | 'ferrari'
  | 'bus'
  | 'aston'
  | 'c63'
  | 'kamaz'
  | 'hellcat'
  | 'muscle'
  | 'diablo'
  | 'fighterjet'
  | 'tank'
  | 'humvee'
  | 'ambulance'
  | 'elita'
  | 'jumbojet'
  | 'milktanker'
  | 'oiltanker'
  | 'zepto'
  | 'blinkit'
  | 'bigbasket'
  | 'amazon'
  | 'flipkart'
  | 'tata'
  | 'mahindra'
  | 'jcb'
  | 'monstertruck'
  | 'jio'
  | 'airtel'
  | 'firetruck';

export type GirlfriendId = 'riya' | 'camila' | 'ananya';

export type RomanceAction = 'talk' | 'flirt' | 'drinks' | 'roses' | 'kiss' | 'dance' | 'carry';

export interface GirlfriendProfile {
  id: GirlfriendId;
  name: string;
  title: string;
  district: string;
  perkDesc: string;
  portrait: string;
  homePos: Vec2;
  dateSpot: Vec2;
  dateSpotName: string;
  dressHex: number;
  skinHex: number;
  hairHex: number;
  accentHex: number;
}

export interface ActiveDateState {
  girlfriendId: GirlfriendId;
  name: string;
  portrait: string;
  affinity: number;
  funPct: number;
  dateSpotName: string;
  atScenicSpot: boolean;
  dialogueLine: string;
  isCarrying: boolean;
}

export type WeaponId = 'fists' | 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'rpg' | 'extinguisher';

export type RadioStationId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type MissionId =
  | 'grove_turf'
  | 'sunset_sprint'
  | 'pier_hotwire'
  | 'vinewood_drop'
  | 'heat_wave'
  | 'ballas_turf'
  | 'skyline_chopper'
  | 'pacific_heist';

export interface Vec2 {
  x: number;
  z: number;
}

export interface MissionCheckpoint {
  x: number;
  z: number;
  y?: number;
  label: string;
  radius: number;
}

export interface MissionDefinition {
  id: MissionId;
  title: string;
  giver: string;
  district: DistrictId;
  summary: string;
  rewardCash: number;
  rewardRespect: number;
  startPos: Vec2;
  markerColor: number;
  timeLimitSec?: number;
  type: 'turf' | 'race' | 'hotwire' | 'crates' | 'evade' | 'combat' | 'chopper' | 'heist';
  checkpoints: MissionCheckpoint[];
}

export interface ActiveMissionState {
  id: MissionId;
  title: string;
  objective: string;
  stepIndex: number;
  totalSteps: number;
  timeRemaining: number | null;
  surviveRemaining?: number;
  enemiesRemaining?: number;
  targetPos: Vec2 | null;
  targetY?: number;
  stage?:
    | 'pickup_car'
    | 'deliver_car'
    | 'survive'
    | 'spray'
    | 'combat'
    | 'fly'
    | 'bank_combat'
    | 'escape';
}

export interface BannerNotification {
  id: number;
  kind:
    | 'mission_passed'
    | 'mission_failed'
    | 'stunt'
    | 'district'
    | 'stash'
    | 'spray'
    | 'cheat'
    | 'romance'
    | 'info';
  title: string;
  subtitle?: string;
  rewardCash?: number;
  rewardRespect?: number;
}

export interface CheatDefinition {
  code: string;
  aliases: string[];
  label: string;
  description: string;
}

export interface SaveData {
  cash: number;
  respect: number;
  completedMissions: MissionId[];
  collectedStashes: number[];
  bestStuntMeters: number;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  freeLookEnabled: boolean;
  musicVolume: number;
  vehicleVolume: number;
  girlfriendAffinity: Record<GirlfriendId, number>;
}

export interface HudSnapshot {
  mode: GameMode;
  characterId: CharacterId;
  characterName: string;
  abilityName: string;
  specialPct: number;
  specialActive: boolean;
  isSwitchingCharacter: boolean;
  weather: WeatherMode;
  cash: number;
  respect: number;
  health: number;
  armor: number;
  wantedLevel: number;
  wantedEvading: boolean;
  policeDispatching: boolean;
  bustedPct: number;
  neverWanted: boolean;
  districtName: string;
  playerX: number;
  playerZ: number;
  inVehicle: boolean;
  isHelicopter: boolean;
  isAirplane: boolean;
  isShip: boolean;
  isTrain: boolean;
  isMetro: boolean;
  isBike: boolean;
  isSwimming: boolean;
  isParagliding: boolean;
  vehicleName: string;
  vehicleHealth: number;
  speedMph: number;
  altitudeFt: number;
  nitroPct: number;
  fuelPct: number;
  speedLimitPct: number;
  cruiseControl: boolean;
  missionsMode: boolean;
  crashFlash: boolean;
  weapon: WeaponId;
  ammo: number;
  rpgAmmo: number;
  unlockedWeapons: WeaponId[];
  nearVehiclePrompt: string | null;
  nearMissionPrompt: string | null;
  nearGirlfriendPrompt: string | null;
  activeDate: ActiveDateState | null;
  girlfriendAffinity: Record<GirlfriendId, number>;
  tipsyPct: number;
  activeMission: ActiveMissionState | null;
  completedMissions: MissionId[];
  stashesFound: number;
  totalStashes: number;
  bestStuntMeters: number;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  freeLookEnabled: boolean;
  isLookingBehind: boolean;
  isAiming: boolean;
  cameraZoomPct: number;
  muted: boolean;
  musicVolume: number;
  vehicleVolume: number;
  radioStationId: RadioStationId;
  radioStation: string;
  banner: BannerNotification | null;
}

export interface RadarBlip {
  x: number;
  z: number;
  color: string;
  kind: 'mission' | 'waypoint' | 'police' | 'spray' | 'stash' | 'enemy' | 'heli' | 'girlfriend';
  yaw?: number;
  label?: string;
}
