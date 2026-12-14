import { CameraMode, MissionId, SaveData, TimeOfDay } from './types';

const STORAGE_KEY = 'san_palma_save_v1';

const VALID_CAMERA_MODES: CameraMode[] = [
  'medium',
  'far',
  'first_person',
  'close',
  'cinematic',
  'top_down',
];

function normalizeCameraMode(raw: unknown): CameraMode {
  if (raw === 'chase') return 'medium';
  if (raw === 'hood') return 'first_person';
  if (typeof raw === 'string' && (VALID_CAMERA_MODES as string[]).includes(raw)) {
    return raw as CameraMode;
  }
  return 'medium';
}

export const DEFAULT_SAVE: SaveData = {
  cash: 1250,
  respect: 40,
  completedMissions: [],
  collectedStashes: [],
  bestStuntMeters: 0,
  timeOfDay: 'sunset',
  cameraMode: 'medium',
  freeLookEnabled: false,
  musicVolume: 90,
  vehicleVolume: 80,
  girlfriendAffinity: {
    riya: 15,
    camila: 15,
    ananya: 15,
  },
};

export function loadSaveData(): SaveData {
  if (typeof window === 'undefined') return { ...DEFAULT_SAVE, girlfriendAffinity: { ...DEFAULT_SAVE.girlfriendAffinity } };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, girlfriendAffinity: { ...DEFAULT_SAVE.girlfriendAffinity } };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const rawAff = parsed.girlfriendAffinity as Partial<Record<'riya' | 'camila' | 'ananya', unknown>> | undefined;
    return {
      cash: typeof parsed.cash === 'number' ? parsed.cash : DEFAULT_SAVE.cash,
      respect: typeof parsed.respect === 'number' ? parsed.respect : DEFAULT_SAVE.respect,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? (parsed.completedMissions as MissionId[])
        : [],
      collectedStashes: Array.isArray(parsed.collectedStashes)
        ? parsed.collectedStashes.filter((n): n is number => typeof n === 'number')
        : [],
      bestStuntMeters: typeof parsed.bestStuntMeters === 'number' ? parsed.bestStuntMeters : 0,
      timeOfDay:
        parsed.timeOfDay === 'noon' || parsed.timeOfDay === 'night' || parsed.timeOfDay === 'sunset'
          ? (parsed.timeOfDay as TimeOfDay)
          : 'sunset',
      cameraMode: normalizeCameraMode(parsed.cameraMode),
      freeLookEnabled: Boolean(parsed.freeLookEnabled),
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.musicVolume)))
          : DEFAULT_SAVE.musicVolume,
      vehicleVolume:
        typeof parsed.vehicleVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.vehicleVolume)))
          : DEFAULT_SAVE.vehicleVolume,
      girlfriendAffinity: {
        riya: typeof rawAff?.riya === 'number' ? rawAff.riya : DEFAULT_SAVE.girlfriendAffinity.riya,
        camila: typeof rawAff?.camila === 'number' ? rawAff.camila : DEFAULT_SAVE.girlfriendAffinity.camila,
        ananya: typeof rawAff?.ananya === 'number' ? rawAff.ananya : DEFAULT_SAVE.girlfriendAffinity.ananya,
      },
    };
  } catch {
    return { ...DEFAULT_SAVE, girlfriendAffinity: { ...DEFAULT_SAVE.girlfriendAffinity } };
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}
