'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { SanPalmaEngine } from '@/lib/game/engine';
import { DEFAULT_SAVE } from '@/lib/game/storage';
import {
  CameraMode,
  CharacterId,
  DistrictId,
  GirlfriendId,
  HudSnapshot,
  MissionId,
  RomanceAction,
  TimeOfDay,
  VehicleKind,
  WeaponId,
  WeatherMode,
} from '@/lib/game/types';
import { FeedbackModal } from './FeedbackModal';
import { GameHud } from './GameHud';
import { CheatPadModal, EndStateOverlay, MissionDrawer, PauseModal } from './GameModals';
import { QuickstartModal } from './QuickstartModal';
import { SmartphoneOverlay } from './SmartphoneOverlay';
import { TitleScreen } from './TitleScreen';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  characterId: 'marcus',
  characterName: 'Marcus',
  abilityName: 'Driving Focus',
  specialPct: 100,
  specialActive: false,
  isSwitchingCharacter: false,
  weather: 'clear',
  cash: DEFAULT_SAVE.cash,
  respect: DEFAULT_SAVE.respect,
  health: 100,
  armor: 65,
  wantedLevel: 0,
  wantedEvading: false,
  policeDispatching: false,
  bustedPct: 0,
  neverWanted: false,
  districtName: 'Grove Cul-de-Sac',
  playerX: 136,
  playerZ: 116,
  inVehicle: false,
  isHelicopter: false,
  isAirplane: false,
  isShip: false,
  isTrain: false,
  isMetro: false,
  isBike: false,
  isSwimming: false,
  isParagliding: false,
  vehicleName: '',
  vehicleHealth: 100,
  speedMph: 0,
  altitudeFt: 0,
  nitroPct: 100,
  fuelPct: 100,
  speedLimitPct: 100,
  cruiseControl: false,
  missionsMode: false,
  crashFlash: false,
  weapon: 'rifle',
  ammo: 280,
  rpgAmmo: 8,
  unlockedWeapons: ['fists', 'pistol', 'smg', 'shotgun', 'rifle', 'rpg', 'extinguisher'],
  nearVehiclePrompt: null,
  nearMissionPrompt: null,
  nearGirlfriendPrompt: null,
  activeDate: null,
  girlfriendAffinity: { ...DEFAULT_SAVE.girlfriendAffinity },
  tipsyPct: 0,
  activeMission: null,
  completedMissions: [],
  stashesFound: 0,
  totalStashes: 10,
  bestStuntMeters: 0,
  timeOfDay: 'sunset',
  cameraMode: 'medium',
  freeLookEnabled: false,
  isLookingBehind: false,
  isAiming: false,
  cameraZoomPct: 100,
  muted: false,
  musicVolume: DEFAULT_SAVE.musicVolume,
  vehicleVolume: DEFAULT_SAVE.vehicleVolume,
  radioStationId: 0,
  radioStation: 'Radio Off',
  banner: null,
};

