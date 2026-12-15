import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameAudio, RADIO_STATIONS } from './audio';
import {
  BeaconVisual,
  createBeaconVisual,
  createSkyRingVisual,
  MISSIONS,
  positionBeacon,
} from './missions';
import {
  animateCharacterVisual,
  applyProtagonistLook,
  createStylizedCharacterVisual,
  PEDESTRIAN_PRESETS,
  RomancePose,
} from './characters';
import {
  AnimalVisual,
  CHEAT_CODES,
  CharacterVisual,
  createAnimalVisual,
  createCharacterVisual,
  createParagliderWingVisual,
  createVehicleVisual,
  createWaypointArrowVisual,
  GIRLFRIENDS,
  PROTAGONISTS,
  VEHICLE_SPECS,
  VehicleVisual,
} from './models';
import { loadSaveData, persistSaveData } from './storage';
import { createWorldTextures, WorldTextures } from './textures';
import {
  ActiveDateState,
  ActiveMissionState,
  AnimalKind,
  BannerNotification,
  CameraMode,
  CharacterId,
  DistrictId,
  GameMode,
  GirlfriendId,
  GirlfriendProfile,
  HudSnapshot,
  MissionDefinition,
  MissionId,
  RadarBlip,
  RomanceAction,
  SaveData,
  TimeOfDay,
  VehicleKind,
  WeaponId,
  WeatherMode,
} from './types';
import {
  ARMY_BASE_POS,
  buildOpenWorld,
  CABLE_CAR_STATIONS,
  CINEMA_SPOTS,
  CLUB_SPOTS,
  ColliderBox,
  CONSTRUCTION_SITE_COORDS,
  DestructibleBuilding,
  FIRE_CENTER_POS,
  getDistrictAt,
  getRampHeightAt,
  groundHeightAt,
  HOSPITAL_POS,
  isNavigableWaterAt,
  isOnPavedRoad,
  LAKES,
  METRO_STATIONS,
  PARTY_HOUSE_POS,
  PLAYABLE_MAX_X,
  PLAYABLE_MAX_Z,
  PLAYABLE_MIN_X,
  PLAYABLE_MIN_Z,
  PETROL_PUMPS,
  POLICE_STATION_POS,
  railwayElevationAt,
  riverbedHeightAt,
  ROAD_X,
  ROAD_Z,
  VENTURAS_ROAD_X,
  VENTURAS_ROAD_Z,
  SOUTHPORT_ROAD_X,
  SOUTHPORT_ROAD_Z,
  NORTHWOOD_ROAD_X,
  NORTHWOOD_ROAD_Z,
  SHOP_SPOTS,
  SHOWROOM_SPOTS,
  TELECOM_SPOTS,
  TRAIN_STATIONS,
  WATER_LEVEL_OCEAN,
  WATER_LEVEL_RIVER,
  WorldData,
} from './world';

const CAMERA_MODE_ORDER: CameraMode[] = [
  'medium',
  'far',
  'first_person',
  'close',
  'cinematic',
  'top_down',
];

const CAMERA_MODE_META: Record<CameraMode, { title: string; subtitle: string }> = {
  medium: { title: 'MEDIUM CHASE', subtitle: 'Balanced third-person view · Scroll to zoom' },
  far: { title: 'FAR CHASE', subtitle: 'Wide tactical chase view · Scroll to zoom' },
  first_person: {
    title: 'FIRST-PERSON',
    subtitle: 'Eye-level & vehicle cockpit · Drag to look around',
  },
  close: {
    title: 'CLOSE CHASE',
    subtitle: 'Over-the-shoulder & aggressive low chase',
  },
  cinematic: {
    title: 'CINEMATIC CAM',
    subtitle: 'Dynamic action shots · Right-click or scroll to cut angle',
  },
  top_down: {
    title: 'TOP-DOWN VIEW',
    subtitle: 'Classic bird’s-eye GTA camera · Scroll to change altitude',
  },
};

interface VehicleEntity {
  id: number;
  kind: VehicleKind;
  name: string;
  visual: VehicleVisual;
  x: number;
  y: number;
  z: number;
  vy: number;
  yaw: number;
  speed: number;
  lateralVel: number;
  steerAngle: number;
  health: number;
  maxHealth: number;
  fuel: number;
  lowFuelWarned?: boolean;
  airborne: boolean;
  airStartX: number;
  airStartZ: number;
  airTime: number;
  aiRole: 'parked' | 'civilian' | 'police' | 'mission_target' | 'player';
  aiAxis: 'x' | 'z';
  aiDir: 1 | -1;
  aiLaneCoord: number;
  aiTurnCooldown: number;
  pitchTilt: number;
  rollTilt: number;
  hydraulicOffset: number;
  hydraulicVel: number;
  rotorSpeed: number;
  officersDeployed?: number;
  jcbWorkAnim?: number;
  jcbActionMode?: 'front' | 'backhoe';
}

interface BuildingWorkerEntity {
  visual: CharacterVisual;
  baseX: number;
  y: number;
  baseZ: number;
  yaw: number;
  patrolRadius: number;
  phase: number;
  role: 'worker' | 'dancer';
}

interface PedestrianEntity {
  visual: CharacterVisual;
  x: number;
  y: number;
  z: number;
  spawnX: number;
  spawnZ: number;
  yaw: number;
  speed: number;
  walkPhase: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  fleeTimer: number;
  health: number;
  downed: boolean;
  downTimer: number;
  vx: number;
  vy: number;
  vz: number;
  tumbleAngle: number;
}

interface CashDrop {
  x: number;
  z: number;
  amount: number;
  life: number;
  mesh: THREE.Mesh;
}

interface EnemyEntity {
  id: number;
  visual: CharacterVisual;
  x: number;
  y: number;
  z: number;
  yaw: number;
  health: number;
  fireCooldown: number;
  walkPhase: number;
  missionOwned: boolean;
  isPolice?: boolean;
  weaponKind?: 'pistol' | 'rifle';
}

interface ProjectileEntity {
  active: boolean;
  fromPlayer: boolean;
  isRocket: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  damage: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  color: THREE.Color;
}

interface GirlfriendEntity {
  profile: GirlfriendProfile;
  visual: CharacterVisual;
  x: number;
  y: number;
  z: number;
  yaw: number;
  walkPhase: number;
  danceTimer: number;
  pose: RomancePose;
  poseTimer: number;
  carriedByPlayer: boolean;
  inPlayerVehicle: boolean;
}

const ROMANCE_QUOTES: Record<RomanceAction, string[]> = {
  talk: [
    'So tell me, what is your favorite drive in Suvan City? The coastal highway at sunset is unreal.',
    'Honestly, cruising around town with you beats every VIP party in Downtown.',
    'I love how fearless you are out here, just promise you will take me on the tractor again!',
    'Everyone in Suvan City talks about you, and now I totally see why.',
  ],
  flirt: [
    'You always know how to make me blush in Suvan City.',
    'Careful, keep looking at me like that and I might fall completely for you.',
    'Best view in Suvan City? Definitely right here next to you, handsome.',
    'Stop smiling like that, you know you already have my attention.',
  ],
  drinks: [
    'Cheers to us! Ooh, that sunset cocktail is strong, I am already feeling dizzy!',
    'Clink! One more toast to Suvan City nights... haha, why is the street moving?',
    'Mmm, cheers babe! I think I am getting a little tipsy, catch me if I sway!',
    'To late nights and fast rides! Whoa, my head is spinning in the best way.',
  ],
  roses: [
    'Fresh red roses? You really know how to spoil a girl!',
    'Oh my god, they smell incredible — thank you so much, handsome!',
    'Roses at sunset... you are effortlessly romantic.',
  ],
  dance: [
    'Spin me under the Suvan lights — I love this vibe!',
    'Look at those moves! Nobody dances like us.',
    'Hold my hand and stay in the rhythm with me.',
  ],
  kiss: [
    'Mmm, that kiss was pure magic... stay close to me tonight.',
    'My heart is racing — kiss me again soon!',
    'Everyone in Suvan City is jealous of us right now.',
    'Whoa... you are an incredible kisser.',
  ],
  carry: [
    'Whoa! Sweep me off my feet, strong man — carry me down Suvan City!',
    'Haha, hold me tight! Everyone on the boulevard is watching us!',
    'I feel like a movie star in your arms — walk me to the beach!',
  ],
};

// Preallocated reusable scratch math (Zero GC inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _colorTmp = new THREE.Color();

const SPRAY_COLORS = [0x1f8a52, 0xd9483b, 0x2563eb, 0xd97706, 0x9333ea, 0xe2e8f0, 0x0d9488];

export class SanPalmaEngine {
  private container: HTMLElement;
  private radarCanvas: HTMLCanvasElement | null = null;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private isSoftwareGl = false;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog!: THREE.FogExp2;
  private textures!: WorldTextures;
  private world!: WorldData;
  private colliderGrid = new Map<number, ColliderBox[]>();
  private audio = new GameAudio();

  private playerVisual!: CharacterVisual;
  private waypointArrow!: THREE.Group;
  private skyRingVisual!: THREE.Group;
  private playerX = 136;
  private playerY = 0;
  private playerZ = 116;
  private playerVy = 0;
  private playerYaw = Math.PI;
  private playerWalkPhase = 0;
  private playerPunchTimer = 0;
  private health = 100;
  private armor = 65;

  // Combat & Gear (Carbine Rifle + full tactical arsenal ready immediately!)
  private weapon: WeaponId = 'rifle';
  private lastFirearm: WeaponId = 'rifle';
  private ammo = 280;
  private rpgAmmo = 8;
  private unlockedWeapons: WeaponId[] = ['fists', 'pistol', 'smg', 'shotgun', 'rifle', 'rpg', 'extinguisher'];
  private fireCooldown = 0;
  private nitro = 100;
  private speedLimitPct = 100;
  private cruiseControl = false;
  private lastRefuelAt = -10;
  private enemies: EnemyEntity[] = [];
  private nextEnemyId = 1;
  private projectiles: ProjectileEntity[] = [];
  private projectileInst!: THREE.InstancedMesh;

  // GTA V 3-Protagonist System & Sky-Zoom Character Switching
  private characterId: CharacterId = 'marcus';
  private charPositions: Record<CharacterId, { x: number; z: number; yaw: number }> = {
    marcus: { x: 136, z: 116, yaw: Math.PI },
    dante: { x: 26, z: 32, yaw: Math.PI },
    vince: { x: -130, z: -18, yaw: Math.PI * 0.5 },
    lucia: { x: 40, z: -24, yaw: Math.PI },
    elena: { x: 12, z: 22, yaw: 0 },
  };
  private switchAnim: {
    t: number;
    fromX: number;
    fromZ: number;
    toX: number;
    toZ: number;
    targetId: CharacterId;
    swapped: boolean;
  } | null = null;

  // GTA V Special Ability Gauge
  private specialMeter = 100;
  private specialActive = false;

  // Dynamic Rainstorm Weather
  private weather: WeatherMode = 'clear';
  private rainInst!: THREE.InstancedMesh;
  private rainDrops: { x: number; y: number; z: number; speed: number }[] = [];

  private vehicles: VehicleEntity[] = [];
  private currentVehicle: VehicleEntity | null = null;
  private nextVehicleId = 1;
  private peds: PedestrianEntity[] = [];
  private buildingWorkers: BuildingWorkerEntity[] = [];
  private hasDestroyedBuildings = false;
  private jcbHintCooldown = 0;
  private cableCarProgress = 0;
  private cableCarDir: 1 | -1 = 1;
  private cableCarWaitTimer = 2.0;
  private inCableCar = false;
  private cashDrops: CashDrop[] = [];
  private cashDropGeo!: THREE.BoxGeometry;
  private cashDropMat!: THREE.MeshStandardMaterial;

  // Particle pool
  private particleInst!: THREE.InstancedMesh;
  private particles: Particle[] = [];

  // Mission beacons
  private startBeacons: Map<MissionId, BeaconVisual> = new Map();
  private objectiveBeacon!: BeaconVisual;
  private dateBeacon!: BeaconVisual;
  private activeMissionDef: MissionDefinition | null = null;
  private activeMissionState: ActiveMissionState | null = null;
  private missionTargetVehicle: VehicleEntity | null = null;

  // Girlfriends & Romance state
  private girlfriends: GirlfriendEntity[] = [];
  private activeDate: {
    girlfriendId: GirlfriendId;
    funPct: number;
    atScenicSpot: boolean;
    scenicBonusClaimed: boolean;
    dialogueLine: string;
    actionCooldown: number;
  } | null = null;
  private playerRomancePose: RomancePose = 'none';
  private playerRomanceTimer = 0;
  private tipsyTimer = 0;

  // Game & progression state
  private save: SaveData;
  private mode: GameMode = 'title';
  private timeOfDay: TimeOfDay = 'sunset';
  private cameraMode: CameraMode = 'medium';
  private wantedLevel = 0;
  private neverWanted = false;
  private cheatBuffer = '';
  private wantedDecayTimer = 0;
  private policeResponseTimer = 0;
  private policeSpawnCooldown = 0;
  private policeCruisersDispatched = 0;
  private policeOfficersDispatched = 0;
  private crimeHeat = 0;
  private playerFootSpeed = 0;
  private bustedTimer = 0;
  private radioManuallyOff = false;
  private currentDistrictName = 'Grove Cul-de-Sac';
  private banner: BannerNotification | null = null;
  private bannerTimer = 0;
  private lastCrashBannerAt = -10;
  private crashSlowMoTimer = 0;
  private crashFlashTimer = 0;
  private missionsMode = false;
  private shadowFrameParity = 0;
  private nextBannerId = 1;
  private sprayCooldown = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private isSwimming = false;
  private paragliding = false;
  private paragliderWing!: THREE.Group;
  private trainVehicle!: VehicleEntity;
  private metroVehicle!: VehicleEntity;
  private trainPosZ = -320;
  private trainDir = 1;
  private metroPosX = 0;
  private metroDir = 1;
  private luciaGlb: THREE.Group | null = null;
  private hemiCudaTemplate: THREE.Group | null = null;
  private ferrariTemplate: THREE.Group | null = null;
  private customCarTemplates = new Map<VehicleKind, THREE.Group>();
  private elenaRig: {
    root: THREE.Group;
    bodyGroup: THREE.Group;
    leftLegPivot: THREE.Group;
    rightLegPivot: THREE.Group;
    leftArmPivot: THREE.Group;
    rightArmPivot: THREE.Group;
    headPivot: THREE.Group;
  } | null = null;
  private animals: {
    kind: AnimalKind;
    visual: AnimalVisual;
    x: number;
    y: number;
    z: number;
    homeX: number;
    homeZ: number;
    yaw: number;
    phase: number;
    speed: number;
  }[] = [];

  // Camera state
  private camPos = new THREE.Vector3(145, 16, 138);
  private camLook = new THREE.Vector3(136, 2, 116);
  private camOrbitYaw = 0;
  private camOrbitPitch = 0.22;
  private cameraZoom = 0;
  private targetCameraZoom = 0;
  private freeLookEnabled = false;
  private rightMouseLookBehind = false;
  private rightMouseAiming = false;
  private hudLookBehind = false;
  private cinematicShotIndex = 0;
  private cinematicShotTimer = 0;
  private isDraggingCamera = false;
  private isPrimaryButtonHeld = false;
  private isPointerLocked = false;
  private uiOverlayOpen = false;
  private mouseLookIdleTimer = 3;
  private hasHoverPos = false;
  private lastHoverX = 0;
  private lastHoverY = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private lastPointerX = 0;
  private lastPointerY = 0;
  private titleOrbitAngle = 0.5;

  // Input state
  private heldKeys = new Set<string>();
  private justPressed = new Set<string>();

  // Loop & timing
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private hudEmitAccum = 0;
  private radarEmitAccum = 0;
  private footstepAccum = 0;
  private elapsedSec = 0;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.save = loadSaveData();
    this.timeOfDay = this.save.timeOfDay;
    this.cameraMode = this.save.cameraMode;
    this.freeLookEnabled = this.save.freeLookEnabled;
    this.audio.setMusicVolume(this.save.musicVolume);
    this.audio.setVehicleVolume(this.save.vehicleVolume);

    this.initRendererAndScene();
    this.initEntities();
    this.applyTimeOfDay(this.timeOfDay);
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTimeMs = performance.now();
    this.emitHud();
    this.tick();
  }

  public attachRadarCanvas(canvas: HTMLCanvasElement | null): void {
    this.radarCanvas = canvas;
  }

  private detectSoftwareWebGL(): boolean {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private initRendererAndScene(): void {
    this.isSoftwareGl = this.detectSoftwareWebGL();

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'default',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.0)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xe69f66, 0.0024);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0xe69f66);

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.3, 620);

    this.hemiLight = new THREE.HemisphereLight(0xfbd39b, 0x4b4238, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffcf91, 1.85);
    this.sunLight.position.set(-140, 95, 70);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 360;
    const d = 115;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createWorldTextures(maxAniso);
    this.world = buildOpenWorld(this.textures);
    this.scene.add(this.world.root);
    this.buildColliderGrid();
    this.freezeStaticWorldTransforms();

    for (const s of this.world.stashes) {
      if (this.save.collectedStashes.includes(s.id)) {
        s.collected = true;
        s.mesh.visible = false;
      }
    }

    // Mission start beacons (hidden until Missions Mode is enabled!)
    for (const m of MISSIONS) {
      const beacon = createBeaconVisual(m.markerColor, 2.9, 18);
      positionBeacon(beacon, m.startPos.x, m.startPos.z);
      beacon.group.visible = false;
      this.scene.add(beacon.group);
      this.startBeacons.set(m.id, beacon);
    }

    this.objectiveBeacon = createBeaconVisual(0xfbbf24, 4.4, 34);
    this.objectiveBeacon.group.visible = false;
    this.scene.add(this.objectiveBeacon.group);

    this.skyRingVisual = createSkyRingVisual();
    this.skyRingVisual.visible = false;
    this.scene.add(this.skyRingVisual);

    this.waypointArrow = createWaypointArrowVisual();
    this.waypointArrow.visible = false;
    this.scene.add(this.waypointArrow);

    // Pooled InstancedMesh particles (sparks, drift smoke, hydrant water geysers, nitro)
    const pGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pCount = 120;
    this.particleInst = new THREE.InstancedMesh(pGeo, pMat, pCount);
    this.particleInst.frustumCulled = false;
    for (let i = 0; i < pCount; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        scale: 0.01,
        color: new THREE.Color(0xffffff),
      });
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0.001);
      _dummyObj.updateMatrix();
      this.particleInst.setMatrixAt(i, _dummyObj.matrix);
      this.particleInst.setColorAt(i, _colorTmp.set(0xffffff));
    }
    this.particleInst.instanceMatrix.needsUpdate = true;
    if (this.particleInst.instanceColor) this.particleInst.instanceColor.needsUpdate = true;
    this.scene.add(this.particleInst);

    // Pooled tracer bullets
    const bGeo = new THREE.BoxGeometry(0.14, 0.14, 0.72);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const bCount = 40;
    this.projectileInst = new THREE.InstancedMesh(bGeo, bMat, bCount);
    this.projectileInst.frustumCulled = false;
    for (let i = 0; i < bCount; i++) {
      this.projectiles.push({
        active: false,
        fromPlayer: true,
        isRocket: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        damage: 25,
      });
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0.001);
      _dummyObj.updateMatrix();
      this.projectileInst.setMatrixAt(i, _dummyObj.matrix);
      this.projectileInst.setColorAt(i, _colorTmp.set(0xfef08a));
    }
    this.projectileInst.instanceMatrix.needsUpdate = true;
    if (this.projectileInst.instanceColor) this.projectileInst.instanceColor.needsUpdate = true;
    this.scene.add(this.projectileInst);

    // Pooled 3D Rainstorm streaks (follows camera when weather === 'rain')
    const rainGeo = new THREE.BoxGeometry(0.035, 1.35, 0.035);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const rainCount = 180;
    this.rainInst = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
    this.rainInst.frustumCulled = false;
    this.rainInst.visible = false;
    for (let i = 0; i < rainCount; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 68,
        y: Math.random() * 34,
        z: (Math.random() - 0.5) * 68,
        speed: 32 + Math.random() * 14,
      });
      _dummyObj.position.set(0, -80, 0);
      _dummyObj.scale.setScalar(1);
      _dummyObj.updateMatrix();
      this.rainInst.setMatrixAt(i, _dummyObj.matrix);
    }
    this.rainInst.instanceMatrix.needsUpdate = true;
    this.scene.add(this.rainInst);

    this.cashDropGeo = new THREE.BoxGeometry(0.65, 0.2, 0.35);
    this.cashDropMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
  }

  private initEntities(): void {
    this.playerVisual = createStylizedCharacterVisual({
      shirtColor: 0x1f7a44,
      pantsColor: 0x28384e,
      skinColor: 0x7c4f35,
      contactShadowTex: this.textures.contactShadow,
      archetype: 'protagonist',
      isPlayer: true,
    });
    applyProtagonistLook(this.playerVisual, this.characterId);
    this.paragliderWing = createParagliderWingVisual();
    this.paragliderWing.visible = false;
    this.playerVisual.root.add(this.paragliderWing);
    this.loadCustomGlbModels();

    // Inter-City Freight Train & Elevated Sky Metro Monorail (Drivable!)
    this.trainVehicle = this.spawnVehicle('train', 156, this.trainPosZ, 0, 'parked');
    this.metroVehicle = this.spawnVehicle('metro', this.metroPosX, -40, Math.PI * 0.5, 'parked');
    this.playerVisual.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.playerVisual.root);
    this.syncHeldWeaponVisual();

    // Starter Grove Muscle Car, Indian Tractor, Armored Kuruma, Dominator GTX, Comet SR & NRG-500 Superbike (all moving traffic!)
    this.spawnTrafficVehicle('tractor', 120, 118, 0xdc2626);
    this.spawnTrafficVehicle('sabre', 132, 124, 0x1f8a52);
    this.spawnTrafficVehicle('dominator', 142, 128, 0xb91c1c);
    this.spawnTrafficVehicle('kuruma', 124, 128, 0x27272a);
    this.spawnTrafficVehicle('comet', 146, 114, 0xf59e0b);
    this.spawnTrafficVehicle('voodoo', 148, 104, 0x15803d);
    this.spawnTrafficVehicle('nrg500', 128, 114, 0xe11d48);

    // Flyable Maverick Helicopter on Santa Playa Helipad!
    this.spawnVehicle('maverick', -144, 72, Math.PI * 0.5, 'parked', 0x1e3a5f);
    // Venturas City Helipad Maverick & Strip Supercars
    this.spawnVehicle('maverick', 408, -92, -Math.PI * 0.5, 'parked', 0x065f46);
    this.spawnTrafficVehicle('infernus', 352, 30, 0xfacc15);
    this.spawnTrafficVehicle('banshee', 368, 50, 0xef4444);
    this.spawnTrafficVehicle('nrg500', 292, 48, 0x38bdf8);
    this.spawnTrafficVehicle('dominator', 430, 32, 0x8b5cf6);

    // Southport Harbor Helipad Maverick & Port Rides
    this.spawnVehicle('maverick', 14, 388, Math.PI, 'parked', 0x0369a1);
    this.spawnTrafficVehicle('kuruma', -48, 330, 0x334155);
    this.spawnTrafficVehicle('tractor', -32, 348, 0xea580c);
    this.spawnTrafficVehicle('sanchez', -110, 342, 0x22c55e);

    // Northwood Valley Helipad Maverick & Alpine Rides
    this.spawnVehicle('maverick', -16, -408, 0, 'parked', 0x6d28d9);
    this.spawnTrafficVehicle('rancher', 32, -352, 0x92400e);
    this.spawnTrafficVehicle('comet', 48, -368, 0x0ea5e9);
    this.spawnTrafficVehicle('nrg500', 110, -354, 0xf43f5e);

    // Suvan Intl Airport Widebody Jumbo Jet, Prop Jets, Maverick & Airport Truck
    this.spawnVehicle('jumbojet', 524, -230, 0, 'parked', 0xf8fafc);
    this.spawnVehicle('aeroplane', 492, -290, 0, 'parked', 0xf8fafc);
    this.spawnVehicle('aeroplane', 494, 34, Math.PI * 0.5, 'parked', 0x0284c7);
    this.spawnVehicle('aeroplane', -160, -24, 0, 'parked', 0xef4444);
    this.spawnVehicle('maverick', 490, -68, Math.PI, 'parked', 0xf59e0b);
    this.spawnTrafficVehicle('truck', 440, -20, 0xeab308);
    this.spawnVehicle('ship', -182, 138, Math.PI, 'parked', 0x0284c7);
    this.spawnVehicle('ship', -105, 209, Math.PI * 0.5, 'parked', 0x0f766e);
    this.spawnVehicle('ship', 221, -30, 0, 'parked', 0xe11d48);
    this.spawnTrafficVehicle('truck', -72, 340, 0xb91c1c);
    this.spawnTrafficVehicle('truck', 112, 128, 0x1d4ed8);
    this.spawnTrafficVehicle('cycle', 134, 112, 0x22c55e);
    this.spawnTrafficVehicle('cycle', -136, 48, 0xf59e0b);
    this.spawnTrafficVehicle('cycle', 48, -320, 0x38bdf8);

    // Village Vehicles (Paleto Creek Village & East Valley Village)
    this.spawnTrafficVehicle('tractor', -126, -352, 0x16a34a);
    this.spawnTrafficVehicle('rancher', -144, -366, 0x92400e);
    this.spawnTrafficVehicle('cycle', -138, -356, 0xef4444);
    this.spawnTrafficVehicle('tractor', 308, 264, 0xdc2626);
    this.spawnTrafficVehicle('sanchez', 318, 276, 0xf59e0b);
    this.spawnTrafficVehicle('cycle', 296, 274, 0x22c55e);

    // 1971 Plymouth Hemi 'Cuda Muscle Cars across all Cities, Airport & Villages!
    this.spawnTrafficVehicle('cuda', 138, 118);
    this.spawnTrafficVehicle('cuda', 20, 26);
    this.spawnTrafficVehicle('cuda', -118, 28);
    this.spawnTrafficVehicle('cuda', 356, 46);
    this.spawnTrafficVehicle('cuda', -34, 336);
    this.spawnTrafficVehicle('cuda', 34, -364);
    this.spawnTrafficVehicle('cuda', 440, -30);
    this.spawnTrafficVehicle('cuda', -124, -364);
    this.spawnTrafficVehicle('cuda', 300, 262);

    // Ferrari Daytona SP3 Hypercars across the Cities & Airport!
    this.spawnTrafficVehicle('ferrari', 14, 18);
    this.spawnTrafficVehicle('ferrari', 142, 114);
    this.spawnTrafficVehicle('ferrari', -116, 48);
    this.spawnTrafficVehicle('ferrari', 352, 38);
    this.spawnTrafficVehicle('ferrari', 440, -14);
    this.spawnTrafficVehicle('ferrari', 44, -354);

    // Showrooms & Brand Fulfillment Display Rides (Downtown Mall, Venturas Hub & Southport Tanker Terminal)
    this.spawnVehicle('tata', -15, 55, Math.PI, 'parked');
    this.spawnVehicle('mahindra', 15, 55, Math.PI, 'parked');
    this.spawnVehicle('ferrari', -15, 105, 0, 'parked');
    this.spawnVehicle('zepto', 15, 105, 0, 'parked');

    this.spawnVehicle('blinkit', 385, -26, Math.PI, 'parked');
    this.spawnVehicle('amazon', 415, -26, Math.PI, 'parked');
    this.spawnVehicle('flipkart', 385, 26, 0, 'parked');
    this.spawnVehicle('bigbasket', 427, 2, Math.PI * 0.5, 'parked');
    this.spawnVehicle('mahindra', 415, 26, 0, 'parked');

    this.spawnVehicle('oiltanker', 14, 275, 0, 'parked');
    this.spawnVehicle('oiltanker', 107, 16, Math.PI * 0.5, 'parked');
    this.spawnVehicle('milktanker', -14, 325, Math.PI, 'parked');
    this.spawnVehicle('milktanker', -116, -342, Math.PI * 0.5, 'parked');

    // JCB 3DX Excavators stationed at all 4 Construction Sites + active highway mover
    this.spawnVehicle('jcb', 56, 22, -Math.PI * 0.25, 'parked');
    this.spawnVehicle('jcb', 306, -68, Math.PI * 0.2, 'parked');
    this.spawnVehicle('jcb', -66, 368, Math.PI * 0.25, 'parked');
    this.spawnVehicle('jcb', 66, -388, Math.PI * 0.2, 'parked');
    this.spawnTrafficVehicle('jcb', 40, 20);

    // Bigfoot 4x4 Monster Trucks at Mount Suvan Base, Summit Overlook Plaza, Vinewood Hills & Alpine Traffic
    this.spawnVehicle('monstertruck', 28, -424, Math.PI, 'parked', 0xe11d48);
    this.spawnVehicle('monstertruck', 36, -510, 0, 'parked', 0x2563eb);
    this.spawnVehicle('monstertruck', -108, -196, Math.PI * 0.5, 'parked', 0xf59e0b);
    this.spawnTrafficVehicle('monstertruck', 40, -340, 0xe11d48);
    this.spawnTrafficVehicle('monstertruck', 40, -240, 0x16a34a);

    // Jio True 5G & Airtel 5G Plus Telecom Vans at Showrooms + Active City Traffic
    this.spawnVehicle('jio', -94, -108, Math.PI, 'parked');
    this.spawnVehicle('jio', -95, 329, 0, 'parked');
    this.spawnVehicle('airtel', 385, -51, 0, 'parked');
    this.spawnVehicle('airtel', -15, 409, 0, 'parked');
    this.spawnTrafficVehicle('jio', 40, -20);
    this.spawnTrafficVehicle('airtel', 360, -20);

    // Suvan Fire & Extinguisher Center LSFD Fire Engines (stationed bay + active emergency traffic)
    this.spawnVehicle('firetruck', -105, -52, 0, 'parked');
    this.spawnTrafficVehicle('firetruck', -40, -60);

    // VIP Luxury Rides outside Clubs & Party House
    this.spawnVehicle('infernus', 95, -31, Math.PI, 'parked', 0xf8fafc);
    this.spawnVehicle('ferrari', 304, 111, 0, 'parked');
    this.spawnVehicle('diablo', 12, -214, Math.PI * 0.5, 'parked', 0xa855f7);

    // Scenic Lake Cruisers ready on Northwood Mirror Lake & Vinewood Emerald Lake
    this.spawnVehicle('ship', 108, -478, Math.PI * 0.25, 'parked', 0x0ea5e9);
    this.spawnVehicle('ship', 98, -236, -Math.PI * 0.25, 'parked', 0x14b8a6);

    // Moving Delivery, Courier, Tanker, Tata & Mahindra Fleet across Cities & Highways
    this.spawnTrafficVehicle('zepto', -40, 20);
    this.spawnTrafficVehicle('blinkit', 40, -10);
    this.spawnTrafficVehicle('bigbasket', 360, -60);
    this.spawnTrafficVehicle('amazon', -80, 40);
    this.spawnTrafficVehicle('flipkart', 280, 60);
    this.spawnTrafficVehicle('milktanker', 40, -280);
    this.spawnTrafficVehicle('oiltanker', -40, 295);
    this.spawnTrafficVehicle('tata', 80, 40);
    this.spawnTrafficVehicle('mahindra', 360, 120);

    // 2 of each custom GLB vehicle across Suvan Capital, Venturas, Southport, Northwood & Villages (all moving!)
    this.spawnTrafficVehicle('bus', 36, -32);
    this.spawnTrafficVehicle('bus', 440, -46);
    this.spawnTrafficVehicle('aston', -22, 32);
    this.spawnTrafficVehicle('aston', 346, -32);
    this.spawnTrafficVehicle('c63', 48, -32);
    this.spawnTrafficVehicle('c63', 124, 114);
    this.spawnTrafficVehicle('kamaz', 360, 116);
    this.spawnTrafficVehicle('kamaz', 48, -342);
    this.spawnTrafficVehicle('hellcat', 136, 108);
    this.spawnTrafficVehicle('hellcat', -32, 330);
    this.spawnTrafficVehicle('muscle', -124, 32);
    this.spawnTrafficVehicle('muscle', -130, -352);
    this.spawnTrafficVehicle('diablo', 26, 48);
    this.spawnTrafficVehicle('diablo', 372, 32);

    // Live 3D Animals (Deer in forests, Cows in villages, Camels in desert, Dogs in parks, Birds over coast/falls)
    const animalSpawns: { kind: AnimalKind; x: number; z: number }[] = [
      { kind: 'deer', x: -24, z: -320 },
      { kind: 'deer', x: 86, z: -380 },
      { kind: 'deer', x: -120, z: -290 },
      { kind: 'deer', x: 105, z: -210 },
      { kind: 'cow', x: -136, z: -346 },
      { kind: 'cow', x: -146, z: -372 },
      { kind: 'cow', x: 314, z: 256 },
      { kind: 'cow', x: 320, z: 282 },
      { kind: 'camel', x: 405, z: 250 },
      { kind: 'camel', x: 448, z: 290 },
      { kind: 'camel', x: 480, z: 230 },
      { kind: 'camel', x: 390, z: 340 },
      { kind: 'dog', x: -74, z: 78 },
      { kind: 'dog', x: -86, z: 86 },
      { kind: 'dog', x: 138, z: 126 },
      { kind: 'dog', x: 12, z: 20 },
      { kind: 'bird', x: -168, z: 18 },
      { kind: 'bird', x: -152, z: -40 },
      { kind: 'bird', x: -76, z: -450 },
      { kind: 'bird', x: 221, z: -450 },
      { kind: 'bird', x: 221, z: 40 },
    ];
    animalSpawns.forEach((as, idx) => {
      const visual = createAnimalVisual(as.kind);
      const y = as.kind === 'bird' ? 14 + (idx % 4) * 2.5 : groundHeightAt(as.x, as.z);
      visual.root.position.set(as.x, y, as.z);
      this.scene.add(visual.root);
      this.animals.push({
        kind: as.kind,
        visual,
        x: as.x,
        y,
        z: as.z,
        homeX: as.x,
        homeZ: as.z,
        yaw: idx * 1.1,
        phase: idx * 0.8,
        speed: as.kind === 'bird' ? 8.5 : as.kind === 'dog' ? 2.6 : 1.7,
      });
    });

    // Luxury Supercars, Indian Tractor, Street Bikes & Specialty Rides across Suvan City
    // Downtown & Coastal Traffic Vehicles (all moving!)
    this.spawnTrafficVehicle('tractor', -124, -18, 0x1d4ed8); // Santa Playa Royal Blue Swaraj Tractor
    this.spawnTrafficVehicle('infernus', 24, 34, 0xf8fafc); // Downtown Plaza Hypercar
    this.spawnTrafficVehicle('comet', 14, 34, 0x2563eb); // Downtown Cobalt Comet SR
    this.spawnTrafficVehicle('kuruma', 34, 48, 0x18181b); // Downtown Heist Kuruma
    this.spawnTrafficVehicle('dominator', -116, -24, 0x0f766e); // Coastal Dominator GTX
    this.spawnTrafficVehicle('infernus', -112, -14, 0xd97706); // Beachfront Gold Hypercar
    this.spawnTrafficVehicle('nrg500', 29, 24, 0x2563eb); // Downtown Superbike
    this.spawnTrafficVehicle('sanchez', -132, -8, 0x16a34a); // Beach Dirt/Street Bike
    // Elita-1 Cyber Superbikes (1 parked in Downtown Plaza, 1 cruising Venturas)
    this.spawnVehicle('elita', 18, 18, Math.PI, 'parked');
    this.spawnTrafficVehicle('elita', 360, 40);
    this.spawnTrafficVehicle('banshee', -18, 34, 0xdc2626);
    this.spawnTrafficVehicle('rancher', -132, -28, 0xc97b2b);
    this.spawnTrafficVehicle('taxi', -32, 48, 0xeab308);
    this.spawnTrafficVehicle('cruiser', -48, -32);

    // Suvan Police HQ (LSPD Precinct) Cruisers & Air Support Helicopter
    this.spawnVehicle('cruiser', -10, -68, Math.PI, 'parked');
    this.spawnVehicle('cruiser', 10, -68, Math.PI, 'parked');
    this.spawnVehicle('maverick', -20, -88, 0, 'parked', 0x1e3a8a);

    // Police Traffic Patrols across Suvan Capital, Venturas, Southport & Northwood
    this.spawnTrafficVehicle('cruiser', -40, 20);
    this.spawnTrafficVehicle('cruiser', 40, -100);
    this.spawnTrafficVehicle('cruiser', 360, 20);
    this.spawnTrafficVehicle('cruiser', -40, 320);
    this.spawnTrafficVehicle('cruiser', 40, -340);

    // Armed Fighter Jets (Parallel Runway 01R at Suvan Airport & Clear Santa Playa Beach Strip!)
    this.spawnVehicle('fighterjet', 574, -180, 0, 'parked');
    this.spawnVehicle('fighterjet', -158, -108, 0, 'parked');

    // Emergency Ambulances at Suvan Capital General Hospital & City Patrol Traffic
    this.spawnVehicle('ambulance', -56, -58, Math.PI * 0.5, 'parked');
    this.spawnTrafficVehicle('ambulance', -40, -60);
    this.spawnTrafficVehicle('ambulance', 360, -20);

    // Army Vehicles at Fort Suvan (80, -80) & Airport Airbase + Humvee Patrol Traffic
    this.spawnVehicle('tank', 76, -64, 0, 'parked');
    this.spawnVehicle('tank', 468, 128, -Math.PI * 0.5, 'parked');
    this.spawnVehicle('humvee', 66, -74, 0, 'parked');
    this.spawnTrafficVehicle('humvee', 40, -80);
    this.spawnTrafficVehicle('humvee', 360, -80);

    // Ambient cruising AI traffic (spaced cleanly via spawnTrafficVehicle so zero cars overlap)
    const trafficKinds: VehicleKind[] = [
      'taxi',
      'comet',
      'cuda',
      'tractor',
      'sabre',
      'dominator',
      'nrg500',
      'infernus',
      'kuruma',
      'rancher',
      'banshee',
      'voodoo',
      'sanchez',
    ];
    const trafficColors = [0x3b82f6, 0xeab308, 0xdc2626, 0x991b1b, 0x475569, 0x0f766e, 0xd97706, 0x16a34a];
    for (let i = 0; i < 8; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const laneIdx = i % 4;
      const roadCoord = axis === 'x' ? ROAD_Z[laneIdx] : ROAD_X[laneIdx];
      const along = -96 + ((i * 59) % 192);
      const vx = axis === 'x' ? along : roadCoord;
      const vz = axis === 'x' ? roadCoord : along;
      const kind = trafficKinds[i % trafficKinds.length];
      const color =
        kind === 'taxi'
          ? 0xe3a81e
          : kind === 'tractor'
            ? 0xdc2626
            : trafficColors[i % trafficColors.length];
      this.spawnTrafficVehicle(kind, vx, vz, color);
    }

    // Stylish Suvan City, Venturas, Southport & Northwood pedestrians strolling sidewalks
    const pedCityGrids = [
      { rx: ROAD_X, rz: ROAD_Z, min: -110, span: 220 },
      { rx: ROAD_X, rz: ROAD_Z, min: -110, span: 220 },
      { rx: VENTURAS_ROAD_X, rz: VENTURAS_ROAD_Z, min: -110, span: 220 },
      { rx: SOUTHPORT_ROAD_X, rz: SOUTHPORT_ROAD_Z, min: 265, span: 150 },
      { rx: NORTHWOOD_ROAD_X, rz: NORTHWOOD_ROAD_Z, min: -435, span: 150 },
    ];
    for (let i = 0; i < 48; i++) {
      const cg = pedCityGrids[i % pedCityGrids.length];
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const coords = axis === 'x' ? cg.rz : cg.rx;
      const roadCoord = coords[i % coords.length];
      const sidewalkOffset = (i % 2 === 0 ? 1 : -1) * 14.5;
      let along = cg.min + ((i * 39) % cg.span);
      if (axis === 'x') {
        if (cg.rx === VENTURAS_ROAD_X) along = 285 + ((i * 37) % 150);
        else if (cg.rx === SOUTHPORT_ROAD_X) along = -115 + ((i * 37) % 150);
        else if (cg.rx === NORTHWOOD_ROAD_X) along = -35 + ((i * 37) % 150);
      }
      const px = axis === 'x' ? along : roadCoord + sidewalkOffset;
      const pz = axis === 'x' ? roadCoord + sidewalkOffset : along;
      const py = groundHeightAt(px, pz);

      const preset = PEDESTRIAN_PRESETS[i % PEDESTRIAN_PRESETS.length];
      const vis = createStylizedCharacterVisual({
        ...preset,
        contactShadowTex: this.textures.contactShadow,
      });
      vis.root.position.set(px, py, pz);
      this.scene.add(vis.root);
      this.peds.push({
        visual: vis,
        x: px,
        y: py,
        z: pz,
        spawnX: px,
        spawnZ: pz,
        yaw: axis === 'x' ? (dir === 1 ? Math.PI * 0.5 : -Math.PI * 0.5) : dir === 1 ? 0 : Math.PI,
        speed: 2.3 + (i % 3) * 0.35,
        walkPhase: i * 0.9,
        axis,
        dir,
        fleeTimer: 0,
        health: 50,
        downed: false,
        downTimer: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        tumbleAngle: 0,
      });
    }

    // Spawn Hard-Hat Construction Workers & Neon Club / Party House Dancers
    const skinTones = [0x8c593b, 0xc68860, 0x7a4b32, 0xd99b72];
    const dancerShirts = [0xec4899, 0x38bdf8, 0xfacc15, 0xa855f7, 0x22c55e];
    this.world.workerSpots.forEach((ws, idx) => {
      const isDancer = ws.role === 'dancer';
      const vis = createStylizedCharacterVisual({
        archetype: isDancer ? (idx % 2 === 0 ? 'woman_glam' : 'man_streetwear') : 'construction_worker',
        shirtColor: isDancer ? dancerShirts[idx % dancerShirts.length] : 0xf97316,
        pantsColor: isDancer ? 0x0f172a : 0x1e3a5f,
        skinColor: skinTones[idx % skinTones.length],
        hairColor: 0x1a1410,
        shoeColor: isDancer ? 0xf8fafc : 0x451a03,
        contactShadowTex: this.textures.contactShadow,
      });
      vis.root.position.set(ws.x, ws.y, ws.z);
      vis.root.rotation.y = ws.yaw;
      this.scene.add(vis.root);
      this.buildingWorkers.push({
        visual: vis,
        baseX: ws.x,
        y: ws.y,
        baseZ: ws.z,
        yaw: ws.yaw,
        patrolRadius: ws.patrolRadius,
        phase: idx * 1.15,
        role: isDancer ? 'dancer' : 'worker',
      });
    });

    // Spawn 3 Bespoke Suvan City Girlfriends with Floating Rose Heart Crystals
    for (const profile of GIRLFRIENDS) {
      const gy = groundHeightAt(profile.homePos.x, profile.homePos.z);
      const vis = createStylizedCharacterVisual({
        shirtColor: profile.dressHex,
        pantsColor: profile.dressHex,
        skinColor: profile.skinHex,
        hairColor: profile.hairHex,
        accentColor: profile.accentHex,
        archetype: 'woman_glam',
        isGirlfriend: true,
        contactShadowTex: this.textures.contactShadow,
      });
      vis.root.position.set(profile.homePos.x, gy, profile.homePos.z);
      this.scene.add(vis.root);
      this.girlfriends.push({
        profile,
        visual: vis,
        x: profile.homePos.x,
        y: gy,
        z: profile.homePos.z,
        yaw: Math.PI * 0.25,
        walkPhase: 0,
        danceTimer: 0,
        pose: 'none',
        poseTimer: 0,
        carriedByPlayer: false,
        inPlayerVehicle: false,
      });
    }

    // Rose-pink scenic date beacon
    this.dateBeacon = createBeaconVisual(0xf43f5e, 3.6, 18);
    this.dateBeacon.group.visible = false;
    this.scene.add(this.dateBeacon.group);
  }

  private getCityRoadGrid(
    x: number,
    z: number
  ): {
    roadX: number[];
    roadZ: number[];
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } {
    if (x > 200 && z > 180) {
      return { roadX: [305], roadZ: [268], minX: 265, maxX: 345, minZ: 235, maxZ: 305 };
    }
    if (x < -80 && z < -200) {
      return { roadX: [-135], roadZ: [-360], minX: -175, maxX: -95, minZ: -395, maxZ: -325 };
    }
    if (x > 200) {
      return {
        roadX: VENTURAS_ROAD_X,
        roadZ: VENTURAS_ROAD_Z,
        minX: 272,
        maxX: 448,
        minZ: -128,
        maxZ: 128,
      };
    }
    if (z > 180) {
      return {
        roadX: SOUTHPORT_ROAD_X,
        roadZ: SOUTHPORT_ROAD_Z,
        minX: -128,
        maxX: 48,
        minZ: 252,
        maxZ: 428,
      };
    }
    if (z < -200) {
      return {
        roadX: NORTHWOOD_ROAD_X,
        roadZ: NORTHWOOD_ROAD_Z,
        minX: -48,
        maxX: 128,
        minZ: -448,
        maxZ: -272,
      };
    }
    return { roadX: ROAD_X, roadZ: ROAD_Z, minX: -128, maxX: 128, minZ: -128, maxZ: 128 };
  }

  private spawnTrafficVehicle(
    kind: VehicleKind,
    x: number,
    z: number,
    customColor?: number
  ): VehicleEntity {
    const grid = this.getCityRoadGrid(x, z);
    const minSpacing = kind === 'bus' || kind === 'truck' || kind === 'kamaz' ? 22 : 18;

    const isSpotClear = (cx: number, cz: number): boolean => {
      for (const other of this.vehicles) {
        if (other.kind === 'maverick' && other.y > 4) continue;
        const need =
          other.kind === 'bus' || other.kind === 'truck' || other.kind === 'kamaz'
            ? Math.max(minSpacing, 22)
            : minSpacing;
        if (Math.hypot(other.x - cx, other.z - cz) < need) return false;
      }
      return true;
    };

    const sortedRx = [...grid.roadX].sort((a, b) => Math.abs(x - a) - Math.abs(x - b));
    const sortedRz = [...grid.roadZ].sort((a, b) => Math.abs(z - a) - Math.abs(z - b));
    const bestRxDist = Math.abs(x - sortedRx[0]);
    const bestRzDist = Math.abs(z - sortedRz[0]);
    const preferX = bestRzDist <= bestRxDist;

    let chosenAxis: 'x' | 'z' = preferX ? 'x' : 'z';
    let chosenLane = preferX ? sortedRz[0] : sortedRx[0];
    let chosenDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    let chosenVx =
      chosenAxis === 'x'
        ? THREE.MathUtils.clamp(x, grid.minX + 8, grid.maxX - 8)
        : chosenLane + (chosenDir === 1 ? -5.6 : 5.6);
    let chosenVz =
      chosenAxis === 'x'
        ? chosenLane + (chosenDir === 1 ? 5.6 : -5.6)
        : THREE.MathUtils.clamp(z, grid.minZ + 8, grid.maxZ - 8);

    // Search along city roads until finding a guaranteed non-overlapping spot!
    let found = isSpotClear(chosenVx, chosenVz);
    if (!found) {
      const axes: ('x' | 'z')[] = preferX ? ['x', 'z'] : ['z', 'x'];
      outer: for (let pass = 0; pass < 2; pass++) {
        const reqDist = pass === 0 ? minSpacing : 11;
        for (const ax of axes) {
          const lanes = ax === 'x' ? sortedRz : sortedRx;
          const minAlong = (ax === 'x' ? grid.minX : grid.minZ) + 10;
          const maxAlong = (ax === 'x' ? grid.maxX : grid.maxZ) - 10;
          const baseAlong = THREE.MathUtils.clamp(ax === 'x' ? x : z, minAlong, maxAlong);
          for (const lane of lanes) {
            for (let step = 0; step <= 8; step++) {
              const offset = step === 0 ? 0 : (step % 2 === 1 ? 1 : -1) * Math.ceil(step / 2) * 24;
              const along = THREE.MathUtils.clamp(
                baseAlong + offset,
                minAlong,
                maxAlong
              );
              for (const d of [1, -1] as const) {
                const cx = ax === 'x' ? along : lane + (d === 1 ? -5.6 : 5.6);
                const cz = ax === 'x' ? lane + (d === 1 ? 5.6 : -5.6) : along;
                let clear = true;
                for (const other of this.vehicles) {
                  if (other.kind === 'maverick' && other.y > 4) continue;
                  if (Math.hypot(other.x - cx, other.z - cz) < reqDist) {
                    clear = false;
                    break;
                  }
                }
                if (clear) {
                  chosenAxis = ax;
                  chosenLane = lane;
                  chosenDir = d;
                  chosenVx = cx;
                  chosenVz = cz;
                  found = true;
                  break outer;
                }
              }
            }
          }
        }
      }
    }

    const yaw =
      chosenAxis === 'x'
        ? chosenDir === 1
          ? Math.PI * 0.5
          : -Math.PI * 0.5
        : chosenDir === 1
          ? 0
          : Math.PI;

    const veh = this.spawnVehicle(kind, chosenVx, chosenVz, yaw, 'civilian', customColor);
    veh.aiAxis = chosenAxis;
    veh.aiDir = chosenDir;
    veh.aiLaneCoord = chosenLane;
    veh.speed = THREE.MathUtils.clamp(VEHICLE_SPECS[kind].maxSpeed * 0.34, 6.5, 18.0);
    return veh;
  }

  private spawnVehicle(
    kind: VehicleKind,
    x: number,
    z: number,
    yaw: number,
    aiRole: VehicleEntity['aiRole'],
    customColor?: number
  ): VehicleEntity {
    const spec = VEHICLE_SPECS[kind];
    const visual = createVehicleVisual(kind, customColor, this.textures.contactShadow);
    if (kind !== 'train' && kind !== 'metro') {
      visual.root.scale.setScalar(1.22);
    }
    const y =
      kind === 'ship'
        ? x < -170
          ? WATER_LEVEL_OCEAN
          : WATER_LEVEL_RIVER
        : kind === 'metro'
          ? 14.35
          : kind === 'train'
            ? railwayElevationAt(z) + 0.24
            : groundHeightAt(x, z) + (kind === 'maverick' ? 0.25 : 0);
    visual.root.position.set(x, y, z);
    visual.root.rotation.y = yaw;
    this.scene.add(visual.root);

    const entity: VehicleEntity = {
      id: this.nextVehicleId++,
      kind,
      name: spec.name,
      visual,
      x,
      y,
      z,
      vy: 0,
      yaw,
      speed: 0,
      lateralVel: 0,
      steerAngle: 0,
      health: spec.maxHealth,
      maxHealth: spec.maxHealth,
      fuel: 100,
      lowFuelWarned: false,
      airborne: false,
      airStartX: x,
      airStartZ: z,
      airTime: 0,
      aiRole,
      aiAxis: 'z',
      aiDir: 1,
      aiLaneCoord: 40,
      aiTurnCooldown: 0,
      pitchTilt: 0,
      rollTilt: 0,
      hydraulicOffset: 0,
      hydraulicVel: 0,
      rotorSpeed: 0,
      officersDeployed: 0,
    };
    this.vehicles.push(entity);
    if (kind === 'cuda' && this.hemiCudaTemplate) {
      this.attachHemiCudaModel(entity, this.hemiCudaTemplate);
    } else if (kind === 'ferrari' && this.ferrariTemplate) {
      this.attachHemiCudaModel(entity, this.ferrariTemplate);
    } else {
      const tpl = this.customCarTemplates.get(kind);
      if (tpl) this.attachHemiCudaModel(entity, tpl);
    }
    return entity;
  }

  private spawnPoliceOfficer(x: number, z: number, useRifle: boolean): EnemyEntity {
    const skins = [0xe4b28a, 0x9b6645, 0xd9a074, 0x7c4f35];
    const vis = createStylizedCharacterVisual({
      shirtColor: 0x172554, // LSPD dark navy patrol uniform
      pantsColor: 0x0f172a,
      skinColor: skins[this.nextEnemyId % skins.length],
      shoeColor: 0x09090b,
      contactShadowTex: this.textures.contactShadow,
      archetype: 'police_officer',
      isEnemy: true,
    });
    if (vis.pistolMesh) vis.pistolMesh.visible = !useRifle;
    if (vis.rifleMesh) vis.rifleMesh.visible = useRifle;

    const y = groundHeightAt(x, z);
    vis.root.position.set(x, y, z);
    this.scene.add(vis.root);

    const officer: EnemyEntity = {
      id: this.nextEnemyId++,
      visual: vis,
      x,
      y,
      z,
      yaw: Math.atan2(this.getActorX() - x, this.getActorZ() - z),
      health: useRifle ? 90 : 72,
      fireCooldown: 0.65 + Math.random() * 0.45,
      walkPhase: Math.random() * Math.PI * 2,
      missionOwned: false,
      isPolice: true,
      weaponKind: useRifle ? 'rifle' : 'pistol',
    };
    this.enemies.push(officer);
    return officer;
  }

  private spawnEnemy(x: number, z: number, missionOwned: boolean): EnemyEntity {
    const enemySkins = [0x7c4f35, 0xc98d63, 0x9b6645, 0xd9a074];
    const vis = createCharacterVisual(
      0x6b21a8, // Rival purple tactical street jacket
      0x18181b,
      enemySkins[this.nextEnemyId % enemySkins.length],
      this.textures.contactShadow,
      false,
      true
    );
    const y = groundHeightAt(x, z);
    vis.root.position.set(x, y, z);
    this.scene.add(vis.root);
    const enemy: EnemyEntity = {
      id: this.nextEnemyId++,
      visual: vis,
      x,
      y,
      z,
      yaw: 0,
      health: 75,
      fireCooldown: 1.0 + Math.random() * 0.8,
      walkPhase: Math.random() * 6,
      missionOwned,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  private clearMissionEnemies(): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].missionOwned) {
        this.scene.remove(this.enemies[i].visual.root);
        this.enemies.splice(i, 1);
      }
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('mousedown', this.handleMouseDown);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    dom.addEventListener('wheel', this.handleWheel, { passive: false });
    dom.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('mouseup', this.handleMouseUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handlePointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.hasHoverPos = false;
    if (!this.isPointerLocked) {
      this.isDraggingCamera = false;
      this.isPrimaryButtonHeld = false;
      if (!this.heldKeys.has('KeyJ')) {
        this.audio.stopPlayerGunshot();
      }
    }
  };

  public requestMouseLock(): void {
    if (this.disposed || this.mode !== 'playing' || this.uiOverlayOpen) return;
    const dom = this.renderer.domElement;
    if (document.pointerLockElement === dom) return;
    try {
      const maybePromise = dom.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Iframe or browser declined pointer lock; live hover-sync fallback stays active
        });
      }
    } catch {
      // Fallback hover-sync remains active
    }
  }

  public releaseMouseLock(): void {
    if (document.pointerLockElement === this.renderer.domElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore
      }
    }
    this.isPointerLocked = false;
    this.hasHoverPos = false;
  }

  public setUiOverlayOpen(open: boolean): void {
    this.uiOverlayOpen = open;
    this.hasHoverPos = false;
    if (open) {
      this.releaseMouseLock();
      this.isDraggingCamera = false;
      this.isPrimaryButtonHeld = false;
      this.rightMouseAiming = false;
      this.rightMouseLookBehind = false;
      this.audio.stopPlayerGunshot(true);
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
      return;
    }
    if (this.uiOverlayOpen && this.mode === 'title') {
      return;
    }

    const code = e.code;
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      ((code === 'AltLeft' || code === 'AltRight') && this.mode === 'playing')
    ) {
      e.preventDefault();
    }

    if (!this.heldKeys.has(code)) {
      this.justPressed.add(code);
    }
    this.heldKeys.add(code);

    if (this.mode === 'title' && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }

    if (code === 'Escape') {
      if (this.isPointerLocked) {
        this.releaseMouseLock();
      } else if (this.mode === 'playing') {
        this.setPaused(true);
      } else if (this.mode === 'paused') {
        this.setPaused(false);
      }
    }

    // Classic San Andreas type-anywhere Cheat Code listener
    if (this.mode === 'playing' && !e.repeat && e.key.length === 1 && /^[a-zA-Z0-9]$/.test(e.key)) {
      this.cheatBuffer = (this.cheatBuffer + e.key.toUpperCase()).slice(-12);
      if (this.cheatBuffer.endsWith('SICK')) {
        this.cheatBuffer = '';
        this.activateCheat('SICK');
      } else if (this.cheatBuffer.endsWith('CARRY')) {
        this.cheatBuffer = '';
        this.activateCheat('CARRY');
      } else {
        for (const ch of CHEAT_CODES) {
          if (ch.aliases.some((alias) => this.cheatBuffer.endsWith(alias))) {
            this.cheatBuffer = '';
            this.activateCheat(ch.code);
            break;
          }
        }
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
    if (e.code === 'KeyJ' && !this.isPrimaryButtonHeld) {
      this.audio.stopPlayerGunshot();
    }
  };

  private handleBlur = (): void => {
    this.heldKeys.clear();
    this.justPressed.clear();
    this.isDraggingCamera = false;
    this.isPrimaryButtonHeld = false;
    this.rightMouseAiming = false;
    this.rightMouseLookBehind = false;
    this.hudLookBehind = false;
    this.hasHoverPos = false;
    this.audio.stopPlayerGunshot(true);
  };

  private handlePointerLeave = (): void => {
    this.hasHoverPos = false;
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.mode !== 'playing' || this.switchAnim) return;
    e.preventDefault();
    if (this.cameraMode === 'cinematic') {
      const step = e.deltaY > 0 ? 1 : 3;
      this.cinematicShotIndex = (this.cinematicShotIndex + step) % 4;
      this.cinematicShotTimer = 0;
      return;
    }
    this.targetCameraZoom = THREE.MathUtils.clamp(
      this.targetCameraZoom + Math.sign(e.deltaY) * 0.08,
      -0.35,
      0.65
    );
    this.emitHud();
  };

  private applyCameraLookDelta(dx: number, dy: number, yawSens: number, pitchSens: number): void {
    this.camOrbitYaw -= dx * yawSens;
    const minPitch =
      this.cameraMode === 'first_person'
        ? -0.65
        : !this.currentVehicle || this.rightMouseAiming
          ? -0.68
          : -0.32;
    const maxPitch = this.cameraMode === 'first_person' ? 0.65 : 0.82;
    this.camOrbitPitch = THREE.MathUtils.clamp(
      this.camOrbitPitch + dy * pitchSens,
      minPitch,
      maxPitch
    );
    this.mouseLookIdleTimer = 0;
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.audio.unlock();
    if (this.mode !== 'playing') return;
    if (e.pointerType !== 'touch') return;

    if (!this.isPointerLocked && !this.uiOverlayOpen) {
      this.requestMouseLock();
    }
    this.isPrimaryButtonHeld = true;
    this.isDraggingCamera = !this.isPointerLocked;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.triggerPlayerAttack();
  };

  private handleMouseDown = (e: MouseEvent): void => {
    this.audio.unlock();
    if (this.mode !== 'playing' || this.uiOverlayOpen) return;

    if (e.button === 2) {
      e.preventDefault();
      if (this.currentVehicle?.kind === 'jcb' && this.fireCooldown <= 0) {
        this.performJcbConstruction(this.currentVehicle, 'backhoe');
      }
      if (this.cameraMode === 'cinematic') {
        this.cinematicShotIndex = (this.cinematicShotIndex + 1) % 4;
        this.cinematicShotTimer = 0;
      } else {
        if (!this.isPointerLocked && !this.uiOverlayOpen) {
          this.requestMouseLock();
        }
        if (
          !this.rightMouseAiming &&
          !this.currentVehicle &&
          this.cameraMode !== 'first_person' &&
          this.mouseLookIdleTimer > 1.0 &&
          Math.abs(this.camOrbitPitch - 0.22) < 0.08
        ) {
          this.camOrbitPitch = 0.0;
        }
        this.rightMouseAiming = true;
        if (!this.currentVehicle && this.cameraMode !== 'top_down') {
          this.playerYaw = this.camOrbitYaw + Math.PI;
        }
        this.emitHud();
      }
      return;
    }

    if (e.button !== 0) return;

    if (!this.isPointerLocked && !this.uiOverlayOpen && !this.rightMouseAiming) {
      this.requestMouseLock();
    }

    // Fire IMMEDIATELY on every left-click over the 3D viewport (even while holding right-click aim!)
    this.isPrimaryButtonHeld = true;
    this.isDraggingCamera = !this.isPointerLocked && !this.rightMouseAiming;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.triggerPlayerAttack();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.mode !== 'playing' || this.switchAnim) return;

    if (e.pointerType === 'mouse') {
      if ((e.buttons & 2) === 0 && this.rightMouseAiming) {
        this.rightMouseAiming = false;
        this.emitHud();
      }
      if ((e.buttons & 1) === 0 && this.isPrimaryButtonHeld) {
        this.isPrimaryButtonHeld = false;
        this.isDraggingCamera = false;
        if (!this.heldKeys.has('KeyJ')) {
          this.audio.stopPlayerGunshot();
        }
      }
    }

    // 1) Native 1:1 Pointer Lock mouse-look (GTA V PC feel)
    if (this.isPointerLocked) {
      const mx = THREE.MathUtils.clamp(e.movementX, -120, 120);
      const my = THREE.MathUtils.clamp(e.movementY, -120, 120);
      if (mx !== 0 || my !== 0) {
        this.applyCameraLookDelta(mx, my, 0.0028, 0.0024);
      }
      return;
    }

    // 2) Active drag fallback
    if (this.isDraggingCamera) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.applyCameraLookDelta(dx, dy, 0.0048, 0.0038);
      return;
    }

    // 3) Live hover-sync fallback over the 3D viewport when pointer lock isn't engaged
    if (!this.uiOverlayOpen && (e.target === this.renderer.domElement || this.rightMouseAiming)) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const relY = e.clientY - rect.top;
      // Leave top toolbar clear so reaching for HUD buttons doesn't spin the view
      if (!this.rightMouseAiming && relY < 62) {
        this.hasHoverPos = false;
        return;
      }
      if (this.hasHoverPos) {
        const dx = THREE.MathUtils.clamp(e.clientX - this.lastHoverX, -80, 80);
        const dy = THREE.MathUtils.clamp(e.clientY - this.lastHoverY, -80, 80);
        if (dx !== 0 || dy !== 0) {
          this.applyCameraLookDelta(dx, dy, 0.0042, 0.0032);
        }
      }
      this.lastHoverX = e.clientX;
      this.lastHoverY = e.clientY;
      this.hasHoverPos = true;
    } else {
      this.hasHoverPos = false;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') return;
    this.isDraggingCamera = false;
    this.isPrimaryButtonHeld = false;
    if (!this.heldKeys.has('KeyJ')) {
      this.audio.stopPlayerGunshot();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 2) {
      if (this.rightMouseAiming) {
        this.rightMouseAiming = false;
        this.emitHud();
      }
      return;
    }
    if (e.button === 0) {
      this.isDraggingCamera = false;
      this.isPrimaryButtonHeld = false;
      if (!this.heldKeys.has('KeyJ')) {
        this.audio.stopPlayerGunshot();
      }
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private handleContextRestored = (): void => {
    this.renderer.setSize(
      Math.max(1, this.container.clientWidth),
      Math.max(1, this.container.clientHeight)
    );
  };

  // --- PUBLIC ACTIONS ---

  public startGame(): void {
    this.audio.unlock();
    this.mode = 'playing';
    if (this.audio.getRadioStation() === 0 && !this.radioManuallyOff) {
      this.audio.setRadioStation(1);
    }
    this.requestMouseLock();
    this.showBanner({
      kind: 'district',
      title: 'Suvan City · Marcus',
      subtitle: 'F Enter Tractor/Cars · E Date Riya nearby · / SuvanPhone · C Camera Angles',
    });
    this.emitHud();
  }

  public switchCharacter(targetId: CharacterId): void {
    if (this.mode !== 'playing' || targetId === this.characterId || this.switchAnim) return;
    this.audio.unlock();
    this.specialActive = false;

    // Save outgoing character position
    this.charPositions[this.characterId] = {
      x: this.getActorX(),
      z: this.getActorZ(),
      yaw: this.getActorYaw(),
    };
    this.exitCurrentVehicleImmediate();
    for (const gf of this.girlfriends) {
      if (gf.carriedByPlayer) {
        gf.carriedByPlayer = false;
        if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
      }
    }

    const dest = this.charPositions[targetId];
    this.switchAnim = {
      t: 0,
      fromX: this.playerX,
      fromZ: this.playerZ,
      toX: dest.x,
      toZ: dest.z,
      targetId,
      swapped: false,
    };
    this.audio.playCharacterSwitch();
    this.emitHud();
  }

  public cycleCharacter(): void {
    const order: CharacterId[] = ['marcus', 'dante', 'vince', 'lucia', 'elena'];
    const next = order[(order.indexOf(this.characterId) + 1) % order.length];
    this.switchCharacter(next);
  }

  public toggleSpecialAbility(): void {
    if (this.mode !== 'playing' || this.switchAnim) return;
    this.audio.unlock();
    if (this.specialActive) {
      this.specialActive = false;
      this.audio.playSpecialAbility(false);
    } else if (this.specialMeter >= 15) {
      this.specialActive = true;
      this.audio.playSpecialAbility(true);
      const prof = PROTAGONISTS[this.characterId];
      this.showBanner({
        kind: 'info',
        title: prof.abilityName.toUpperCase(),
        subtitle: prof.abilityDesc,
      });
    }
    this.emitHud();
  }

  public setWeather(w: WeatherMode): void {
    this.weather = w;
    this.rainInst.visible = w === 'rain';
    this.applyTimeOfDay(this.timeOfDay);
    for (const mat of this.world.roadMats) {
      mat.roughness = w === 'rain' ? 0.2 : 0.84;
      mat.metalness = w === 'rain' ? 0.28 : 0.05;
      mat.needsUpdate = true;
    }
    this.audio.playPhoneBeep();
    this.showBanner({
      kind: 'info',
      title: w === 'rain' ? 'PACIFIC RAINSTORM' : 'CLEAR CALIFORNIA SKIES',
      subtitle: w === 'rain' ? 'Wet slick asphalt & heavy coastal rain' : 'Dry pavement restored',
    });
    this.emitHud();
  }

  public callMechanic(kind: VehicleKind): void {
    this.audio.unlock();
    const ax = this.getActorX();
    const az = this.getActorZ();
    const yaw = this.getActorYaw();
    const dist =
      kind === 'jumbojet'
        ? 15.5
        : kind === 'maverick' || kind === 'aeroplane' || kind === 'fighterjet'
          ? 11.0
          : kind === 'milktanker' || kind === 'oiltanker'
            ? 9.2
            : kind === 'monstertruck'
              ? 8.4
              : 7.2;
    const tx = THREE.MathUtils.clamp(ax + Math.sin(yaw) * dist, PLAYABLE_MIN_X + 8, PLAYABLE_MAX_X - 8);
    const tz = THREE.MathUtils.clamp(az + Math.cos(yaw) * dist, PLAYABLE_MIN_Z + 8, PLAYABLE_MAX_Z - 8);
    const safe = this.resolveCircleVsColliders(tx, tz, kind === 'jumbojet' ? 4.2 : 2.4, this.world.colliders);
    const colorMap: Partial<Record<VehicleKind, number>> = {
      tractor: 0xdc2626,
      infernus: 0xf8fafc,
      nrg500: 0xe11d48,
      maverick: 0x1e3a5f,
      voodoo: 0x15803d,
      banshee: 0xdc2626,
      sabre: 0x1f8a52,
    };
    const v = this.spawnVehicle(kind, safe.x, safe.z, yaw, 'parked', colorMap[kind]);
    this.spawnBurst(v.x, v.y + 1.2, v.z, 0x38bdf8, 16);
    this.audio.playPhoneBeep();
    this.showBanner({
      kind: 'info',
      title: 'MECHANIC DELIVERY',
      subtitle: `${v.name} dropped right ahead of you!`,
    });
    this.emitHud();
  }

  public buyShopItem(item: 'armor' | 'ammo' | 'rifle' | 'rpg'): void {
    this.audio.unlock();
    const prices = { armor: 400, ammo: 350, rifle: 800, rpg: 1500 };
    const cost = prices[item];
    if (this.save.cash < cost) {
      this.audio.playPhoneBeep();
      this.showBanner({
        kind: 'info',
        title: 'INSUFFICIENT FUNDS',
        subtitle: `Need $${cost.toLocaleString()} — run a heist or type HESOYAM`,
      });
      return;
    }

    this.save.cash -= cost;
    persistSaveData(this.save);
    this.audio.playPickup();

    if (item === 'armor') {
      this.armor = 100;
      this.health = 100;
      this.showBanner({
        kind: 'info',
        title: 'HEAVY ARMOR EQUIPPED',
        subtitle: '100 Armor + Full Health delivered',
      });
    } else if (item === 'ammo') {
      this.ammo = Math.min(999, this.ammo + 150);
      if (this.unlockedWeapons.includes('rpg')) {
        this.rpgAmmo = Math.min(25, this.rpgAmmo + 5);
      }
      this.showBanner({
        kind: 'info',
        title: 'AMMU-NATION DROP',
        subtitle: '+150 Rounds' + (this.unlockedWeapons.includes('rpg') ? ' + 5 Rockets' : ''),
      });
    } else if (item === 'rifle') {
      if (!this.unlockedWeapons.includes('rifle')) this.unlockedWeapons.push('rifle');
      this.ammo = Math.min(999, this.ammo + 120);
      this.setWeapon('rifle');
      this.showBanner({
        kind: 'info',
        title: 'CARBINE RIFLE UNLOCKED',
        subtitle: 'Press 5 · Rapid precision assault fire (+120 rounds)',
      });
    } else if (item === 'rpg') {
      if (!this.unlockedWeapons.includes('rpg')) this.unlockedWeapons.push('rpg');
      this.rpgAmmo = Math.min(25, this.rpgAmmo + 6);
      this.setWeapon('rpg');
      this.showBanner({
        kind: 'info',
        title: 'RPG-7 LAUNCHER UNLOCKED',
        subtitle: 'Press 6 · High-explosive rockets (+6 rockets)',
      });
    }
    this.emitHud();
  }

  public activateCheat(rawCode: string): void {
    this.audio.unlock();
    const norm = rawCode.trim().toUpperCase();

    if (norm === 'SICK' || norm === 'CARRY') {
      if (!this.activeDate) {
        const ax = this.getActorX();
        const az = this.getActorZ();
        let nearest: GirlfriendEntity | null = null;
        let bestDist = 14;
        for (const gf of this.girlfriends) {
          const d = Math.hypot(ax - gf.x, az - gf.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = gf;
          }
        }
        if (nearest) {
          this.activeDate = {
            girlfriendId: nearest.profile.id,
            funPct: 25,
            atScenicSpot: false,
            scenicBonusClaimed: false,
            dialogueLine: '',
            actionCooldown: 0,
          };
          positionBeacon(this.dateBeacon, nearest.profile.dateSpot.x, nearest.profile.dateSpot.z);
          this.dateBeacon.group.visible = true;
        }
      }
      if (this.activeDate) {
        this.activeDate.actionCooldown = 0;
        this.performRomanceAction(norm === 'SICK' ? 'kiss' : 'carry');
        if (this.mode === 'paused') {
          this.mode = 'playing';
          this.audio.setPaused(false);
        }
        this.emitHud();
      } else {
        this.showBanner({
          kind: 'info',
          title: 'NO DATE NEARBY',
          subtitle: `Walk near Riya, Camila, or Ananya to use ${norm}`,
        });
        if (this.mode === 'paused') {
          this.mode = 'playing';
          this.audio.setPaused(false);
        }
        this.emitHud();
      }
      return;
    }

    const match = CHEAT_CODES.find((c) => c.code === norm || c.aliases.includes(norm));
    if (!match) return;

    const ax = this.getActorX();
    const az = this.getActorZ();
    const yaw = this.getActorYaw();

    const spawnAhead = (kind: VehicleKind, dist: number, color?: number) => {
      const tx = THREE.MathUtils.clamp(ax + Math.sin(yaw) * dist, PLAYABLE_MIN_X + 8, PLAYABLE_MAX_X - 8);
      const tz = THREE.MathUtils.clamp(az + Math.cos(yaw) * dist, PLAYABLE_MIN_Z + 8, PLAYABLE_MAX_Z - 8);
      const safe = this.resolveCircleVsColliders(tx, tz, 2.4, this.world.colliders);
      const v = this.spawnVehicle(kind, safe.x, safe.z, yaw, 'parked', color);
      this.spawnBurst(v.x, v.y + 1.2, v.z, 0xfbbf24, 16);
      return v;
    };

    if (match.code === 'HESOYAM') {
      this.health = 100;
      this.armor = 100;
      if (this.currentVehicle) {
        this.currentVehicle.health = this.currentVehicle.maxHealth;
        this.currentVehicle.fuel = 100;
        this.currentVehicle.lowFuelWarned = false;
      }
      this.save.cash += 250000;
      persistSaveData(this.save);
    } else if (match.code === 'AEZAKMI') {
      this.neverWanted = !this.neverWanted;
      if (this.neverWanted) {
        this.wantedLevel = 0;
        this.wantedDecayTimer = 0;
        this.policeResponseTimer = 0;
        this.crimeHeat = 0;
        this.bustedTimer = 0;
        this.despawnPolice();
      }
    } else if (match.code === 'UZUMYMW') {
      this.ammo = 999;
      this.rpgAmmo = 25;
      this.unlockedWeapons = ['fists', 'pistol', 'smg', 'shotgun', 'rifle', 'rpg', 'extinguisher'];
      this.setWeapon('rpg');
    } else if (match.code === 'LUXURY') {
      spawnAhead('infernus', 7.5, 0xf8fafc);
    } else if (match.code === 'BIKE') {
      spawnAhead('nrg500', 6.2, 0xe11d48);
    } else if (match.code === 'CHOPPER') {
      spawnAhead('maverick', 10.5, 0x1e3a5f);
    } else if (match.code === 'LOWRIDER') {
      spawnAhead('voodoo', 7.5, 0x15803d);
    } else if (match.code === 'TRACTOR') {
      spawnAhead('tractor', 7.2, 0xdc2626);
    } else if (match.code === 'CUDA') {
      spawnAhead('cuda', 7.5);
    } else if (match.code === 'FERRARI') {
      spawnAhead('ferrari', 7.5);
    } else if (match.code === 'FIGHTERJET') {
      spawnAhead('fighterjet', 11.5);
    } else if (match.code === 'TANK') {
      spawnAhead('tank', 9.0);
    } else if (match.code === 'HUMVEE') {
      spawnAhead('humvee', 7.5);
    } else if (match.code === 'AMBULANCE') {
      spawnAhead('ambulance', 7.5);
    } else if (match.code === 'ELITA') {
      spawnAhead('elita', 5.8);
    } else if (match.code === 'REDBULL') {
      spawnAhead('kamaz', 8.5);
    } else if (match.code === 'JUMBO') {
      spawnAhead('jumbojet', 15.5, 0xf8fafc);
    } else if (match.code === 'MILKTANK') {
      spawnAhead('milktanker', 9.5);
    } else if (match.code === 'OILTANK') {
      spawnAhead('oiltanker', 9.5);
    } else if (match.code === 'ZEPTO') {
      spawnAhead('zepto', 7.2);
    } else if (match.code === 'BLINKIT') {
      spawnAhead('blinkit', 7.2);
    } else if (match.code === 'BIGBASKET') {
      spawnAhead('bigbasket', 7.8);
    } else if (match.code === 'AMAZON') {
      spawnAhead('amazon', 7.8);
    } else if (match.code === 'FLIPKART') {
      spawnAhead('flipkart', 8.0);
    } else if (match.code === 'TATA') {
      spawnAhead('tata', 7.5);
    } else if (match.code === 'MAHINDRA') {
      spawnAhead('mahindra', 7.2);
    } else if (match.code === 'JCB') {
      spawnAhead('jcb', 7.8);
    } else if (match.code === 'MONSTER') {
      spawnAhead('monstertruck', 8.4);
    } else if (match.code === 'JIO') {
      spawnAhead('jio', 7.2);
    } else if (match.code === 'AIRTEL') {
      spawnAhead('airtel', 7.2);
    } else if (match.code === 'FIRETRUCK') {
      spawnAhead('firetruck', 9.2);
      if (!this.unlockedWeapons.includes('extinguisher')) this.unlockedWeapons.push('extinguisher');
      this.setWeapon('extinguisher');
    } else if (match.code === 'MAXHEAT') {
      this.neverWanted = false;
      this.raiseWantedLevel(5);
    }

    this.audio.playCheatChime();
    this.showBanner({
      kind: 'cheat',
      title: 'CHEAT ACTIVATED',
      subtitle:
        match.code === 'AEZAKMI'
          ? this.neverWanted
            ? 'AEZAKMI — Never Wanted ON (LSPD Immune)'
            : 'AEZAKMI — Never Wanted OFF'
          : `${match.code} — ${match.label}`,
    });
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
    }
    this.emitHud();
  }

  public setPaused(paused: boolean): void {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.mode = paused ? 'paused' : 'playing';
    if (paused) {
      this.heldKeys.clear();
      this.releaseMouseLock();
      this.audio.setPaused(true);
    } else {
      this.audio.setPaused(false);
    }
    this.emitHud();
  }

  public respawnAtGrove(): void {
    const wasWasted = this.mode === 'wasted';
    this.audio.stopAllSounds(true);
    this.audio.setPaused(false);
    this.audio.unlock();
    this.audio.silenceContinuous();
    this.exitCurrentVehicleImmediate();
    this.inCableCar = false;
    this.paragliding = false;
    this.paragliderWing.visible = false;
    this.isSwimming = false;
    for (const gf of this.girlfriends) {
      if (gf.carriedByPlayer) {
        gf.carriedByPlayer = false;
        if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
      }
    }
    if (wasWasted) {
      // Reborn at Suvan Capital General Hospital!
      this.playerX = HOSPITAL_POS.x;
      this.playerZ = HOSPITAL_POS.z + 3;
      this.playerYaw = 0;
    } else {
      // Released back to Grove Safe House on Bail
      this.playerX = 136;
      this.playerZ = 116;
      this.playerYaw = Math.PI;
    }
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.playerVy = 0;
    this.health = 100;
    this.armor = 65;
    this.ammo = Math.max(this.ammo, 180);
    this.rpgAmmo = Math.max(this.rpgAmmo, 4);
    this.wantedLevel = 0;
    this.wantedDecayTimer = 0;
    this.policeResponseTimer = 0;
    this.policeSpawnCooldown = 0;
    this.crimeHeat = 0;
    this.bustedTimer = 0;
    this.despawnPolice();
    if (this.activeMissionDef) {
      this.cancelMission(false);
    }
    const nearGroveCar = this.vehicles.find((v) => Math.hypot(v.x - 132, v.z - 124) < 12);
    if (nearGroveCar) {
      nearGroveCar.health = nearGroveCar.maxHealth;
    } else {
      this.spawnVehicle('sabre', 132, 124, -Math.PI * 0.5, 'parked', 0x1f8a52);
    }
    this.mode = 'playing';
    if (wasWasted) {
      this.showBanner({
        kind: 'info',
        title: 'REBORN AT HOSPITAL',
        subtitle: `Discharged from ${HOSPITAL_POS.name} (-$200 medical fee)`,
      });
    }
    this.emitHud();
  }

  public setTimeOfDay(tod: TimeOfDay): void {
    this.timeOfDay = tod;
    this.save.timeOfDay = tod;
    persistSaveData(this.save);
    this.applyTimeOfDay(tod);
    this.emitHud();
  }

  public setWeapon(w: WeaponId): void {
    if (!this.unlockedWeapons.includes(w)) {
      this.showBanner({
        kind: 'info',
        title: w === 'rpg' ? 'RPG-7 LOCKED' : 'CARBINE LOCKED',
        subtitle: 'Buy it in SuvanPhone → Ammu-Nation, or type UZUMYMW',
      });
      return;
    }
    this.weapon = w;
    if (w !== 'fists') {
      this.lastFirearm = w;
    } else {
      this.audio.stopPlayerGunshot(true);
    }
    this.syncHeldWeaponVisual();
    this.emitHud();
  }

  public toggleWeaponBareHands(): void {
    if (this.mode !== 'playing' || this.switchAnim) return;
    if (this.weapon !== 'fists') {
      this.lastFirearm = this.weapon;
      this.setWeapon('fists');
    } else {
      const order: WeaponId[] = [this.lastFirearm, 'rifle', 'shotgun', 'smg', 'pistol', 'rpg', 'extinguisher'];
      const next = order.find((w) => w !== 'fists' && this.unlockedWeapons.includes(w)) ?? 'fists';
      this.setWeapon(next);
    }
  }

  private syncHeldWeaponVisual(): void {
    if (this.playerVisual.pistolMesh) {
      this.playerVisual.pistolMesh.visible = this.weapon === 'pistol';
    }
    if (this.playerVisual.smgMesh) {
      this.playerVisual.smgMesh.visible = this.weapon === 'smg';
    }
    if (this.playerVisual.shotgunMesh) {
      this.playerVisual.shotgunMesh.visible = this.weapon === 'shotgun';
    }
    if (this.playerVisual.rifleMesh) {
      this.playerVisual.rifleMesh.visible = this.weapon === 'rifle';
    }
    if (this.playerVisual.rpgMesh) {
      this.playerVisual.rpgMesh.visible = this.weapon === 'rpg';
    }
    if (this.playerVisual.extinguisherMesh) {
      this.playerVisual.extinguisherMesh.visible = this.weapon === 'extinguisher';
    }
  }

  private isLookingBehindActive(): boolean {
    return (
      this.mode === 'playing' &&
      !this.switchAnim &&
      this.cameraMode !== 'cinematic' &&
      this.cameraMode !== 'top_down' &&
      (this.rightMouseLookBehind ||
        this.hudLookBehind ||
        this.heldKeys.has('AltLeft') ||
        this.heldKeys.has('AltRight'))
    );
  }

  private isAimingActive(): boolean {
    return (
      this.mode === 'playing' &&
      !this.switchAnim &&
      this.rightMouseAiming &&
      this.cameraMode !== 'cinematic' &&
      this.cameraMode !== 'top_down'
    );
  }

  private syncPlayerVisualVisibility(): void {
    const hideForFirstPerson =
      !this.currentVehicle &&
      this.cameraMode === 'first_person' &&
      !this.switchAnim &&
      this.mode !== 'title';
    this.playerVisual.root.visible = !this.currentVehicle && !hideForFirstPerson;
  }

  public setCameraMode(mode: CameraMode, notify = true): void {
    this.cameraMode = mode;
    this.save.cameraMode = mode;
    persistSaveData(this.save);
    this.cinematicShotTimer = 0;
    if (mode !== 'first_person' && this.camOrbitPitch < 0.04) {
      this.camOrbitPitch = 0.22;
    } else if (mode === 'first_person') {
      this.camOrbitPitch = THREE.MathUtils.clamp(this.camOrbitPitch, -0.35, 0.35);
    }
    this.syncPlayerVisualVisibility();
    if (notify && this.mode === 'playing') {
      const meta = CAMERA_MODE_META[mode];
      this.showBanner({
        kind: 'info',
        title: meta.title,
        subtitle: meta.subtitle,
      });
    }
    this.emitHud();
  }

  public cycleCameraMode(): void {
    const idx = CAMERA_MODE_ORDER.indexOf(this.cameraMode);
    const next = CAMERA_MODE_ORDER[(idx + 1) % CAMERA_MODE_ORDER.length];
    this.setCameraMode(next, true);
  }

  public toggleFreeLook(): void {
    this.freeLookEnabled = !this.freeLookEnabled;
    this.save.freeLookEnabled = this.freeLookEnabled;
    persistSaveData(this.save);
    if (this.mode === 'playing') {
      this.showBanner({
        kind: 'info',
        title: this.freeLookEnabled ? 'FREE-LOOK ON' : 'AUTO-CENTER ON',
        subtitle: this.freeLookEnabled
          ? 'Camera stays at your custom angle while driving'
          : 'Camera smoothly recenters behind moving vehicles',
      });
    }
    this.emitHud();
  }

  public setHudLookBehind(active: boolean): void {
    this.hudLookBehind = active;
    this.emitHud();
  }

  public resetCameraView(): void {
    this.targetCameraZoom = 0;
    this.cameraZoom = 0;
    this.camOrbitPitch = this.cameraMode === 'first_person' ? 0.02 : 0.22;
    this.camOrbitYaw = this.getActorYaw() + Math.PI;
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public setMusicVolume(pct: number): void {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped > 0 && this.audio.isMuted()) {
      this.audio.setMuted(false);
    }
    this.audio.setMusicVolume(clamped);
    if (clamped > 0 && this.audio.getRadioStation() === 0) {
      this.radioManuallyOff = false;
      this.audio.setRadioStation(1);
    }
    this.save.musicVolume = clamped;
    persistSaveData(this.save);
    this.emitHud();
  }

  public setVehicleVolume(pct: number): void {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped > 0 && this.audio.isMuted()) {
      this.audio.setMuted(false);
    }
    this.audio.setVehicleVolume(clamped);
    this.save.vehicleVolume = clamped;
    persistSaveData(this.save);
    this.emitHud();
  }

  public cycleRadio(): void {
    const st = this.audio.cycleRadioStation();
    this.radioManuallyOff = st === 0;
    this.showBanner({
      kind: 'info',
      title: RADIO_STATIONS[st],
      subtitle: st === 0 ? 'Press R anytime for 6 Suvan City FM stations' : 'Now playing on Suvan City FM',
    });
    this.emitHud();
  }

  public inviteGirlfriend(id: GirlfriendId): void {
    this.audio.unlock();
    const gf = this.girlfriends.find((g) => g.profile.id === id);
    if (!gf) return;

    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
    }

    // Reset any previously active date girlfriend's riding flag
    for (const other of this.girlfriends) {
      if (other.profile.id !== id && other.inPlayerVehicle) {
        other.inPlayerVehicle = false;
        other.visual.root.visible = true;
      }
    }

    const ax = this.getActorX();
    const az = this.getActorZ();
    const yaw = this.getActorYaw();
    const distToPlayer = Math.hypot(gf.x - ax, gf.z - az);

    // If invited remotely via SuvanPhone, bring her right beside you so the date begins immediately!
    if (distToPlayer > 14) {
      const spawnX = THREE.MathUtils.clamp(ax + Math.cos(yaw) * 3.2, PLAYABLE_MIN_X + 6, PLAYABLE_MAX_X - 6);
      const spawnZ = THREE.MathUtils.clamp(az - Math.sin(yaw) * 3.2, PLAYABLE_MIN_Z + 6, PLAYABLE_MAX_Z - 6);
      const safe = this.resolveCircleVsColliders(spawnX, spawnZ, 0.7, this.world.colliders);
      gf.x = safe.x;
      gf.z = safe.z;
      gf.y = groundHeightAt(gf.x, gf.z);
    }

    gf.inPlayerVehicle = Boolean(this.currentVehicle);
    gf.visual.root.visible = !gf.inPlayerVehicle;
    gf.visual.root.position.set(gf.x, gf.y, gf.z);

    this.activeDate = {
      girlfriendId: id,
      funPct: 25,
      atScenicSpot: false,
      scenicBonusClaimed: false,
      dialogueLine: `Hey handsome! Take me to ${gf.profile.dateSpotName}, or let's flirt right here.`,
      actionCooldown: 0,
    };

    positionBeacon(this.dateBeacon, gf.profile.dateSpot.x, gf.profile.dateSpot.z);
    this.dateBeacon.group.visible = true;

    this.audio.playRomanceChime();
    this.audio.speakGirlfriendLine(
      `Hey handsome! Take me to ${gf.profile.dateSpotName}, or let's talk and grab drinks right here.`,
      gf.profile.id
    );
    this.spawnBurst(gf.x, gf.y + 1.5, gf.z, 0xf43f5e, 14, 2.6);
    this.showBanner({
      kind: 'romance',
      title: `DATE WITH ${gf.profile.name.toUpperCase()}`,
      subtitle: `Cruise to ${gf.profile.dateSpotName} or use Talk, Flirt, Drinks & Kiss below`,
    });
    this.emitHud();
  }

  public performRomanceAction(action: RomanceAction): void {
    this.audio.unlock();
    if (!this.activeDate) return;
    const gf = this.girlfriends.find((g) => g.profile.id === this.activeDate?.girlfriendId);
    if (!gf) return;

    if (this.activeDate.actionCooldown > 0) return;

    const prevAffinity = this.save.girlfriendAffinity[gf.profile.id] ?? 15;
    let deltaAff = 0;
    let deltaFun = 0;
    let burstColor = 0xf43f5e;
    let burstCount = 14;
    let nextPose: RomancePose = 'none';
    let poseDuration = 0;
    let desiredDist = 1.45;

    if (action === 'talk') {
      deltaAff = 8;
      deltaFun = 16;
      burstColor = 0x38bdf8;
      burstCount = 8;
      nextPose = 'talk';
      poseDuration = 2.8;
      desiredDist = 1.45;
    } else if (action === 'flirt') {
      deltaAff = 10;
      deltaFun = 18;
      burstColor = 0xfb7185;
      burstCount = 14;
      nextPose = 'flirt';
      poseDuration = 2.8;
      desiredDist = 1.3;
    } else if (action === 'drinks') {
      if (this.save.cash < 150) {
        this.audio.playPhoneBeep();
        this.showBanner({
          kind: 'info',
          title: 'NEED $150 FOR DRINKS',
          subtitle: 'Run a job or type HESOYAM for quick cash',
        });
        return;
      }
      this.save.cash -= 150;
      deltaAff = 14;
      deltaFun = 26;
      burstColor = 0xf59e0b;
      burstCount = 16;
      nextPose = 'drinks';
      poseDuration = 3.5;
      desiredDist = 1.2;
      this.tipsyTimer = Math.min(30, this.tipsyTimer + 20);
      this.audio.playGlassClink();
    } else if (action === 'roses') {
      if (this.save.cash < 250) {
        this.audio.playPhoneBeep();
        this.showBanner({
          kind: 'info',
          title: 'NEED $250 FOR ROSES',
          subtitle: 'Run a job or type HESOYAM for quick cash',
        });
        return;
      }
      this.save.cash -= 250;
      deltaAff = 18;
      deltaFun = 28;
      burstColor = 0xe11d48;
      burstCount = 20;
      nextPose = 'flirt';
      poseDuration = 2.5;
      desiredDist = 1.25;
    } else if (action === 'dance') {
      deltaAff = 12;
      deltaFun = 24;
      gf.danceTimer = 3.4;
      burstColor = 0xfbbf24;
      burstCount = 16;
      nextPose = 'none';
      poseDuration = 0;
    } else if (action === 'carry') {
      if (this.currentVehicle) {
        return;
      }

      if (gf.carriedByPlayer) {
        // Gently put girlfriend back down beside the player
        gf.carriedByPlayer = false;
        if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
        const dropX = this.playerX + Math.sin(this.playerYaw) * 1.2;
        const dropZ = this.playerZ + Math.cos(this.playerYaw) * 1.2;
        const safe = this.resolveCircleVsColliders(dropX, dropZ, 0.5, this.world.colliders);
        gf.x = safe.x;
        gf.z = safe.z;
        gf.y = groundHeightAt(gf.x, gf.z);
        gf.yaw = Math.atan2(this.playerX - gf.x, this.playerZ - gf.z);
        gf.visual.root.position.set(gf.x, gf.y, gf.z);
        gf.visual.root.rotation.y = gf.yaw;
        this.activeDate.dialogueLine = 'Put me down gently — that was amazing!';
        this.activeDate.actionCooldown = 0.6;
        this.audio.playRomanceChime();
        this.audio.speakGirlfriendLine(this.activeDate.dialogueLine, gf.profile.id);
        this.emitHud();
        return;
      }

      gf.carriedByPlayer = true;
      gf.inPlayerVehicle = false;
      gf.visual.root.visible = true;
      if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = false;
      gf.danceTimer = 0;
      gf.pose = 'none';
      gf.poseTimer = 0;
      this.playerRomanceTimer = 0;
      this.playerRomancePose = 'none';

      deltaAff = 12;
      deltaFun = 22;
      burstColor = 0xf43f5e;
      burstCount = 18;
      nextPose = 'none';
      poseDuration = 0;
    } else if (action === 'kiss') {
      if (gf.carriedByPlayer) {
        gf.carriedByPlayer = false;
        if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
      }
      deltaAff = 20;
      deltaFun = 35;
      this.health = Math.min(100, this.health + 20);
      this.specialMeter = Math.min(100, this.specialMeter + 25);
      burstColor = 0xf43f5e;
      burstCount = 26;
      nextPose = 'kiss';
      poseDuration = 2.8;
      desiredDist = 0.68;
    }

    // If doing another standing romance action while carrying, set her down first
    if (action !== 'carry' && gf.carriedByPlayer && !this.currentVehicle) {
      gf.carriedByPlayer = false;
      if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
    }

    // Bring player and girlfriend face-to-face on foot for real 3D kissing, flirting, talking & drinks!
    if (!this.currentVehicle && nextPose !== 'none') {
      gf.inPlayerVehicle = false;
      gf.visual.root.visible = true;
      gf.danceTimer = 0;

      // Orient player toward girlfriend (or keep current facing if overlapping)
      const dxToGf = gf.x - this.playerX;
      const dzToGf = gf.z - this.playerZ;
      if (Math.hypot(dxToGf, dzToGf) > 0.25) {
        this.playerYaw = Math.atan2(dxToGf, dzToGf);
      }

      const targetGfX = THREE.MathUtils.clamp(
        this.playerX + Math.sin(this.playerYaw) * desiredDist,
        PLAYABLE_MIN_X + 4,
        PLAYABLE_MAX_X - 4
      );
      const targetGfZ = THREE.MathUtils.clamp(
        this.playerZ + Math.cos(this.playerYaw) * desiredDist,
        PLAYABLE_MIN_Z + 4,
        PLAYABLE_MAX_Z - 4
      );
      const safe = this.resolveCircleVsColliders(targetGfX, targetGfZ, 0.42, this.world.colliders);
      gf.x = safe.x;
      gf.z = safe.z;
      gf.y = groundHeightAt(gf.x, gf.z);
      gf.yaw = Math.atan2(this.playerX - gf.x, this.playerZ - gf.z);
      gf.visual.root.position.set(gf.x, gf.y, gf.z);
      gf.visual.root.rotation.y = gf.yaw;
      gf.pose = nextPose;
      gf.poseTimer = poseDuration;

      this.playerRomancePose = nextPose;
      this.playerRomanceTimer = poseDuration;
    } else if (nextPose !== 'none') {
      gf.pose = nextPose;
      gf.poseTimer = poseDuration;
    }

    const nextAffinity = Math.min(100, prevAffinity + deltaAff);
    this.save.girlfriendAffinity[gf.profile.id] = nextAffinity;
    this.save.respect += 10;
    persistSaveData(this.save);

    this.activeDate.funPct = Math.min(100, this.activeDate.funPct + deltaFun);
    this.activeDate.actionCooldown = 1.2;
    const pool = ROMANCE_QUOTES[action];
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.activeDate.dialogueLine = line;

    const bx = gf.inPlayerVehicle ? this.getActorX() : (this.playerX + gf.x) * 0.5;
    const by = gf.inPlayerVehicle ? this.getActorY() + 1.8 : gf.y + 1.58;
    const bz = gf.inPlayerVehicle ? this.getActorZ() : (this.playerZ + gf.z) * 0.5;
    this.spawnBurst(bx, by, bz, burstColor, burstCount, 2.8);
    if (action === 'kiss' || action === 'roses' || action === 'drinks') {
      this.spawnBurst(bx, by + 0.25, bz, 0xfbbf24, 12, 3.2);
    }
    if (action !== 'drinks') {
      this.audio.playRomanceChime();
    }
    this.audio.speakGirlfriendLine(line, gf.profile.id);

    if (prevAffinity < 50 && nextAffinity >= 50) {
      this.showBanner({
        kind: 'romance',
        title: `${gf.profile.name.toUpperCase()} VIP PERK UNLOCKED`,
        subtitle: gf.profile.perkDesc,
      });
    } else if (action === 'drinks') {
      this.showBanner({
        kind: 'romance',
        title: 'CHEERS! SUNSET COCKTAILS',
        subtitle: `You & ${gf.profile.name} are feeling tipsy · Affinity ${nextAffinity}%`,
      });
    } else if (action === 'kiss') {
      this.showBanner({
        kind: 'romance',
        title: 'ROMANTIC KISS',
        subtitle: `${gf.profile.name} Affinity ${nextAffinity}% · +20 Health & +25% Special`,
      });
    }

    this.emitHud();
  }

  public claimGirlfriendPerk(id: GirlfriendId): void {
    this.audio.unlock();
    const gf = this.girlfriends.find((g) => g.profile.id === id);
    if (!gf) return;
    const aff = this.save.girlfriendAffinity[id] ?? 0;
    if (aff < 50) {
      this.audio.playPhoneBeep();
      this.showBanner({
        kind: 'info',
        title: 'AFFINITY TOO LOW',
        subtitle: `Reach 50% with ${gf.profile.name} (currently ${aff}%) by going on a date!`,
      });
      return;
    }

    if (id === 'riya') {
      this.save.cash += 2500;
      this.health = 100;
      this.armor = 100;
      persistSaveData(this.save);
      this.showBanner({
        kind: 'romance',
        title: "RIYA'S SWEETHEART GIFT",
        subtitle: 'Full Health, Full Armor & +$2,500 pocket cash!',
        rewardCash: 2500,
      });
    } else if (id === 'camila') {
      this.nitro = 100;
      if (this.currentVehicle) {
        this.currentVehicle.health = this.currentVehicle.maxHealth;
        this.currentVehicle.visual.paintMat.color.setHex(0xf59e0b);
        this.showBanner({
          kind: 'romance',
          title: "CAMILA'S VIP TUNE-UP",
          subtitle: '100% Nitro, Full Repair & Custom Gold Respray!',
        });
      } else {
        this.callMechanic('infernus');
        this.showBanner({
          kind: 'romance',
          title: "CAMILA'S VIP SUPERCAR",
          subtitle: 'Infernus GT dropped ahead with 100% Nitro!',
        });
      }
    } else if (id === 'ananya') {
      this.wantedLevel = 0;
      this.wantedDecayTimer = 0;
      this.policeResponseTimer = 0;
      this.crimeHeat = 0;
      this.bustedTimer = 0;
      this.despawnPolice();
      this.showBanner({
        kind: 'romance',
        title: "ANANYA'S VIP BAILOUT",
        subtitle: 'All LSPD heat & wanted stars cleared instantly!',
      });
    }

    this.audio.playRomanceChime();
    this.spawnBurst(this.getActorX(), this.getActorY() + 1.5, this.getActorZ(), 0xf43f5e, 18, 2.8);
    this.emitHud();
  }

  public endDate(): void {
    if (!this.activeDate) return;
    const gf = this.girlfriends.find((g) => g.profile.id === this.activeDate?.girlfriendId);
    const fun = Math.round(this.activeDate.funPct);
    const bonusRespect = Math.max(10, Math.round(fun * 0.5));
    const bonusCash = fun >= 60 ? 500 : 0;

    if (gf) {
      gf.inPlayerVehicle = false;
      gf.carriedByPlayer = false;
      if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
      gf.visual.root.visible = true;
      gf.danceTimer = 0;
      // Place her safely beside player or back at her lounge
      const ax = this.getActorX();
      const az = this.getActorZ();
      const safe = this.resolveCircleVsColliders(ax + 2.8, az + 2.2, 0.7, this.world.colliders);
      gf.x = safe.x;
      gf.z = safe.z;
      gf.y = groundHeightAt(gf.x, gf.z);
      gf.visual.root.position.set(gf.x, gf.y, gf.z);
    }

    this.dateBeacon.group.visible = false;
    this.activeDate = null;
    this.save.respect += bonusRespect;
    this.save.cash += bonusCash;
    persistSaveData(this.save);

    this.audio.playRomanceChime();
    this.showBanner({
      kind: 'romance',
      title: 'UNFORGETTABLE DATE',
      subtitle: gf ? `${gf.profile.name}: "Call me again on SuvanPhone soon!"` : 'See you soon!',
      rewardCash: bonusCash || undefined,
      rewardRespect: bonusRespect,
    });
    this.emitHud();
  }

  public startMissionById(id: MissionId): void {
    const def = MISSIONS.find((m) => m.id === id);
    if (!def) return;
    this.audio.unlock();
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
    }
    this.beginMission(def);
    this.emitHud();
  }

  public cancelMission(notify = true): void {
    this.activeMissionDef = null;
    this.activeMissionState = null;
    this.objectiveBeacon.group.visible = false;
    this.skyRingVisual.visible = false;
    this.waypointArrow.visible = false;
    this.clearMissionEnemies();
    if (this.missionTargetVehicle) {
      if (this.currentVehicle !== this.missionTargetVehicle) {
        this.missionTargetVehicle.aiRole = 'parked';
      }
      this.missionTargetVehicle = null;
    }
    this.updateStartBeaconsVisibility();
    if (notify) {
      this.showBanner({ kind: 'info', title: 'Mission Cancelled', subtitle: 'Free roam active' });
    }
    this.emitHud();
  }

  public teleportToDistrict(district: DistrictId): void {
    const coords: Record<DistrictId, { x: number; z: number; label: string }> = {
      grove: { x: 136, z: 116, label: 'Grove Cul-de-Sac' },
      downtown: { x: 32, z: 32, label: 'Downtown Los Palma' },
      beach: { x: -136, z: 58, label: 'Santa Playa Beach' },
      hills: { x: -12, z: -132, label: 'Vinewood Hills' },
      highway: { x: 222, z: 40, label: 'Inter-City Bridge' },
      venturas: { x: 360, z: 40, label: 'Venturas City' },
      southport: { x: -40, z: 340, label: 'Southport Harbor' },
      northwood: { x: 40, z: -360, label: 'Northwood Valley' },
      airport: { x: 492, z: -20, label: 'Suvan Intl Airport' },
      paleto_village: { x: -136, z: -360, label: 'Paleto Creek Village' },
      east_village: { x: 308, z: 270, label: 'East Valley Village' },
      desert: { x: 430, z: 275, label: 'Suvan Desert' },
    };
    const dest = coords[district];
    this.inCableCar = false;

    if (this.currentVehicle) {
      this.currentVehicle.x = dest.x;
      this.currentVehicle.z = dest.z;
      this.currentVehicle.y = groundHeightAt(dest.x, dest.z) + (this.currentVehicle.kind === 'maverick' ? 12 : 0);
      this.currentVehicle.speed = 0;
      this.currentVehicle.vy = 0;
    } else {
      this.playerX = dest.x;
      this.playerZ = dest.z;
      this.playerY = groundHeightAt(dest.x, dest.z);
      this.playerVy = 0;
    }
    this.showBanner({
      kind: 'district',
      title: dest.label.toUpperCase(),
      subtitle: 'Inter-City Fast Travel Complete',
    });
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setPaused(false);
    }
    this.emitHud();
  }

  // --- LIGHTING & SKY DOME ---

  private applyTimeOfDay(tod: TimeOfDay): void {
    const sky = this.world.skyUniforms;
    if (tod === 'sunset') {
      this.scene.background = new THREE.Color(0xe5985b);
      this.fog.color.setHex(0xe5985b);
      this.fog.density = 0.0023;
      this.sunLight.color.setHex(0xffc982);
      this.sunLight.intensity = 1.95;
      this.hemiLight.color.setHex(0xffd2a1);
      this.hemiLight.groundColor.setHex(0x4a3b34);
      this.hemiLight.intensity = 0.72;
      this.renderer.toneMappingExposure = 1.08;
      this.world.emissiveBuildingMats.forEach((m) => (m.emissiveIntensity = 0.34));
      this.world.streetLampMats.forEach((m) => (m.emissiveIntensity = 0.85));

      sky.uTopColor.value.set('#2b2f58');
      sky.uMidColor.value.set('#c4613b');
      sky.uHorizonColor.value.set('#f2a562');
      sky.uSunDir.value.set(-0.78, 0.22, 0.34).normalize();
      sky.uSunColor.value.set('#fff0bc');
      sky.uStarIntensity.value = 0.08;
    } else if (tod === 'noon') {
      this.scene.background = new THREE.Color(0x88bfe8);
      this.fog.color.setHex(0x9bc9ea);
      this.fog.density = 0.0018;
      this.sunLight.color.setHex(0xfff5dc);
      this.sunLight.intensity = 2.15;
      this.hemiLight.color.setHex(0xcbe6ff);
      this.hemiLight.groundColor.setHex(0x6e6252);
      this.hemiLight.intensity = 0.82;
      this.renderer.toneMappingExposure = 1.02;
      this.world.emissiveBuildingMats.forEach((m) => (m.emissiveIntensity = 0.05));
      this.world.streetLampMats.forEach((m) => (m.emissiveIntensity = 0.1));

      sky.uTopColor.value.set('#2563a8');
      sky.uMidColor.value.set('#68aee3');
      sky.uHorizonColor.value.set('#cbe4f5');
      sky.uSunDir.value.set(-0.35, 0.86, 0.38).normalize();
      sky.uSunColor.value.set('#fffbe8');
      sky.uStarIntensity.value = 0.0;
    } else {
      this.scene.background = new THREE.Color(0x111827);
      this.fog.color.setHex(0x131b2e);
      this.fog.density = 0.0031;
      this.sunLight.color.setHex(0x8aa8e6);
      this.sunLight.intensity = 0.65;
      this.hemiLight.color.setHex(0x3a4d78);
      this.hemiLight.groundColor.setHex(0x16141a);
      this.hemiLight.intensity = 0.55;
      this.renderer.toneMappingExposure = 1.12;
      this.world.emissiveBuildingMats.forEach((m) => (m.emissiveIntensity = 1.3));
      this.world.streetLampMats.forEach((m) => (m.emissiveIntensity = 1.95));

      sky.uTopColor.value.set('#050814');
      sky.uMidColor.value.set('#0f1a33');
      sky.uHorizonColor.value.set('#1f2c4a');
      sky.uSunDir.value.set(0.5, 0.6, -0.5).normalize();
      sky.uSunColor.value.set('#c7d9ff');
      sky.uStarIntensity.value = 1.0;
    }

    if (this.weather === 'rain') {
      this.fog.density *= 1.55;
      this.sunLight.intensity *= 0.58;
      sky.uTopColor.value.lerp(_colorTmp.set('#1e293b'), 0.65);
      sky.uMidColor.value.lerp(_colorTmp.set('#334155'), 0.62);
      sky.uHorizonColor.value.lerp(_colorTmp.set('#475569'), 0.55);
      sky.uStarIntensity.value *= 0.15;
    }
  }

  // --- MISSIONS ---

  private beginMission(def: MissionDefinition): void {
    this.missionsMode = true;
    this.clearMissionEnemies();
    this.activeMissionDef = def;
    this.missionTargetVehicle = null;
    this.skyRingVisual.visible = false;

    if (def.type === 'hotwire') {
      const target = this.spawnVehicle('banshee', -184, 18, Math.PI * 0.5, 'mission_target', 0xdc2626);
      this.missionTargetVehicle = target;
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: def.checkpoints[0].label,
        stepIndex: 0,
        totalSteps: 2,
        timeRemaining: null,
        targetPos: { x: target.x, z: target.z },
        stage: 'pickup_car',
      };
      positionBeacon(this.objectiveBeacon, target.x, target.z);
      this.objectiveBeacon.group.visible = true;
    } else if (def.type === 'evade') {
      this.raiseWantedLevel(3);
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: 'Survive 3-Star LSPD Pursuit (30s)',
        stepIndex: 0,
        totalSteps: 2,
        timeRemaining: null,
        surviveRemaining: 30,
        targetPos: null,
        stage: 'survive',
      };
      this.objectiveBeacon.group.visible = false;
    } else if (def.type === 'combat') {
      // Spawn 5 Rival Purple Crew Enforcers around Downtown Plaza!
      const spots = [
        { x: 14, z: 26 },
        { x: 24, z: 22 },
        { x: 8, z: 28 },
        { x: 25, z: 12 },
        { x: 4, z: 14 },
      ];
      spots.forEach((sp) => this.spawnEnemy(sp.x, sp.z, true));
      this.ammo = Math.max(this.ammo, 80);
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: 'Eliminate 5 Rival Enforcers at Downtown Plaza',
        stepIndex: 0,
        totalSteps: 5,
        enemiesRemaining: 5,
        timeRemaining: null,
        targetPos: { x: 15, z: 24 },
        stage: 'combat',
      };
      positionBeacon(this.objectiveBeacon, 15, 24);
      this.objectiveBeacon.group.visible = true;
    } else if (def.type === 'heist') {
      // Flagship GTA V Bank Heist: 6 Armored Security Guards at Downtown Pacific Bank Plaza!
      const bankGuards = [
        { x: 10, z: 26 },
        { x: 22, z: 26 },
        { x: 4, z: 20 },
        { x: 26, z: 18 },
        { x: 16, z: 10 },
        { x: 8, z: 12 },
      ];
      bankGuards.forEach((sp) => {
        const g = this.spawnEnemy(sp.x, sp.z, true);
        g.health = 95;
        g.visual.shirtMat.color.setHex(0x1e293b); // Tactical Armored Guard vest
      });
      this.ammo = Math.max(this.ammo, 120);
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: 'Storm Pacific Bank: Eliminate 6 Armored Guards',
        stepIndex: 0,
        totalSteps: 2,
        enemiesRemaining: 6,
        timeRemaining: null,
        targetPos: { x: 14, z: 22 },
        stage: 'bank_combat',
      };
      positionBeacon(this.objectiveBeacon, 14, 22);
      this.objectiveBeacon.group.visible = true;
    } else if (def.type === 'chopper') {
      // Ensure a Maverick helicopter is ready on Santa Playa Helipad
      let heli = this.vehicles.find((v) => v.kind === 'maverick');
      if (!heli) {
        heli = this.spawnVehicle('maverick', -144, 72, Math.PI * 0.5, 'parked', 0x1e3a5f);
      } else if (this.currentVehicle !== heli) {
        heli.x = -144;
        heli.z = 72;
        heli.y = groundHeightAt(-144, 72) + 0.25;
        heli.health = heli.maxHealth;
      }

      const first = def.checkpoints[0];
      const inHeli = this.currentVehicle?.kind === 'maverick';
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: inHeli ? first.label : 'Board Maverick Chopper at Santa Playa Helipad (Press F)',
        stepIndex: 0,
        totalSteps: def.checkpoints.length,
        timeRemaining: def.timeLimitSec ?? 125,
        targetPos: inHeli ? { x: first.x, z: first.z } : { x: heli.x, z: heli.z },
        targetY: inHeli ? first.y ?? 26 : 4,
        stage: 'fly',
      };
      this.objectiveBeacon.group.visible = !inHeli;
      if (!inHeli) {
        positionBeacon(this.objectiveBeacon, heli.x, heli.z);
      } else {
        this.skyRingVisual.position.set(first.x, first.y ?? 26, first.z);
        this.skyRingVisual.visible = true;
      }
    } else {
      const first = def.checkpoints[0];
      this.activeMissionState = {
        id: def.id,
        title: def.title,
        objective: first.label,
        stepIndex: 0,
        totalSteps: def.checkpoints.length,
        timeRemaining: def.timeLimitSec ?? null,
        targetPos: { x: first.x, z: first.z },
      };
      positionBeacon(this.objectiveBeacon, first.x, first.z);
      this.objectiveBeacon.group.visible = true;
    }

    this.updateStartBeaconsVisibility();
    this.audio.playPickup();
    this.showBanner({
      kind: 'info',
      title: def.title,
      subtitle: def.summary,
    });
  }

  public toggleMissionsMode(): void {
    this.missionsMode = !this.missionsMode;
    if (!this.missionsMode && this.activeMissionDef) {
      this.cancelMission(false);
    }
    this.updateStartBeaconsVisibility();
    this.showBanner({
      kind: 'info',
      title: this.missionsMode ? 'MISSIONS MODE ON' : 'FREE ROAM MODE',
      subtitle: this.missionsMode
        ? 'Mission beacons visible on map & streets'
        : 'Mission beacons hidden · Clean open-world roam',
    });
    this.bannerTimer = 1.4;
    this.emitHud();
  }

  private updateStartBeaconsVisibility(): void {
    const show = this.missionsMode && this.activeMissionDef === null;
    this.startBeacons.forEach((b) => {
      b.group.visible = show;
    });
  }

  private completeMission(): void {
    if (!this.activeMissionDef) return;
    const def = this.activeMissionDef;

    this.save.cash += def.rewardCash;
    this.save.respect += def.rewardRespect;
    if (!this.save.completedMissions.includes(def.id)) {
      this.save.completedMissions.push(def.id);
    }
    persistSaveData(this.save);

    this.activeMissionDef = null;
    this.activeMissionState = null;
    this.objectiveBeacon.group.visible = false;
    this.skyRingVisual.visible = false;
    this.waypointArrow.visible = false;
    this.missionTargetVehicle = null;
    this.clearMissionEnemies();
    this.updateStartBeaconsVisibility();

    this.audio.playMissionPassed();
    this.spawnBurst(this.getActorX(), this.getActorY() + 2, this.getActorZ(), 0xfbbf24, 22);
    this.showBanner({
      kind: 'mission_passed',
      title: 'MISSION PASSED',
      subtitle: def.title,
      rewardCash: def.rewardCash,
      rewardRespect: def.rewardRespect,
    });
    this.emitHud();
  }

  private failMission(reason: string): void {
    if (!this.activeMissionDef) return;
    const title = this.activeMissionDef.title;
    this.cancelMission(false);
    this.showBanner({
      kind: 'mission_failed',
      title: 'MISSION FAILED',
      subtitle: `${title} — ${reason}`,
    });
    this.emitHud();
  }

  // --- COMBAT, GUNS, DRIVE-BY & VEHICLE EXPLOSIONS ---

  private spawnCashDrop(x: number, z: number, amount: number): void {
    const mesh = new THREE.Mesh(this.cashDropGeo, this.cashDropMat);
    mesh.position.set(x, groundHeightAt(x, z) + 0.25, z);
    this.scene.add(mesh);
    this.cashDrops.push({ x, z, amount, life: 28, mesh });
  }

  private panicNearbyPeds(cx: number, cz: number, radius: number): void {
    for (const p of this.peds) {
      if (p.downed) continue;
      if (Math.hypot(p.x - cx, p.z - cz) < radius) {
        p.fleeTimer = Math.max(p.fleeTimer, 5.5);
      }
    }
  }

  private hitPedestrian(
    p: PedestrianEntity,
    damage: number,
    impulseX: number,
    impulseZ: number,
    fromWeapon: boolean
  ): void {
    if (p.downed) return;
    p.health -= damage;
    this.spawnBurst(p.x, p.y + 1.1, p.z, 0xef4444, 6);
    this.panicNearbyPeds(p.x, p.z, 22);

    if (p.health <= 0 || !fromWeapon) {
      p.downed = true;
      p.downTimer = 11;
      const mag = Math.max(0.1, Math.hypot(impulseX, impulseZ));
      const launchSpeed = fromWeapon ? 7.5 : THREE.MathUtils.clamp(mag * 0.72, 6, 20);
      p.vx = (impulseX / mag) * launchSpeed;
      p.vz = (impulseZ / mag) * launchSpeed;
      p.vy = fromWeapon ? 3.8 : THREE.MathUtils.clamp(mag * 0.34, 4.2, 10.5);
      p.tumbleAngle = 0;
      const dropAmt = 45 + Math.floor(Math.random() * 75);
      this.spawnCashDrop(p.x, p.z, dropAmt);
      this.addCrimeHeat(fromWeapon ? 0.85 : 0.65);
    } else {
      p.fleeTimer = 6;
      this.addCrimeHeat(0.4);
    }
  }

  private explodeVehicle(v: VehicleEntity): void {
    if (v === this.currentVehicle) {
      this.triggerWasted('Vehicle Exploded');
      return;
    }
    this.audio.playExplosion();
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.85);
    this.spawnBurst(v.x, v.y + 1.2, v.z, 0xf97316, 20, 6);
    this.spawnBurst(v.x, v.y + 1.6, v.z, 0xfef08a, 14, 9);
    this.spawnBurst(v.x, v.y + 1.0, v.z, 0x292524, 10, 4);

    // Blast radius knocks down nearby peds & enemies
    for (const p of this.peds) {
      const d = Math.hypot(p.x - v.x, p.z - v.z);
      if (d < 9.5) {
        this.hitPedestrian(p, 100, p.x - v.x, p.z - v.z, false);
      }
    }
    for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
      const en = this.enemies[ei];
      if (Math.hypot(en.x - v.x, en.z - v.z) < 9.5) {
        this.damageEnemy(en, 100);
      }
    }

    this.raiseWantedLevel(Math.min(5, Math.max(2, this.wantedLevel + 1)));

    const idx = this.vehicles.indexOf(v);
    if (idx !== -1) {
      this.scene.remove(v.visual.root);
      this.vehicles.splice(idx, 1);
    }
  }

  private triggerPlayerAttack(): void {
    if (this.fireCooldown > 0) return;

    const inVeh = this.currentVehicle !== null;
    if (inVeh && this.currentVehicle?.kind === 'maverick') {
      this.audio.stopPlayerGunshot(true);
      return;
    }

    // Armed Fighter Jet Missiles & Rhino Battle Tank 120mm Cannon Shells!
    if (
      inVeh &&
      this.currentVehicle &&
      (this.currentVehicle.kind === 'fighterjet' || this.currentVehicle.kind === 'tank')
    ) {
      const veh = this.currentVehicle;
      const isJet = veh.kind === 'fighterjet';
      this.fireCooldown = isJet ? 0.28 : 0.78;
      this.audio.unlock();
      this.audio.playGunshot('rpg');
      this.shakeIntensity = Math.max(this.shakeIntensity, isJet ? 0.25 : 0.6);

      const dirX = Math.sin(veh.yaw);
      const dirZ = Math.cos(veh.yaw);
      const muzzleDist = isJet ? 4.8 : 4.6;
      const muzzleY = veh.y + (isJet ? 1.15 : 2.15);
      const projSpd = isJet ? 115 : 68;
      const vy = isJet ? (veh.y > 6 ? -12 : 0) : -0.4;
      this.spawnProjectile(
        true,
        veh.x + dirX * muzzleDist,
        muzzleY,
        veh.z + dirZ * muzzleDist,
        dirX * projSpd,
        vy,
        dirZ * projSpd,
        isJet ? 220 : 280,
        true
      );
      this.spawnBurst(
        veh.x + dirX * muzzleDist,
        muzzleY,
        veh.z + dirZ * muzzleDist,
        0xf97316,
        10
      );
      return;
    }

    // JCB 3DX Excavator Front Loader Construct & Building Demolition (Left Click / J)
    if (inVeh && this.currentVehicle?.kind === 'jcb') {
      this.performJcbConstruction(this.currentVehicle, 'front');
      return;
    }

    // Suvan LSFD Fire Engine Roof Water & CO2 Foam Cannon (Left Click / J)
    if (inVeh && this.currentVehicle?.kind === 'firetruck') {
      this.fireCooldown = 0.14;
      const ft = this.currentVehicle;
      this.audio.playExtinguisherSpray();
      const fx = Math.sin(ft.yaw);
      const fz = Math.cos(ft.yaw);
      for (let step = 3; step <= 18; step += 3) {
        this.spawnBurst(ft.x + fx * step, ft.y + 2.2, ft.z + fz * step, 0xe0f2fe, 5, 4.5);
      }
      for (const ov of this.vehicles) {
        if (ov === ft) continue;
        if (Math.hypot(ov.x - (ft.x + fx * 10), ov.z - (ft.z + fz * 10)) < 9.5) {
          ov.health = Math.min(ov.maxHealth, ov.health + 22);
        }
      }
      for (const en of this.enemies) {
        if (Math.hypot(en.x - (ft.x + fx * 9), en.z - (ft.z + fz * 9)) < 7.5) {
          this.damageEnemy(en, 18);
        }
      }
      return;
    }

    // Handheld CO2 Fire Extinguisher Spray (Digit 7 / Equipped at Fire Center)
    if (!inVeh && this.weapon === 'extinguisher') {
      this.fireCooldown = 0.14;
      this.audio.playExtinguisherSpray();
      const aimYaw = this.cameraMode === 'top_down' ? this.playerYaw : this.camOrbitYaw + Math.PI;
      const fx = Math.sin(aimYaw);
      const fz = Math.cos(aimYaw);
      for (let step = 1.6; step <= 7.5; step += 1.6) {
        this.spawnBurst(this.playerX + fx * step, this.playerY + 1.25, this.playerZ + fz * step, 0xf8fafc, 4, 3.2);
      }
      for (const ov of this.vehicles) {
        if (Math.hypot(ov.x - (this.playerX + fx * 4.5), ov.z - (this.playerZ + fz * 4.5)) < 6.0) {
          ov.health = Math.min(ov.maxHealth, ov.health + 16);
        }
      }
      for (const en of this.enemies) {
        if (Math.hypot(en.x - (this.playerX + fx * 4.5), en.z - (this.playerZ + fz * 4.5)) < 5.5) {
          this.damageEnemy(en, 14);
        }
      }
      return;
    }

    // On-foot melee fists punch (hits rival enemies AND pedestrians!)
    if (!inVeh && this.weapon === 'fists') {
      this.audio.stopPlayerGunshot(true);
      this.playerPunchTimer = 0.28;
      this.fireCooldown = 0.34;
      this.audio.playImpact(0.32);

      const fwdX = Math.sin(this.playerYaw);
      const fwdZ = Math.cos(this.playerYaw);

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        if (Math.hypot(en.x - this.playerX, en.z - this.playerZ) < 3.1) {
          this.damageEnemy(en, 40);
        }
      }
      for (const p of this.peds) {
        if (p.downed) continue;
        if (Math.hypot(p.x - this.playerX, p.z - this.playerZ) < 2.8) {
          this.hitPedestrian(p, 55, fwdX * 9, fwdZ * 9, true);
          this.audio.playImpact(0.5);
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.2);
          break;
        }
      }
      return;
    }

    // Drive-by defaults to 9mm if player is on fists, extinguisher or RPG while driving
    const activeGun: 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'rpg' =
      this.weapon === 'fists' || this.weapon === 'extinguisher'
        ? 'pistol'
        : inVeh && this.weapon === 'rpg'
          ? 'pistol'
          : this.weapon;

    const dmgMult =
      this.specialActive && this.characterId === 'vince'
        ? 2.0
        : this.specialActive && this.characterId === 'lucia'
          ? 1.6
          : 1.0;

    if (activeGun === 'rpg') {
      if (this.rpgAmmo <= 0) {
        this.audio.stopPlayerGunshot(true);
        this.showBanner({
          kind: 'info',
          title: 'OUT OF ROCKETS',
          subtitle: 'Buy Ammo Refill on SuvanPhone or type UZUMYMW',
        });
        this.fireCooldown = 0.45;
        return;
      }
      this.rpgAmmo = Math.max(0, this.rpgAmmo - 1);
      this.fireCooldown = 1.05;
    } else {
      if (this.ammo <= 0) {
        this.audio.stopPlayerGunshot(true);
        this.showBanner({
          kind: 'info',
          title: 'OUT OF AMMO',
          subtitle: 'Buy Ammo on SuvanPhone or type UZUMYMW for 999 ammo',
        });
        this.fireCooldown = 0.4;
        return;
      }
      this.ammo = Math.max(0, this.ammo - 1);
      this.fireCooldown =
        activeGun === 'smg'
          ? 0.1
          : activeGun === 'rifle'
            ? 0.13
            : activeGun === 'shotgun'
              ? 0.62
              : 0.26;
    }

    this.audio.unlock();
    this.playerPunchTimer = 0.16;
    this.audio.playGunshot(activeGun, true, this.isPrimaryButtonHeld || this.heldKeys.has('KeyJ'));
    this.shakeIntensity = Math.max(
      this.shakeIntensity,
      activeGun === 'rpg'
        ? 0.55
        : activeGun === 'shotgun'
          ? 0.38
          : activeGun === 'rifle'
            ? 0.16
            : activeGun === 'smg'
              ? 0.12
              : 0.18
    );

    const ox = this.getActorX();
    const oy = this.getActorY();
    const oz = this.getActorZ();

    // Aim along camera forward (free aim when holding Right-Click; subtle assist during hip-fire)
    let aimYaw = this.cameraMode === 'top_down' ? this.getActorYaw() : this.camOrbitYaw + Math.PI;
    const aimPitch =
      this.cameraMode === 'top_down'
        ? 0
        : this.rightMouseAiming || this.cameraMode === 'first_person'
          ? THREE.MathUtils.clamp(this.camOrbitPitch, -0.68, 0.72)
          : 0;
    let bestTarget: { x: number; z: number } | null = null;
    let bestDist = 56;
    const camFwdX = Math.sin(aimYaw);
    const camFwdZ = Math.cos(aimYaw);

    if (!this.rightMouseAiming) {
      // 1) Prioritize armed enemies & on-foot LSPD police officers
      for (const en of this.enemies) {
        const dx = en.x - ox;
        const dz = en.z - oz;
        const dist = Math.hypot(dx, dz);
        if (dist < bestDist && dist > 0.5) {
          const dot = (dx * camFwdX + dz * camFwdZ) / dist;
          if (dot > 0.45) {
            bestDist = dist;
            bestTarget = en;
          }
        }
      }
      // 2) Also lock onto pursuing LSPD police cruisers!
      if (!bestTarget) {
        for (const v of this.vehicles) {
          if (v === this.currentVehicle || (v.aiRole !== 'police' && v.kind !== 'cruiser')) continue;
          const dx = v.x - ox;
          const dz = v.z - oz;
          const dist = Math.hypot(dx, dz);
          if (dist < 52 && dist > 1.2) {
            const dot = (dx * camFwdX + dz * camFwdZ) / dist;
            if (dot > 0.62) {
              bestDist = dist;
              bestTarget = v;
            }
          }
        }
      }
      // 3) Subtle assist on sidewalk pedestrians directly under crosshair
      if (!bestTarget) {
        for (const p of this.peds) {
          if (p.downed) continue;
          const dx = p.x - ox;
          const dz = p.z - oz;
          const dist = Math.hypot(dx, dz);
          if (dist < 28 && dist > 0.5) {
            const dot = (dx * camFwdX + dz * camFwdZ) / dist;
            if (dot > 0.86) {
              bestDist = dist;
              bestTarget = p;
            }
          }
        }
      }
    }

    if (bestTarget) {
      aimYaw = Math.atan2(bestTarget.x - ox, bestTarget.z - oz);
    }

    if (!inVeh) {
      this.playerYaw = aimYaw;
    }

    const muzzleY = inVeh ? oy + 1.25 : oy + 1.38;
    const muzzleDist = inVeh ? 1.5 : 0.95;
    const horizScale = Math.cos(aimPitch);
    const vertDir = -Math.sin(aimPitch);

    if (activeGun === 'rpg') {
      const dirX = Math.sin(aimYaw) * horizScale;
      const dirZ = Math.cos(aimYaw) * horizScale;
      const rVy = aimPitch !== 0 ? vertDir * 46 : -0.35;
      this.spawnProjectile(
        true,
        ox + dirX * (muzzleDist + 0.4),
        muzzleY + 0.08,
        oz + dirZ * (muzzleDist + 0.4),
        dirX * 46,
        rVy,
        dirZ * 46,
        240 * dmgMult,
        true
      );
      this.spawnBurst(ox + dirX * muzzleDist, muzzleY, oz + dirZ * muzzleDist, 0xf97316, 8);
    } else if (activeGun === 'shotgun') {
      // 5-pellet wide spread Pump Shotgun blast!
      const pellets = [-0.13, -0.065, 0, 0.065, 0.13];
      for (const off of pellets) {
        const ang = aimYaw + off + (Math.random() - 0.5) * 0.03;
        const dx = Math.sin(ang) * horizScale;
        const dz = Math.cos(ang) * horizScale;
        this.spawnProjectile(
          true,
          ox + dx * muzzleDist,
          muzzleY,
          oz + dz * muzzleDist,
          dx * 62,
          vertDir * 62,
          dz * 62,
          24 * dmgMult
        );
      }
      this.spawnBurst(
        ox + Math.sin(aimYaw) * (muzzleDist + 0.35),
        muzzleY,
        oz + Math.cos(aimYaw) * (muzzleDist + 0.35),
        0xfef08a,
        6
      );
    } else {
      const spreadScale = this.rightMouseAiming ? 0.25 : 1;
      const spread =
        (activeGun === 'smg'
          ? (Math.random() - 0.5) * 0.09
          : activeGun === 'rifle'
            ? (Math.random() - 0.5) * 0.028
            : (Math.random() - 0.5) * 0.025) * spreadScale;
      const dirX = Math.sin(aimYaw + spread) * horizScale;
      const dirZ = Math.cos(aimYaw + spread) * horizScale;
      const speed = activeGun === 'rifle' ? 84 : 70;
      const baseDmg = activeGun === 'rifle' ? 48 : activeGun === 'smg' ? 25 : 40;
      this.spawnProjectile(
        true,
        ox + dirX * muzzleDist,
        muzzleY,
        oz + dirZ * muzzleDist,
        dirX * speed,
        vertDir * speed,
        dirZ * speed,
        baseDmg * dmgMult
      );
      this.spawnBurst(
        ox + dirX * (muzzleDist + 0.25),
        muzzleY,
        oz + dirZ * (muzzleDist + 0.25),
        0xfef08a,
        3
      );
    }

    this.panicNearbyPeds(ox, oz, activeGun === 'rpg' ? 38 : 26);

    if (activeGun === 'rpg') {
      this.raiseWantedLevel(2);
    } else if (this.wantedLevel === 0) {
      this.addCrimeHeat(0.22);
    }
  }

  private spawnProjectile(
    fromPlayer: boolean,
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    damage: number,
    isRocket = false
  ): void {
    for (const p of this.projectiles) {
      if (p.active) continue;
      p.active = true;
      p.fromPlayer = fromPlayer;
      p.isRocket = isRocket;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.life = isRocket ? 2.2 : 0.85;
      p.damage = damage;
      break;
    }
  }

  private triggerRocketExplosion(x: number, y: number, z: number): void {
    this.audio.playExplosion();
    this.shakeIntensity = Math.max(this.shakeIntensity, 1.0);
    this.spawnBurst(x, y + 0.8, z, 0xf97316, 22, 8);
    this.spawnBurst(x, y + 1.4, z, 0xfef08a, 16, 11);
    this.spawnBurst(x, y + 0.6, z, 0x292524, 12, 5);
    this.panicNearbyPeds(x, z, 40);

    for (const ped of this.peds) {
      const d = Math.hypot(ped.x - x, ped.z - z);
      if (d < 12.5) {
        this.hitPedestrian(ped, 150, (ped.x - x) * 1.6, (ped.z - z) * 1.6, false);
      }
    }
    for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
      const en = this.enemies[ei];
      if (Math.hypot(en.x - x, en.z - z) < 12.5) {
        this.damageEnemy(en, 240);
      }
    }
    for (let vi = this.vehicles.length - 1; vi >= 0; vi--) {
      const veh = this.vehicles[vi];
      if (Math.hypot(veh.x - x, veh.z - z) < 10.5) {
        if (veh === this.currentVehicle) {
          veh.health = Math.max(15, veh.health - 45);
        } else {
          this.explodeVehicle(veh);
        }
      }
    }
    this.raiseWantedLevel(Math.min(5, Math.max(2, this.wantedLevel + 1)));
  }

  private damagePlayer(amount: number): void {
    if (this.mode !== 'playing') return;
    // Vince's Red Mist Rage absorbs 75% of all incoming fire!
    const scaled = this.specialActive && this.characterId === 'vince' ? amount * 0.25 : amount;
    let rem = scaled;
    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, rem * 0.7);
      this.armor -= absorbed;
      rem -= absorbed;
    }
    this.health = Math.max(0, this.health - rem);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.25);
    if (this.health <= 0) {
      this.triggerWasted('Took heavy fire in Suvan City');
    }
  }

  private damageEnemy(en: EnemyEntity, dmg: number): void {
    en.health -= dmg;
    this.spawnBurst(en.x, en.y + 1.3, en.z, 0xef4444, 6);
    if (en.health <= 0) {
      const idx = this.enemies.indexOf(en);
      if (idx !== -1) {
        this.scene.remove(en.visual.root);
        this.enemies.splice(idx, 1);
      }
      if (en.isPolice) {
        this.save.cash += 180;
        this.save.respect += 18;
        this.ammo = Math.min(999, this.ammo + 35);
        this.raiseWantedLevel(Math.min(5, Math.max(2, this.wantedLevel)));
      } else {
        this.save.cash += 120;
        this.save.respect += 10;
      }
      this.specialMeter = Math.min(100, this.specialMeter + 18);
      persistSaveData(this.save);
      this.audio.playPickup();
      this.spawnBurst(en.x, en.y + 1.2, en.z, 0x4ade80, 10);
    }
  }

  private updateEnemiesAndProjectiles(dt: number): void {
    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();

    // Update rival enemies & deployed on-foot LSPD officers
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      const dx = ax - en.x;
      const dz = az - en.z;
      const dist = Math.hypot(dx, dz);

      if (en.isPolice && this.wantedLevel <= 0) {
        this.scene.remove(en.visual.root);
        this.enemies.splice(i, 1);
        continue;
      }

      if (this.currentVehicle && Math.abs(this.currentVehicle.speed) > 9 && dist < 2.6) {
        this.audio.playImpact(0.7);
        this.damageEnemy(en, 100);
        continue;
      }

      en.yaw = Math.atan2(dx, dz);
      const stopRange = en.isPolice ? 11.5 : 14;
      const chaseRange = en.isPolice ? 75 : 55;
      const moveSpeed = en.isPolice ? 4.9 : 3.4;
      const isChasing = dist > stopRange && dist < chaseRange;
      if (isChasing) {
        const inv = 1 / Math.max(0.1, dist);
        en.x += dx * inv * moveSpeed * dt;
        en.z += dz * inv * moveSpeed * dt;
        const col = this.resolveCircleVsColliders(en.x, en.z, 0.55, this.world.colliders);
        en.x = col.x;
        en.z = col.z;
        en.walkPhase += dt * (en.isPolice ? 9.5 : 7);
      }

      en.y = groundHeightAt(en.x, en.z);
      en.visual.root.position.set(en.x, en.y, en.z);
      en.visual.root.rotation.y = en.yaw;
      animateCharacterVisual(
        en.visual,
        en.walkPhase,
        isChasing,
        Boolean(en.isPolice && dist > 18),
        en.weaponKind === 'rifle' ? 'rifle' : 'enemy_pistol',
        0,
        this.elapsedSec + en.id
      );

      en.fireCooldown -= dt;
      if (dist < (en.isPolice ? 42 : 36) && en.fireCooldown <= 0) {
        const isCopRifle = en.isPolice && en.weaponKind === 'rifle';
        en.fireCooldown = isCopRifle
          ? 0.72 + Math.random() * 0.4
          : en.isPolice
            ? 1.15 + Math.random() * 0.55
            : 1.35 + Math.random() * 0.7;
        const spread = (Math.random() - 0.5) * (isCopRifle ? 0.1 : 0.14);
        const ang = en.yaw + spread;
        this.audio.playGunshot(isCopRifle ? 'rifle' : 'pistol', false);
        this.spawnProjectile(
          false,
          en.x + Math.sin(ang) * 0.85,
          en.y + 1.36,
          en.z + Math.cos(ang) * 0.85,
          Math.sin(ang) * (isCopRifle ? 52 : 44),
          0,
          Math.cos(ang) * (isCopRifle ? 52 : 44),
          isCopRifle ? 11 : 8
        );
      }
    }

    // Update tracer projectiles
    let dirty = false;
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (!p.active) continue;
      dirty = true;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      let hit = p.life <= 0;

      // Smoke trail for RPG rockets + ground hit check for rockets and pitched bullets
      if (p.isRocket && Math.random() < 0.75) {
        this.spawnBurst(p.x, p.y, p.z, 0xd6d3d1, 1);
      }
      if (!hit && p.y <= groundHeightAt(p.x, p.z) + (p.isRocket ? 0.25 : 0.06)) {
        if (!p.isRocket) {
          this.spawnBurst(p.x, p.y, p.z, 0xfbbf24, 2);
        }
        hit = true;
      }

      // Hit building
      if (!hit) {
        const col = this.resolveCircleVsColliders(p.x, p.z, 0.25, this.world.colliders, p.y);
        if (col.hit) {
          this.spawnBurst(p.x, p.y, p.z, 0xfbbf24, 3);
          hit = true;
        }
      }

      // Player bullet hits enemies
      if (!hit && p.fromPlayer) {
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const en = this.enemies[ei];
          if (Math.hypot(p.x - en.x, p.z - en.z) < 1.15 && Math.abs(p.y - (en.y + 1.1)) < 1.35) {
            if (!p.isRocket) this.damageEnemy(en, p.damage);
            hit = true;
            break;
          }
        }
      }

      // Player bullet hits pedestrians (knockdown + cash drop + wanted!)
      if (!hit && p.fromPlayer) {
        for (const ped of this.peds) {
          if (ped.downed) continue;
          if (Math.hypot(p.x - ped.x, p.z - ped.z) < 1.05 && Math.abs(p.y - (ped.y + 1.1)) < 1.3) {
            if (!p.isRocket) this.hitPedestrian(ped, p.damage, p.vx, p.vz, true);
            hit = true;
            break;
          }
        }
      }

      // Player bullet hits other vehicles (sparks -> explosion at 0 HP!)
      if (!hit && p.fromPlayer) {
        for (let vi = this.vehicles.length - 1; vi >= 0; vi--) {
          const veh = this.vehicles[vi];
          if (veh === this.currentVehicle) continue;
          const hitRad = VEHICLE_SPECS[veh.kind].isBike ? 1.25 : 2.1;
          if (Math.hypot(p.x - veh.x, p.z - veh.z) < hitRad && Math.abs(p.y - (veh.y + 1.0)) < 1.6) {
            if (!p.isRocket) {
              veh.health -= p.damage * 0.92;
              this.spawnBurst(p.x, p.y, p.z, 0xf97316, 6);
              if (veh.health <= 0) {
                this.explodeVehicle(veh);
              } else if (veh.aiRole === 'police' || veh.kind === 'cruiser') {
                this.raiseWantedLevel(Math.max(2, this.wantedLevel));
              }
            }
            hit = true;
            break;
          }
        }
      }

      // Player bullet breaks fire hydrants!
      if (!hit && p.fromPlayer) {
        for (const h of this.world.hydrants) {
          if (!h.broken && Math.hypot(p.x - h.x, p.z - h.z) < 1.0) {
            h.broken = true;
            h.geyserTimer = 8.5;
            h.mesh.rotation.z = Math.PI * 0.45;
            this.audio.playImpact(0.35);
            this.spawnBurst(h.x, groundHeightAt(h.x, h.z) + 0.6, h.z, 0x38bdf8, 12, 11);
            hit = true;
            break;
          }
        }
      }

      // Enemy bullet hits player
      if (!hit && !p.fromPlayer) {
        const hitRadius = this.currentVehicle ? 2.1 : 0.95;
        if (Math.hypot(p.x - ax, p.z - az) < hitRadius && Math.abs(p.y - (ay + 1.1)) < 1.5) {
          if (this.currentVehicle) {
            // Armored Kuruma shrugs off small-arms gunfire!
            const dmgScale = this.currentVehicle.kind === 'kuruma' ? 0.14 : 0.55;
            this.currentVehicle.health = Math.max(0, this.currentVehicle.health - p.damage * dmgScale);
          } else {
            this.damagePlayer(p.damage);
          }
          this.spawnBurst(p.x, p.y, p.z, 0xef4444, 4);
          hit = true;
        }
      }

      if (hit) {
        if (p.isRocket) {
          this.triggerRocketExplosion(p.x, p.y, p.z);
        }
        p.active = false;
        p.isRocket = false;
        _dummyObj.position.set(0, -60, 0);
        _dummyObj.scale.setScalar(0.001);
        _dummyObj.updateMatrix();
        this.projectileInst.setMatrixAt(i, _dummyObj.matrix);
      } else {
        _dummyObj.position.set(p.x, p.y, p.z);
        _dummyObj.rotation.set(0, Math.atan2(p.vx, p.vz), 0);
        _dummyObj.scale.set(
          p.isRocket ? 2.2 : 1.35,
          p.isRocket ? 2.2 : 1.35,
          p.isRocket ? 1.9 : 1.5
        );
        _dummyObj.updateMatrix();
        this.projectileInst.setMatrixAt(i, _dummyObj.matrix);
        this.projectileInst.setColorAt(
          i,
          _colorTmp.setHex(p.isRocket ? 0xf97316 : p.fromPlayer ? 0xfef08a : 0xf43f5e)
        );
      }
    }

    if (dirty) {
      this.projectileInst.instanceMatrix.needsUpdate = true;
      if (this.projectileInst.instanceColor) this.projectileInst.instanceColor.needsUpdate = true;
    }

    // Update collectable dropped cash bundles
    for (let i = this.cashDrops.length - 1; i >= 0; i--) {
      const cd = this.cashDrops[i];
      cd.life -= dt;
      cd.mesh.rotation.y += dt * 2.8;
      if (cd.life <= 0) {
        this.scene.remove(cd.mesh);
        this.cashDrops.splice(i, 1);
        continue;
      }
      if (ay < 3.2 && Math.hypot(ax - cd.x, az - cd.z) < 2.4) {
        this.save.cash += cd.amount;
        persistSaveData(this.save);
        this.audio.playPickup();
        this.spawnBurst(cd.x, groundHeightAt(cd.x, cd.z) + 0.5, cd.z, 0x4ade80, 6);
        this.scene.remove(cd.mesh);
        this.cashDrops.splice(i, 1);
      }
    }
  }

  // --- WANTED & POLICE ---

  private addCrimeHeat(amount: number): void {
    if (this.neverWanted) return;
    this.crimeHeat += amount;
    if (this.crimeHeat >= 1.0) {
      this.crimeHeat = 0;
      this.raiseWantedLevel(Math.max(1, this.wantedLevel));
    }
  }

  private raiseWantedLevel(minStars: number): void {
    if (this.neverWanted) return;
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(5, Math.max(this.wantedLevel, minStars));
    this.wantedDecayTimer = 0;
    if (prev === 0 && this.wantedLevel > 0) {
      // Realistic LSPD dispatch delay so cruisers don't appear instantaneously
      this.policeResponseTimer =
        this.wantedLevel >= 4 ? 3.5 : this.wantedLevel >= 2 ? 6.0 : 8.5;
      this.policeSpawnCooldown = 0;
      this.policeCruisersDispatched = 0;
      this.policeOfficersDispatched = 0;
    }
  }

  private ensurePoliceUnits(): void {
    if (this.policeResponseTimer > 0 || this.policeSpawnCooldown > 0) return;
    // Strictly limited police squad per pursuit: max 1 cruiser at 1–2 stars, max 2 cruisers total at 3–5 stars
    const maxTotalCruisers = this.wantedLevel <= 2 ? 1 : 2;
    if (this.policeCruisersDispatched >= maxTotalCruisers) return;
    const activeCops = this.vehicles.filter((v) => v.aiRole === 'police').length;
    if (activeCops >= maxTotalCruisers) return;

    const ax = this.getActorX();
    const az = this.getActorZ();
    const angle = activeCops * Math.PI * 0.65 + Math.random() * 0.9;
    // Spawn cruisers blocks away so sirens build and player can react
    const dist = 105 + Math.random() * 30;
    const sx = THREE.MathUtils.clamp(ax + Math.cos(angle) * dist, -132, 145);
    const sz = THREE.MathUtils.clamp(az + Math.sin(angle) * dist, -132, 145);
    this.spawnVehicle('cruiser', sx, sz, Math.atan2(ax - sx, az - sz), 'police');
    this.policeCruisersDispatched += 1;
    this.policeSpawnCooldown = 14.0;
  }

  private despawnPolice(): void {
    this.policeCruisersDispatched = 0;
    this.policeOfficersDispatched = 0;
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.aiRole === 'police' && v !== this.currentVehicle) {
        this.scene.remove(v.visual.root);
        this.vehicles.splice(i, 1);
      }
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].isPolice) {
        this.scene.remove(this.enemies[i].visual.root);
        this.enemies.splice(i, 1);
      }
    }
  }

  // --- PARTICLES & BANNERS ---

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    upwardBoost = 0
  ): void {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.85;
      p.y = y + Math.random() * 0.45;
      p.z = z + (Math.random() - 0.5) * 0.85;
      p.vx = (Math.random() - 0.5) * (upwardBoost > 0 ? 3.2 : 9);
      p.vy = (upwardBoost > 0 ? upwardBoost : 2.5) + Math.random() * 6.5;
      p.vz = (Math.random() - 0.5) * (upwardBoost > 0 ? 3.2 : 9);
      p.maxLife = 0.35 + Math.random() * 0.45;
      p.life = p.maxLife;
      p.scale = 0.55 + Math.random() * 0.65;
      p.color.setHex(colorHex);
      spawned++;
    }
  }

  private showBanner(b: Omit<BannerNotification, 'id'>): void {
    this.banner = { ...b, id: this.nextBannerId++ };
    this.bannerTimer = b.kind === 'mission_passed' || b.kind === 'mission_failed' ? 4.6 : 3.0;
    this.emitHud();
  }

  // --- ACTORS & PHYSICS ---

  private getActorX(): number {
    return this.currentVehicle ? this.currentVehicle.x : this.playerX;
  }

  private getActorY(): number {
    return this.currentVehicle ? this.currentVehicle.y : this.playerY;
  }

  private getActorZ(): number {
    return this.currentVehicle ? this.currentVehicle.z : this.playerZ;
  }

  private getActorYaw(): number {
    return this.currentVehicle ? this.currentVehicle.yaw : this.playerYaw;
  }

  private buildColliderGrid(): void {
    this.colliderGrid.clear();
    const CELL = 32;
    for (const c of this.world.colliders) {
      const minCx = Math.floor(c.minX / CELL);
      const maxCx = Math.floor(c.maxX / CELL);
      const minCz = Math.floor(c.minZ / CELL);
      const maxCz = Math.floor(c.maxZ / CELL);
      for (let gx = minCx; gx <= maxCx; gx++) {
        for (let gz = minCz; gz <= maxCz; gz++) {
          const key = (gx + 256) * 1024 + (gz + 256);
          let list = this.colliderGrid.get(key);
          if (!list) {
            list = [];
            this.colliderGrid.set(key, list);
          }
          list.push(c);
        }
      }
    }
  }

  private freezeStaticWorldTransforms(): void {
    const dynamicRoots = new Set<THREE.Object3D>();
    for (const st of this.world.stashes) dynamicRoots.add(st.mesh);
    for (const pk of this.world.pickups) dynamicRoots.add(pk.mesh);
    for (const hy of this.world.hydrants) dynamicRoots.add(hy.mesh);
    dynamicRoots.add(this.world.cableCar.cabin);
    for (const cs of this.world.constructionSites) {
      dynamicRoots.add(cs.stagesGroup);
      if (cs.craneArm) dynamicRoots.add(cs.craneArm);
      if (cs.trolley) dynamicRoots.add(cs.trolley);
      if (cs.mixerDrum) dynamicRoots.add(cs.mixerDrum);
    }
    for (const b of this.world.destructibleBuildings) {
      dynamicRoots.add(b.group);
      dynamicRoots.add(b.rubbleGroup);
    }

    this.world.root.updateMatrixWorld(true);
    this.world.root.traverse((obj) => {
      if (obj === this.world.root) return;
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (dynamicRoots.has(cur)) return;
        cur = cur.parent;
      }
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
    });
  }

  private resolveCircleVsColliders(
    x: number,
    z: number,
    radius: number,
    colliders: ColliderBox[],
    actorY = 0,
    actorHeight = 2.2
  ): { x: number; z: number; hit: boolean } {
    let rx = x;
    let rz = z;
    let hit = false;

    const testList = (list: ColliderBox[]) => {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.disabled) continue;
        if (actorY > c.maxY) continue;
        if (c.minY !== undefined && actorY + actorHeight < c.minY) continue;
        const closestX = Math.max(c.minX, Math.min(rx, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(rz, c.maxZ));
        const dx = rx - closestX;
        const dz = rz - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          hit = true;
          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            rx += (dx / dist) * push;
            rz += (dz / dist) * push;
          } else {
            rx += radius;
          }
        }
      }
    };

    if (colliders === this.world.colliders && this.colliderGrid.size > 0) {
      const CELL = 32;
      const minCx = Math.floor((rx - radius - 1) / CELL);
      const maxCx = Math.floor((rx + radius + 1) / CELL);
      const minCz = Math.floor((rz - radius - 1) / CELL);
      const maxCz = Math.floor((rz + radius + 1) / CELL);
      if (minCx === maxCx && minCz === maxCz) {
        const cellList = this.colliderGrid.get((minCx + 256) * 1024 + (minCz + 256));
        if (cellList) testList(cellList);
      } else {
        const checked: ColliderBox[] = [];
        for (let gx = minCx; gx <= maxCx; gx++) {
          for (let gz = minCz; gz <= maxCz; gz++) {
            const cellList = this.colliderGrid.get((gx + 256) * 1024 + (gz + 256));
            if (!cellList) continue;
            for (let k = 0; k < cellList.length; k++) {
              const c = cellList[k];
              if (!checked.includes(c)) checked.push(c);
            }
          }
        }
        if (checked.length > 0) testList(checked);
      }
      return { x: rx, z: rz, hit };
    }

    testList(colliders);
    return { x: rx, z: rz, hit };
  }

  private enterOrExitVehicle(): void {
    if (this.currentVehicle) {
      const v = this.currentVehicle;
      // Don't eject mid-air high up in helicopter unless close to ground
      const groundY = Math.max(-0.5, groundHeightAt(v.x, v.z));
      if (v.kind === 'maverick' && v.y - groundY > 4.5) {
        this.showBanner({
          kind: 'info',
          title: 'TOO HIGH TO EXIT',
          subtitle: 'Hold Shift to descend near the ground before exiting',
        });
        return;
      }

      const exitX =
        v.kind === 'metro'
          ? v.x
          : v.kind === 'train'
            ? v.x - 5.2
            : v.x - Math.cos(v.yaw) * 2.6;
      const exitZ =
        v.kind === 'metro'
          ? -51
          : v.kind === 'train'
            ? v.z
            : v.z + Math.sin(v.yaw) * 2.6;
      const exitYRef = v.kind === 'ship' ? v.y : groundHeightAt(exitX, exitZ);
      const resolved = this.resolveCircleVsColliders(exitX, exitZ, 0.7, this.world.colliders, exitYRef);
      this.playerX = resolved.x;
      this.playerZ = resolved.z;
      if (v.kind === 'ship') {
        this.playerY = v.y - 0.35;
        this.isSwimming = true;
      } else {
        this.playerY = groundHeightAt(this.playerX, this.playerZ);
      }
      this.playerYaw = v.yaw;
      this.playerVisual.root.visible = true;
      v.aiRole = v === this.missionTargetVehicle ? 'mission_target' : 'parked';
      this.currentVehicle = null;
      this.audio.playDoorSlam();
      this.emitHud();
      return;
    }

    // Check Cable Car exit / boarding FIRST!
    if (this.inCableCar) {
      this.inCableCar = false;
      const t = this.cableCarProgress;
      if (t <= 0.14) {
        this.playerX = CABLE_CAR_STATIONS.base.x;
        this.playerZ = CABLE_CAR_STATIONS.base.z;
        this.playerY = groundHeightAt(this.playerX, this.playerZ);
      } else if (t >= 0.86) {
        this.playerX = CABLE_CAR_STATIONS.summit.x;
        this.playerZ = CABLE_CAR_STATIONS.summit.z;
        this.playerY = groundHeightAt(this.playerX, this.playerZ);
      } else {
        this.playerY = this.world.cableCar.cabin.position.y - 2.2;
        this.playerVy = 0;
        this.paragliding = true;
        this.paragliderWing.visible = true;
        this.showBanner({
          kind: 'info',
          title: 'CABLEWAY BASE-JUMP!',
          subtitle: 'Paraglider deployed mid-span! W/S Glide · A/D Steer · G Stow',
        });
      }
      this.playerVisual.root.visible = true;
      this.audio.playDoorSlam();
      this.emitHud();
      return;
    }

    // Check Train & Sky Metro Station boarding pads first!
    for (const ts of TRAIN_STATIONS) {
      if (Math.hypot(ts.x - this.playerX, ts.z - this.playerZ) < 6.5) {
        this.trainVehicle.x = 156;
        this.trainVehicle.z = ts.z;
        this.trainVehicle.y = railwayElevationAt(ts.z) + 0.24;
        this.trainVehicle.speed = 0;
        this.syncVehicleMesh(this.trainVehicle, 0.016);
        this.currentVehicle = this.trainVehicle;
        this.trainVehicle.aiRole = 'player';
        this.camOrbitYaw = this.trainVehicle.yaw + Math.PI;
        this.playerVisual.root.visible = false;
        this.audio.playDoorSlam();
        this.emitHud();
        return;
      }
    }
    for (const ms of METRO_STATIONS) {
      if (Math.hypot(ms.x - this.playerX, ms.z - this.playerZ) < 6.5) {
        this.metroVehicle.x = ms.x;
        this.metroVehicle.z = -40;
        this.metroVehicle.y = 14.35;
        this.metroVehicle.speed = 0;
        this.syncVehicleMesh(this.metroVehicle, 0.016);
        this.currentVehicle = this.metroVehicle;
        this.metroVehicle.aiRole = 'player';
        this.camOrbitYaw = this.metroVehicle.yaw + Math.PI;
        this.playerVisual.root.visible = false;
        this.audio.playDoorSlam();
        this.emitHud();
        return;
      }
    }

    // Mount Suvan Aerial Cable Car boarding at Base or Summit terminals!
    const nearCableBase = Math.hypot(CABLE_CAR_STATIONS.base.x - this.playerX, CABLE_CAR_STATIONS.base.z - this.playerZ) < 6.8;
    const nearCableSummit = Math.hypot(CABLE_CAR_STATIONS.summit.x - this.playerX, CABLE_CAR_STATIONS.summit.z - this.playerZ) < 6.8;
    if (nearCableBase || nearCableSummit) {
      this.cableCarProgress = nearCableBase ? 0 : 1;
      this.cableCarDir = nearCableBase ? 1 : -1;
      this.cableCarWaitTimer = 0.25;
      this.inCableCar = true;
      this.paragliding = false;
      this.paragliderWing.visible = false;
      this.isSwimming = false;
      this.audio.playDoorSlam();
      this.showBanner({
        kind: 'info',
        title: 'MOUNT SUVAN CABLEWAY',
        subtitle: 'Auto-gliding up/down the peaks · Hold W/S to control · F to Exit / Base-Jump',
      });
      this.emitHud();
      return;
    }

    let best: VehicleEntity | null = null;
    let bestDist = 6.2;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < bestDist && Math.abs(v.y - this.playerY) <= 4.5) {
        bestDist = d;
        best = v;
      }
    }

    if (best) {
      const wasPolice = best.kind === 'cruiser' && best.aiRole === 'police';
      const wasCivilian = best.aiRole === 'civilian';
      this.currentVehicle = best;
      best.aiRole = 'player';
      this.camOrbitYaw = best.yaw + Math.PI;
      this.mouseLookIdleTimer = 3;
      this.playerVisual.root.visible = false;
      this.audio.playDoorSlam();

      // Auto-tune Suvan City FM when stepping into a ride unless the player turned radio off
      if (this.audio.getRadioStation() === 0 && !this.radioManuallyOff) {
        this.audio.setRadioStation(1);
      }

      if (best.kind === 'ambulance') {
        this.health = Math.min(100, this.health + 45);
        this.showBanner({
          kind: 'info',
          title: 'EMS PARAMEDIC HEAL',
          subtitle: '+45 Health Restored · Press H for Siren',
        });
      }
      if (best.kind === 'tractor') {
        this.showBanner({
          kind: 'info',
          title: 'SWARAJ 855 INDIAN TRACTOR',
          subtitle: 'Desi Diesel Torque · Heavy Steel Bullbar · Shift Boost · H Horn',
        });
      } else if (best.kind === 'jcb') {
        this.showBanner({
          kind: 'info',
          title: 'JCB 3DX EXCAVATOR',
          subtitle: 'L-Click/J Front Bulldoze & Demolish Buildings · X/R-Click Backhoe Dig · Space Dozer!',
        });
      } else if (best.kind === 'voodoo') {
        this.showBanner({
          kind: 'info',
          title: 'VOODOO LOWRIDER',
          subtitle: 'Press X to bounce Hydraulics · Shift for Nitro · Click/J Drive-By',
        });
      } else if (best.kind === 'maverick') {
        this.showBanner({
          kind: 'info',
          title: 'MAVERICK CHOPPER',
          subtitle: 'Space Ascend · Shift Descend · WASD Fly Over Suvan City',
        });
      } else if (best.kind === 'infernus') {
        this.showBanner({
          kind: 'info',
          title: 'INFERNUS GT LUXURY',
          subtitle: '150+ MPH Hypercar · Hold Shift for Nitro Boost · Click/J Drive-By',
        });
      } else if (best.kind === 'comet') {
        this.showBanner({
          kind: 'info',
          title: 'COMET SR TURBO',
          subtitle: 'Precision Coastal Sports Coupe · R for 6 Radio Stations · Click/J Drive-By',
        });
      } else if (best.kind === 'kuruma') {
        this.showBanner({
          kind: 'info',
          title: 'ARMORED KURUMA',
          subtitle: 'Bulletproof Heist Plating · Smash LSPD Roadblocks · Click/J Drive-By',
        });
      } else if (best.kind === 'dominator') {
        this.showBanner({
          kind: 'info',
          title: 'DOMINATOR GTX MUSCLE',
          subtitle: 'Supercharged V8 Muscle · Hold Shift for Nitro · R for 6 Radio Stations',
        });
      } else if (best.kind === 'nrg500' || best.kind === 'sanchez') {
        this.showBanner({
          kind: 'info',
          title: best.name.toUpperCase(),
          subtitle: 'Lean into turns with A/D · Shift Wheelie Boost · Click/J Drive-By',
        });
      }

      if (wasPolice) {
        this.raiseWantedLevel(2);
      } else if (wasCivilian) {
        this.addCrimeHeat(0.6);
      }
      this.emitHud();
    }
  }

  private exitCurrentVehicleImmediate(): void {
    if (!this.currentVehicle) return;
    this.currentVehicle.aiRole = 'parked';
    this.currentVehicle = null;
    this.playerVisual.root.visible = true;
  }

  private updatePlayerOnFoot(dt: number): void {
    if (this.fireCooldown > 0) this.fireCooldown -= dt;

    // Weapon hotkeys 1-6 (Fists, 9mm, SMG, Shotgun, Carbine Rifle, RPG-7)
    if (this.justPressed.has('Digit1')) this.setWeapon('fists');
    if (this.justPressed.has('Digit2')) this.setWeapon('pistol');
    if (this.justPressed.has('Digit3')) this.setWeapon('smg');
    if (this.justPressed.has('Digit4')) this.setWeapon('shotgun');
    if (this.justPressed.has('Digit5')) this.setWeapon('rifle');
    if (this.justPressed.has('Digit6')) this.setWeapon('rpg');
    if (this.justPressed.has('Digit7')) this.setWeapon('extinguisher');

    if (this.inCableCar) {
      this.playerFootSpeed = 0;
      this.playerWalkPhase = THREE.MathUtils.damp(this.playerWalkPhase, 0, 8, dt);
      return;
    }

    // Hold Left-Click or J to fire continuously at weapon cadence (works locked OR unlocked!)
    if (
      this.isPrimaryButtonHeld ||
      this.heldKeys.has('KeyJ') ||
      this.justPressed.has('KeyJ')
    ) {
      this.triggerPlayerAttack();
    }

    const forward =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const right =
      (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0) -
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0);
    const sprinting = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight');

    const useWorldAxes = this.cameraMode === 'top_down';
    const camForwardX = useWorldAxes ? 0 : Math.sin(this.camOrbitYaw + Math.PI);
    const camForwardZ = useWorldAxes ? -1 : Math.cos(this.camOrbitYaw + Math.PI);
    const camRightX = useWorldAxes ? 1 : -Math.cos(this.camOrbitYaw + Math.PI);
    const camRightZ = useWorldAxes ? 0 : Math.sin(this.camOrbitYaw + Math.PI);

    let moveX = camForwardX * forward + camRightX * right;
    let moveZ = camForwardZ * forward + camRightZ * right;
    const mag = Math.hypot(moveX, moveZ);

    if (this.justPressed.has('KeyG') && !this.girlfriends.some((g) => g.carriedByPlayer)) {
      this.paragliding = !this.paragliding;
      this.paragliderWing.visible = this.paragliding;
      if (this.paragliding) {
        this.isSwimming = false;
        const groundAtP = groundHeightAt(this.playerX, this.playerZ);
        if (this.playerY <= groundAtP + 1.5) {
          this.playerY += 2.2;
          this.playerVy = 13.5;
        }
        this.showBanner({
          kind: 'info',
          title: 'PARAGLIDER DEPLOYED',
          subtitle: 'W/S Glide · A/D Steer · Space Updraft · G Stow',
        });
      }
    }

    const carryingGirl = this.girlfriends.some((g) => g.carriedByPlayer);
    const updatedFloor = groundHeightAt(this.playerX, this.playerZ);

    if (this.paragliding) {
      this.isSwimming = false;
      this.paragliderWing.visible = true;
      const turnInput =
        (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0);
      this.playerYaw += turnInput * 1.9 * dt;
      const glideSpeed = forward > 0 ? 19.5 : forward < 0 ? 9.0 : 14.0;
      this.playerX += Math.sin(this.playerYaw) * glideSpeed * dt;
      this.playerZ += Math.cos(this.playerYaw) * glideSpeed * dt;
      this.playerFootSpeed = glideSpeed;

      const targetSink = this.heldKeys.has('Space') ? 5.5 : sprinting ? -6.5 : -2.2;
      this.playerVy = THREE.MathUtils.damp(this.playerVy, targetSink, 4.2, dt);
      this.playerY += this.playerVy * dt;

      const floorY = Math.max(WATER_LEVEL_OCEAN - 0.3, updatedFloor);
      if (this.playerY <= floorY + 0.08 && this.playerVy <= 0) {
        this.playerY = floorY;
        this.playerVy = 0;
        this.paragliding = false;
        this.paragliderWing.visible = false;
      }
    } else {
      this.paragliderWing.visible = false;
      const aimingOnFoot = this.isAimingActive() && !this.isSwimming && !carryingGirl;
      const baseFootSpeed = this.isSwimming
        ? sprinting
          ? 7.2
          : 4.5
        : carryingGirl
          ? 4.8
          : sprinting
            ? 11.4
            : 6.4;
      const speed = aimingOnFoot ? baseFootSpeed * 0.72 : baseFootSpeed;
      this.playerFootSpeed = mag > 0.01 ? speed : 0;
      if (aimingOnFoot && this.cameraMode !== 'top_down') {
        this.playerYaw = this.camOrbitYaw + Math.PI;
      }
      if (mag > 0.01) {
        // Moving cancels stationary romance pose early
        if (this.playerRomanceTimer > 0) {
          this.playerRomanceTimer = 0;
          this.playerRomancePose = 'none';
        }
        moveX /= mag;
        moveZ /= mag;

        // Subtle GTA tipsy walking sway after cocktails!
        if (this.tipsyTimer > 0) {
          const wobble = Math.sin(this.elapsedSec * 2.7) * 0.28 * Math.min(1, this.tipsyTimer / 6);
          const perpX = -moveZ;
          const perpZ = moveX;
          moveX += perpX * wobble;
          moveZ += perpZ * wobble;
        }

        this.playerX += moveX * speed * dt;
        this.playerZ += moveZ * speed * dt;

        if (!aimingOnFoot) {
          const targetYaw = Math.atan2(moveX, moveZ);
          let diff = targetYaw - this.playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerYaw += diff * Math.min(1, dt * 12);
        }

        this.playerWalkPhase += dt * (this.isSwimming ? 9.5 : carryingGirl ? 7.2 : sprinting ? 13 : 8.5);
        this.footstepAccum += dt * (carryingGirl ? 1.5 : sprinting ? 2.8 : 1.8);
        if (this.footstepAccum >= 1 && !this.isSwimming) {
          this.footstepAccum = 0;
          this.audio.playFootstep();
        }
      } else {
        this.playerWalkPhase = THREE.MathUtils.damp(this.playerWalkPhase, 0, 8, dt);
        // Keep character aligned with mouse aim unless locked face-to-face in a romance pose
        if (
          !carryingGirl &&
          this.playerRomanceTimer <= 0 &&
          this.cameraMode !== 'top_down' &&
          (this.weapon !== 'fists' || this.cameraMode === 'first_person' || this.cameraMode === 'close')
        ) {
          const aimYaw = this.camOrbitYaw + Math.PI;
          let diff = aimYaw - this.playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerYaw += diff * Math.min(1, dt * 14);
        }
      }
    }

    this.playerX = THREE.MathUtils.clamp(this.playerX, PLAYABLE_MIN_X, PLAYABLE_MAX_X);
    this.playerZ = THREE.MathUtils.clamp(this.playerZ, PLAYABLE_MIN_Z, PLAYABLE_MAX_Z);

    const resolved = this.resolveCircleVsColliders(
      this.playerX,
      this.playerZ,
      0.6,
      this.world.colliders,
      this.playerY
    );
    this.playerX = resolved.x;
    this.playerZ = resolved.z;

    if (!this.paragliding) {
      const seaFloor = riverbedHeightAt(this.playerX, this.playerZ);
      const updatedGround =
        this.playerY < 2.0 && isNavigableWaterAt(this.playerX, this.playerZ)
          ? seaFloor
          : groundHeightAt(this.playerX, this.playerZ);
      const waterLevel = this.playerX < -170 ? WATER_LEVEL_OCEAN : WATER_LEVEL_RIVER;
      if (updatedGround < waterLevel - 0.45 && this.playerY <= waterLevel + 0.25) {
        this.isSwimming = true;
        const swimSurfaceY = waterLevel - 0.42 + Math.sin(this.elapsedSec * 3.1) * 0.05;
        if (this.justPressed.has('Space')) {
          this.playerVy = 11.4;
          this.isSwimming = false;
          this.playerY += 0.45;
        } else {
          this.playerY = THREE.MathUtils.damp(this.playerY, swimSurfaceY, 8, dt);
          this.playerVy = 0;
        }
      } else {
        this.isSwimming = false;
        const groundY = Math.max(WATER_LEVEL_OCEAN - 0.3, updatedGround);
        if (this.justPressed.has('Space') && !carryingGirl && this.playerY <= groundY + 0.08) {
          this.playerVy = 7.4;
        }
        this.playerVy -= 21 * dt;
        this.playerY += this.playerVy * dt;
        if (this.playerY < groundY) {
          this.playerY = groundY;
          this.playerVy = 0;
        }
      }
    }

    if (this.playerPunchTimer > 0) this.playerPunchTimer -= dt;
    if (this.playerRomanceTimer > 0) {
      this.playerRomanceTimer = Math.max(0, this.playerRomanceTimer - dt);
      if (this.playerRomanceTimer === 0) this.playerRomancePose = 'none';
    }

    const activePlayerPose: RomancePose = carryingGirl
      ? 'carry_holder'
      : this.playerRomanceTimer > 0
        ? this.playerRomancePose
        : this.tipsyTimer > 0
          ? 'tipsy'
          : 'none';
    const hideGunForRomance =
      activePlayerPose === 'carry_holder' ||
      activePlayerPose === 'kiss' ||
      activePlayerPose === 'drinks' ||
      activePlayerPose === 'flirt' ||
      activePlayerPose === 'talk';

    if (this.playerVisual.pistolMesh) {
      this.playerVisual.pistolMesh.visible = !hideGunForRomance && this.weapon === 'pistol';
    }
    if (this.playerVisual.smgMesh) {
      this.playerVisual.smgMesh.visible = !hideGunForRomance && this.weapon === 'smg';
    }
    if (this.playerVisual.shotgunMesh) {
      this.playerVisual.shotgunMesh.visible = !hideGunForRomance && this.weapon === 'shotgun';
    }
    if (this.playerVisual.rifleMesh) {
      this.playerVisual.rifleMesh.visible = !hideGunForRomance && this.weapon === 'rifle';
    }
    if (this.playerVisual.rpgMesh) {
      this.playerVisual.rpgMesh.visible = !hideGunForRomance && this.weapon === 'rpg';
    }
    if (this.playerVisual.extinguisherMesh) {
      this.playerVisual.extinguisherMesh.visible = !hideGunForRomance && this.weapon === 'extinguisher';
    }

    this.playerVisual.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.root.rotation.y = this.playerYaw;
    this.playerVisual.root.rotation.x = this.isSwimming ? (mag > 0.01 ? 0.68 : 0.16) : this.paragliding ? 0.22 : 0;
    if (this.characterId === 'elena' && this.elenaRig) {
      this.animateElenaRig(mag > 0.01 || this.isSwimming, carryingGirl ? false : sprinting, hideGunForRomance ? 'fists' : this.weapon);
    } else if (!(this.characterId === 'lucia' && this.luciaGlb)) {
      animateCharacterVisual(
        this.playerVisual,
        this.playerWalkPhase,
        mag > 0.01 || this.isSwimming,
        carryingGirl ? false : sprinting,
        hideGunForRomance ? 'fists' : this.weapon,
        this.playerPunchTimer,
        this.elapsedSec,
        activePlayerPose
      );
    }
  }

  private animateElenaRig(isWalking: boolean, isSprinting: boolean, weapon: WeaponId): void {
    const rig = this.elenaRig;
    if (!rig) return;
    const amp = isWalking ? (isSprinting ? 0.72 : 0.46) : 0;
    const swing = Math.sin(this.playerWalkPhase) * amp;
    rig.leftLegPivot.rotation.x = swing;
    rig.rightLegPivot.rotation.x = -swing;

    const armAmp = isWalking ? (isSprinting ? 0.62 : 0.38) : 0;
    const armSwing = Math.sin(this.playerWalkPhase) * armAmp;
    rig.leftArmPivot.rotation.x = -armSwing;

    if (this.playerPunchTimer > 0) {
      const p = Math.sin((this.playerPunchTimer / 0.28) * Math.PI);
      rig.rightArmPivot.rotation.x = -1.35 * p;
      rig.leftArmPivot.rotation.x = 0.35 * p;
    } else if (weapon !== 'fists') {
      rig.rightArmPivot.rotation.x = -1.22;
    } else {
      rig.rightArmPivot.rotation.x = armSwing;
    }

    const bob = isWalking ? Math.abs(Math.sin(this.playerWalkPhase)) * (isSprinting ? 0.07 : 0.04) : Math.sin(this.elapsedSec * 2.2) * 0.012;
    rig.bodyGroup.position.y = bob;
    rig.headPivot.rotation.y = Math.sin(this.elapsedSec * 1.1) * 0.06;
  }

  private syncLuciaGlbVisibility(): void {
    const useLuciaGlb = this.characterId === 'lucia' && this.luciaGlb !== null;
    const useElenaGlb = this.characterId === 'elena' && this.elenaRig !== null;
    this.playerVisual.bodyGroup.visible = !useLuciaGlb && !useElenaGlb;
    if (this.luciaGlb) {
      this.luciaGlb.visible = useLuciaGlb;
    }
    if (this.elenaRig) {
      this.elenaRig.root.visible = useElenaGlb;
    }
  }

  private loadCustomGlbModels(): void {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    const normalizeModel = (scene: THREE.Group, targetHeight: number): THREE.Group => {
      const wrapper = new THREE.Group();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = false;
        }
      });
      const box = new THREE.Box3().setFromObject(scene);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const scale = size.y > 0.001 ? targetHeight / size.y : 1;
      scene.scale.setScalar(scale);
      scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      wrapper.add(scene);
      return wrapper;
    };

    // 1. Lucia 3D GLB protagonist model
    loader.load(
      '/models/lucia.glb',
      (gltf) => {
        if (this.disposed) return;
        const model = normalizeModel(gltf.scene, 1.78);
        model.visible = false;
        this.luciaGlb = model;
        this.playerVisual.root.add(model);
        this.syncLuciaGlbVisibility();
      },
      undefined,
      () => {
        // Fallback to procedural Lucia if GLB unavailable
      }
    );

    // 2. Tuxedo Cat GLB (Grove, Central Park & Downtown Plaza)
    loader.load(
      '/models/cat.glb',
      (gltf) => {
        if (this.disposed) return;
        const catSpots = [
          { x: 132, z: 118 },
          { x: -76, z: 82 },
          { x: 10, z: 18 },
        ];
        catSpots.forEach((sp, i) => {
          const clone = gltf.scene.clone(true);
          const model = normalizeModel(clone, 0.72);
          const y = groundHeightAt(sp.x, sp.z);
          model.position.set(sp.x, y, sp.z);
          this.scene.add(model);
          this.animals.push({
            kind: 'dog',
            visual: { root: model, legs: [] },
            x: sp.x,
            y,
            z: sp.z,
            homeX: sp.x,
            homeZ: sp.z,
            yaw: i * 1.4,
            phase: i * 0.6,
            speed: 1.5,
          });
        });
      },
      undefined,
      () => {}
    );

    // 3. Companion GLB (Central Park & Paleto Creek Village)
    loader.load(
      '/models/companion.glb',
      (gltf) => {
        if (this.disposed) return;
        const spots = [
          { x: -84, z: 74 },
          { x: -134, z: -356 },
        ];
        spots.forEach((sp, i) => {
          const clone = gltf.scene.clone(true);
          const model = normalizeModel(clone, 0.95);
          const y = groundHeightAt(sp.x, sp.z);
          model.position.set(sp.x, y, sp.z);
          this.scene.add(model);
          this.animals.push({
            kind: 'deer',
            visual: { root: model, legs: [] },
            x: sp.x,
            y,
            z: sp.z,
            homeX: sp.x,
            homeZ: sp.z,
            yaw: i * 2.1,
            phase: i * 0.9,
            speed: 1.4,
          });
        });
      },
      undefined,
      () => {}
    );

    // 4. Elena GLB with auto-rigged moving body parts (legs, arms, head, torso)
    loader.load(
      '/models/elena.glb',
      (gltf) => {
        if (this.disposed) return;
        const normalized = normalizeModel(gltf.scene, 1.76);
        const root = new THREE.Group();
        const bodyGroup = new THREE.Group();
        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(0.11, 0.86, 0);
        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(-0.11, 0.86, 0);
        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(0.2, 1.38, 0);
        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(-0.2, 1.38, 0);
        const headPivot = new THREE.Group();
        headPivot.position.set(0, 1.48, 0);

        root.add(bodyGroup);
        bodyGroup.add(leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot, headPivot);

        normalized.updateMatrixWorld(true);
        const meshes: THREE.Mesh[] = [];
        normalized.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
        });
        const box = new THREE.Box3();
        const c = new THREE.Vector3();
        for (const m of meshes) {
          box.setFromObject(m);
          box.getCenter(c);
          if (c.y >= 1.44) {
            headPivot.attach(m);
          } else if (c.y >= 0.84 && c.x > 0.16) {
            leftArmPivot.attach(m);
          } else if (c.y >= 0.84 && c.x < -0.16) {
            rightArmPivot.attach(m);
          } else if (c.y < 0.86 && c.x >= 0.03) {
            leftLegPivot.attach(m);
          } else if (c.y < 0.86 && c.x <= -0.03) {
            rightLegPivot.attach(m);
          } else {
            bodyGroup.attach(m);
          }
        }

        root.visible = false;
        this.elenaRig = {
          root,
          bodyGroup,
          leftLegPivot,
          rightLegPivot,
          leftArmPivot,
          rightArmPivot,
          headPivot,
        };
        this.playerVisual.root.add(root);
        this.syncLuciaGlbVisibility();
      },
      undefined,
      () => {}
    );

    // 5. 1971 Plymouth Hemi 'Cuda GLB (shared template cloned to all parked & traffic 'Cudas)
    loader.load(
      '/models/hemi_cuda.glb',
      (gltf) => {
        if (this.disposed) return;
        const scene = gltf.scene;
        scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = true;
          }
        });
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxHorizontal = Math.max(size.x, size.z, 0.001);
        const scale = 4.8 / maxHorizontal;
        const wrapper = new THREE.Group();
        scene.scale.setScalar(scale);
        // Orient longest horizontal axis along +Z
        if (size.x > size.z) {
          scene.rotation.y = Math.PI * 0.5;
        }
        wrapper.add(scene);
        wrapper.updateMatrixWorld(true);
        const normBox = new THREE.Box3().setFromObject(wrapper);
        const normCenter = new THREE.Vector3();
        normBox.getCenter(normCenter);
        scene.position.x -= normCenter.x;
        scene.position.z -= normCenter.z;
        scene.position.y -= normBox.min.y;

        this.hemiCudaTemplate = wrapper;
        for (const v of this.vehicles) {
          if (v.kind === 'cuda') {
            this.attachHemiCudaModel(v, wrapper);
          }
        }
      },
      undefined,
      () => {}
    );

    // 6. Ferrari Daytona SP3 Draco GLB
    loader.load(
      '/models/ferrari_daytona.glb',
      (gltf) => {
        if (this.disposed) return;
        const scene = gltf.scene;
        scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = true;
          }
        });
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxHorizontal = Math.max(size.x, size.z, 0.001);
        const scale = 4.7 / maxHorizontal;
        const wrapper = new THREE.Group();
        scene.scale.setScalar(scale);
        if (size.x > size.z) {
          scene.rotation.y = Math.PI * 0.5;
        }
        wrapper.add(scene);
        wrapper.updateMatrixWorld(true);
        const normBox = new THREE.Box3().setFromObject(wrapper);
        const normCenter = new THREE.Vector3();
        normBox.getCenter(normCenter);
        scene.position.x -= normCenter.x;
        scene.position.z -= normCenter.z;
        scene.position.y -= normBox.min.y;

        this.ferrariTemplate = wrapper;
        for (const v of this.vehicles) {
          if (v.kind === 'ferrari') {
            this.attachHemiCudaModel(v, wrapper);
          }
        }
      },
      undefined,
      () => {}
    );

    // 7. Additional Custom Vehicle GLBs (2 of each in world + Mechanic delivery)
    const customGlbs: { kind: VehicleKind; path: string; rotY?: number }[] = [
      { kind: 'bus', path: '/models/bus.glb' },
      { kind: 'aston', path: '/models/aston.glb' },
      { kind: 'c63', path: '/models/c63.glb' },
      { kind: 'kamaz', path: '/models/kamaz.glb' },
      { kind: 'hellcat', path: '/models/hellcat.glb' },
      { kind: 'muscle', path: '/models/muscle.glb' },
      { kind: 'diablo', path: '/models/diablo.glb' },
      { kind: 'elita', path: '/models/elita_bike.glb', rotY: -Math.PI * 0.5 },
    ];
    for (const entry of customGlbs) {
      loader.load(
        entry.path,
        (gltf) => {
          if (this.disposed) return;
          const scene = gltf.scene;
          scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.castShadow = false;
              obj.receiveShadow = true;
            }
          });
          const box = new THREE.Box3().setFromObject(scene);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxHorizontal = Math.max(size.x, size.z, 0.001);
          const scale = VEHICLE_SPECS[entry.kind].length / maxHorizontal;
          const wrapper = new THREE.Group();
          scene.scale.setScalar(scale);
          if (entry.rotY !== undefined) {
            scene.rotation.y = entry.rotY;
          } else if (size.x > size.z) {
            scene.rotation.y = Math.PI * 0.5;
          }
          wrapper.add(scene);
          wrapper.updateMatrixWorld(true);
          const normBox = new THREE.Box3().setFromObject(wrapper);
          const normCenter = new THREE.Vector3();
          normBox.getCenter(normCenter);
          scene.position.x -= normCenter.x;
          scene.position.z -= normCenter.z;
          scene.position.y -= normBox.min.y;

          this.customCarTemplates.set(entry.kind, wrapper);
          for (const v of this.vehicles) {
            if (v.kind === entry.kind) {
              this.attachHemiCudaModel(v, wrapper);
            }
          }
        },
        undefined,
        () => {}
      );
    }
  }

  private attachHemiCudaModel(v: VehicleEntity, template: THREE.Group): void {
    for (const child of v.visual.bodyTilt.children) {
      if (child !== v.visual.riderSlot && child !== v.visual.headlightBeam) {
        child.visible = false;
      }
    }
    if (v.kind === 'elita' && v.visual.riderSlot) {
      v.visual.riderSlot.position.set(0, 0.52, -0.18);
    }
    const clone = template.clone(true);
    v.visual.bodyTilt.add(clone);
    v.visual.wheelMeshes.length = 0;
    v.visual.frontWheelPivots.length = 0;

    clone.updateMatrixWorld(true);
    const wheelNodes: THREE.Object3D[] = [];
    clone.traverse((obj) => {
      if (
        /Wheel2A_(LF|LR|RF|RR)_Wheel2A_\d+_\d+$/.test(obj.name) ||
        /^WHEEL_(LF|LR|RF|RR)/.test(obj.name)
      ) {
        wheelNodes.push(obj);
      }
    });

    const box = new THREE.Box3();
    const wCenter = new THREE.Vector3();
    for (const wn of wheelNodes) {
      box.setFromObject(wn);
      box.getCenter(wCenter);
      const localCenter = v.visual.bodyTilt.worldToLocal(wCenter.clone());
      const pivot = new THREE.Group();
      pivot.position.copy(localCenter);
      const spinGroup = new THREE.Group();
      pivot.add(spinGroup);
      v.visual.bodyTilt.add(pivot);
      spinGroup.attach(wn);
      v.visual.wheelMeshes.push(spinGroup);
      if (wn.name.includes('_LF_') || wn.name.includes('_RF_')) {
        v.visual.frontWheelPivots.push(pivot);
      }
    }
  }

  private consumeVehicleFuel(
    v: VehicleEntity,
    throttleAmount: number,
    boostFactor: number,
    dt: number
  ): number {
    const spec = VEHICLE_SPECS[v.kind];
    if (spec.fuelBurnRate <= 0) return 1.0;

    const loadFactor = Math.max(0.08, Math.min(1.0, Math.abs(throttleAmount)));
    const drainPerSec = spec.fuelBurnRate * loadFactor * boostFactor;
    v.fuel = Math.max(0, v.fuel - drainPerSec * dt);

    if (v.fuel <= 15 && !v.lowFuelWarned) {
      v.lowFuelWarned = true;
      this.showBanner({
        kind: 'info',
        title: `LOW FUEL · ${v.name.toUpperCase()}`,
        subtitle: `${Math.round(v.fuel)}% remaining · Pull into any Petrol Pump or type HESOYAM`,
      });
    } else if (v.fuel > 25) {
      v.lowFuelWarned = false;
    }

    return v.fuel > 0 ? 1.0 : spec.isAirplane || spec.isHelicopter || spec.isBoat ? 0.42 : 0.35;
  }

  private tryAutoRefuelAtPump(v: VehicleEntity, radius = 7.5): void {
    if (this.elapsedSec - this.lastRefuelAt <= 2.0 || (v.fuel >= 99 && this.nitro >= 99)) return;
    for (const pp of PETROL_PUMPS) {
      if (Math.hypot(v.x - pp.x, v.z - pp.z) < radius) {
        this.lastRefuelAt = this.elapsedSec;
        v.fuel = 100;
        v.lowFuelWarned = false;
        this.nitro = 100;
        v.health = Math.min(v.maxHealth, v.health + 20);
        this.audio.playPickup();
        this.spawnBurst(v.x, v.y + 0.9, v.z, 0xf59e0b, 14);
        this.showBanner({
          kind: 'info',
          title: 'PETROL PUMP REFUEL',
          subtitle: `${pp.name} · 100% Fuel & Nitro restored`,
        });
        break;
      }
    }
  }

  private updatePlayerAirplane(v: VehicleEntity, dt: number): void {
    const spec = VEHICLE_SPECS[v.kind];
    const throttle =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const turnInput =
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
      (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0);
    const climb = this.heldKeys.has('Space');
    const dive =
      this.heldKeys.has('ShiftLeft') ||
      this.heldKeys.has('ShiftRight') ||
      this.heldKeys.has('ControlLeft');

    const isJet = v.kind === 'fighterjet';
    const isJumbo = v.kind === 'jumbojet';
    const groundY = Math.max(0.05, groundHeightAt(v.x, v.z));
    const load = throttle > 0 || climb ? 1.0 : v.y > groundY + 0.5 ? 0.45 : 0.08;
    const thrustBoost = isJumbo && (climb || throttle > 0) ? 1.45 : isJet && (climb || throttle > 0) ? 1.35 : 1.0;
    const fuelMult = this.consumeVehicleFuel(v, load, thrustBoost, dt);

    const targetSpeed =
      throttle > 0 ? spec.maxSpeed * fuelMult : throttle < 0 ? 0 : Math.max(0, v.speed * 0.92);
    v.speed = THREE.MathUtils.damp(
      v.speed,
      targetSpeed,
      throttle !== 0 ? (isJet ? 2.8 : isJumbo ? 1.45 : 1.9) : 0.9,
      dt
    );
    v.rotorSpeed = 16 + (v.speed / spec.maxSpeed) * 28;

    const canFly = isJet
      ? climb || v.speed > 6 || v.y > groundY + 0.5
      : isJumbo
        ? (climb && v.speed > 9) || v.speed > 20 || v.y > groundY + 0.5
        : v.speed > 9;
    const climbRate = isJet ? 26 : isJumbo ? 19 : 15;
    const diveRate = isJet ? -22 : isJumbo ? -14 : -12;
    const targetVy =
      climb && canFly
        ? climbRate
        : dive && v.y > groundY + 0.3
          ? diveRate
          : (isJet || isJumbo) && v.speed > (isJumbo ? 32 : 26) && v.y < groundY + 5
            ? 6
            : canFly
              ? 0
              : -6;
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 3.6, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, groundY, isJumbo ? 155 : isJet ? 135 : 95);

    v.yaw += turnInput * spec.turnRate * dt * (v.y > groundY + 0.5 ? 1 : isJumbo ? 0.65 : 0.7);
    v.x += Math.sin(v.yaw) * v.speed * dt;
    v.z += Math.cos(v.yaw) * v.speed * dt;
    v.x = THREE.MathUtils.clamp(v.x, PLAYABLE_MIN_X - 40, PLAYABLE_MAX_X + 30);
    v.z = THREE.MathUtils.clamp(v.z, PLAYABLE_MIN_Z - 40, PLAYABLE_MAX_Z + 30);

    const col = this.resolveCircleVsColliders(v.x, v.z, isJumbo ? 4.2 : 2.4, this.world.colliders, v.y);
    if (col.hit) {
      v.x = col.x;
      v.z = col.z;
      v.speed *= 0.35;
      this.audio.playImpact(0.5);
    }

    if (v.y < groundY + 3.2) {
      this.tryAutoRefuelAtPump(v, isJumbo ? 11.5 : 8.5);
    }

    v.pitchTilt = THREE.MathUtils.damp(
      v.pitchTilt,
      climb && canFly ? (isJet ? -0.28 : isJumbo ? -0.19 : -0.22) : dive && v.y > groundY + 0.5 ? (isJumbo ? 0.16 : 0.22) : 0,
      5,
      dt
    );
    v.rollTilt = THREE.MathUtils.damp(
      v.rollTilt,
      -turnInput * (v.y > groundY + 0.5 ? (isJet ? 0.58 : isJumbo ? 0.36 : 0.42) : 0.05),
      5,
      dt
    );

    this.playerX = v.x;
    this.playerY = v.y;
    this.playerZ = v.z;
    this.playerYaw = v.yaw;
    this.syncVehicleMesh(v, dt);

    this.audio.updateContinuous(
      dt,
      true,
      false,
      Math.min(1, v.speed / spec.maxSpeed),
      false,
      this.computePoliceProximity(),
      false,
      this.weather === 'rain',
      false,
      v.kind
    );
  }

  private updatePlayerRail(v: VehicleEntity, dt: number): void {
    const spec = VEHICLE_SPECS[v.kind];
    const throttle =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const brake = this.heldKeys.has('Space');
    if (this.justPressed.has('KeyH')) {
      this.audio.playHorn();
    }

    const fuelMult = this.consumeVehicleFuel(
      v,
      throttle !== 0 ? Math.abs(throttle) : Math.abs(v.speed) > 1 ? 0.35 : 0.08,
      1.0,
      dt
    );

    if (brake) {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 5.5, dt);
    } else if (throttle !== 0) {
      v.speed = THREE.MathUtils.damp(v.speed, throttle * spec.maxSpeed * fuelMult, 2.2, dt);
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 0.9, dt);
    }

    if (v.kind === 'train') {
      v.x = 156;
      v.z = THREE.MathUtils.clamp(v.z + v.speed * dt, -420, 400);
      v.y = railwayElevationAt(v.z) + 0.24;
      const slopePitch = Math.atan2(railwayElevationAt(v.z + 2) - railwayElevationAt(v.z - 2), 4);
      v.pitchTilt = v.speed >= -0.1 ? -slopePitch : slopePitch;
      v.yaw = v.speed >= -0.1 ? 0 : Math.PI;
      this.trainPosZ = v.z;
    } else {
      v.z = -40;
      v.y = 14.35;
      v.x = THREE.MathUtils.clamp(v.x + v.speed * dt, -120, 458);
      v.yaw = v.speed >= -0.1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      this.metroPosX = v.x;
    }

    this.playerX = v.x;
    this.playerY = v.y;
    this.playerZ = v.z;
    this.playerYaw = v.yaw;
    this.syncVehicleMesh(v, dt);

    this.audio.updateContinuous(
      dt,
      true,
      false,
      Math.min(1, Math.abs(v.speed) / spec.maxSpeed),
      false,
      this.computePoliceProximity(),
      false,
      this.weather === 'rain',
      false,
      v.kind
    );
  }

  private updatePlayerShip(v: VehicleEntity, dt: number): void {
    const spec = VEHICLE_SPECS[v.kind];
    const throttle =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const steerInput =
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
      (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0);

    const fuelMult = this.consumeVehicleFuel(v, throttle !== 0 ? Math.abs(throttle) : 0.08, 1.0, dt);

    v.speed = THREE.MathUtils.damp(
      v.speed,
      throttle * spec.maxSpeed * fuelMult,
      throttle !== 0 ? 2.4 : 1.5,
      dt
    );
    v.yaw += steerInput * spec.turnRate * dt * THREE.MathUtils.clamp(Math.abs(v.speed) / 8 + 0.35, 0.35, 1);

    const nx = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, PLAYABLE_MIN_X - 40, PLAYABLE_MAX_X);
    const nz = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, PLAYABLE_MIN_Z, PLAYABLE_MAX_Z);

    const waterLevel = nx < -170 ? WATER_LEVEL_OCEAN : WATER_LEVEL_RIVER;
    const isWater = isNavigableWaterAt(nx, nz);
    if (isWater) {
      const col = this.resolveCircleVsColliders(nx, nz, 2.0, this.world.colliders, waterLevel, 4.2);
      if (!col.hit) {
        v.x = nx;
        v.z = nz;
      } else if (isNavigableWaterAt(col.x, col.z)) {
        v.x = col.x;
        v.z = col.z;
        v.speed *= 0.45;
      } else {
        v.speed *= -0.25;
        this.audio.playImpact(0.35);
      }
    } else {
      v.speed *= -0.25;
      this.audio.playImpact(0.35);
    }

    const baseWaterY = v.x < -170 ? WATER_LEVEL_OCEAN : WATER_LEVEL_RIVER;
    v.y = baseWaterY + Math.sin(this.elapsedSec * 2.4 + v.x * 0.1) * 0.08;
    v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, -throttle * 0.08, 4, dt);
    v.rollTilt = THREE.MathUtils.damp(v.rollTilt, -steerInput * 0.14, 5, dt);

    if (Math.abs(v.speed) > 6 && Math.random() < 0.45) {
      this.spawnBurst(v.x - Math.sin(v.yaw) * 3.6, v.y + 0.16, v.z - Math.cos(v.yaw) * 3.6, 0xe0f2fe, 1);
    }

    this.playerX = v.x;
    this.playerY = v.y;
    this.playerZ = v.z;
    this.playerYaw = v.yaw;
    this.syncVehicleMesh(v, dt);

    this.audio.updateContinuous(
      dt,
      true,
      false,
      Math.min(1, Math.abs(v.speed) / spec.maxSpeed),
      false,
      this.computePoliceProximity(),
      false,
      this.weather === 'rain',
      false,
      v.kind
    );
  }

  private updatePlayerHelicopter(v: VehicleEntity, dt: number): void {
    const spec = VEHICLE_SPECS[v.kind];
    const throttle =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const turnInput =
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
      (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0);
    const ascend = this.heldKeys.has('Space');
    const descend =
      this.heldKeys.has('ShiftLeft') ||
      this.heldKeys.has('ShiftRight') ||
      this.heldKeys.has('ControlLeft');

    // Spin up rotor blades smoothly
    v.rotorSpeed = THREE.MathUtils.damp(v.rotorSpeed, 24, 3.5, dt);

    const groundY = Math.max(0.25, groundHeightAt(v.x, v.z) + 0.25);
    const heliAirborneCheck = v.y > groundY + 0.6;
    const heliLoad = heliAirborneCheck ? (ascend || throttle !== 0 ? 1.0 : 0.55) : 0.12;
    const fuelMult = this.consumeVehicleFuel(v, heliLoad, ascend ? 1.3 : 1.0, dt);

    const targetVy = ascend ? 13.5 : descend ? -12.0 : 0;
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 5, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, groundY, 78);

    const airborne = v.y > groundY + 0.6;

    if (airborne) {
      v.yaw += turnInput * spec.turnRate * dt;
      const targetSpd = throttle * spec.maxSpeed * fuelMult;
      v.speed = THREE.MathUtils.damp(v.speed, targetSpd, 2.8, dt);

      v.x += Math.sin(v.yaw) * v.speed * dt;
      v.z += Math.cos(v.yaw) * v.speed * dt;

      v.x = THREE.MathUtils.clamp(v.x, PLAYABLE_MIN_X - 40, PLAYABLE_MAX_X + 30);
      v.z = THREE.MathUtils.clamp(v.z, PLAYABLE_MIN_Z - 40, PLAYABLE_MAX_Z + 30);

      const col = this.resolveCircleVsColliders(v.x, v.z, 2.2, this.world.colliders, v.y);
      if (col.hit) {
        v.x = col.x;
        v.z = col.z;
        v.speed *= -0.3;
        this.audio.playImpact(0.45);
      }

      // Authentic helicopter pitch forward & banking roll tilt!
      v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, throttle * 0.22, 5, dt);
      v.rollTilt = THREE.MathUtils.damp(v.rollTilt, -turnInput * 0.26, 5, dt);
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 6, dt);
      v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, 0, 8, dt);
      v.rollTilt = THREE.MathUtils.damp(v.rollTilt, 0, 8, dt);
    }

    if (v.y < groundY + 3.5) {
      this.tryAutoRefuelAtPump(v, 8.5);
    }

    this.playerX = v.x;
    this.playerY = v.y;
    this.playerZ = v.z;
    this.playerYaw = v.yaw;

    this.syncVehicleMesh(v, dt);

    this.audio.updateContinuous(
      dt,
      true,
      true,
      Math.min(1, (Math.abs(v.speed) + Math.abs(v.vy) * 1.4) / spec.maxSpeed),
      false,
      this.computePoliceProximity(),
      false,
      this.weather === 'rain',
      false,
      v.kind
    );
  }

  public adjustSpeedLimit(delta: number): void {
    this.speedLimitPct = Math.max(25, Math.min(100, this.speedLimitPct + delta));
    this.showBanner({
      kind: 'info',
      title: `SPEED LIMIT: ${this.speedLimitPct}%`,
      subtitle:
        this.speedLimitPct <= 45
          ? 'City Eco Pace'
          : this.speedLimitPct <= 75
            ? 'Balanced Cruise'
            : 'Full Top Speed',
    });
    this.bannerTimer = 1.1;
    this.emitHud();
  }

  public toggleCruiseControl(): void {
    this.cruiseControl = !this.cruiseControl;
    this.showBanner({
      kind: 'info',
      title: this.cruiseControl ? 'CRUISE CONTROL ON' : 'CRUISE CONTROL OFF',
      subtitle: this.cruiseControl
        ? `Auto-cruising up to ${this.speedLimitPct}% speed limit (Press S/Space or L to cancel)`
        : 'Manual throttle restored',
    });
    this.bannerTimer = 1.2;
    this.emitHud();
  }

  private updatePlayerVehicle(dt: number): void {
    const v = this.currentVehicle;
    if (!v) return;
    if (v.kind === 'maverick') {
      this.updatePlayerHelicopter(v, dt);
      return;
    }
    if (v.kind === 'aeroplane' || v.kind === 'fighterjet' || v.kind === 'jumbojet') {
      this.updatePlayerAirplane(v, dt);
      return;
    }
    if (v.kind === 'ship') {
      this.updatePlayerShip(v, dt);
      return;
    }
    if (v.kind === 'train' || v.kind === 'metro') {
      this.updatePlayerRail(v, dt);
      return;
    }

    const spec = VEHICLE_SPECS[v.kind];

    const throttle =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
    const steerInput =
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
      (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0);
    const handbrake = this.heldKeys.has('Space');
    if (this.justPressed.has('Minus') || this.justPressed.has('NumpadSubtract')) {
      this.adjustSpeedLimit(-15);
    }
    if (this.justPressed.has('Equal') || this.justPressed.has('NumpadAdd')) {
      this.adjustSpeedLimit(15);
    }
    if (this.justPressed.has('KeyL')) {
      this.toggleCruiseControl();
    }
    if ((throttle < 0 || handbrake) && this.cruiseControl) {
      this.cruiseControl = false;
    }
    const effectiveThrottle = throttle !== 0 ? throttle : this.cruiseControl ? 0.85 : 0;
    const wantsNitro =
      (this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight')) && effectiveThrottle > 0;
    const nitro = wantsNitro && this.nitro > 2 && v.fuel > 1;

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.justPressed.has('Digit1')) this.setWeapon('fists');
    if (this.justPressed.has('Digit2')) this.setWeapon('pistol');
    if (this.justPressed.has('Digit3')) this.setWeapon('smg');
    if (this.justPressed.has('Digit4')) this.setWeapon('shotgun');
    if (this.justPressed.has('Digit5')) this.setWeapon('rifle');
    if (this.justPressed.has('Digit6')) this.setWeapon('rpg');
    if (this.justPressed.has('Digit7')) this.setWeapon('extinguisher');

    // Responsive drive-by shooting from cars & bikes (hold Left-Click or J!)
    if (
      this.isPrimaryButtonHeld ||
      this.heldKeys.has('KeyJ') ||
      this.justPressed.has('KeyJ')
    ) {
      this.triggerPlayerAttack();
    }

    if (nitro) {
      this.nitro = Math.max(0, this.nitro - 28 * dt);
    } else {
      this.nitro = Math.min(100, this.nitro + 11 * dt);
    }

    if (this.justPressed.has('KeyH')) {
      this.audio.playHorn();
    }

    // San Andreas Hydraulics Bounce (X key — cars/lowriders, or JCB Rear Backhoe Dig & Wreck!)
    if (this.justPressed.has('KeyX') && !v.airborne && !spec.isBike) {
      if (v.kind === 'jcb') {
        this.performJcbConstruction(v, 'backhoe');
      } else {
        v.hydraulicVel = spec.hasHydraulics ? 5.8 : 3.2;
        this.audio.playHydraulics();
        this.spawnBurst(v.x, v.y + 0.25, v.z, 0xfef08a, 4);
      }
    }
    if (v.hydraulicOffset > 0 || v.hydraulicVel !== 0) {
      v.hydraulicVel -= 18 * dt;
      v.hydraulicOffset += v.hydraulicVel * dt;
      if (v.hydraulicOffset <= 0) {
        v.hydraulicOffset = 0;
        v.hydraulicVel = 0;
      }
    }

    const onRoad = isOnPavedRoad(v.x, v.z);
    const isOffRoadRig =
      v.kind === 'tractor' ||
      v.kind === 'rancher' ||
      v.kind === 'sanchez' ||
      v.kind === 'kamaz' ||
      v.kind === 'humvee' ||
      v.kind === 'tank' ||
      v.kind === 'tata' ||
      v.kind === 'mahindra' ||
      v.kind === 'jcb' ||
      v.kind === 'monstertruck';
    const offRoadMult =
      onRoad || v.kind === 'monstertruck'
        ? 1.0
        : isOffRoadRig
          ? 0.9
          : v.kind === 'cycle'
            ? 0.72
            : 0.45;
    const strain = (onRoad ? 1.0 : isOffRoadRig ? 1.12 : 1.2) * (nitro ? 1.85 : 1.0);
    const fuelMult = this.consumeVehicleFuel(
      v,
      effectiveThrottle !== 0 ? Math.abs(effectiveThrottle) : 0.08,
      strain,
      dt
    );
    const speedLimitMult = this.speedLimitPct / 100;
    const nitroBoost = v.kind === 'tractor' ? 1.14 : v.kind === 'rancher' ? 1.2 : 1.32;
    const maxSpd = spec.maxSpeed * offRoadMult * speedLimitMult * fuelMult * (nitro ? nitroBoost : 1.0);
    const accel =
      spec.accel *
      (onRoad ? 1.0 : isOffRoadRig ? 0.88 : 0.62) *
      (nitro ? (v.kind === 'tractor' ? 1.2 : 1.55) : 1.0);

    if (!v.airborne) {
      if (effectiveThrottle > 0) {
        const speedRatio = THREE.MathUtils.clamp(v.speed / Math.max(1, maxSpd), 0, 1);
        const lowEndSmooth = v.speed < 8 ? 0.78 : 1.0;
        const torqueScale = (1.08 - 0.5 * speedRatio) * lowEndSmooth;
        v.speed += accel * torqueScale * effectiveThrottle * dt;
      } else if (effectiveThrottle < 0) {
        if (v.speed > 1.2) v.speed -= accel * 2.25 * dt;
        else v.speed -= accel * 0.65 * dt;
      } else {
        const coastDrag = v.kind === 'tractor' ? 2.4 : v.kind === 'rancher' ? 1.6 : 1.2;
        v.speed *= Math.exp(-coastDrag * dt);
      }

      if (handbrake) {
        v.speed *= Math.exp(-3.1 * dt);
      }

      if (!onRoad && Math.abs(v.speed) > 5.5 && Math.random() < 0.42) {
        this.spawnBurst(
          v.x - Math.sin(v.yaw) * 1.9,
          v.y + 0.18,
          v.z - Math.cos(v.yaw) * 1.9,
          0xa17c52,
          1
        );
      }

      // Auto-Refuel & Recharge Nitro when driving into any Petrol Pump Station bay!
      this.tryAutoRefuelAtPump(v, 7.5);

      if (v.speed > maxSpd) {
        v.speed = THREE.MathUtils.damp(v.speed, maxSpd, 4.5, dt);
      }
      if (v.speed < -spec.maxSpeed * 0.38) {
        v.speed = -spec.maxSpeed * 0.38;
      }

      const speedFactor = THREE.MathUtils.clamp(Math.abs(v.speed) / 8, 0, 1);
      const dirSign = v.speed >= -0.1 ? 1 : -1;
      const focusGrip = this.specialActive && this.characterId === 'marcus' ? 1.55 : 1.0;
      const turnMult = (handbrake ? 1.42 : 1.0) * focusGrip;
      v.yaw += steerInput * spec.turnRate * turnMult * speedFactor * dirSign * dt;

      if (handbrake && Math.abs(v.speed) > 10 && !this.specialActive) {
        this.specialMeter = Math.min(100, this.specialMeter + 12 * dt);
      }

      const targetLat = handbrake && Math.abs(v.speed) > 9 ? -steerInput * v.speed * 0.34 : 0;
      v.lateralVel = THREE.MathUtils.damp(v.lateralVel, targetLat, handbrake ? 3.5 : 8, dt);

      if (handbrake && Math.abs(v.speed) > 10 && Math.random() < 0.45) {
        this.spawnBurst(
          v.x - Math.sin(v.yaw) * 1.8,
          v.y + 0.2,
          v.z - Math.cos(v.yaw) * 1.8,
          0xd6d3d1,
          1
        );
      }
      if (nitro && Math.abs(v.speed) > 10 && Math.random() < 0.65) {
        this.spawnBurst(
          v.x - Math.sin(v.yaw) * 2.2,
          v.y + 0.35,
          v.z - Math.cos(v.yaw) * 2.2,
          0x38bdf8,
          1
        );
      }
    }

    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    const rightX = Math.cos(v.yaw);
    const rightZ = -Math.sin(v.yaw);

    v.x += (fwdX * v.speed + rightX * v.lateralVel) * dt;
    v.z += (fwdZ * v.speed + rightZ * v.lateralVel) * dt;

    const prevX = v.x;
    const prevZ = v.z;
    v.x = THREE.MathUtils.clamp(v.x, PLAYABLE_MIN_X, PLAYABLE_MAX_X);
    v.z = THREE.MathUtils.clamp(v.z, PLAYABLE_MIN_Z, PLAYABLE_MAX_Z);
    if (v.x !== prevX || v.z !== prevZ) {
      v.speed *= -0.35;
    }

    const col = this.resolveCircleVsColliders(
      v.x,
      v.z,
      spec.width * 0.62,
      this.world.colliders,
      v.y
    );
    if (col.hit) {
      const impactSpd = Math.abs(v.speed);
      v.x = col.x;
      v.z = col.z;
      v.speed *= -0.28;
      if (v.kind === 'jcb' && impactSpd >= 4.5) {
        this.damageDestructibleBuildingNear(v, v.x + fwdX * 4.0, v.z + fwdZ * 4.0, 34);
      }
      if (impactSpd > 8) {
        this.onVehicleCollision(v, impactSpd);
      }
    }

    const baseGround = Math.max(WATER_LEVEL_OCEAN - 0.3, groundHeightAt(v.x, v.z));
    const rampInfo = getRampHeightAt(v.x, v.z, this.world.ramps);
    const surfaceY = baseGround + (rampInfo.onRamp ? rampInfo.height : 0);

    if (rampInfo.onRamp && !v.airborne && v.speed > 11) {
      v.y = surfaceY;
      v.vy = Math.sin(rampInfo.slopePitch) * v.speed * 1.1;
      v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, -rampInfo.slopePitch, 10, dt);
    } else if (v.y > surfaceY + 0.14 || v.vy > 1.2) {
      if (!v.airborne) {
        v.airborne = true;
        v.airStartX = v.x;
        v.airStartZ = v.z;
        v.airTime = 0;
      }
      v.airTime += dt;
      v.vy -= 22 * dt;
      v.y += v.vy * dt;
      v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, -v.vy * 0.032, 6, dt);

      if (v.y <= surfaceY) {
        v.y = surfaceY;
        const jumpDist = Math.round(Math.hypot(v.x - v.airStartX, v.z - v.airStartZ));
        if (v.airTime > 0.45 && jumpDist >= 12) {
          const bonus = Math.min(1200, Math.round(jumpDist * 14));
          this.save.cash += bonus;
          this.save.respect += 15;
          this.specialMeter = Math.min(100, this.specialMeter + 35);
          if (jumpDist > this.save.bestStuntMeters) {
            this.save.bestStuntMeters = jumpDist;
          }
          persistSaveData(this.save);
          this.audio.playPickup();
          this.spawnBurst(v.x, v.y + 0.4, v.z, 0xfbbf24, 12);
          this.showBanner({
            kind: 'stunt',
            title: 'INSANE STUNT BONUS',
            subtitle: `${jumpDist}m Distance`,
            rewardCash: bonus,
          });
        }
        v.vy = 0;
        v.airborne = false;
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.35);
      }
    } else {
      v.y = THREE.MathUtils.damp(v.y, surfaceY, 16, dt);
      v.vy = 0;
      v.airborne = false;
      // Motorcycles pull a slight wheelie under acceleration / nitro!
      const bikeWheelie = spec.isBike && throttle > 0 ? (nitro ? -0.17 : -0.095) : 0;
      const targetPitch = spec.isBike
        ? bikeWheelie
        : throttle * -0.035 - v.hydraulicOffset * 0.14;
      v.pitchTilt = THREE.MathUtils.damp(v.pitchTilt, targetPitch, 9, dt);
    }

    // Motorcycles lean deeply into corners; cars have subtle body roll
    const maxRoll = spec.isBike ? 0.44 : 0.075;
    const targetRoll = -steerInput * THREE.MathUtils.clamp(Math.abs(v.speed) / 24, 0, 1) * maxRoll;
    v.rollTilt = THREE.MathUtils.damp(v.rollTilt, targetRoll, spec.isBike ? 11 : 9, dt);
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, steerInput * 0.46, 12, dt);

    v.visual.brakeLightMat.emissiveIntensity = throttle < 0 || handbrake ? 2.2 : 0.35;
    v.visual.headlightMat.emissiveIntensity = this.timeOfDay === 'night' ? 2.5 : 0.65;

    if (v.health < 45 && Math.random() < 0.25) {
      this.spawnBurst(
        v.x + Math.sin(v.yaw) * 1.6,
        v.y + 1.1,
        v.z + Math.cos(v.yaw) * 1.6,
        v.health < 20 ? 0xef4444 : 0x57534e,
        1
      );
    }

    this.playerX = v.x;
    this.playerY = v.y;
    this.playerZ = v.z;
    this.playerYaw = v.yaw;

    this.syncVehicleMesh(v, dt);

    const drifting = handbrake && Math.abs(v.speed) > 9;
    this.audio.updateContinuous(
      dt,
      true,
      false,
      Math.min(1, Math.abs(v.speed) / spec.maxSpeed),
      drifting,
      this.computePoliceProximity(),
      Boolean(spec.isBike),
      this.weather === 'rain',
      v.kind === 'tractor',
      v.kind
    );
  }

  private onVehicleCollision(v: VehicleEntity, impactSpd: number): void {
    const strength = THREE.MathUtils.clamp(impactSpd / 28, 0.25, 1.0);
    this.audio.playImpact(strength);
    const isCinematicCrash = v === this.currentVehicle && impactSpd > 14;
    this.shakeIntensity = Math.max(
      this.shakeIntensity,
      isCinematicCrash ? Math.min(1.65, strength * 1.15) : strength * 0.72,
    );
    if (impactSpd > 14) {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.055);
    }
    if (v === this.currentVehicle && impactSpd > 8.5) {
      this.crashFlashTimer = Math.max(this.crashFlashTimer, impactSpd > 14 ? 0.62 : 0.34);
      v.pitchTilt += (v.speed >= 0 ? 1 : -1) * (impactSpd > 14 ? 0.32 : 0.16);
      v.hydraulicVel += impactSpd > 14 ? 6.5 : 3.2;
      if (impactSpd > 14) {
        this.crashSlowMoTimer = 0.72;
      }
    }
    this.spawnBurst(v.x, v.y + 0.9, v.z, 0xfbbf24, impactSpd > 14 ? 26 : 16, impactSpd > 14 ? 9 : 6);
    this.spawnBurst(v.x, v.y + 1.1, v.z, 0xef4444, impactSpd > 14 ? 18 : 10, impactSpd > 14 ? 8 : 5);
    if (impactSpd > 12) {
      this.spawnBurst(v.x, v.y + 1.35, v.z, 0xf97316, 20, 7.5);
      this.spawnBurst(v.x, v.y + 1.5, v.z, 0xfef08a, 14, 10);
      this.spawnBurst(v.x, v.y + 1.0, v.z, 0x292524, 12, 4.5);
    }

    const dmgScale = v.kind === 'jcb' ? 0.08 : v.kind === 'tractor' || v.kind === 'kuruma' ? 0.25 : 0.7;
    v.health = Math.max(0, v.health - impactSpd * dmgScale);
    if (v === this.currentVehicle && v.health <= 0) {
      this.triggerWasted('Vehicle Wrecked');
    } else if (
      v === this.currentVehicle &&
      impactSpd > 8.5 &&
      this.elapsedSec - this.lastCrashBannerAt > 1.1
    ) {
      this.lastCrashBannerAt = this.elapsedSec;
      this.showBanner({
        kind: 'mission_failed',
        title: impactSpd > 20 ? 'HEAVY CRASH!' : 'CRASH!',
        subtitle: `${v.name} · ${Math.round(impactSpd * 2.2)} MPH impact · Health ${Math.round(v.health)}%`,
      });
      this.bannerTimer = 1.6;
    }
  }

  private syncVehicleMesh(v: VehicleEntity, dt: number): void {
    v.visual.root.position.set(v.x, v.y, v.z);
    v.visual.root.rotation.y = v.yaw;
    v.visual.bodyTilt.position.y = v.hydraulicOffset;
    v.visual.bodyTilt.rotation.x = v.pitchTilt;
    v.visual.bodyTilt.rotation.z = v.rollTilt;

    // Show rider on motorcycles when ridden by player or AI traffic
    if (v.visual.riderSlot) {
      v.visual.riderSlot.visible = v === this.currentVehicle || v.aiRole === 'civilian';
    }

    // Night headlight ground cones on player vehicle & active police
    if (v.visual.headlightBeam) {
      v.visual.headlightBeam.visible =
        this.timeOfDay === 'night' && (v === this.currentVehicle || v.aiRole === 'police');
    }

    if (v.visual.mainRotor && v.visual.tailRotor) {
      if (v !== this.currentVehicle) {
        v.rotorSpeed = THREE.MathUtils.damp(v.rotorSpeed, 0, 2.2, dt);
      }
      v.visual.mainRotor.rotation.y += v.rotorSpeed * dt;
      v.visual.tailRotor.rotation.x += v.rotorSpeed * 1.8 * dt;
    }
    if (v.visual.propeller) {
      if (v !== this.currentVehicle) {
        v.rotorSpeed = THREE.MathUtils.damp(v.rotorSpeed, 0, 2.2, dt);
      }
      v.visual.propeller.rotation.z += v.rotorSpeed * dt;
    }

    const wheelSpinDelta = (v.speed / 0.41) * dt;
    for (const w of v.visual.wheelMeshes) {
      w.rotation.x += wheelSpinDelta;
    }
    for (const p of v.visual.frontWheelPivots) {
      p.rotation.y = v.steerAngle;
    }

    if (v.kind === 'jcb' && (v.visual.frontArmPivot || v.visual.backhoePivot)) {
      const brakingDozer = v === this.currentVehicle && this.heldKeys.has('Space');
      if (v.jcbWorkAnim && v.jcbWorkAnim > 0) {
        v.jcbWorkAnim = Math.max(0, v.jcbWorkAnim - dt * 1.35);
        const swing = Math.sin(v.jcbWorkAnim * Math.PI * 2);
        const isRear = v.jcbActionMode === 'backhoe';
        if (v.visual.frontArmPivot) {
          v.visual.frontArmPivot.rotation.x = isRear ? 0.1 : -0.35 + swing * 0.45;
        }
        if (v.visual.frontBucketPivot) {
          v.visual.frontBucketPivot.rotation.x = isRear ? 0 : swing * 0.65;
        }
        if (v.visual.backhoePivot) {
          v.visual.backhoePivot.rotation.x = isRear ? swing * 0.6 : 0.15;
        }
        if (v.visual.backhoeDipperPivot) {
          v.visual.backhoeDipperPivot.rotation.x = isRear ? -0.35 + swing * 0.65 : 0;
        }
      } else {
        const restFront = brakingDozer ? -0.22 : 0;
        if (v.visual.frontArmPivot) {
          v.visual.frontArmPivot.rotation.x = THREE.MathUtils.damp(v.visual.frontArmPivot.rotation.x, restFront, 6, dt);
        }
        if (v.visual.frontBucketPivot) {
          v.visual.frontBucketPivot.rotation.x = THREE.MathUtils.damp(v.visual.frontBucketPivot.rotation.x, brakingDozer ? 0.28 : 0, 6, dt);
        }
        if (v.visual.backhoePivot) {
          v.visual.backhoePivot.rotation.x = THREE.MathUtils.damp(v.visual.backhoePivot.rotation.x, 0, 6, dt);
        }
        if (v.visual.backhoeDipperPivot) {
          v.visual.backhoeDipperPivot.rotation.x = THREE.MathUtils.damp(v.visual.backhoeDipperPivot.rotation.x, 0, 6, dt);
        }
      }
    }

    if (v.visual.sirenRedMat && v.visual.sirenBlueMat) {
      const active = v.aiRole === 'police' || (v === this.currentVehicle && this.wantedLevel > 0);
      const patrolling = (v.kind === 'cruiser' || v.kind === 'ambulance') && v.aiRole === 'civilian';
      if (active) {
        const flash = Math.sin(this.elapsedSec * 16) > 0;
        v.visual.sirenRedMat.emissiveIntensity = flash ? 3.2 : 0.15;
        v.visual.sirenBlueMat.emissiveIntensity = flash ? 0.15 : 3.2;
      } else if (patrolling) {
        const flash = Math.sin(this.elapsedSec * 6) > 0;
        v.visual.sirenRedMat.emissiveIntensity = flash ? 1.1 : 0.2;
        v.visual.sirenBlueMat.emissiveIntensity = flash ? 0.2 : 1.1;
      } else {
        v.visual.sirenRedMat.emissiveIntensity = 0.25;
        v.visual.sirenBlueMat.emissiveIntensity = 0.25;
      }
    }
  }

  private updateTrafficAndPolice(dt: number): void {
    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (v === this.currentVehicle) {
        if (!v.visual.root.visible) v.visual.root.visible = true;
        continue;
      }

      const farVehicle = v.y < 12 && (Math.abs(v.x - ax) > 240 || Math.abs(v.z - az) > 240);
      if (v.visual.root.visible === farVehicle) {
        v.visual.root.visible = !farVehicle;
      }
      if (v.aiRole === 'civilian') {
        if (Math.abs(v.x - ax) > 220 || Math.abs(v.z - az) > 220) {
          continue;
        }
        const civSpec = VEHICLE_SPECS[v.kind];
        const targetSpeed = THREE.MathUtils.clamp(civSpec.maxSpeed * 0.36, 6.5, 22.0);
        const desiredYaw =
          v.aiAxis === 'x'
            ? v.aiDir === 1
              ? Math.PI * 0.5
              : -Math.PI * 0.5
            : v.aiDir === 1
              ? 0
              : Math.PI;
        const laneFwdX = Math.sin(desiredYaw);
        const laneFwdZ = Math.cos(desiredYaw);

        // Check forward clearance against player AND other vehicles so cars never stack
        const playerOnFoot = !this.currentVehicle;
        let blocked = false;
        let blockedByPlayer = false;
        const toPlayerX = ax - v.x;
        const toPlayerZ = az - v.z;
        const dPlayer = Math.hypot(toPlayerX, toPlayerZ);
        const forwardDot =
          (toPlayerX * laneFwdX + toPlayerZ * laneFwdZ) / Math.max(0.1, dPlayer);
        if (
          Math.abs(ay - v.y) < 4.5 &&
          ((dPlayer < 13.5 && forwardDot > 0.52) || (playerOnFoot && dPlayer < 5.5))
        ) {
          blocked = true;
          blockedByPlayer = playerOnFoot;
        }
        if (!blocked) {
          for (let j = 0; j < this.vehicles.length; j++) {
            if (i === j) continue;
            const other = this.vehicles[j];
            if ((other.kind === 'maverick' && other.y > 4) || Math.abs(other.y - v.y) >= 4.5) {
              continue;
            }
            const ox = other.x - v.x;
            const oz = other.z - v.z;
            const od = Math.hypot(ox, oz);
            const isLargePair =
              v.kind === 'bus' ||
              v.kind === 'truck' ||
              v.kind === 'kamaz' ||
              other.kind === 'bus' ||
              other.kind === 'truck' ||
              other.kind === 'kamaz';
            const minGap = isLargePair ? 10.5 : 7.8;
            const brakeDist = isLargePair ? 18.0 : 14.5;
            if (od < brakeDist && (ox * laneFwdX + oz * laneFwdZ) / Math.max(0.1, od) > 0.65) {
              blocked = true;
            }
            // Hard vehicle-to-vehicle separation so cars never overlap or merge
            if (od < minGap && od > 0.01) {
              const push = (minGap - od) * 0.5;
              v.x -= (ox / od) * push;
              v.z -= (oz / od) * push;
              if ((ox * laneFwdX + oz * laneFwdZ) / od > 0.15) {
                blocked = true;
                v.speed = Math.min(v.speed, 1.0);
              }
            }
          }
        }

        if (blockedByPlayer && dPlayer < 12 && v.speed > 3.5 && v.aiTurnCooldown <= 0) {
          this.audio.playHorn();
          v.aiTurnCooldown = 2.4;
        }

        v.speed = THREE.MathUtils.damp(
          v.speed,
          blocked ? 0 : targetSpeed,
          blockedByPlayer ? 11.5 : 4.5,
          dt
        );
        if (blockedByPlayer && v.speed < 0.5) {
          v.speed = 0;
        }

        const grid = this.getCityRoadGrid(v.x, v.z);

        // Move strictly along the road axis & keep car centered inside its right-hand lane!
        if (v.aiAxis === 'x') {
          v.x += v.aiDir * v.speed * dt;
          const targetLaneZ = v.aiLaneCoord + (v.aiDir === 1 ? 5.6 : -5.6);
          v.z = THREE.MathUtils.damp(v.z, targetLaneZ, 7, dt);
          if (v.x > grid.maxX) v.aiDir = -1;
          if (v.x < grid.minX) v.aiDir = 1;
        } else {
          v.z += v.aiDir * v.speed * dt;
          const targetLaneX = v.aiLaneCoord + (v.aiDir === 1 ? -5.6 : 5.6);
          v.x = THREE.MathUtils.damp(v.x, targetLaneX, 7, dt);
          if (v.z > grid.maxZ) v.aiDir = -1;
          if (v.z < grid.minZ) v.aiDir = 1;
        }

        // Clean intersection turns (snaps aiLaneCoord to exact orthogonal road!)
        v.aiTurnCooldown = Math.max(0, v.aiTurnCooldown - dt);
        if (v.aiTurnCooldown <= 0) {
          for (let rxIdx = 0; rxIdx < grid.roadX.length; rxIdx++) {
            const rx = grid.roadX[rxIdx];
            for (let rzIdx = 0; rzIdx < grid.roadZ.length; rzIdx++) {
              const rz = grid.roadZ[rzIdx];
              if (Math.hypot(v.x - rx, v.z - rz) < 4.8) {
                if (Math.random() < 0.38) {
                  v.aiAxis = v.aiAxis === 'x' ? 'z' : 'x';
                  // Pick valid direction that stays inside road grid
                  if (v.aiAxis === 'x') {
                    v.aiLaneCoord = rz;
                    v.aiDir =
                      rx <= grid.minX + 8
                        ? 1
                        : rx >= grid.maxX - 8
                          ? -1
                          : Math.random() < 0.5
                            ? 1
                            : -1;
                  } else {
                    v.aiLaneCoord = rx;
                    v.aiDir =
                      rz <= grid.minZ + 8
                        ? 1
                        : rz >= grid.maxZ - 8
                          ? -1
                          : Math.random() < 0.5
                            ? 1
                            : -1;
                  }
                }
                v.aiTurnCooldown = 3.2;
                break;
              }
            }
          }
        }

        // Hard guarantee: no traffic car can EVER enter a building footprint!
        const col = this.resolveCircleVsColliders(v.x, v.z, 1.35, this.world.colliders, v.y);
        if (col.hit) {
          v.x = col.x;
          v.z = col.z;
          v.speed *= 0.25;
        }

        const nextDesiredYaw =
          v.aiAxis === 'x'
            ? v.aiDir === 1
              ? Math.PI * 0.5
              : -Math.PI * 0.5
            : v.aiDir === 1
              ? 0
              : Math.PI;
        let dYaw = nextDesiredYaw - v.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        v.yaw += dYaw * Math.min(1, dt * 8);
        v.y = groundHeightAt(v.x, v.z);
        v.visual.headlightMat.emissiveIntensity = this.timeOfDay === 'night' ? 2.1 : 0.45;
      } else if (v.aiRole === 'police') {
        if (this.wantedLevel <= 0) {
          v.speed *= Math.exp(-3 * dt);
        } else {
          const dx = ax - v.x;
          const dz = az - v.z;
          const dist = Math.hypot(dx, dz);
          const playerSpeed = this.currentVehicle
            ? Math.abs(this.currentVehicle.speed)
            : this.playerFootSpeed;

          const activeFootCops = this.enemies.reduce((n, en) => n + (en.isPolice ? 1 : 0), 0);
          // Strictly limited officers across the whole pursuit (2 at 1 star, 3 at 2–3 stars, 4 max at 4–5 stars)
          const maxTotalFootCops = this.wantedLevel <= 1 ? 2 : this.wantedLevel <= 3 ? 3 : 4;
          const remainingOfficerBudget = Math.max(0, maxTotalFootCops - this.policeOfficersDispatched);
          const deployRange = this.currentVehicle ? 19 : 26;
          const alreadyDeployed = (v.officersDeployed ?? 0) > 0;

          const shouldStopForDeploy =
            (dist < deployRange &&
              playerSpeed < 10.5 &&
              (v.officersDeployed ?? 0) < 2 &&
              remainingOfficerBudget > 0 &&
              activeFootCops < maxTotalFootCops) ||
            (alreadyDeployed && dist < 34);

          if (shouldStopForDeploy) {
            // Pull up sharply & brake to a tactical stop with sirens flashing
            v.speed = THREE.MathUtils.damp(v.speed, 0, 6.5, dt);
            v.x += Math.sin(v.yaw) * v.speed * dt;
            v.z += Math.cos(v.yaw) * v.speed * dt;

            // Uniformed LSPD officers physically step out from left & right cruiser doors (once per cruiser)
            if (
              Math.abs(v.speed) < 7.5 &&
              (v.officersDeployed ?? 0) < 2 &&
              remainingOfficerBudget > 0 &&
              activeFootCops < maxTotalFootCops
            ) {
              const countToSpawn = Math.min(
                2 - (v.officersDeployed ?? 0),
                remainingOfficerBudget,
                maxTotalFootCops - activeFootCops
              );
              const sideCos = Math.cos(v.yaw);
              const sideSin = Math.sin(v.yaw);
              for (let k = 0; k < countToSpawn; k++) {
                const side = ((v.officersDeployed ?? 0) + k) % 2 === 0 ? -1 : 1;
                const rawX = v.x + side * sideCos * 2.25;
                const rawZ = v.z - side * sideSin * 2.25;
                const safe = this.resolveCircleVsColliders(rawX, rawZ, 0.65, this.world.colliders);
                const useRifle = this.wantedLevel >= 3 || k === 1;
                this.spawnPoliceOfficer(safe.x, safe.z, useRifle);
              }
              v.officersDeployed = (v.officersDeployed ?? 0) + countToSpawn;
              this.policeOfficersDispatched += countToSpawn;
              this.audio.playDoorSlam();
            }
          } else {
            const targetYaw = Math.atan2(dx, dz);
            let dYaw = targetYaw - v.yaw;
            while (dYaw > Math.PI) dYaw -= Math.PI * 2;
            while (dYaw < -Math.PI) dYaw += Math.PI * 2;
            v.yaw += THREE.MathUtils.clamp(dYaw, -2.5 * dt, 2.5 * dt);

            const chaseSpeed = 15.5 + this.wantedLevel * 2.3;
            v.speed = THREE.MathUtils.damp(v.speed, dist > 7.5 ? chaseSpeed : 4, 3.2, dt);
            v.x += Math.sin(v.yaw) * v.speed * dt;
            v.z += Math.cos(v.yaw) * v.speed * dt;
          }

          const col = this.resolveCircleVsColliders(v.x, v.z, 1.35, this.world.colliders, v.y);
          v.x = col.x;
          v.z = col.z;
          v.x = THREE.MathUtils.clamp(v.x, PLAYABLE_MIN_X + 6, PLAYABLE_MAX_X - 6);
          v.z = THREE.MathUtils.clamp(v.z, PLAYABLE_MIN_Z + 6, PLAYABLE_MAX_Z - 6);
          v.y = groundHeightAt(v.x, v.z);
        }
      } else if (v.kind === 'train' || v.kind === 'metro') {
        v.speed = 0;
        continue;
      } else {
        v.speed *= Math.exp(-3.5 * dt);
        v.x += Math.sin(v.yaw) * v.speed * dt;
        v.z += Math.cos(v.yaw) * v.speed * dt;
        const col = this.resolveCircleVsColliders(
          v.x,
          v.z,
          v.kind === 'ship' ? 2.0 : 1.3,
          this.world.colliders,
          v.y,
          v.kind === 'ship' ? 4.2 : 2.2
        );
        v.x = col.x;
        v.z = col.z;
        const gy =
          v.kind === 'ship'
            ? (v.x < -170 ? WATER_LEVEL_OCEAN : WATER_LEVEL_RIVER) +
              Math.sin(this.elapsedSec * 2.2 + v.x * 0.1) * 0.06
            : groundHeightAt(v.x, v.z) + (v.kind === 'maverick' ? 0.25 : 0);
        v.y = THREE.MathUtils.damp(v.y, gy, 8, dt);
      }

      if (this.currentVehicle && this.currentVehicle.kind !== 'maverick') {
        const pv = this.currentVehicle;
        const dx = pv.x - v.x;
        const dz = pv.z - v.z;
        const dist = Math.hypot(dx, dz);
        const minSep = VEHICLE_SPECS[pv.kind].isBike || VEHICLE_SPECS[v.kind].isBike ? 2.0 : 2.65;
        if (dist < minSep && dist > 0.001 && Math.abs(pv.y - v.y) < 2.2) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (minSep - dist) * 0.55;
          pv.x += nx * overlap;
          pv.z += nz * overlap;
          v.x -= nx * overlap;
          v.z -= nz * overlap;

          const relSpeed = Math.abs(pv.speed - v.speed);
          if (relSpeed > 6) {
            this.onVehicleCollision(pv, relSpeed * 0.8);
            pv.speed *= 0.65;
            v.speed = relSpeed * 0.5;
            if (v.aiRole === 'police' || v.kind === 'cruiser') {
              this.raiseWantedLevel(Math.max(2, this.wantedLevel));
            } else if (relSpeed > 22) {
              this.addCrimeHeat(0.65);
            }
          }
        }
      }

      this.syncVehicleMesh(v, dt);
    }
  }

  private updatePedestrians(dt: number): void {
    const ax = this.getActorX();
    const az = this.getActorZ();
    const playerSpeed = this.currentVehicle ? Math.abs(this.currentVehicle.speed) : 0;

    for (let i = 0; i < this.peds.length; i++) {
      const p = this.peds[i];
      const farPed = Math.abs(p.x - ax) > 130 || Math.abs(p.z - az) > 130;
      if (p.visual.root.visible === farPed) {
        p.visual.root.visible = !farPed;
      }
      if (!p.downed && farPed) {
        continue;
      }

      // Ragdoll knockdown physics when hit by fists, guns, or vehicles!
      if (p.downed) {
        p.downTimer -= dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= Math.exp(-3.4 * dt);
        p.vz *= Math.exp(-3.4 * dt);

        const col = this.resolveCircleVsColliders(p.x, p.z, 0.45, this.world.colliders);
        if (col.hit) {
          p.x = col.x;
          p.z = col.z;
          p.vx *= -0.3;
          p.vz *= -0.3;
        }

        const gy = groundHeightAt(p.x, p.z);
        p.vy -= 21 * dt;
        p.y += p.vy * dt;
        if (p.y <= gy) {
          p.y = gy;
          p.vy = 0;
        }

        p.tumbleAngle = THREE.MathUtils.damp(p.tumbleAngle, Math.PI * 0.5, 9, dt);
        p.visual.root.position.set(p.x, p.y + 0.16, p.z);
        p.visual.root.rotation.y = p.yaw;
        p.visual.bodyGroup.rotation.x = p.tumbleAngle;
        p.visual.leftArm.rotation.x = -0.9;
        p.visual.rightArm.rotation.x = -0.7;
        p.visual.leftLeg.rotation.x = 0.25;
        p.visual.rightLeg.rotation.x = -0.15;

        if (p.downTimer <= 0) {
          // Cleanly respawn upright on sidewalk
          p.downed = false;
          p.health = 50;
          p.x = p.spawnX;
          p.z = p.spawnZ;
          p.y = groundHeightAt(p.x, p.z);
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
          p.tumbleAngle = 0;
          p.fleeTimer = 0;
          p.visual.bodyGroup.rotation.x = 0;
        }
        continue;
      }

      const dx = p.x - ax;
      const dz = p.z - az;
      const dist = Math.hypot(dx, dz);

      if (dist < 10 && playerSpeed > 8 && this.getActorY() < 3) {
        p.fleeTimer = 2.5;
      }

      if (p.fleeTimer > 0) {
        p.fleeTimer -= dt;
        const inv = 1 / Math.max(0.1, dist);
        p.x += dx * inv * 6.8 * dt;
        p.z += dz * inv * 6.8 * dt;
        p.yaw = Math.atan2(dx, dz);
        p.walkPhase += dt * 12;
      } else {
        if (p.axis === 'x') {
          p.x += p.dir * p.speed * dt;
          if (p.x > 128) p.dir = -1;
          if (p.x < -128) p.dir = 1;
          p.yaw = p.dir === 1 ? Math.PI * 0.5 : -Math.PI * 0.5;
        } else {
          p.z += p.dir * p.speed * dt;
          if (p.z > 128) p.dir = -1;
          if (p.z < -128) p.dir = 1;
          p.yaw = p.dir === 1 ? 0 : Math.PI;
        }
        p.walkPhase += dt * 6.5;
      }

      // Keep pedestrians out of buildings
      const pedCol = this.resolveCircleVsColliders(p.x, p.z, 0.55, this.world.colliders);
      p.x = pedCol.x;
      p.z = pedCol.z;

      // Realistic vehicle/bike impact hitting pedestrians!
      if (
        dist < 1.95 &&
        this.currentVehicle &&
        this.currentVehicle.kind !== 'maverick' &&
        playerSpeed > 4.5 &&
        this.getActorY() < 2.2
      ) {
        const cv = this.currentVehicle;
        const impX = Math.sin(cv.yaw) * Math.max(8, playerSpeed) + (dx / Math.max(0.1, dist)) * 4;
        const impZ = Math.cos(cv.yaw) * Math.max(8, playerSpeed) + (dz / Math.max(0.1, dist)) * 4;
        this.hitPedestrian(p, 100, impX, impZ, false);
        this.audio.playImpact(THREE.MathUtils.clamp(playerSpeed / 22, 0.35, 0.9));
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
        if (playerSpeed > 15) this.hitstopTimer = 0.025;
        continue;
      }

      p.y = groundHeightAt(p.x, p.z);
      p.visual.root.position.set(p.x, p.y, p.z);
      p.visual.root.rotation.y = p.yaw;
      p.visual.bodyGroup.rotation.x = 0;
      animateCharacterVisual(
        p.visual,
        p.walkPhase,
        true,
        p.fleeTimer > 0,
        'fists',
        0,
        this.elapsedSec + p.walkPhase
      );
    }
  }

  private damageDestructibleBuildingNear(
    v: VehicleEntity,
    hitX: number,
    hitZ: number,
    damage: number
  ): DestructibleBuilding | null {
    let target: DestructibleBuilding | null = null;
    let bestDist = Infinity;
    for (const b of this.world.destructibleBuildings) {
      if (b.destroyed) continue;
      const inFootprint =
        Math.abs(hitX - b.x) <= b.w * 0.5 + 8.5 && Math.abs(hitZ - b.z) <= b.d * 0.5 + 8.5;
      const centerDist = Math.hypot(v.x - b.x, v.z - b.z);
      if (inFootprint || centerDist <= Math.max(b.w, b.d) * 0.55 + 8.0) {
        if (centerDist < bestDist) {
          bestDist = centerDist;
          target = b;
        }
      }
    }
    if (!target) return null;

    target.health = Math.max(0, target.health - damage);
    const by = groundHeightAt(target.x, target.z);
    this.spawnBurst(hitX, by + 2.5, hitZ, 0x94a3b8, 20, 8);
    this.spawnBurst(hitX, by + 3.2, hitZ, 0xfbbf24, 12, 7);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.55);

    if (target.health > 0) {
      target.group.rotation.z = (Math.random() - 0.5) * 0.05;
      this.showBanner({
        kind: 'info',
        title: `DEMOLISHING ${target.name.toUpperCase()} · ${Math.round((target.health / target.maxHealth) * 100)}%`,
        subtitle: 'Keep smashing with JCB Front Loader (Click/J) or Backhoe (X/R-Click)!',
      });
    } else {
      target.destroyed = true;
      this.hasDestroyedBuildings = true;
      target.collapseProgress = 0.01;
      target.rubbleGroup.visible = true;
      for (const col of target.colliders) {
        col.disabled = true;
      }
      this.save.cash += 750;
      this.save.respect += 40;
      persistSaveData(this.save);
      this.crashSlowMoTimer = 0.45;
      this.shakeIntensity = Math.max(this.shakeIntensity, 1.15);
      this.audio.playImpact(1.0);
      this.spawnBurst(target.x, by + 5, target.z, 0x78716c, 36, 12);
      this.spawnBurst(target.x, by + 6, target.z, 0xf97316, 20, 10);
      if (!this.neverWanted) {
        this.raiseWantedLevel(Math.min(5, Math.max(1, this.wantedLevel + 1)));
      }
      this.showBanner({
        kind: 'mission_passed',
        title: `BUILDING DEMOLISHED! · ${target.name.toUpperCase()}`,
        subtitle: 'Structure collapsed into rubble · +$750 Demolition Bonus & +40 Respect',
      });
    }
    this.emitHud();
    return target;
  }

  private performJcbConstruction(v: VehicleEntity, mode: 'front' | 'backhoe' = 'front'): void {
    this.fireCooldown = 0.55;
    v.jcbActionMode = mode;
    v.jcbWorkAnim = 1.0;
    this.audio.unlock();
    this.audio.playImpact(0.7);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.3);

    const reachSign = mode === 'front' ? 1 : -1;
    const bx = v.x + Math.sin(v.yaw) * 3.8 * reachSign;
    const bz = v.z + Math.cos(v.yaw) * 3.8 * reachSign;
    const by = groundHeightAt(bx, bz);
    this.spawnBurst(bx, by + 0.55, bz, 0xa17c52, 16, 6);
    this.spawnBurst(bx, by + 0.9, bz, 0xfacc15, 8, 5);

    // Push & crush any nearby vehicles hit by JCB loader bucket or rear backhoe!
    for (const ov of this.vehicles) {
      if (ov === v || ov.kind === 'train' || ov.kind === 'metro') continue;
      if (Math.hypot(ov.x - bx, ov.z - bz) < 4.5) {
        ov.health = Math.max(0, ov.health - 45);
        ov.x += Math.sin(v.yaw) * 1.4 * reachSign;
        ov.z += Math.cos(v.yaw) * 1.4 * reachSign;
        this.spawnBurst(ov.x, ov.y + 1.0, ov.z, 0xfbbf24, 14, 7);
      }
    }

    // Priority 1: Build active Multi-Craft Construction Sites (when inside/adjacent to site zone)
    for (const cs of this.world.constructionSites) {
      if (Math.hypot(v.x - cs.x, v.z - cs.z) <= cs.radius + 9) {
        if (cs.progress < 100) {
          cs.progress = Math.min(100, cs.progress + 20);
          const stageCount = Math.max(1, Math.ceil((cs.progress / 100) * cs.stageMeshes.length));
          cs.stageMeshes.forEach((m, idx) => {
            m.visible = idx < stageCount;
          });
          this.spawnBurst(cs.x, groundHeightAt(cs.x, cs.z) + stageCount * 3.2, cs.z, 0xfbbf24, 24, 9);
          const bonusCash = cs.progress >= 100 ? 2500 : 450;
          const bonusRespect = cs.progress >= 100 ? 120 : 25;
          this.save.cash += bonusCash;
          this.save.respect += bonusRespect;
          persistSaveData(this.save);
          if (cs.progress >= 100) {
            this.audio.playMissionPassed();
          } else {
            this.audio.playPickup();
          }
          this.showBanner({
            kind: cs.progress >= 100 ? 'mission_passed' : 'info',
            title: cs.progress >= 100 ? `BUILDING COMPLETE · ${cs.name.toUpperCase()}` : `CONSTRUCTION · ${cs.progress}%`,
            subtitle:
              cs.progress >= 100
                ? `Skyline tower finished! +$${bonusCash.toLocaleString()} & +${bonusRespect} Respect`
                : `${cs.name} rising · +$${bonusCash} & +${bonusRespect} Respect`,
          });
          this.emitHud();
          return;
        }
      }
    }

    // Priority 2: Demolish ANY nearby Tower or House Building across Suvan City!
    const demolished = this.damageDestructibleBuildingNear(v, bx, bz, 36);
    if (demolished) {
      return;
    }

    // Priority 3: Excavate road / earth / trench cleanly for $80 earthwork contract
    this.save.cash += 80;
    persistSaveData(this.save);
    this.showBanner({
      kind: 'info',
      title: mode === 'front' ? 'JCB LOADER EXCAVATION' : 'JCB BACKHOE TRENCH DIG',
      subtitle: 'Smash any Building to demolish it, or visit a yellow Construction Site · +$80',
    });
    this.emitHud();
  }

  private updateConstructionAndWorkers(dt: number): void {
    const ax = this.getActorX();
    const az = this.getActorZ();

    // Animate Mount Suvan Aerial Cable Car & ride player smoothly inside the glass cabin
    const cc = this.world.cableCar;
    if (this.inCableCar) {
      const manual =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) -
        (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0);
      if (manual !== 0) {
        this.cableCarProgress = THREE.MathUtils.clamp(this.cableCarProgress + manual * dt * 0.085, 0, 1);
      } else if (this.cableCarWaitTimer > 0) {
        this.cableCarWaitTimer = Math.max(0, this.cableCarWaitTimer - dt);
      } else {
        this.cableCarProgress += this.cableCarDir * dt * 0.044;
        if (this.cableCarProgress >= 1) {
          this.cableCarProgress = 1;
          this.cableCarDir = -1;
          this.cableCarWaitTimer = 3.2;
        } else if (this.cableCarProgress <= 0) {
          this.cableCarProgress = 0;
          this.cableCarDir = 1;
          this.cableCarWaitTimer = 3.2;
        }
      }
    } else {
      if (this.cableCarWaitTimer > 0) {
        this.cableCarWaitTimer = Math.max(0, this.cableCarWaitTimer - dt);
      } else {
        this.cableCarProgress += this.cableCarDir * dt * 0.044;
        if (this.cableCarProgress >= 1) {
          this.cableCarProgress = 1;
          this.cableCarDir = -1;
          this.cableCarWaitTimer = 3.2;
        } else if (this.cableCarProgress <= 0) {
          this.cableCarProgress = 0;
          this.cableCarDir = 1;
          this.cableCarWaitTimer = 3.2;
        }
      }
    }
    const ccT = THREE.MathUtils.clamp(this.cableCarProgress, 0, 1);
    const cabinX = THREE.MathUtils.lerp(cc.startX, cc.endX, ccT);
    const cabinY = THREE.MathUtils.lerp(cc.startY, cc.endY, ccT);
    const cabinZ = THREE.MathUtils.lerp(cc.startZ, cc.endZ, ccT);
    cc.cabin.position.set(cabinX, cabinY, cabinZ);
    if (this.inCableCar && this.mode === 'playing') {
      this.playerX = cabinX;
      this.playerZ = cabinZ;
      this.playerY = cabinY - 1.05;
      this.playerVy = 0;
      this.playerVisual.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.playerVisual.root.rotation.y = this.playerYaw;
      animateCharacterVisual(this.playerVisual, 0, false, false, this.weapon, 0, this.elapsedSec);
    }

    // Rotate overhead tower cranes, slide trolleys, spin concrete mixers & check JCB proximity prompt
    for (const cs of this.world.constructionSites) {
      if (cs.craneArm) {
        cs.craneArm.rotation.y += dt * 0.25;
      }
      if (cs.trolley) {
        cs.trolley.position.x = 7.2 + Math.sin(this.elapsedSec * 0.55) * 3.2;
      }
      if (cs.mixerDrum) {
        cs.mixerDrum.rotation.y += dt * 3.2;
      }
    }

    // Animate progressive collapse for JCB-demolished buildings into rubble
    for (const b of this.world.destructibleBuildings) {
      if (b.destroyed && b.collapseProgress < 1) {
        b.collapseProgress = Math.min(1, b.collapseProgress + dt * 0.72);
        b.group.position.y -= dt * (b.maxH * 0.78);
        b.group.rotation.z += dt * 0.16;
        if (Math.random() < 0.45) {
          this.spawnBurst(b.x + (Math.random() - 0.5) * b.w * 0.6, groundHeightAt(b.x, b.z) + 2, b.z + (Math.random() - 0.5) * b.d * 0.6, 0x94a3b8, 3, 6);
        }
        if (b.collapseProgress >= 1) {
          b.group.visible = false;
        }
      }
    }

    // Pulse Nightclub & Party House neon trim emissive lighting
    for (let i = 0; i < this.world.clubAnimMats.length; i++) {
      this.world.clubAnimMats[i].emissiveIntensity = 0.85 + Math.sin(this.elapsedSec * 6.5 + i * 1.4) * 0.65;
    }

    if (this.jcbHintCooldown > 0) this.jcbHintCooldown -= dt;
    if (this.currentVehicle?.kind === 'jcb' && this.jcbHintCooldown <= 0) {
      for (const cs of this.world.constructionSites) {
        if (cs.progress < 100 && Math.hypot(ax - cs.x, az - cs.z) < cs.radius + 4) {
          this.jcbHintCooldown = 7.5;
          this.showBanner({
            kind: 'info',
            title: `${cs.name.toUpperCase()} · ${cs.progress}%`,
            subtitle: 'Press L-Click / J (Front Loader) or X / R-Click (Backhoe) to build!',
          });
          break;
        }
      }
    }

    // Animate hard-hat workers on rooftops/sites AND neon dancers at Nightclubs/Party House (culled beyond 175m)
    for (let i = 0; i < this.buildingWorkers.length; i++) {
      const w = this.buildingWorkers[i];
      const onDemolished =
        this.hasDestroyedBuildings &&
        w.role !== 'dancer' &&
        this.world.destructibleBuildings.some(
          (b) => b.destroyed && Math.abs(w.baseX - b.x) < b.w && Math.abs(w.baseZ - b.z) < b.d
        );
      const far = onDemolished || Math.abs(w.baseX - ax) > 175 || Math.abs(w.baseZ - az) > 175;
      if (w.visual.root.visible === far) {
        w.visual.root.visible = !far;
      }
      if (far) continue;

      w.phase += dt;
      if (w.role === 'dancer') {
        w.visual.root.rotation.y = w.yaw + Math.sin(w.phase * 2.2) * 0.7;
        animateCharacterVisual(w.visual, w.phase * 7.2, true, true, 'fists', 0, this.elapsedSec + i, 'tipsy');
        continue;
      }

      const cycle = w.phase % 7.0;
      const isWorking = cycle > 2.8;
      if (!isWorking && w.patrolRadius > 0.2) {
        const offset = Math.sin(w.phase * 0.75) * w.patrolRadius;
        const wxPos = w.baseX + Math.sin(w.yaw + Math.PI * 0.5) * offset;
        const wzPos = w.baseZ + Math.cos(w.yaw + Math.PI * 0.5) * offset;
        w.visual.root.position.set(wxPos, w.y, wzPos);
        w.visual.root.rotation.y = w.yaw + (Math.cos(w.phase * 0.75) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        animateCharacterVisual(w.visual, w.phase * 4.2, true, false, 'fists', 0, this.elapsedSec + i);
      } else {
        w.visual.root.rotation.y = w.yaw;
        animateCharacterVisual(w.visual, 0, false, false, 'fists', 0, this.elapsedSec + i, 'work');
        if (Math.random() < 0.015) {
          this.spawnBurst(w.visual.root.position.x, w.y + 1.35, w.visual.root.position.z, 0xfbbf24, 2, 2.5);
        }
      }
    }
  }

  private updateHydrantsAndPickups(dt: number): void {
    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();

    // Knockable fire hydrants that erupt into tall sparkling water geysers!
    for (const h of this.world.hydrants) {
      if (!h.broken && this.currentVehicle && ay < 2 && Math.hypot(ax - h.x, az - h.z) < 2.2) {
        h.broken = true;
        h.geyserTimer = 8.5;
        h.mesh.rotation.z = Math.PI * 0.45;
        this.audio.playImpact(0.4);
        this.spawnBurst(h.x, groundHeightAt(h.x, h.z) + 0.6, h.z, 0x38bdf8, 12, 11);
      }
      if (h.geyserTimer > 0) {
        h.geyserTimer -= dt;
        if (Math.random() < 0.55) {
          this.spawnBurst(h.x, groundHeightAt(h.x, h.z) + 0.5, h.z, 0x7dd3fc, 2, 11.5);
        }
      }
    }

    // Floating Health, Armor, and Ammo Pickups
    for (const pk of this.world.pickups) {
      if (pk.cooldown > 0) {
        pk.cooldown -= dt;
        if (pk.cooldown <= 0) pk.mesh.visible = true;
        continue;
      }

      pk.mesh.rotation.y += dt * 2.2;
      if (ay < 3.5 && Math.hypot(ax - pk.x, az - pk.z) < 2.8) {
        let taken = false;
        if (pk.kind === 'health' && this.health < 100) {
          this.health = 100;
          taken = true;
          this.showBanner({ kind: 'info', title: 'HEALTH RESTORED', subtitle: 'Full 100 HP' });
        } else if (pk.kind === 'armor' && this.armor < 100) {
          this.armor = 100;
          taken = true;
          this.showBanner({ kind: 'info', title: 'BODY ARMOR EQUIPPED', subtitle: '100 Armor' });
        } else if (pk.kind === 'ammo') {
          this.ammo = Math.min(600, this.ammo + 80);
          taken = true;
          this.showBanner({ kind: 'info', title: '+80 AMMO RESTOCKED', subtitle: 'Carbine Rifle, Shotgun & SMG reloaded' });
        }

        if (taken) {
          pk.cooldown = 24;
          pk.mesh.visible = false;
          this.audio.playPickup();
          this.spawnBurst(pk.x, groundHeightAt(pk.x, pk.z) + 1.1, pk.z, 0x4ade80, 8);
        }
      }
    }
  }

  private computePoliceProximity(): number {
    if (this.wantedLevel <= 0) return 0;
    const ax = this.getActorX();
    const az = this.getActorZ();
    let minD = 999;
    for (const v of this.vehicles) {
      if (v.aiRole === 'police') {
        const d = Math.hypot(v.x - ax, v.z - az);
        if (d < minD) minD = d;
      }
    }
    return THREE.MathUtils.clamp(1 - minD / 95, 0, 1);
  }

  private updateWantedAndSpray(dt: number): void {
    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();

    if (this.sprayCooldown > 0) this.sprayCooldown -= dt;
    if (this.sprayCooldown <= 0 && ay < 4) {
      for (const zone of this.world.sprayZones) {
        if (Math.hypot(ax - zone.x, az - zone.z) < zone.radius) {
          this.sprayCooldown = 6;
          this.audio.playSpray();
          this.spawnBurst(ax, ay + 1.4, az, 0x2dd4bf, 16);

          if (this.currentVehicle) {
            this.currentVehicle.health = this.currentVehicle.maxHealth;
            this.currentVehicle.fuel = 100;
            this.currentVehicle.lowFuelWarned = false;
            const newColor = SPRAY_COLORS[Math.floor(Math.random() * SPRAY_COLORS.length)];
            this.currentVehicle.visual.paintMat.color.setHex(newColor);
          }
          this.health = 100;
          const hadWanted = this.wantedLevel > 0;
          this.wantedLevel = 0;
          this.wantedDecayTimer = 0;
          this.policeResponseTimer = 0;
          this.policeSpawnCooldown = 0;
          this.crimeHeat = 0;
          this.bustedTimer = 0;
          this.despawnPolice();

          if (
            this.activeMissionDef?.id === 'heat_wave' &&
            this.activeMissionState?.stage === 'spray'
          ) {
            this.completeMission();
          } else {
            this.showBanner({
              kind: 'spray',
              title: "PAY 'N' SPRAY",
              subtitle: hadWanted
                ? 'Wanted Level Cleared · Vehicle Repaired'
                : 'Fresh Paint & Full Repair',
            });
          }
          break;
        }
      }
    }

    // Minor crime heat cools down naturally when staying out of trouble
    if (this.crimeHeat > 0) {
      this.crimeHeat = Math.max(0, this.crimeHeat - dt * 0.28);
    }

    if (this.wantedLevel <= 0) {
      this.bustedTimer = 0;
      this.policeResponseTimer = 0;
      this.policeSpawnCooldown = 0;
      this.policeCruisersDispatched = 0;
      this.policeOfficersDispatched = 0;
      return;
    }

    if (this.policeResponseTimer > 0) {
      this.policeResponseTimer = Math.max(0, this.policeResponseTimer - dt);
    }
    if (this.policeSpawnCooldown > 0) {
      this.policeSpawnCooldown = Math.max(0, this.policeSpawnCooldown - dt);
    }

    this.ensurePoliceUnits();

    let closestCop = 999;
    let activeCopCount = 0;
    for (const v of this.vehicles) {
      if (v.aiRole === 'police') {
        activeCopCount++;
        const d = Math.hypot(v.x - ax, v.z - az);
        if (d < closestCop) closestCop = d;
      }
    }
    for (const en of this.enemies) {
      if (en.isPolice) {
        activeCopCount++;
        const d = Math.hypot(en.x - ax, en.z - az);
        if (d < closestCop) closestCop = d;
      }
    }

    const maxTotalCruisers = this.wantedLevel <= 2 ? 1 : 2;
    const allPoliceNeutralized =
      this.policeResponseTimer <= 0 &&
      this.policeCruisersDispatched >= maxTotalCruisers &&
      activeCopCount === 0;

    // Defeating all limited dispatched police or evading clears wanted stars
    if (allPoliceNeutralized) {
      this.wantedDecayTimer += dt;
      if (this.wantedDecayTimer >= 3.2) {
        this.wantedDecayTimer = 0;
        this.wantedLevel = 0;
        this.despawnPolice();
        this.showBanner({
          kind: 'info',
          title: 'HEAT CLEARED',
          subtitle: 'No more police units in the area',
        });
      }
    } else if (this.policeResponseTimer <= 0 && (closestCop > 62 || ay > 18)) {
      this.wantedDecayTimer += dt;
      if (this.wantedDecayTimer >= 11) {
        this.wantedDecayTimer = 0;
        this.wantedLevel = Math.max(0, this.wantedLevel - 1);
        if (this.wantedLevel === 0) {
          this.despawnPolice();
          this.showBanner({
            kind: 'info',
            title: 'HEAT EVADED',
            subtitle: 'Police lost visual contact',
          });
        }
      }
    } else {
      this.wantedDecayTimer = 0;
    }

    // Busted requires being pinned/slowed right next to a cruiser for 7.5 seconds
    const actorSpeed = this.currentVehicle
      ? Math.abs(this.currentVehicle.speed)
      : this.playerFootSpeed;
    if (closestCop < 5.4 && actorSpeed < 3.0 && ay < 2.8) {
      this.bustedTimer += dt;
      if (this.bustedTimer >= 7.5) {
        this.triggerBusted();
      }
    } else {
      this.bustedTimer = Math.max(0, this.bustedTimer - dt * 2.8);
    }
  }

  private triggerBusted(): void {
    this.save.cash = Math.max(0, this.save.cash - 250);
    persistSaveData(this.save);
    this.mode = 'busted';
    this.heldKeys.clear();
    this.releaseMouseLock();
    this.audio.stopAllSounds(true);
    this.inCableCar = false;
    this.emitHud();
  }

  private triggerWasted(reason: string): void {
    this.save.cash = Math.max(0, this.save.cash - 200);
    persistSaveData(this.save);
    this.mode = 'wasted';
    this.heldKeys.clear();
    this.releaseMouseLock();
    this.audio.stopAllSounds(true);
    this.inCableCar = false;
    this.showBanner({ kind: 'mission_failed', title: 'WASTED', subtitle: reason });
    this.emitHud();
  }

  private updateMissionsAndCollectibles(dt: number): void {
    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();

    // Collect spinning golden Cash Stashes
    for (const s of this.world.stashes) {
      if (s.collected) continue;
      s.mesh.rotation.y += dt * 1.9;
      if (ay < 5 && Math.hypot(ax - s.x, az - s.z) < 3.6) {
        s.collected = true;
        s.mesh.visible = false;
        this.save.cash += 500;
        this.save.respect += 20;
        if (!this.save.collectedStashes.includes(s.id)) {
          this.save.collectedStashes.push(s.id);
        }
        persistSaveData(this.save);
        this.audio.playPickup();
        this.spawnBurst(s.x, groundHeightAt(s.x, s.z) + 1.2, s.z, 0xfbbf24, 14);
        this.showBanner({
          kind: 'stash',
          title: `CASH STASH ${this.save.collectedStashes.length}/${this.world.stashes.length}`,
          subtitle: 'Hidden Suvan City Stash Collected',
          rewardCash: 500,
        });
      }
    }

    const pulseScale = 1 + Math.sin(this.elapsedSec * 4) * 0.08;
    this.objectiveBeacon.ring.scale.setScalar(pulseScale);
    this.dateBeacon.ring.scale.setScalar(pulseScale);
    this.startBeacons.forEach((b) => b.ring.scale.setScalar(pulseScale));

    if (this.skyRingVisual.visible) {
      this.skyRingVisual.rotation.y += dt * 1.1;
      this.skyRingVisual.scale.setScalar(1 + Math.sin(this.elapsedSec * 3.5) * 0.05);
    }

    // District welcome banner
    const distInfo = getDistrictAt(ax, az);
    if (distInfo.name !== this.currentDistrictName) {
      this.currentDistrictName = distInfo.name;
      if (!this.banner) {
        this.showBanner({ kind: 'district', title: distInfo.name });
      }
    }

    // 3D Overhead Waypoint Guidance Arrow
    if (this.activeMissionState?.targetPos) {
      this.waypointArrow.visible = true;
      const hoverH = this.currentVehicle
        ? this.currentVehicle.kind === 'maverick'
          ? 4.6
          : 3.1
        : 2.85;
      this.waypointArrow.position.set(
        ax,
        ay + hoverH + Math.sin(this.elapsedSec * 4.5) * 0.16,
        az
      );
      const tx = this.activeMissionState.targetPos.x;
      const tz = this.activeMissionState.targetPos.z;
      const ty = this.activeMissionState.targetY ?? groundHeightAt(tx, tz) + 2;
      this.waypointArrow.lookAt(tx, ty, tz);
    } else {
      this.waypointArrow.visible = false;
    }

    // Free roam (Missions Mode only): step into a mission beacon to start
    if (!this.activeMissionDef) {
      if (this.missionsMode && ay < 4) {
        for (const m of MISSIONS) {
          if (Math.hypot(ax - m.startPos.x, az - m.startPos.z) < 4.0) {
            this.beginMission(m);
            return;
          }
        }
      }
      return;
    }

    const def = this.activeMissionDef;
    const state = this.activeMissionState;
    if (!def || !state) return;

    if (state.timeRemaining !== null) {
      state.timeRemaining -= dt;
      if (state.timeRemaining <= 0) {
        this.failMission('Time expired');
        return;
      }
    }

    // Combat mission: clear all 5 rival crew enforcers
    if (def.type === 'combat') {
      const remaining = this.enemies.filter((e) => e.missionOwned);
      state.enemiesRemaining = remaining.length;
      state.stepIndex = 5 - remaining.length;
      if (remaining.length === 0) {
        this.completeMission();
        return;
      }
      const nearest = remaining[0];
      state.objective = `Eliminate Rival Crew (${remaining.length} left · Click/J to shoot)`;
      state.targetPos = { x: nearest.x, z: nearest.z };
      positionBeacon(this.objectiveBeacon, nearest.x, nearest.z);
      return;
    }

    // Flagship GTA V Bank Heist: The Pacific Palma Score ($50,000 payout!)
    if (def.type === 'heist') {
      if (state.stage === 'bank_combat') {
        const remaining = this.enemies.filter((e) => e.missionOwned);
        state.enemiesRemaining = remaining.length;
        if (remaining.length === 0) {
          state.stage = 'escape';
          state.stepIndex = 1;
          const safeHouse = def.checkpoints[1];
          state.objective = safeHouse.label;
          state.targetPos = { x: safeHouse.x, z: safeHouse.z };
          positionBeacon(this.objectiveBeacon, safeHouse.x, safeHouse.z);
          this.raiseWantedLevel(4);
          this.audio.playPickup();
          this.showBanner({
            kind: 'stash',
            title: 'VAULT LOOT SECURED!',
            subtitle: '4-Star LSPD Alert! Escape to Vinewood Hills Safehouse for $50,000!',
          });
          return;
        }
        const nearest = remaining[0];
        state.objective = `Pacific Bank Heist: Eliminate Armored Guards (${remaining.length} left)`;
        state.targetPos = { x: nearest.x, z: nearest.z };
        positionBeacon(this.objectiveBeacon, nearest.x, nearest.z);
      } else if (state.stage === 'escape') {
        const safeHouse = def.checkpoints[1];
        if (Math.hypot(ax - safeHouse.x, az - safeHouse.z) < safeHouse.radius) {
          this.wantedLevel = 0;
          this.wantedDecayTimer = 0;
          this.despawnPolice();
          this.completeMission();
        }
      }
      return;
    }

    // Chopper aerial sky rings mission
    if (def.type === 'chopper') {
      const cp = def.checkpoints[state.stepIndex];
      const inHeli = this.currentVehicle?.kind === 'maverick';
      if (!inHeli) {
        const heli = this.vehicles.find((v) => v.kind === 'maverick');
        if (heli) {
          state.objective = 'Board Maverick Chopper at Santa Playa Helipad (Press F)';
          state.targetPos = { x: heli.x, z: heli.z };
          state.targetY = heli.y + 3;
          positionBeacon(this.objectiveBeacon, heli.x, heli.z);
          this.objectiveBeacon.group.visible = true;
          this.skyRingVisual.visible = false;
        }
        return;
      }

      if (cp) {
        const ringY = cp.y ?? 28;
        state.objective = cp.label;
        state.targetPos = { x: cp.x, z: cp.z };
        state.targetY = ringY;
        this.objectiveBeacon.group.visible = false;
        this.skyRingVisual.visible = true;
        this.skyRingVisual.position.set(cp.x, ringY, cp.z);

        const dist3D = Math.hypot(ax - cp.x, ay - ringY, az - cp.z);
        if (dist3D < cp.radius) {
          this.audio.playPickup();
          this.spawnBurst(cp.x, ringY, cp.z, 0x2dd4bf, 14);
          state.stepIndex += 1;
          if (state.stepIndex >= def.checkpoints.length) {
            this.completeMission();
          }
        }
      }
      return;
    }

    if (def.type === 'hotwire') {
      if (state.stage === 'pickup_car' && this.missionTargetVehicle) {
        positionBeacon(this.objectiveBeacon, this.missionTargetVehicle.x, this.missionTargetVehicle.z);
        state.targetPos = { x: this.missionTargetVehicle.x, z: this.missionTargetVehicle.z };
        if (this.currentVehicle === this.missionTargetVehicle) {
          state.stage = 'deliver_car';
          state.stepIndex = 1;
          const drop = def.checkpoints[1];
          state.objective = drop.label;
          state.targetPos = { x: drop.x, z: drop.z };
          positionBeacon(this.objectiveBeacon, drop.x, drop.z);
          this.raiseWantedLevel(2);
          this.audio.playPickup();
          this.showBanner({
            kind: 'info',
            title: 'LSPD ALERTED',
            subtitle: 'Shake the heat and deliver the Banshee to Grove!',
          });
        }
      } else if (state.stage === 'deliver_car') {
        const drop = def.checkpoints[1];
        if (
          this.currentVehicle === this.missionTargetVehicle &&
          Math.hypot(ax - drop.x, az - drop.z) < drop.radius
        ) {
          this.wantedLevel = 0;
          this.despawnPolice();
          this.completeMission();
        }
      }
      return;
    }

    if (def.type === 'evade') {
      if (state.stage === 'survive') {
        if (this.wantedLevel < 2) this.raiseWantedLevel(2);
        state.surviveRemaining = Math.max(0, (state.surviveRemaining ?? 30) - dt);
        state.objective = `Survive LSPD Pursuit (${Math.ceil(state.surviveRemaining)}s)`;
        if (state.surviveRemaining <= 0) {
          state.stage = 'spray';
          state.stepIndex = 1;
          const cp = def.checkpoints[0];
          state.objective = cp.label;
          state.targetPos = { x: cp.x, z: cp.z };
          positionBeacon(this.objectiveBeacon, cp.x, cp.z);
          this.objectiveBeacon.group.visible = true;
          this.audio.playPickup();
          this.showBanner({
            kind: 'info',
            title: 'LOSE THE HEAT',
            subtitle: "Drive into any Pay 'n' Spray garage now!",
          });
        }
      }
      return;
    }

    const cp = def.checkpoints[state.stepIndex];
    if (cp && Math.hypot(ax - cp.x, az - cp.z) < cp.radius) {
      this.audio.playPickup();
      this.spawnBurst(cp.x, groundHeightAt(cp.x, cp.z) + 1.5, cp.z, 0xfbbf24, 12);
      state.stepIndex += 1;
      if (state.stepIndex >= def.checkpoints.length) {
        this.completeMission();
      } else {
        const nextCp = def.checkpoints[state.stepIndex];
        state.objective = nextCp.label;
        state.targetPos = { x: nextCp.x, z: nextCp.z };
        positionBeacon(this.objectiveBeacon, nextCp.x, nextCp.z);
      }
    }
  }

  private updateParticles(dt: number): void {
    let anyDirty = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyDirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _dummyObj.position.set(0, -60, 0);
        _dummyObj.scale.setScalar(0.001);
        _dummyObj.updateMatrix();
        this.particleInst.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }
      p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = p.life / p.maxLife;
      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.rotation.set(p.life * 4, p.life * 3, 0);
      _dummyObj.scale.setScalar(p.scale * t);
      _dummyObj.updateMatrix();
      this.particleInst.setMatrixAt(i, _dummyObj.matrix);
      this.particleInst.setColorAt(i, p.color);
    }
    if (anyDirty) {
      this.particleInst.instanceMatrix.needsUpdate = true;
      if (this.particleInst.instanceColor) this.particleInst.instanceColor.needsUpdate = true;
    }
  }

  private updateRain(dt: number): void {
    if (this.weather !== 'rain') return;
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;

    for (let i = 0; i < this.rainDrops.length; i++) {
      const d = this.rainDrops[i];
      d.y -= d.speed * dt;
      d.x -= 4.5 * dt; // Slight coastal wind slant
      if (d.y < -2) {
        d.y = 30 + Math.random() * 6;
        d.x = (Math.random() - 0.5) * 66;
        d.z = (Math.random() - 0.5) * 66;
      }
      _dummyObj.position.set(cx + d.x, Math.max(0.2, cy - 8 + d.y), cz + d.z);
      _dummyObj.rotation.set(0, 0, 0.12);
      _dummyObj.scale.setScalar(1);
      _dummyObj.updateMatrix();
      this.rainInst.setMatrixAt(i, _dummyObj.matrix);
    }
    this.rainInst.instanceMatrix.needsUpdate = true;
  }

  private updateCharacterSwitch(rawDt: number): void {
    const sw = this.switchAnim;
    if (!sw) return;

    sw.t += rawDt / 1.65;
    if (sw.t >= 0.5 && !sw.swapped) {
      sw.swapped = true;
      this.characterId = sw.targetId;
      const prof = PROTAGONISTS[sw.targetId];
      const dest = this.charPositions[sw.targetId];
      this.playerX = dest.x;
      this.playerZ = dest.z;
      this.playerY = groundHeightAt(dest.x, dest.z);
      this.playerVy = 0;
      this.playerYaw = dest.yaw;

      // Swap complete sculpted protagonist outfit, hair, eyewear & accessories!
      applyProtagonistLook(this.playerVisual, sw.targetId);
      this.syncLuciaGlbVisibility();
      this.playerVisual.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.playerVisual.root.rotation.y = this.playerYaw;
      this.syncPlayerVisualVisibility();

      // Ensure protagonist's signature personal vehicle is waiting nearby if none close
      const hasNearby = this.vehicles.some(
        (v) => v.kind === prof.personalVehicle && Math.hypot(v.x - dest.x, v.z - dest.z) < 22
      );
      if (!hasNearby) {
        const safe = this.resolveCircleVsColliders(dest.x + 6.5, dest.z + 3, 2.2, this.world.colliders);
        this.spawnVehicle(prof.personalVehicle, safe.x, safe.z, dest.yaw, 'parked', prof.personalColor);
      }

      this.showBanner({
        kind: 'district',
        title: `${prof.name} · ${prof.role}`,
        subtitle: `Press Q for ${prof.abilityName} (${prof.abilityDesc})`,
      });
      this.emitHud();
    }

    if (sw.t >= 1) {
      this.switchAnim = null;
      this.camPos.set(this.playerX, this.playerY + 5, this.playerZ + 8);
      this.camLook.set(this.playerX, this.playerY + 1.6, this.playerZ);
      this.emitHud();
    }
  }

  private updateCamera(dt: number): void {
    // GTA V Iconic 3-Stage Sky-Zoom Character Switch Camera!
    if (this.switchAnim) {
      const sw = this.switchAnim;
      const t = THREE.MathUtils.clamp(sw.t, 0, 1);
      let cx: number;
      let cy: number;
      let cz: number;
      if (t < 0.34) {
        const k = THREE.MathUtils.smoothstep(t / 0.34, 0, 1);
        cx = sw.fromX;
        cz = sw.fromZ + (1 - k) * 7;
        cy = THREE.MathUtils.lerp(5, 138, k);
      } else if (t < 0.68) {
        const k = THREE.MathUtils.smoothstep((t - 0.34) / 0.34, 0, 1);
        cx = THREE.MathUtils.lerp(sw.fromX, sw.toX, k);
        cz = THREE.MathUtils.lerp(sw.fromZ, sw.toZ, k);
        cy = 138 + Math.sin(k * Math.PI) * 26;
      } else {
        const k = THREE.MathUtils.smoothstep((t - 0.68) / 0.32, 0, 1);
        cx = sw.toX;
        cz = sw.toZ + k * 7;
        cy = THREE.MathUtils.lerp(138, 4.5, k);
      }
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(
        t < 0.5 ? sw.fromX : sw.toX,
        1.5,
        t < 0.5 ? sw.fromZ : sw.toZ
      );
      return;
    }

    if (this.mode === 'title') {
      this.titleOrbitAngle += dt * 0.13;
      const radius = 128;
      const cx = Math.cos(this.titleOrbitAngle) * radius;
      const cz = Math.sin(this.titleOrbitAngle) * radius;
      this.camera.position.set(cx, 38 + Math.sin(this.titleOrbitAngle * 1.5) * 6, cz);
      this.camera.lookAt(-8, 12, -10);
      if (Math.abs(this.camera.fov - 56) > 0.2) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 56, 4, dt);
        this.camera.updateProjectionMatrix();
      }
      return;
    }

    this.syncPlayerVisualVisibility();

    const ax = this.getActorX();
    const ay = this.getActorY();
    const az = this.getActorZ();
    const yaw = this.getActorYaw();
    const isHeli = this.currentVehicle?.kind === 'maverick';
    const isJumbo = this.currentVehicle?.kind === 'jumbojet';
    const isBike = Boolean(this.currentVehicle && VEHICLE_SPECS[this.currentVehicle.kind].isBike);
    const lookBehind = this.isLookingBehindActive();
    const aiming = this.isAimingActive();

    // Smoothly damp scroll zoom distance & track time since last mouse look input
    this.cameraZoom = THREE.MathUtils.damp(this.cameraZoom, this.targetCameraZoom, 9, dt);
    this.mouseLookIdleTimer += dt;

    // Auto-recenter camera behind moving vehicle only after mouse has been idle for 1.8s
    if (
      this.currentVehicle &&
      !this.isDraggingCamera &&
      !this.freeLookEnabled &&
      !lookBehind &&
      !aiming &&
      this.mouseLookIdleTimer > 1.8 &&
      this.cameraMode !== 'cinematic' &&
      this.cameraMode !== 'top_down' &&
      (Math.abs(this.currentVehicle.speed) > 1.5 || isHeli)
    ) {
      const targetOrbit = yaw + Math.PI;
      let diff = targetOrbit - this.camOrbitYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camOrbitYaw += diff * Math.min(1, dt * (isHeli ? 3.2 : 4.2));
    }

    const spdNorm =
      this.currentVehicle && !isHeli
        ? Math.min(1, Math.abs(this.currentVehicle.speed) / 38)
        : 0;

    let desiredFov = isHeli ? 66 : 62 + spdNorm * 13;
    let minCamClearance = 0.8;

    if (this.cameraMode === 'first_person') {
      minCamClearance = 0.35;
      if (this.currentVehicle) {
        const fwdOff = isJumbo ? 6.2 : isHeli ? 1.15 : isBike ? 0.38 : 0.62;
        const eyeHeight = isJumbo ? 3.65 : isHeli ? 2.15 : isBike ? 1.58 : 1.48;
        const lookYaw = lookBehind ? yaw + Math.PI : this.camOrbitYaw + Math.PI;
        const lookPitch = THREE.MathUtils.clamp(this.camOrbitPitch * 0.65, -0.38, 0.42);

        _vecA.set(ax + Math.sin(yaw) * fwdOff, ay + eyeHeight, az + Math.cos(yaw) * fwdOff);
        _vecB.set(
          _vecA.x + Math.sin(lookYaw) * Math.cos(lookPitch) * 26,
          _vecA.y - Math.sin(lookPitch) * 18,
          _vecA.z + Math.cos(lookYaw) * Math.cos(lookPitch) * 26
        );
        this.camPos.copy(_vecA);
        this.camLook.copy(_vecB);
        desiredFov = isHeli ? 74 : 70 + spdNorm * 12;
      } else {
        const isMoving =
          this.heldKeys.has('KeyW') ||
          this.heldKeys.has('KeyS') ||
          this.heldKeys.has('KeyA') ||
          this.heldKeys.has('KeyD') ||
          this.heldKeys.has('ArrowUp') ||
          this.heldKeys.has('ArrowDown');
        const headBob = isMoving ? Math.sin(this.playerWalkPhase * 2) * 0.045 : 0;
        const lookYaw = this.camOrbitYaw + (lookBehind ? 0 : Math.PI);
        const lookPitch = THREE.MathUtils.clamp(this.camOrbitPitch, -0.52, 0.56);

        _vecA.set(ax, ay + 1.62 + headBob, az);
        _vecB.set(
          ax + Math.sin(lookYaw) * Math.cos(lookPitch) * 20,
          ay + 1.62 + headBob - Math.sin(lookPitch) * 20,
          az + Math.cos(lookYaw) * Math.cos(lookPitch) * 20
        );
        this.camPos.copy(_vecA);
        this.camLook.copy(_vecB);
        desiredFov = aiming ? 48 : 74;
      }
    } else if (this.cameraMode === 'top_down') {
      const zoomScale = 1 + this.cameraZoom;
      const topHeight = (isJumbo ? 68 : isHeli ? 44 : this.currentVehicle ? 36 + spdNorm * 16 : 26) * zoomScale;
      _vecA.set(ax, ay + topHeight, az + 5.5);
      _vecB.set(ax, ay + 0.8, az);
      const damp = 1 - Math.exp(-8.5 * dt);
      this.camPos.lerp(_vecA, damp);
      this.camLook.lerp(_vecB, damp);
      desiredFov = 52;
    } else if (this.cameraMode === 'cinematic') {
      this.cinematicShotTimer += dt;
      if (this.cinematicShotTimer >= 5.5) {
        this.cinematicShotTimer = 0;
        this.cinematicShotIndex = (this.cinematicShotIndex + 1) % 4;
      }
      const shot = this.cinematicShotIndex;
      let angle = yaw + Math.PI;
      let dist = isJumbo ? 29 : isHeli ? 20 : this.currentVehicle ? 10.5 : 6.0;
      let height = isJumbo ? 9.5 : isHeli ? 6.5 : 2.6;

      if (shot === 0) {
        // Low Front-Quarter Hero Wheel Shot
        angle = yaw + 0.62;
        dist = isJumbo ? 28 : isHeli ? 19 : this.currentVehicle ? 9.4 : 5.4;
        height = isJumbo ? 6.2 : isHeli ? 4.4 : 1.5;
        desiredFov = 48;
      } else if (shot === 1) {
        // Sweeping Elevated Dolly Crane
        angle = yaw + Math.PI + Math.sin(this.elapsedSec * 0.36) * 1.15;
        dist = isJumbo ? 36 : isHeli ? 25 : this.currentVehicle ? 15.8 : 9.8;
        height = isJumbo ? 15.5 : isHeli ? 10.5 : 7.6;
        desiredFov = 52;
      } else if (shot === 2) {
        // Tight Side-Profile Tracking Shot
        angle = yaw + Math.PI * 0.52;
        dist = isJumbo ? 26 : isHeli ? 18 : this.currentVehicle ? 8.2 : 4.8;
        height = isJumbo ? 5.2 : isHeli ? 3.8 : 1.8;
        desiredFov = 50;
      } else {
        // High Rear Diagonal Pursuit
        angle = yaw + Math.PI - 0.58;
        dist = isJumbo ? 33 : isHeli ? 23 : this.currentVehicle ? 13.5 : 8.2;
        height = isJumbo ? 12.5 : isHeli ? 8.8 : 5.2;
        desiredFov = 54;
      }

      _vecA.set(ax + Math.sin(angle) * dist, ay + height, az + Math.cos(angle) * dist);
      _vecB.set(ax + Math.sin(yaw) * (this.currentVehicle ? 2.4 : 0.6), ay + 1.5, az + Math.cos(yaw) * (this.currentVehicle ? 2.4 : 0.6));
      const damp = 1 - Math.exp(-5.4 * dt);
      this.camPos.lerp(_vecA, damp);
      this.camLook.lerp(_vecB, damp);
    } else {
      // Third-Person Chase Suite: Close / Medium / Far (plus ADS Over-the-Shoulder Aim)
      const adsOnFoot = aiming && !this.currentVehicle && !lookBehind;
      let baseDist: number;
      let baseHeight: number;
      if (adsOnFoot) {
        minCamClearance = 0.45;
        baseDist = 2.85;
        baseHeight = 1.92;
        desiredFov = 46;
      } else if (this.cameraMode === 'close') {
        baseDist = isJumbo ? 16.5 : isHeli ? 13.5 : this.currentVehicle ? 6.6 : 3.9;
        baseHeight = isJumbo ? 6.2 : isHeli ? 5.2 : this.currentVehicle ? 2.65 : 2.05;
      } else if (this.cameraMode === 'far') {
        baseDist = isJumbo ? 34.0 : isHeli ? 24.5 : this.currentVehicle ? 14.5 : 9.2;
        baseHeight = isJumbo ? 13.0 : isHeli ? 9.5 : this.currentVehicle ? 6.0 : 4.3;
      } else {
        // medium (default)
        baseDist = isJumbo ? 24.5 : isHeli ? 18.5 : this.currentVehicle ? 9.8 : 6.4;
        baseHeight = isJumbo ? 9.2 : isHeli ? 7.0 : this.currentVehicle ? 4.0 : 3.0;
      }
      if (aiming && this.currentVehicle && !lookBehind) {
        desiredFov = Math.max(42, desiredFov - 10);
      }

      const dist = adsOnFoot ? baseDist : baseDist * (1 + this.cameraZoom * 0.85);
      const height = adsOnFoot ? baseHeight : baseHeight * (1 + this.cameraZoom * 0.45);
      const effectiveOrbitYaw = lookBehind ? this.camOrbitYaw + Math.PI : this.camOrbitYaw;
      const pitch = THREE.MathUtils.clamp(
        this.camOrbitPitch,
        adsOnFoot ? -0.68 : -0.32,
        0.82
      );
      const sinY = Math.sin(effectiveOrbitYaw);
      const cosY = Math.cos(effectiveOrbitYaw);

      // Subtle GTA V over-the-right-shoulder offset in Close / Aim on-foot mode
      const shoulder =
        !this.currentVehicle && (this.cameraMode === 'close' || adsOnFoot) && !lookBehind
          ? adsOnFoot
            ? 0.72
            : 0.62
          : 0;
      const rightX = -Math.cos(effectiveOrbitYaw + Math.PI);
      const rightZ = Math.sin(effectiveOrbitYaw + Math.PI);

      let camX = ax + sinY * dist * Math.cos(pitch) + rightX * shoulder;
      let camY = adsOnFoot
        ? ay + 1.66 + Math.sin(pitch) * 1.15
        : ay + height + Math.sin(pitch) * dist * 0.62;
      let camZ = az + cosY * dist * Math.cos(pitch) + rightZ * shoulder;

      // Building clearance pull-in so skyscrapers/walls don't swallow the camera
      for (const box of this.world.colliders) {
        if (camY < box.maxY + 0.6) {
          const hitEnd =
            camX > box.minX - 0.6 &&
            camX < box.maxX + 0.6 &&
            camZ > box.minZ - 0.6 &&
            camZ < box.maxZ + 0.6;
          const midX = (ax + camX) * 0.5;
          const midZ = (az + camZ) * 0.5;
          const hitMid =
            midX > box.minX - 0.4 &&
            midX < box.maxX + 0.4 &&
            midZ > box.minZ - 0.4 &&
            midZ < box.maxZ + 0.4;
          if (hitEnd || hitMid) {
            const pull = hitMid ? 0.42 : 0.62;
            camX = ax + (camX - ax) * pull;
            camZ = az + (camZ - az) * pull;
            break;
          }
        }
      }

      _vecA.set(camX, camY, camZ);
      if (adsOnFoot) {
        const aimFwdX = Math.sin(effectiveOrbitYaw + Math.PI);
        const aimFwdZ = Math.cos(effectiveOrbitYaw + Math.PI);
        _vecB.set(
          ax + rightX * shoulder + aimFwdX * Math.cos(pitch) * 28,
          ay + 1.66 - Math.sin(pitch) * 28,
          az + rightZ * shoulder + aimFwdZ * Math.cos(pitch) * 28
        );
      } else {
        _vecB.set(
          ax + rightX * shoulder * 0.85,
          ay + (this.currentVehicle ? 1.6 : this.cameraMode === 'close' ? 1.65 : 1.7),
          az + rightZ * shoulder * 0.85
        );
      }

      const posDamp = 1 - Math.exp(-(lookBehind ? 24 : 18) * dt);
      const lookDamp = 1 - Math.exp(-24 * dt);
      this.camPos.lerp(_vecA, posDamp);
      this.camLook.lerp(_vecB, lookDamp);
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.01) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= Math.exp(-10 * dt);
    }

    let tipsyBobX = 0;
    let tipsyBobY = 0;
    const tipsyStrength = Math.min(1, this.tipsyTimer / 8);
    if (tipsyStrength > 0.01 && this.mode === 'playing') {
      tipsyBobX = Math.sin(this.elapsedSec * 1.75) * 0.22 * tipsyStrength;
      tipsyBobY = Math.cos(this.elapsedSec * 2.35) * 0.14 * tipsyStrength;
    }

    const camGroundFloor =
      this.currentVehicle?.kind === 'ship' || this.isSwimming
        ? riverbedHeightAt(this.camPos.x, this.camPos.z)
        : groundHeightAt(this.camPos.x, this.camPos.z);
    this.camera.position.set(
      this.camPos.x + shakeX + tipsyBobX,
      Math.max(
        camGroundFloor + minCamClearance,
        this.camPos.y + shakeY + tipsyBobY
      ),
      this.camPos.z
    );
    this.camera.lookAt(this.camLook);

    if (tipsyStrength > 0.01 && this.mode === 'playing') {
      this.camera.rotation.z += Math.sin(this.elapsedSec * 1.55) * 0.06 * tipsyStrength;
    }

    if (this.crashFlashTimer > 0) {
      desiredFov += 7;
    }
    if (Math.abs(this.camera.fov - desiredFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 5, dt);
      this.camera.updateProjectionMatrix();
    }

    this.sunLight.target.position.set(ax, 0, az);
    const sunOffset =
      this.timeOfDay === 'noon'
        ? [-50, 145, 70]
        : this.timeOfDay === 'night'
          ? [90, 110, -80]
          : [-130, 72, 60];
    this.sunLight.position.set(ax + sunOffset[0], sunOffset[1], az + sunOffset[2]);
  }

  private renderRadar(): void {
    const canvas = this.radarCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.58;
    const scale = 0.85;

    const px = this.getActorX();
    const pz = this.getActorZ();
    const yaw = this.getActorYaw();

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();

    // GTA V Dark Tactical Minimap Base
    ctx.fillStyle = '#252d24';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(yaw - Math.PI);

    const wx = (x: number) => (x - px) * scale;
    const wz = (z: number) => (z - pz) * scale;

    // Ocean, Santa Playa Coast, Eastport Channel, South Bay & 3 Scenic Lakes
    ctx.fillStyle = '#154e68';
    ctx.fillRect(wx(-420), wz(-540), 265 * scale, 1080 * scale);
    ctx.fillRect(wx(174), wz(-300), 96 * scale, 600 * scale);
    ctx.fillRect(wx(-150), wz(168), 310 * scale, 84 * scale);
    for (const lk of LAKES) {
      ctx.beginPath();
      ctx.arc(wx(lk.x), wz(lk.z), lk.r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    // Suvan Desert & Santa Playa Coast
    ctx.fillStyle = '#a38756';
    ctx.fillRect(wx(-160), wz(-220), 34 * scale, 440 * scale);
    ctx.fillStyle = '#c29f61';
    ctx.fillRect(wx(345), wz(155), 190 * scale, 255 * scale);

    // Road Network (Suvan + Bridge + Venturas + Southport + Northwood)
    ctx.strokeStyle = '#5a5a58';
    ctx.lineWidth = 12.5;
    for (const rx of ROAD_X) {
      ctx.beginPath();
      ctx.moveTo(wx(rx), wz(-135));
      ctx.lineTo(wx(rx), wz(135));
      ctx.stroke();
    }
    for (const rz of ROAD_Z) {
      ctx.beginPath();
      ctx.moveTo(wx(-135), wz(rz));
      ctx.lineTo(wx(145), wz(rz));
      ctx.stroke();
    }
    // Inter-City Suspension Bridge
    ctx.beginPath();
    ctx.moveTo(wx(120), wz(40));
    ctx.lineTo(wx(280), wz(40));
    ctx.stroke();
    // Venturas City Grid
    for (const rx of VENTURAS_ROAD_X) {
      ctx.beginPath();
      ctx.moveTo(wx(rx), wz(-128));
      ctx.lineTo(wx(rx), wz(128));
      ctx.stroke();
    }
    for (const rz of VENTURAS_ROAD_Z) {
      ctx.beginPath();
      ctx.moveTo(wx(272), wz(rz));
      ctx.lineTo(wx(448), wz(rz));
      ctx.stroke();
    }
    // Southport Causeway & Harbor Grid
    ctx.beginPath();
    ctx.moveTo(wx(-40), wz(120));
    ctx.lineTo(wx(-40), wz(260));
    ctx.stroke();
    for (const rx of SOUTHPORT_ROAD_X) {
      ctx.beginPath();
      ctx.moveTo(wx(rx), wz(252));
      ctx.lineTo(wx(rx), wz(428));
      ctx.stroke();
    }
    for (const rz of SOUTHPORT_ROAD_Z) {
      ctx.beginPath();
      ctx.moveTo(wx(-128), wz(rz));
      ctx.lineTo(wx(48), wz(rz));
      ctx.stroke();
    }
    // Northwood Pass & Valley Grid + Hill Range Scenic Loop (z = -200, x = -120..120 & connectors)
    ctx.beginPath();
    ctx.moveTo(wx(40), wz(-120));
    ctx.lineTo(wx(40), wz(-280));
    ctx.moveTo(wx(-120), wz(-200));
    ctx.lineTo(wx(120), wz(-200));
    ctx.moveTo(wx(-120), wz(-120));
    ctx.lineTo(wx(-120), wz(-200));
    ctx.moveTo(wx(120), wz(-120));
    ctx.lineTo(wx(120), wz(-200));
    ctx.stroke();
    for (const rx of NORTHWOOD_ROAD_X) {
      ctx.beginPath();
      ctx.moveTo(wx(rx), wz(-448));
      ctx.lineTo(wx(rx), wz(-272));
      ctx.stroke();
    }
    for (const rz of NORTHWOOD_ROAD_Z) {
      ctx.beginPath();
      ctx.moveTo(wx(-48), wz(rz));
      ctx.lineTo(wx(128), wz(rz));
      ctx.stroke();
    }
    // Mount Suvan Alpine Climbing Highways (x = 40 & x = -28 up to z = -512 Summit Loop)
    ctx.beginPath();
    ctx.moveTo(wx(40), wz(-440));
    ctx.lineTo(wx(40), wz(-512));
    ctx.lineTo(wx(-28), wz(-512));
    ctx.lineTo(wx(-28), wz(-440));
    ctx.stroke();
    // Aerial Cableway Line
    ctx.save();
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(wx(CABLE_CAR_STATIONS.base.x), wz(CABLE_CAR_STATIONS.base.z));
    ctx.lineTo(wx(CABLE_CAR_STATIONS.summit.x), wz(CABLE_CAR_STATIONS.summit.z));
    ctx.stroke();
    ctx.restore();
    // Suvan Intl Airport Apron, Cross Taxiways & Dual Super-Runways
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(wx(448), wz(-385), 152 * scale, 530 * scale);
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 1.6;
    for (const tz of [-245, -85, 75]) {
      ctx.beginPath();
      ctx.moveTo(wx(472), wz(tz));
      ctx.lineTo(wx(585), wz(tz));
      ctx.stroke();
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(wx(524), wz(-370));
    ctx.lineTo(wx(524), wz(130));
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(wx(574), wz(-330));
    ctx.lineTo(wx(574), wz(90));
    ctx.stroke();
    // Railway (x = 156) & Elevated Metro (z = -40)
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wx(156), wz(-440));
    ctx.lineTo(wx(156), wz(420));
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wx(-125), wz(-40));
    ctx.lineTo(wx(468), wz(-40));
    ctx.stroke();

    // Grove Cul-de-Sac & Pier
    ctx.fillStyle = '#5a5a58';
    ctx.beginPath();
    ctx.arc(wx(146), wz(120), 17 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(wx(-224), wz(11), 84 * scale, 14 * scale);

    // Police HQ (PD), Fort Suvan Army Base & Petrol Pumps radar landmarks
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(wx(POLICE_STATION_POS.x), wz(POLICE_STATION_POS.z), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(wx(FIRE_CENTER_POS.x) - 4, wz(FIRE_CENTER_POS.z) - 4, 8, 8);
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(wx(ARMY_BASE_POS.x) - 4, wz(ARMY_BASE_POS.z) - 4, 8, 8);
    ctx.fillStyle = '#f59e0b';
    for (const pp of PETROL_PUMPS) {
      ctx.fillRect(wx(pp.x) - 3.5, wz(pp.z) - 3.5, 7, 7);
    }
    for (const sr of SHOWROOM_SPOTS) {
      ctx.fillStyle = sr.color;
      ctx.fillRect(wx(sr.x) - 3, wz(sr.z) - 3, 6, 6);
    }
    ctx.fillStyle = '#facc15';
    for (const cs of CONSTRUCTION_SITE_COORDS) {
      ctx.fillRect(wx(cs.x) - 3.5, wz(cs.z) - 3.5, 7, 7);
    }
    ctx.fillStyle = '#e879f9';
    for (const cin of CINEMA_SPOTS) {
      ctx.fillRect(wx(cin.x) - 3.5, wz(cin.z) - 3.5, 7, 7);
    }
    for (const ts of TELECOM_SPOTS) {
      ctx.fillStyle = ts.color;
      ctx.fillRect(wx(ts.x) - 3, wz(ts.z) - 3, 6, 6);
    }
    ctx.fillStyle = '#ec4899';
    for (const cl of CLUB_SPOTS) {
      ctx.beginPath();
      ctx.arc(wx(cl.x), wz(cl.z), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(wx(PARTY_HOUSE_POS.x), wz(PARTY_HOUSE_POS.z), 4.8, 0, Math.PI * 2);
    ctx.fill();

    // GTA V LSPD Rotating Red/Blue Police Vision Cones!
    if (this.wantedLevel > 0) {
      const strobe = Math.sin(this.elapsedSec * 14) > 0;
      for (const v of this.vehicles) {
        if (v.aiRole !== 'police') continue;
        const vx = wx(v.x);
        const vz = wz(v.z);
        // Forward direction in world space (sin(yaw), cos(yaw)) -> canvas angle atan2(cos, sin)
        const dirAngle = Math.atan2(Math.cos(v.yaw), Math.sin(v.yaw));
        ctx.save();
        ctx.fillStyle = strobe ? 'rgba(239, 68, 68, 0.28)' : 'rgba(59, 130, 246, 0.28)';
        ctx.beginPath();
        ctx.moveTo(vx, vz);
        ctx.arc(vx, vz, 34, dirAngle - 0.48, dirAngle + 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    const padX = w * 0.5 - 8;
    const padTop = cy - 8;
    const padBot = h - cy - 8;

    const drawBlip = (blip: RadarBlip) => {
      const dx = (blip.x - px) * scale;
      const dz = (blip.z - pz) * scale;
      const rot = yaw - Math.PI;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      let rx = dx * cosR - dz * sinR;
      let rz = dx * sinR + dz * cosR;

      const clamped =
        Math.abs(rx) > padX || rz < -padTop || rz > padBot;
      if (clamped) {
        const kx = rx !== 0 ? padX / Math.abs(rx) : 99;
        const kz = rz < 0 ? padTop / Math.abs(rz) : rz > 0 ? padBot / Math.abs(rz) : 99;
        const k = Math.min(1, kx, kz);
        rx *= k;
        rz *= k;
      }

      const sx = cx + rx;
      const sy = cy + rz;

      ctx.save();
      if (blip.kind === 'waypoint') {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, clamped ? 5.5 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (blip.kind === 'enemy') {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (blip.kind === 'police') {
        const strobe = Math.sin(this.elapsedSec * 14) > 0;
        ctx.fillStyle = strobe ? '#ef4444' : '#3b82f6';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (blip.kind === 'spray') {
        ctx.fillStyle = '#2dd4bf';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.fillRect(sx - 4, sy - 4, 8, 8);
        ctx.strokeRect(sx - 4, sy - 4, 8, 8);
      } else if (blip.kind === 'heli') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (blip.kind === 'mission') {
        ctx.fillStyle = blip.color;
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (blip.kind === 'girlfriend') {
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#fff1f2';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    // Pay 'n' Spray icons & Helipad
    for (const sp of this.world.sprayZones) {
      drawBlip({ x: sp.x, z: sp.z, color: '#2dd4bf', kind: 'spray' });
    }
    drawBlip({ x: -144, z: 72, color: '#38bdf8', kind: 'heli' });

    // Girlfriend blips & active scenic date destination
    for (const gf of this.girlfriends) {
      if (!gf.inPlayerVehicle) {
        drawBlip({ x: gf.x, z: gf.z, color: '#f43f5e', kind: 'girlfriend' });
      }
    }
    if (this.activeDate) {
      const dateGf = this.girlfriends.find((g) => g.profile.id === this.activeDate?.girlfriendId);
      if (dateGf) {
        drawBlip({
          x: dateGf.profile.dateSpot.x,
          z: dateGf.profile.dateSpot.z,
          color: '#f43f5e',
          kind: 'girlfriend',
        });
      }
    }

    // Mission waypoints or available mission beacons
    if (this.activeMissionState?.targetPos) {
      drawBlip({
        x: this.activeMissionState.targetPos.x,
        z: this.activeMissionState.targetPos.z,
        color: '#fbbf24',
        kind: 'waypoint',
      });
    } else if (this.missionsMode) {
      for (const m of MISSIONS) {
        const hex = `#${m.markerColor.toString(16).padStart(6, '0')}`;
        drawBlip({ x: m.startPos.x, z: m.startPos.z, color: hex, kind: 'mission' });
      }
    }

    // Active enemies & on-foot police officers
    for (const en of this.enemies) {
      drawBlip({
        x: en.x,
        z: en.z,
        color: en.isPolice ? '#3b82f6' : '#ef4444',
        kind: en.isPolice ? 'police' : 'enemy',
      });
    }

    // Active police
    for (const v of this.vehicles) {
      if (v.aiRole === 'police' && this.wantedLevel > 0) {
        drawBlip({ x: v.x, z: v.z, color: '#ef4444', kind: 'police', yaw: v.yaw });
      }
    }

    // Subtle top-edge North compass badge
    const northAngle = yaw - Math.PI - Math.PI * 0.5;
    let ndx = Math.cos(northAngle) * 140;
    let ndy = Math.sin(northAngle) * 140;
    const nkx = ndx !== 0 ? (w * 0.5 - 10) / Math.abs(ndx) : 99;
    const nky = ndy < 0 ? (cy - 10) / Math.abs(ndy) : ndy > 0 ? (h - cy - 10) / Math.abs(ndy) : 99;
    const nk = Math.min(1, nkx, nky);
    const nx = cx + ndx * nk;
    const ny = cy + ndy * nk;
    ctx.fillStyle = '#141210';
    ctx.beginPath();
    ctx.arc(nx, ny, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f4';
    ctx.font = '700 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx, ny + 0.5);

    // Centered player heading arrow
    ctx.fillStyle = '#f5f5f4';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7.5);
    ctx.lineTo(cx + 5.5, cy + 5.5);
    ctx.lineTo(cx, cy + 2.5);
    ctx.lineTo(cx - 5.5, cy + 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private emitHud(): void {
    let nearVehiclePrompt: string | null = null;
    if (this.inCableCar && this.mode === 'playing') {
      nearVehiclePrompt = 'Mount Suvan Cableway · Hold W/S to Ride · Press F to Exit / Base-Jump';
    } else if (!this.currentVehicle && this.mode === 'playing') {
      for (const ts of TRAIN_STATIONS) {
        if (Math.hypot(ts.x - this.playerX, ts.z - this.playerZ) < 6.5) {
          nearVehiclePrompt = `Press F to Board Train (${ts.name})`;
          break;
        }
      }
      if (!nearVehiclePrompt) {
        for (const ms of METRO_STATIONS) {
          if (Math.hypot(ms.x - this.playerX, ms.z - this.playerZ) < 6.5) {
            nearVehiclePrompt = `Press F to Board Sky Metro (${ms.name})`;
            break;
          }
        }
      }
      if (!nearVehiclePrompt) {
        if (
          Math.hypot(CABLE_CAR_STATIONS.base.x - this.playerX, CABLE_CAR_STATIONS.base.z - this.playerZ) < 6.8 ||
          Math.hypot(CABLE_CAR_STATIONS.summit.x - this.playerX, CABLE_CAR_STATIONS.summit.z - this.playerZ) < 6.8
        ) {
          nearVehiclePrompt = 'Press F to Ride Mount Suvan Aerial Cable Car';
        }
      }
      if (!nearVehiclePrompt) {
        for (const v of this.vehicles) {
          if (
            Math.hypot(v.x - this.playerX, v.z - this.playerZ) < 6.2 &&
            Math.abs(v.y - this.playerY) <= 4.5
          ) {
            nearVehiclePrompt = `Press F to enter ${v.name}`;
            break;
          }
        }
      }
    }

    let nearMissionPrompt: string | null = null;
    if (this.missionsMode && !this.activeMissionDef && this.mode === 'playing') {
      const ax = this.getActorX();
      const az = this.getActorZ();
      for (const m of MISSIONS) {
        if (Math.hypot(ax - m.startPos.x, az - m.startPos.z) < 11) {
          nearMissionPrompt = `${m.title} · Step into beacon`;
          break;
        }
      }
    }

    let nearGirlfriendPrompt: string | null = null;
    if (!this.activeDate && this.mode === 'playing') {
      const ax = this.getActorX();
      const az = this.getActorZ();
      for (const gf of this.girlfriends) {
        if (Math.hypot(ax - gf.x, az - gf.z) < 7.5) {
          const aff = this.save.girlfriendAffinity[gf.profile.id] ?? 15;
          nearGirlfriendPrompt = `Press E to Date ${gf.profile.name} (${aff}% Love)`;
          break;
        }
      }
      if (!nearGirlfriendPrompt && Math.hypot(ax - HOSPITAL_POS.x, az - HOSPITAL_POS.z) < 6.5) {
        nearGirlfriendPrompt = `Press E · ${HOSPITAL_POS.name} (Free Full Heal)`;
      }
      if (!nearGirlfriendPrompt && Math.hypot(ax - FIRE_CENTER_POS.x, az - FIRE_CENTER_POS.z) < 7.0) {
        nearGirlfriendPrompt = `Press E · ${FIRE_CENTER_POS.name} (CO2 Extinguisher + Turnout Armor + Repair)`;
      }
      if (!nearGirlfriendPrompt && Math.hypot(ax - POLICE_STATION_POS.x, az - POLICE_STATION_POS.z) < 6.5) {
        nearGirlfriendPrompt = `Press E · ${POLICE_STATION_POS.name} (Armor & Clear Heat)`;
      }
      if (!nearGirlfriendPrompt) {
        for (const pp of PETROL_PUMPS) {
          if (Math.hypot(ax - pp.x, az - pp.z) < 7.2) {
            nearGirlfriendPrompt = `Press E · ${pp.name} (Free Refuel & Nitro)`;
            break;
          }
        }
      }
      if (!nearGirlfriendPrompt) {
        for (const sh of SHOP_SPOTS) {
          if (Math.hypot(ax - sh.x, az - (sh.z + 3.8)) < 5.2) {
            nearGirlfriendPrompt = `Press E · ${sh.name} ($${sh.cost} · ${sh.desc})`;
            break;
          }
        }
      }
      if (!nearGirlfriendPrompt) {
        for (const cin of CINEMA_SPOTS) {
          if (Math.hypot(ax - cin.x, az - cin.z) < 7.5) {
            nearGirlfriendPrompt = `Press E · ${cin.name} ($20 Movie Ticket · +30 HP & +25 Respect)`;
            break;
          }
        }
      }
      if (!nearGirlfriendPrompt) {
        for (const cl of CLUB_SPOTS) {
          if (Math.hypot(ax - cl.x, az - cl.z) < 7.5) {
            nearGirlfriendPrompt = `Press E · ${cl.name} ($25 VIP Party · +35 HP, +40 Special & +25 Respect)`;
            break;
          }
        }
      }
      if (
        !nearGirlfriendPrompt &&
        Math.hypot(ax - (PARTY_HOUSE_POS.x + 4.5), az - (PARTY_HOUSE_POS.z + 9.2)) < 9.5
      ) {
        nearGirlfriendPrompt = `Press E · ${PARTY_HOUSE_POS.name} ($30 Pool Party · +50 HP, +50 Special & +40 Respect)`;
      }
      if (!nearGirlfriendPrompt) {
        for (const tel of TELECOM_SPOTS) {
          if (Math.hypot(ax - tel.x, az - tel.z) < 7.5) {
            nearGirlfriendPrompt = `Press E · ${tel.name} ($15 5G Boost · +45 Special Ability)`;
            break;
          }
        }
      }
    }
    if (!nearVehiclePrompt && this.currentVehicle?.kind === 'jcb' && this.mode === 'playing') {
      nearVehiclePrompt = 'JCB 3DX · L-Click/J Front Build & Demolish · X/R-Click Backhoe Dig · Space Dozer Brake';
    }

    let activeDateSnapshot: ActiveDateState | null = null;
    if (this.activeDate) {
      const gf = this.girlfriends.find((g) => g.profile.id === this.activeDate?.girlfriendId);
      if (gf) {
        activeDateSnapshot = {
          girlfriendId: gf.profile.id,
          name: gf.profile.name,
          portrait: gf.profile.portrait,
          affinity: this.save.girlfriendAffinity[gf.profile.id] ?? 15,
          funPct: Math.round(this.activeDate.funPct),
          dateSpotName: gf.profile.dateSpotName,
          atScenicSpot: this.activeDate.atScenicSpot,
          dialogueLine: this.activeDate.dialogueLine,
          isCarrying: gf.carriedByPlayer,
        };
      }
    }

    const speedMph = this.currentVehicle
      ? Math.round(Math.abs(this.currentVehicle.speed) * 2.75)
      : 0;
    const isHeli = this.currentVehicle?.kind === 'maverick';
    const isPlane =
      this.currentVehicle?.kind === 'aeroplane' ||
      this.currentVehicle?.kind === 'fighterjet' ||
      this.currentVehicle?.kind === 'jumbojet';
    const isShip = this.currentVehicle?.kind === 'ship';
    const isTrain = this.currentVehicle?.kind === 'train';
    const isMetro = this.currentVehicle?.kind === 'metro';
    const isBike = Boolean(this.currentVehicle && VEHICLE_SPECS[this.currentVehicle.kind].isBike);
    const altFt =
      isHeli || isPlane || this.paragliding
        ? Math.max(0, Math.round((this.getActorY() - groundHeightAt(this.getActorX(), this.getActorZ())) * 3.28))
        : 0;
    const stId = this.audio.getRadioStation();
    const prof = PROTAGONISTS[this.characterId];

    this.onHudUpdate({
      mode: this.mode,
      characterId: this.characterId,
      characterName: prof.name,
      abilityName: prof.abilityName,
      specialPct: Math.round(this.specialMeter),
      specialActive: this.specialActive,
      isSwitchingCharacter: this.switchAnim !== null,
      weather: this.weather,
      cash: this.save.cash,
      respect: this.save.respect,
      health: Math.round(this.health),
      armor: Math.round(this.armor),
      wantedLevel: this.wantedLevel,
      wantedEvading: this.wantedLevel > 0 && this.wantedDecayTimer > 1.2,
      policeDispatching: this.wantedLevel > 0 && this.policeResponseTimer > 0,
      bustedPct: Math.min(100, Math.round((this.bustedTimer / 7.5) * 100)),
      neverWanted: this.neverWanted,
      districtName: this.currentDistrictName,
      playerX: Math.round(this.getActorX()),
      playerZ: Math.round(this.getActorZ()),
      inVehicle: this.currentVehicle !== null,
      isHelicopter: isHeli,
      isAirplane: isPlane,
      isShip,
      isTrain,
      isMetro,
      isBike,
      isSwimming: this.isSwimming,
      isParagliding: this.paragliding,
      vehicleName: this.currentVehicle?.name ?? '',
      vehicleHealth: this.currentVehicle
        ? Math.round((this.currentVehicle.health / this.currentVehicle.maxHealth) * 100)
        : 100,
      speedMph,
      altitudeFt: altFt,
      nitroPct: Math.round(this.nitro),
      fuelPct: this.currentVehicle ? Math.round(this.currentVehicle.fuel) : 100,
      speedLimitPct: this.speedLimitPct,
      cruiseControl: this.cruiseControl,
      missionsMode: this.missionsMode,
      crashFlash: this.crashFlashTimer > 0,
      weapon: this.weapon,
      ammo: this.ammo,
      rpgAmmo: this.rpgAmmo,
      unlockedWeapons: [...this.unlockedWeapons],
      nearVehiclePrompt,
      nearMissionPrompt,
      nearGirlfriendPrompt,
      activeDate: activeDateSnapshot,
      girlfriendAffinity: { ...this.save.girlfriendAffinity },
      tipsyPct: Math.min(100, Math.round((this.tipsyTimer / 22) * 100)),
      activeMission: this.activeMissionState ? { ...this.activeMissionState } : null,
      completedMissions: [...this.save.completedMissions],
      stashesFound: this.save.collectedStashes.length,
      totalStashes: this.world.stashes.length,
      bestStuntMeters: this.save.bestStuntMeters,
      timeOfDay: this.timeOfDay,
      cameraMode: this.cameraMode,
      freeLookEnabled: this.freeLookEnabled,
      isLookingBehind: this.isLookingBehindActive(),
      isAiming: this.isAimingActive(),
      cameraZoomPct: Math.round((1 - this.targetCameraZoom) * 100),
      muted: this.audio.isMuted(),
      musicVolume: this.audio.getMusicVolumePct(),
      vehicleVolume: this.audio.getVehicleVolumePct(),
      radioStationId: stId,
      radioStation: RADIO_STATIONS[stId],
      banner: this.banner,
    });
  }

  private updateGirlfriends(dt: number): void {
    const ax = this.getActorX();
    const az = this.getActorZ();
    const ay = this.getActorY();
    const playerYaw = this.getActorYaw();

    if (this.tipsyTimer > 0) {
      this.tipsyTimer = Math.max(0, this.tipsyTimer - dt);
    }

    if (this.activeDate && this.activeDate.actionCooldown > 0) {
      this.activeDate.actionCooldown = Math.max(0, this.activeDate.actionCooldown - dt);
    }

    // Press E near any girlfriend to invite her on a date, or use Hospital / Walk-up Shops
    if (!this.activeDate && this.justPressed.has('KeyE')) {
      let interacted = false;
      for (const gf of this.girlfriends) {
        if (Math.hypot(ax - gf.x, az - gf.z) < 7.5) {
          this.inviteGirlfriend(gf.profile.id);
          interacted = true;
          break;
        }
      }
      if (!interacted && Math.hypot(ax - HOSPITAL_POS.x, az - HOSPITAL_POS.z) < 6.5) {
        this.health = 100;
        this.audio.playPickup();
        this.showBanner({
          kind: 'info',
          title: 'HOSPITAL TREATMENT',
          subtitle: 'Suvan Capital General Hospital restored 100% Health',
        });
        this.emitHud();
        interacted = true;
      }
      if (!interacted && Math.hypot(ax - FIRE_CENTER_POS.x, az - FIRE_CENTER_POS.z) < 7.0) {
        if (!this.unlockedWeapons.includes('extinguisher')) {
          this.unlockedWeapons.push('extinguisher');
        }
        this.setWeapon('extinguisher');
        this.health = Math.min(100, this.health + 35);
        this.armor = Math.min(100, this.armor + 35);
        for (const v of this.vehicles) {
          if (Math.hypot(v.x - FIRE_CENTER_POS.x, v.z - FIRE_CENTER_POS.z) < 16) {
            v.health = v.maxHealth;
          }
        }
        this.audio.playPickup();
        this.spawnBurst(ax, ay + 1.4, az, 0xf8fafc, 22, 6);
        this.showBanner({
          kind: 'info',
          title: 'SUVAN FIRE EXTINGUISHER CENTER',
          subtitle: 'CO2 Extinguisher (7) Equipped · +35 Turnout Armor, +35 HP & Vehicles Extinguished!',
        });
        this.emitHud();
        interacted = true;
      }
      if (!interacted && Math.hypot(ax - POLICE_STATION_POS.x, az - POLICE_STATION_POS.z) < 6.5) {
        this.armor = 100;
        this.wantedLevel = 0;
        this.wantedDecayTimer = 0;
        this.crimeHeat = 0;
        this.bustedTimer = 0;
        this.despawnPolice();
        this.audio.playPickup();
        this.showBanner({
          kind: 'info',
          title: 'SUVAN POLICE HQ',
          subtitle: '100% Police Body Armor equipped · Wanted Stars cleared',
        });
        this.emitHud();
        interacted = true;
      }
      if (!interacted) {
        for (const pp of PETROL_PUMPS) {
          if (Math.hypot(ax - pp.x, az - pp.z) < 7.2) {
            if (this.currentVehicle) {
              this.currentVehicle.fuel = 100;
              this.currentVehicle.lowFuelWarned = false;
            } else {
              for (const v of this.vehicles) {
                if (Math.hypot(v.x - pp.x, v.z - pp.z) < 10) {
                  v.fuel = 100;
                  v.lowFuelWarned = false;
                }
              }
            }
            this.nitro = 100;
            this.audio.playPickup();
            this.showBanner({
              kind: 'info',
              title: 'PETROL PUMP REFUEL',
              subtitle: `${pp.name} · Tank & Nitro topped up to 100%`,
            });
            this.emitHud();
            interacted = true;
            break;
          }
        }
      }
      if (!interacted) {
        for (const sh of SHOP_SPOTS) {
          if (Math.hypot(ax - sh.x, az - (sh.z + 3.8)) < 5.2) {
            if (this.save.cash < sh.cost) {
              this.showBanner({
                kind: 'info',
                title: 'INSUFFICIENT FUNDS',
                subtitle: `${sh.name} requires $${sh.cost}`,
              });
            } else {
              this.save.cash -= sh.cost;
              persistSaveData(this.save);
              this.audio.playPickup();
              if (sh.id === 'burger') this.health = Math.min(100, this.health + 45);
              if (sh.id === 'mart') {
                this.health = Math.min(100, this.health + 50);
                this.armor = Math.min(100, this.armor + 30);
              }
              if (sh.id === 'ammu') {
                this.ammo = Math.min(999, this.ammo + 150);
                this.rpgAmmo = Math.min(25, this.rpgAmmo + 3);
              }
              if (sh.id === 'cafe') {
                this.health = Math.min(100, this.health + 35);
                this.specialMeter = 100;
              }
              this.showBanner({
                kind: 'info',
                title: sh.name.toUpperCase(),
                subtitle: `${sh.desc} (-$${sh.cost})`,
              });
              this.emitHud();
            }
            interacted = true;
            break;
          }
        }
      }
      if (!interacted) {
        for (const cin of CINEMA_SPOTS) {
          if (Math.hypot(ax - cin.x, az - cin.z) < 7.5) {
            if (this.save.cash < 20) {
              this.showBanner({
                kind: 'info',
                title: 'INSUFFICIENT FUNDS',
                subtitle: `${cin.name} ticket requires $20`,
              });
            } else {
              this.save.cash -= 20;
              this.save.respect += 25;
              this.health = Math.min(100, this.health + 30);
              persistSaveData(this.save);
              this.audio.playPickup();
              this.showBanner({
                kind: 'info',
                title: 'NOW SHOWING · SUVAN CINEMA',
                subtitle: `${cin.name} (-$20 · +30 HP & +25 Respect)`,
              });
              this.emitHud();
            }
            interacted = true;
            break;
          }
        }
      }
      if (!interacted) {
        for (const cl of CLUB_SPOTS) {
          if (Math.hypot(ax - cl.x, az - cl.z) < 7.5) {
            if (this.save.cash < 25) {
              this.showBanner({
                kind: 'info',
                title: 'INSUFFICIENT FUNDS',
                subtitle: `${cl.name} VIP cover requires $25`,
              });
            } else {
              this.save.cash -= 25;
              this.save.respect += 25;
              this.health = Math.min(100, this.health + 35);
              this.specialMeter = Math.min(100, this.specialMeter + 40);
              persistSaveData(this.save);
              this.audio.playPickup();
              this.spawnBurst(ax, ay + 1.5, az, 0xec4899, 26, 7.5);
              if (!this.currentVehicle) {
                this.playerRomancePose = 'tipsy';
                this.playerRomanceTimer = 2.6;
              }
              this.showBanner({
                kind: 'romance',
                title: `VIP PARTY · ${cl.name.toUpperCase()}`,
                subtitle: '-$25 VIP Lounge · +35 HP, +40 Special & +25 Respect',
              });
              this.emitHud();
            }
            interacted = true;
            break;
          }
        }
      }
      if (
        !interacted &&
        Math.hypot(ax - (PARTY_HOUSE_POS.x + 4.5), az - (PARTY_HOUSE_POS.z + 9.2)) < 9.5
      ) {
        if (this.save.cash < 30) {
          this.showBanner({
            kind: 'info',
            title: 'INSUFFICIENT FUNDS',
            subtitle: `${PARTY_HOUSE_POS.name} entry requires $30`,
          });
        } else {
          this.save.cash -= 30;
          this.save.respect += 40;
          this.health = Math.min(100, this.health + 50);
          this.specialMeter = Math.min(100, this.specialMeter + 50);
          persistSaveData(this.save);
          this.audio.playRomanceChime();
          this.spawnBurst(ax, ay + 1.8, az, 0xa855f7, 32, 8.5);
          if (!this.currentVehicle) {
            this.playerRomancePose = 'tipsy';
            this.playerRomanceTimer = 3.0;
          }
          this.showBanner({
            kind: 'romance',
            title: 'SUVAN VIP POOL PARTY!',
            subtitle: `${PARTY_HOUSE_POS.name} (-$30 · +50 HP, +50 Special & +40 Respect)`,
          });
          this.emitHud();
        }
        interacted = true;
      }
      if (!interacted) {
        for (const tel of TELECOM_SPOTS) {
          if (Math.hypot(ax - tel.x, az - tel.z) < 7.5) {
            if (this.save.cash < 15) {
              this.showBanner({
                kind: 'info',
                title: 'INSUFFICIENT FUNDS',
                subtitle: `${tel.name} 5G Recharge requires $15`,
              });
            } else {
              this.save.cash -= 15;
              this.specialMeter = Math.min(100, this.specialMeter + 45);
              this.nitro = 100;
              persistSaveData(this.save);
              this.audio.playPhoneBeep();
              this.spawnBurst(ax, ay + 1.4, az, tel.brand === 'jio' ? 0x2563eb : 0xef4444, 18, 6);
              this.showBanner({
                kind: 'info',
                title: tel.brand === 'jio' ? 'JIO TRUE 5G RECHARGE' : 'AIRTEL 5G PLUS RECHARGE',
                subtitle: `${tel.name} (-$15 · +45 Special Ability & 100% Boost)`,
              });
              this.emitHud();
            }
            interacted = true;
            break;
          }
        }
      }
    }

    for (const gf of this.girlfriends) {
      // Spin & float pink heart crystal above each girlfriend
      if (gf.visual.heartCrystal) {
        gf.visual.heartCrystal.rotation.y = this.elapsedSec * 2.2;
        gf.visual.heartCrystal.position.y = 2.08 + Math.sin(this.elapsedSec * 3.2) * 0.08;
      }

      if (gf.poseTimer > 0) {
        gf.poseTimer = Math.max(0, gf.poseTimer - dt);
        if (gf.poseTimer === 0) gf.pose = 'none';
      }

      const isDatePartner = this.activeDate?.girlfriendId === gf.profile.id;

      if (isDatePartner && this.activeDate) {
        if (this.currentVehicle) {
          // Hop inside the player's car / tractor / bike / chopper!
          if (gf.carriedByPlayer) {
            gf.carriedByPlayer = false;
            if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = true;
          }
          if (!gf.inPlayerVehicle) {
            gf.inPlayerVehicle = true;
            gf.visual.root.visible = false;
          }
          gf.x = this.currentVehicle.x;
          gf.y = this.currentVehicle.y;
          gf.z = this.currentVehicle.z;
          gf.yaw = this.currentVehicle.yaw;

          if (Math.abs(this.currentVehicle.speed) > 4) {
            this.activeDate.funPct = Math.min(100, this.activeDate.funPct + dt * 2.2);
          }
        } else if (gf.carriedByPlayer) {
          // Cradled horizontally in the player's arms while walking around Suvan City!
          const stepBounce =
            this.playerFootSpeed > 0.1 ? Math.abs(Math.cos(this.playerWalkPhase)) * 0.05 : 0;
          const fwdX = Math.sin(this.playerYaw);
          const fwdZ = Math.cos(this.playerYaw);
          const sideX = Math.cos(this.playerYaw);
          const sideZ = -Math.sin(this.playerYaw);

          gf.x = this.playerX + fwdX * 0.44 + sideX * 0.34;
          gf.z = this.playerZ + fwdZ * 0.44 + sideZ * 0.34;
          gf.y = this.playerY + 0.72 + stepBounce;
          gf.yaw = this.playerYaw;
          gf.visual.root.visible = true;
          if (gf.visual.shadowMesh) gf.visual.shadowMesh.visible = false;
          gf.visual.root.position.set(gf.x, gf.y, gf.z);
          gf.visual.root.rotation.y = gf.yaw;
          animateCharacterVisual(
            gf.visual,
            0,
            false,
            false,
            'fists',
            0,
            this.elapsedSec,
            'carried'
          );
          if (this.playerFootSpeed > 0.1) {
            this.activeDate.funPct = Math.min(100, this.activeDate.funPct + dt * 3.0);
          }
        } else {
          // Step out alongside the player when exiting a vehicle
          if (gf.inPlayerVehicle) {
            gf.inPlayerVehicle = false;
            gf.visual.root.visible = true;
            const outX = ax + Math.cos(playerYaw) * 2.4;
            const outZ = az - Math.sin(playerYaw) * 2.4;
            const safe = this.resolveCircleVsColliders(outX, outZ, 0.55, this.world.colliders);
            gf.x = safe.x;
            gf.z = safe.z;
            gf.y = groundHeightAt(gf.x, gf.z);
          }

          const dx = ax - gf.x;
          const dz = az - gf.z;
          const dist = Math.hypot(dx, dz);

          if (gf.poseTimer > 0 && gf.pose !== 'none') {
            // Stay face-to-face performing real kissing, drinking, flirting, or talking animation!
            gf.yaw = Math.atan2(dx, dz);
            animateCharacterVisual(
              gf.visual,
              gf.walkPhase,
              false,
              false,
              'fists',
              0,
              this.elapsedSec,
              gf.pose
            );
          } else if (gf.danceTimer > 0) {
            gf.danceTimer = Math.max(0, gf.danceTimer - dt);
            gf.yaw += dt * 4.8;
            gf.walkPhase += dt * 9.5;
            animateCharacterVisual(
              gf.visual,
              gf.walkPhase,
              true,
              true,
              'fists',
              0,
              this.elapsedSec,
              this.tipsyTimer > 0 ? 'tipsy' : 'none'
            );
          } else if (dist > 2.8) {
            const moveSpd = dist > 7 ? 7.2 : 4.2;
            const nx = gf.x + (dx / dist) * moveSpd * dt;
            const nz = gf.z + (dz / dist) * moveSpd * dt;
            const safe = this.resolveCircleVsColliders(nx, nz, 0.5, this.world.colliders);
            gf.x = safe.x;
            gf.z = safe.z;
            gf.y = groundHeightAt(gf.x, gf.z);
            gf.yaw = Math.atan2(dx, dz);
            gf.walkPhase += dt * (moveSpd * 2.0);
            animateCharacterVisual(
              gf.visual,
              gf.walkPhase,
              true,
              dist > 7,
              'fists',
              0,
              this.elapsedSec,
              this.tipsyTimer > 0 ? 'tipsy' : 'none'
            );
          } else {
            gf.yaw = Math.atan2(dx, dz);
            animateCharacterVisual(
              gf.visual,
              gf.walkPhase,
              false,
              false,
              'fists',
              0,
              this.elapsedSec,
              this.tipsyTimer > 0 ? 'tipsy' : 'none'
            );
          }
          gf.visual.root.position.set(gf.x, gf.y, gf.z);
          gf.visual.root.rotation.y = gf.yaw;
        }

        // Check scenic date spot arrival!
        const distSpot = Math.hypot(
          ax - gf.profile.dateSpot.x,
          az - gf.profile.dateSpot.z
        );
        this.activeDate.atScenicSpot = distSpot < 14 && ay < 6;
        if (this.activeDate.atScenicSpot && !this.activeDate.scenicBonusClaimed) {
          this.activeDate.scenicBonusClaimed = true;
          const prev = this.save.girlfriendAffinity[gf.profile.id] ?? 15;
          const next = Math.min(100, prev + 15);
          this.save.girlfriendAffinity[gf.profile.id] = next;
          this.save.cash += 750;
          this.save.respect += 35;
          persistSaveData(this.save);
          this.activeDate.funPct = Math.min(100, this.activeDate.funPct + 35);
          this.activeDate.dialogueLine = `${gf.profile.dateSpotName} looks breathtaking with you! Kiss me?`;
          this.audio.playRomanceChime();
          this.spawnBurst(ax, ay + 1.8, az, 0xf43f5e, 24, 3.4);
          this.spawnBurst(ax, ay + 2.0, az, 0xfbbf24, 14, 3.0);
          this.showBanner({
            kind: 'romance',
            title: 'SCENIC DATE SPOT!',
            subtitle: `${gf.profile.name} +15% Love (${next}%) at ${gf.profile.dateSpotName}`,
            rewardCash: 750,
            rewardRespect: 35,
          });
        }
      } else {
        // Idle glamorous pose — gracefully turns toward the player when nearby
        const dx = ax - gf.x;
        const dz = az - gf.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 14) {
          gf.yaw = Math.atan2(dx, dz);
        }
        gf.visual.root.position.set(gf.x, gf.y, gf.z);
        gf.visual.root.rotation.y = gf.yaw;
        animateCharacterVisual(gf.visual, gf.walkPhase, false, false, 'fists', 0, this.elapsedSec);
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    if (typeof document !== 'undefined' && document.hidden) {
      this.lastTimeMs = performance.now();
      this.frameId = window.requestAnimationFrame(this.tick);
      return;
    }

    const now = performance.now();
    if (!this.isSoftwareGl && now - this.lastTimeMs < 24) {
      this.frameId = window.requestAnimationFrame(this.tick);
      return;
    }
    const rawSec = (now - this.lastTimeMs) / 1000;
    this.lastTimeMs = now;
    const realDt = Math.min(Math.max(rawSec, 0.001), 0.05);

    if (this.crashSlowMoTimer > 0) {
      this.crashSlowMoTimer = Math.max(0, this.crashSlowMoTimer - realDt);
    }
    if (this.crashFlashTimer > 0) {
      this.crashFlashTimer = Math.max(0, this.crashFlashTimer - realDt);
    }
    // GTA V Special Ability Slow-Motion Time Dilation!
    let timeScale = 1.0;
    if (this.mode === 'playing' && this.crashSlowMoTimer > 0 && !this.switchAnim) {
      timeScale = 0.28;
    }
    if (this.mode === 'playing' && this.specialActive && !this.switchAnim) {
      timeScale =
        this.characterId === 'dante'
          ? 0.36
          : this.characterId === 'marcus'
            ? 0.44
            : 0.84;
      this.specialMeter = Math.max(0, this.specialMeter - 14.5 * realDt);
      if (this.specialMeter <= 0) {
        this.specialActive = false;
        this.audio.playSpecialAbility(false);
        this.emitHud();
      }
    } else if (this.mode === 'playing') {
      this.specialMeter = Math.min(100, this.specialMeter + 2.6 * realDt);
    }

    const dt = realDt * timeScale;
    this.elapsedSec += dt;
    this.world.oceanUniforms.uTime.value = this.elapsedSec;

    // Cycle intersection traffic signals every 9 seconds
    const nsGreenActive = Math.floor(this.elapsedSec / 9) % 2 === 0;
    this.world.trafficSignalMats.nsGreen.emissiveIntensity = nsGreenActive ? 2.1 : 0.12;
    this.world.trafficSignalMats.nsRed.emissiveIntensity = nsGreenActive ? 0.12 : 2.1;
    this.world.trafficSignalMats.ewGreen.emissiveIntensity = nsGreenActive ? 0.12 : 2.1;
    this.world.trafficSignalMats.ewRed.emissiveIntensity = nsGreenActive ? 2.1 : 0.12;

    if (this.mode === 'playing') {
      if (this.switchAnim) {
        this.updateCharacterSwitch(realDt);
      } else {
        if (this.justPressed.has('KeyF')) {
          this.enterOrExitVehicle();
        }
        if (this.justPressed.has('KeyC')) {
          this.cycleCameraMode();
        }
        if (this.justPressed.has('BracketLeft')) {
          this.toggleFreeLook();
        }
        if (this.justPressed.has('KeyR')) {
          this.cycleRadio();
        }
        if (this.justPressed.has('KeyQ')) {
          this.toggleSpecialAbility();
        }
        if (this.justPressed.has('KeyV')) {
          this.cycleCharacter();
        }

        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= realDt;
        } else {
          if (this.currentVehicle) {
            this.updatePlayerVehicle(dt);
          } else {
            this.updatePlayerOnFoot(dt);
          this.audio.updateContinuous(
            dt,
            false,
            false,
            0,
            false,
            this.computePoliceProximity(),
            false,
            this.weather === 'rain'
          );
          }

          this.updateTrafficAndPolice(dt);
          this.updatePedestrians(dt);
          this.updateConstructionAndWorkers(dt);
          this.updateGirlfriends(dt);
          this.updateEnemiesAndProjectiles(dt);
          this.updateHydrantsAndPickups(dt);
          this.updateWantedAndSpray(dt);
          this.updateMissionsAndCollectibles(dt);
          this.updateParticles(dt);
        }
      }

      if (this.bannerTimer > 0) {
        this.bannerTimer -= realDt;
        if (this.bannerTimer <= 0) {
          this.banner = null;
          this.emitHud();
        }
      }

      this.radarEmitAccum += realDt;
      if (this.radarEmitAccum >= 0.065) {
        this.radarEmitAccum = 0;
        this.renderRadar();
      }

      this.hudEmitAccum += realDt;
      if (this.hudEmitAccum >= 0.1) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    } else if (this.mode === 'title') {
      this.updateTrafficAndPolice(dt);
      this.updatePedestrians(dt);
      this.updateConstructionAndWorkers(dt);
    } else {
      this.audio.silenceContinuous();
    }

    this.updateCamera(realDt);
    this.updateRain(dt);
    // Animate roaming Animals & soaring Birds (distance-culled for FPS)
    const camActorX = this.getActorX();
    const camActorZ = this.getActorZ();
    for (const an of this.animals) {
      const farAnimal = Math.abs(an.x - camActorX) > 135 || Math.abs(an.z - camActorZ) > 135;
      if (an.visual.root.visible === farAnimal) {
        an.visual.root.visible = !farAnimal;
      }
      if (farAnimal) {
        continue;
      }
      an.phase += dt * (an.kind === 'bird' ? 11 : 4.5);
      if (an.kind === 'bird') {
        an.yaw += dt * 0.48;
        an.x = an.homeX + Math.cos(an.yaw) * 16;
        an.z = an.homeZ + Math.sin(an.yaw) * 16;
        an.visual.root.position.set(an.x, an.y + Math.sin(an.phase * 0.4) * 1.1, an.z);
        an.visual.root.rotation.y = -an.yaw;
        if (an.visual.wings) {
          const flap = Math.sin(an.phase) * 0.45;
          an.visual.wings[0].rotation.z = flap;
          an.visual.wings[1].rotation.z = -flap;
        }
      } else {
        an.x += Math.sin(an.yaw) * an.speed * dt;
        an.z += Math.cos(an.yaw) * an.speed * dt;
        if (Math.hypot(an.x - an.homeX, an.z - an.homeZ) > 12) {
          an.yaw = Math.atan2(an.homeX - an.x, an.homeZ - an.z) + (Math.random() - 0.5) * 0.6;
        }
        an.y = Math.max(-0.2, groundHeightAt(an.x, an.z));
        an.visual.root.position.set(an.x, an.y, an.z);
        an.visual.root.rotation.y = an.yaw;
        const swing = Math.sin(an.phase) * 0.35;
        an.visual.legs.forEach((leg, li) => {
          leg.rotation.x = li % 2 === 0 ? swing : -swing;
        });
      }
    }
    // Animate Inter-City Freight Train & Elevated Sky Metro when not driven by player
    if (this.trainVehicle && this.currentVehicle !== this.trainVehicle) {
      this.trainPosZ += this.trainDir * 24 * dt;
      if (this.trainPosZ > 400) {
        this.trainDir = -1;
      } else if (this.trainPosZ < -420) {
        this.trainDir = 1;
      }
      this.trainVehicle.x = 156;
      this.trainVehicle.y = railwayElevationAt(this.trainPosZ) + 0.24;
      this.trainVehicle.z = this.trainPosZ;
      const slopePitch = Math.atan2(
        railwayElevationAt(this.trainPosZ + 2) - railwayElevationAt(this.trainPosZ - 2),
        4
      );
      this.trainVehicle.pitchTilt = this.trainDir === 1 ? -slopePitch : slopePitch;
      this.trainVehicle.yaw = this.trainDir === 1 ? 0 : Math.PI;
      this.syncVehicleMesh(this.trainVehicle, dt);
    }
    if (this.metroVehicle && this.currentVehicle !== this.metroVehicle) {
      this.metroPosX += this.metroDir * 28 * dt;
      if (this.metroPosX > 458) {
        this.metroDir = -1;
      } else if (this.metroPosX < -120) {
        this.metroDir = 1;
      }
      this.metroVehicle.x = this.metroPosX;
      this.metroVehicle.y = 14.35;
      this.metroVehicle.z = -40;
      this.metroVehicle.yaw = this.metroDir === 1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      this.syncVehicleMesh(this.metroVehicle, dt);
    }
    this.justPressed.clear();

    if ((this.shadowFrameParity++ & 3) === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('mouseup', this.handleMouseUp);
    this.releaseMouseLock();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('mousedown', this.handleMouseDown);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    dom.removeEventListener('wheel', this.handleWheel);
    dom.removeEventListener('contextmenu', this.handleContextMenu);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.rainInst.geometry.dispose();
    (this.rainInst.material as THREE.Material).dispose();
    this.cashDropGeo.dispose();
    this.cashDropMat.dispose();
    this.audio.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