export function SanPalmaGame() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SanPalmaEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [cheatsOpen, setCheatsOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [cameraMenuOpen, setCameraMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const feedbackPausedFromPlayRef = useRef(false);
  const [quickstartOpen, setQuickstartOpen] = useState(false);
  const quickstartPausedFromPlayRef = useRef(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new SanPalmaEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.attachRadarCanvas(hud.mode === 'playing' ? radarCanvasRef.current : null);
    }
  }, [hud.mode]);

  const anyOverlayOpen =
    phoneOpen || cameraMenuOpen || missionsOpen || cheatsOpen || feedbackOpen || quickstartOpen;
  useEffect(() => {
    engineRef.current?.setUiOverlayOpen(anyOverlayOpen);
  }, [anyOverlayOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      const isTypingInInput =
        targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT';

      if (
        e.code === 'Tab' &&
        !missionsOpen &&
        !cheatsOpen &&
        !feedbackOpen &&
        !quickstartOpen &&
        !isTypingInInput &&
        hud.mode === 'playing'
      ) {
        e.preventDefault();
        engineRef.current?.toggleWeaponBareHands();
      }
      if (
        e.code === 'KeyM' &&
        !cheatsOpen &&
        !feedbackOpen &&
        !quickstartOpen &&
        !isTypingInInput &&
        (hud.mode === 'playing' || hud.mode === 'paused')
      ) {
        e.preventDefault();
        setPhoneOpen(false);
        setCameraMenuOpen(false);
        setMissionsOpen((open) => {
          const next = !open;
          engineRef.current?.setPaused(next);
          return next;
        });
      }
      if (
        e.code === 'Backquote' &&
        !feedbackOpen &&
        !quickstartOpen &&
        !isTypingInInput &&
        (hud.mode === 'playing' || hud.mode === 'paused')
      ) {
        e.preventDefault();
        setMissionsOpen(false);
        setPhoneOpen(false);
        setCameraMenuOpen(false);
        setCheatsOpen((open) => {
          const next = !open;
          engineRef.current?.setPaused(next);
          return next;
        });
      }
      if (e.code === 'Slash' && !isTypingInInput && hud.mode === 'playing') {
        e.preventDefault();
        setCameraMenuOpen(false);
        setPhoneOpen((open) => !open);
      }
      if (
        (hud.mode === 'wasted' || hud.mode === 'busted') &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        engineRef.current?.respawnAtGrove();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.mode, missionsOpen, cheatsOpen, feedbackOpen, quickstartOpen]);

  const handleStart = useCallback(() => {
    engineRef.current?.startGame();
  }, []);

  const handleOpenMissions = useCallback(() => {
    setCheatsOpen(false);
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    setMissionsOpen(true);
    engineRef.current?.setPaused(true);
  }, []);

  const handleCloseMissions = useCallback(() => {
    setMissionsOpen(false);
    engineRef.current?.setPaused(false);
  }, []);

  const handleOpenCheats = useCallback(() => {
    setMissionsOpen(false);
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    setCheatsOpen(true);
    engineRef.current?.setPaused(true);
  }, []);

  const handleCloseCheats = useCallback(() => {
    setCheatsOpen(false);
    engineRef.current?.setPaused(false);
  }, []);

  const handleTogglePhone = useCallback(() => {
    setCameraMenuOpen(false);
    setPhoneOpen((open) => !open);
  }, []);

  const handleToggleCameraMenu = useCallback(() => {
    setCameraMenuOpen((open) => !open);
  }, []);

  const handleClosePhone = useCallback(() => {
    setPhoneOpen(false);
  }, []);

  const handleActivateCheat = useCallback((code: string) => {
    setCheatsOpen(false);
    engineRef.current?.activateCheat(code);
  }, []);

  const handleStartMission = useCallback((id: MissionId) => {
    setMissionsOpen(false);
    setPhoneOpen(false);
    engineRef.current?.startMissionById(id);
  }, []);

  const handleCancelMission = useCallback(() => {
    engineRef.current?.cancelMission(true);
  }, []);

  const handleFastTravel = useCallback((district: DistrictId) => {
    setMissionsOpen(false);
    engineRef.current?.teleportToDistrict(district);
  }, []);

  const handlePause = useCallback(() => {
    setMissionsOpen(false);
    setCheatsOpen(false);
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    engineRef.current?.setPaused(true);
  }, []);

  const handleResume = useCallback(() => {
    setMissionsOpen(false);
    setCheatsOpen(false);
    engineRef.current?.setPaused(false);
  }, []);

  const handleCycleCamera = useCallback(() => {
    engineRef.current?.cycleCameraMode();
  }, []);

  const handleSetCameraMode = useCallback((mode: CameraMode) => {
    engineRef.current?.setCameraMode(mode, true);
  }, []);

  const handleToggleFreeLook = useCallback(() => {
    engineRef.current?.toggleFreeLook();
  }, []);

  const handleSetLookBehind = useCallback((active: boolean) => {
    engineRef.current?.setHudLookBehind(active);
  }, []);

  const handleResetCamera = useCallback(() => {
    engineRef.current?.resetCameraView();
  }, []);

  const handleCycleTime = useCallback(() => {
    const order: TimeOfDay[] = ['sunset', 'noon', 'night'];
    const next = order[(order.indexOf(hud.timeOfDay) + 1) % order.length];
    engineRef.current?.setTimeOfDay(next);
  }, [hud.timeOfDay]);

  const handleSetTime = useCallback((tod: TimeOfDay) => {
    engineRef.current?.setTimeOfDay(tod);
  }, []);

  const handleSetWeather = useCallback((w: WeatherMode) => {
    engineRef.current?.setWeather(w);
  }, []);

  const handleCycleRadio = useCallback(() => {
    engineRef.current?.cycleRadio();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleSetMusicVolume = useCallback((pct: number) => {
    engineRef.current?.setMusicVolume(pct);
  }, []);

  const handleSetVehicleVolume = useCallback((pct: number) => {
    engineRef.current?.setVehicleVolume(pct);
  }, []);

  const handleSelectWeapon = useCallback((w: WeaponId) => {
    engineRef.current?.setWeapon(w);
  }, []);

  const handleSwitchCharacter = useCallback((id: CharacterId) => {
    engineRef.current?.switchCharacter(id);
  }, []);

  const handleToggleSpecial = useCallback(() => {
    engineRef.current?.toggleSpecialAbility();
  }, []);

  const handleCallMechanic = useCallback((kind: VehicleKind) => {
    engineRef.current?.callMechanic(kind);
  }, []);

  const handleBuyShopItem = useCallback((item: 'armor' | 'ammo' | 'rifle' | 'rpg') => {
    engineRef.current?.buyShopItem(item);
  }, []);

  const handleInviteGirlfriend = useCallback((id: GirlfriendId) => {
    engineRef.current?.inviteGirlfriend(id);
  }, []);

  const handleRomanceAction = useCallback((action: RomanceAction) => {
    engineRef.current?.performRomanceAction(action);
  }, []);

  const handleClaimGirlfriendPerk = useCallback((id: GirlfriendId) => {
    engineRef.current?.claimGirlfriendPerk(id);
  }, []);

  const handleEndDate = useCallback(() => {
    engineRef.current?.endDate();
  }, []);

  const handleAdjustSpeedLimit = useCallback((delta: number) => {
    engineRef.current?.adjustSpeedLimit(delta);
  }, []);

  const handleToggleCruise = useCallback(() => {
    engineRef.current?.toggleCruiseControl();
  }, []);

  const handleToggleMissionsMode = useCallback(() => {
    engineRef.current?.toggleMissionsMode();
  }, []);

  const handleOpenFeedback = useCallback(() => {
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    if (hud.mode === 'playing') {
      feedbackPausedFromPlayRef.current = true;
      engineRef.current?.setPaused(true);
    } else {
      feedbackPausedFromPlayRef.current = false;
    }
    setFeedbackOpen(true);
  }, [hud.mode]);

  const handleCloseFeedback = useCallback(() => {
    setFeedbackOpen(false);
    if (feedbackPausedFromPlayRef.current) {
      feedbackPausedFromPlayRef.current = false;
      engineRef.current?.setPaused(false);
    }
  }, []);

  const handleOpenQuickstart = useCallback(() => {
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    setFeedbackOpen(false);
    if (hud.mode === 'playing') {
      quickstartPausedFromPlayRef.current = true;
      engineRef.current?.setPaused(true);
    } else {
      quickstartPausedFromPlayRef.current = false;
    }
    setQuickstartOpen(true);
  }, [hud.mode]);

  const handleCloseQuickstart = useCallback(() => {
    setQuickstartOpen(false);
    if (quickstartPausedFromPlayRef.current) {
      quickstartPausedFromPlayRef.current = false;
      engineRef.current?.setPaused(false);
    }
  }, []);

  const handleRespawn = useCallback(() => {
    setMissionsOpen(false);
    setCheatsOpen(false);
    setPhoneOpen(false);
    setCameraMenuOpen(false);
    setFeedbackOpen(false);
    setQuickstartOpen(false);
    feedbackPausedFromPlayRef.current = false;
    quickstartPausedFromPlayRef.current = false;
    engineRef.current?.respawnAtGrove();
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#120d0a]">
      {/* Isolated WebGL Viewport Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      <AnimatePresence>
        {hud.mode === 'title' && (
          <TitleScreen
            hud={hud}
            onStart={handleStart}
            onOpenFeedback={handleOpenFeedback}
            onOpenQuickstart={handleOpenQuickstart}
          />
        )}
      </AnimatePresence>

      {hud.mode !== 'title' && (
        <GameHud
          hud={hud}
          phoneOpen={phoneOpen}
          cameraMenuOpen={cameraMenuOpen}
          radarCanvasRef={radarCanvasRef}
          onOpenMissions={handleOpenMissions}
          onOpenCheats={handleOpenCheats}
          onTogglePhone={handleTogglePhone}
          onToggleCameraMenu={handleToggleCameraMenu}
          onPause={handlePause}
          onCycleCamera={handleCycleCamera}
          onSetCameraMode={handleSetCameraMode}
          onToggleFreeLook={handleToggleFreeLook}
          onSetLookBehind={handleSetLookBehind}
          onResetCamera={handleResetCamera}
          onCycleTime={handleCycleTime}
          onCycleRadio={handleCycleRadio}
          onToggleMute={handleToggleMute}
          onSetMusicVolume={handleSetMusicVolume}
          onSetVehicleVolume={handleSetVehicleVolume}
          onCancelMission={handleCancelMission}
          onSelectWeapon={handleSelectWeapon}
          onSwitchCharacter={handleSwitchCharacter}
          onToggleSpecial={handleToggleSpecial}
          onRomanceAction={handleRomanceAction}
          onEndDate={handleEndDate}
          onAdjustSpeedLimit={handleAdjustSpeedLimit}
          onToggleCruise={handleToggleCruise}
          onToggleMissionsMode={handleToggleMissionsMode}
          onOpenFeedback={handleOpenFeedback}
          onOpenQuickstart={handleOpenQuickstart}
        />
      )}

      <AnimatePresence>
        {phoneOpen && hud.mode === 'playing' && (
          <SmartphoneOverlay
            hud={hud}
            onClose={handleClosePhone}
            onCallMechanic={handleCallMechanic}
            onBuyShopItem={handleBuyShopItem}
            onStartMission={handleStartMission}
            onSetWeather={handleSetWeather}
            onSetTime={handleSetTime}
            onInviteGirlfriend={handleInviteGirlfriend}
            onClaimGirlfriendPerk={handleClaimGirlfriendPerk}
            onFastTravel={handleFastTravel}
          />
        )}

        {missionsOpen && (
          <MissionDrawer
            hud={hud}
            onClose={handleCloseMissions}
            onStartMission={handleStartMission}
            onCancelMission={handleCancelMission}
            onFastTravel={handleFastTravel}
          />
        )}

        {cheatsOpen && (
          <CheatPadModal
            neverWanted={hud.neverWanted}
            onClose={handleCloseCheats}
            onActivateCheat={handleActivateCheat}
          />
        )}

        {hud.mode === 'paused' && !missionsOpen && !cheatsOpen && !feedbackOpen && !quickstartOpen && (
          <PauseModal
            hud={hud}
            onResume={handleResume}
            onSetTime={handleSetTime}
            onToggleMute={handleToggleMute}
            onSetMusicVolume={handleSetMusicVolume}
            onSetVehicleVolume={handleSetVehicleVolume}
            onRespawn={handleRespawn}
            onOpenMissions={handleOpenMissions}
            onOpenFeedback={handleOpenFeedback}
            onOpenQuickstart={handleOpenQuickstart}
          />
        )}

        {(hud.mode === 'wasted' || hud.mode === 'busted') && (
          <EndStateOverlay kind={hud.mode} onRespawn={handleRespawn} />
        )}

        {feedbackOpen && <FeedbackModal hud={hud} onClose={handleCloseFeedback} />}

        {quickstartOpen && (
          <QuickstartModal
            hud={hud}
            onClose={handleCloseQuickstart}
            onStartFromTitle={handleStart}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
