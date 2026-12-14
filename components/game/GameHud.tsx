'use client';

import { RefObject, useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownToDot,
  BookOpen,
  Camera,
  Car,
  ChevronDown,
  CloudRain,
  Eye,
  Film,
  Focus,
  Gift,
  Heart,
  Lock,
  Map,
  Maximize2,
  MessageCircle,
  MessageSquarePlus,
  Moon,
  Music,
  Pause,
  Radio,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Sunset,
  Target,
  Terminal,
  Unlock,
  Video,
  Volume2,
  VolumeX,
  Wine,
  X,
  Zap,
} from 'lucide-react';
import { PROTAGONISTS } from '@/lib/game/models';
import { ShareButton } from './ShareButton';
import {
  CameraMode,
  CharacterId,
  HudSnapshot,
  RomanceAction,
  TimeOfDay,
  WeaponId,
} from '@/lib/game/types';

interface GameHudProps {
  hud: HudSnapshot;
  phoneOpen: boolean;
  cameraMenuOpen: boolean;
  radarCanvasRef: RefObject<HTMLCanvasElement | null>;
  onOpenMissions: () => void;
  onOpenCheats: () => void;
  onTogglePhone: () => void;
  onToggleCameraMenu: () => void;
  onPause: () => void;
  onCycleCamera: () => void;
  onSetCameraMode: (mode: CameraMode) => void;
  onToggleFreeLook: () => void;
  onSetLookBehind: (active: boolean) => void;
  onResetCamera: () => void;
  onCycleTime: () => void;
  onCycleRadio: () => void;
  onToggleMute: () => void;
  onSetMusicVolume: (pct: number) => void;
  onSetVehicleVolume: (pct: number) => void;
  onCancelMission: () => void;
  onSelectWeapon: (w: WeaponId) => void;
  onSwitchCharacter: (id: CharacterId) => void;
  onToggleSpecial: () => void;
  onRomanceAction: (action: RomanceAction) => void;
  onEndDate: () => void;
  onAdjustSpeedLimit: (delta: number) => void;
  onToggleCruise: () => void;
  onToggleMissionsMode: () => void;
  onOpenFeedback: () => void;
  onOpenQuickstart: () => void;
}

function WantedStar({ filled, evading }: { filled: boolean; evading: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 transition-opacity duration-200 ${
        filled ? (evading ? 'opacity-65' : 'opacity-100') : 'opacity-25'
      }`}
      aria-hidden="true"
    >
      <path
        d="M12 2.4l2.88 5.84 6.45.94-4.66 4.55 1.1 6.42L12 17.12 6.23 20.15l1.1-6.42-4.66-4.55 6.45-.94L12 2.4z"
        fill={filled ? '#f59e0b' : '#1c1917'}
        stroke={filled ? '#fef3c7' : '#78716c'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TimeIcon({ tod }: { tod: TimeOfDay }) {
  if (tod === 'noon') return <Sun className="h-3.5 w-3.5" />;
  if (tod === 'night') return <Moon className="h-3.5 w-3.5" />;
  return <Sunset className="h-3.5 w-3.5" />;
}

const WEAPON_OPTIONS: { id: WeaponId; key: string; label: string }[] = [
  { id: 'fists', key: '1', label: 'Fists' },
  { id: 'pistol', key: '2', label: '9mm' },
  { id: 'smg', key: '3', label: 'SMG' },
  { id: 'shotgun', key: '4', label: 'Shot' },
  { id: 'rifle', key: '5', label: 'Rifle' },
  { id: 'rpg', key: '6', label: 'RPG' },
  { id: 'extinguisher', key: '7', label: 'CO2' },
];

const CHAR_ORDER: CharacterId[] = ['marcus', 'dante', 'vince', 'lucia', 'elena'];

const CHAR_PORTRAITS: Record<CharacterId, string> = {
  marcus: '/images/char-marcus.jpg',
  dante: '/images/char-dante.jpg',
  vince: '/images/char-vince.jpg',
  lucia: '/images/char-lucia.jpg',
  elena: '/images/char-elena.jpg',
};

const CAMERA_PRESETS: {
  id: CameraMode;
  label: string;
  shortLabel: string;
  desc: string;
}[] = [
  { id: 'medium', label: 'Medium Chase', shortLabel: 'Medium', desc: 'Balanced 3rd-person' },
  { id: 'far', label: 'Far Chase', shortLabel: 'Far', desc: 'Wide tactical view' },
  { id: 'first_person', label: 'First-Person', shortLabel: '1st Person', desc: 'Eye-level & cockpit' },
  { id: 'close', label: 'Close Chase', shortLabel: 'Close', desc: 'Tight over-shoulder' },
  { id: 'cinematic', label: 'Cinematic', shortLabel: 'Cinematic', desc: 'Dynamic film cuts' },
  { id: 'top_down', label: 'Top-Down', shortLabel: 'Top-Down', desc: 'Classic bird’s-eye' },
];

function CameraModeIcon({ mode, className }: { mode: CameraMode; className?: string }) {
  const cls = className ?? 'h-3.5 w-3.5';
  if (mode === 'first_person') return <Eye className={cls} />;
  if (mode === 'close') return <Focus className={cls} />;
  if (mode === 'far') return <Maximize2 className={cls} />;
  if (mode === 'cinematic') return <Film className={cls} />;
  if (mode === 'top_down') return <ArrowDownToDot className={cls} />;
  return <Video className={cls} />;
}

export function GameHud({
  hud,
  phoneOpen,
  cameraMenuOpen,
  radarCanvasRef,
  onOpenMissions,
  onOpenCheats,
  onTogglePhone,
  onToggleCameraMenu,
  onPause,
  onCycleCamera,
  onSetCameraMode,
  onToggleFreeLook,
  onSetLookBehind,
  onResetCamera,
  onCycleTime,
  onCycleRadio,
  onToggleMute,
  onSetMusicVolume,
  onSetVehicleVolume,
  onCancelMission,
  onSelectWeapon,
  onSwitchCharacter,
  onToggleSpecial,
  onRomanceAction,
  onEndDate,
  onAdjustSpeedLimit,
  onToggleCruise,
  onToggleMissionsMode,
  onOpenFeedback,
  onOpenQuickstart,
}: GameHudProps) {
  const formattedCash = `$${String(Math.max(0, Math.floor(hud.cash))).padStart(7, '0')}`;
  const timeLabel = hud.timeOfDay === 'sunset' ? 'Sunset' : hud.timeOfDay === 'noon' ? 'Noon' : 'Night';
  const activeCameraPreset =
    CAMERA_PRESETS.find((c) => c.id === hud.cameraMode) ?? CAMERA_PRESETS[0];
  const cameraLabel = activeCameraPreset.shortLabel;
  const shortRadio =
    hud.radioStationId === 0
      ? 'Radio'
      : hud.radioStationId === 1
        ? 'Radio Suvan'
        : hud.radioStationId === 2
          ? 'Bounce FM'
          : hud.radioStationId === 3
            ? 'K-Desert'
            : hud.radioStationId === 4
              ? 'Suvan Nights'
              : hud.radioStationId === 5
                ? 'Club Suvan'
                : 'Sunset Lo-Fi';

  const relationshipStage = (aff: number) =>
    aff >= 85 ? 'Soulmate' : aff >= 50 ? 'Dating' : aff >= 25 ? 'Crush' : 'Acquaintance';

  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [dismissedDateKey, setDismissedDateKey] = useState<string | null>(null);
  const activeDateKey = hud.activeDate ? hud.activeDate.girlfriendId : null;
  const datePanelOpen = activeDateKey !== null && dismissedDateKey !== activeDateKey;

  useEffect(() => {
    if (!activeDateKey || hud.mode !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'KeyB') {
        setDismissedDateKey((prev) => (prev === activeDateKey ? null : activeDateKey));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDateKey, hud.mode]);

  const handleRomanceOption = (action: RomanceAction) => {
    onRomanceAction(action);
    if (activeDateKey) setDismissedDateKey(activeDateKey);
  };

  const handleEndDate = () => {
    setDismissedDateKey(null);
    onEndDate();
  };

  const showCrosshair =
    hud.mode === 'playing' && !hud.isHelicopter && (hud.isAiming || hud.inVehicle || hud.weapon !== 'fists');

  const specialRingColor =
    hud.characterId === 'vince' || hud.characterId === 'lucia' || hud.characterId === 'elena'
      ? 'shadow-[inset_0_0_95px_rgba(225,29,72,0.48)] border-rose-500/60'
      : hud.characterId === 'dante'
        ? 'shadow-[inset_0_0_95px_rgba(56,189,248,0.45)] border-sky-400/60'
        : 'shadow-[inset_0_0_95px_rgba(245,158,11,0.45)] border-amber-400/60';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
      {/* Subtle Widescreen Letterbox Trim in Cinematic Mode */}
      <AnimatePresence>
        {hud.cameraMode === 'cinematic' && hud.mode === 'playing' && (
          <>
            <motion.div
              key="letterbox-top"
              initial={{ y: -44, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -44, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-9 sm:h-11 bg-black/92"
              aria-hidden="true"
            />
            <motion.div
              key="letterbox-bottom"
              initial={{ y: 44, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 44, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-9 sm:h-11 bg-black/92"
              aria-hidden="true"
            />
          </>
        )}
      </AnimatePresence>

      {/* Rearview Mirror Active Indicator */}
      <AnimatePresence>
        {hud.isLookingBehind && hud.mode === 'playing' && (
          <motion.div
            key="rearview-badge"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none fixed left-1/2 top-16 -translate-x-1/2 rounded border border-amber-400/75 bg-[#14100d]/95 px-3 py-1 font-display text-xs font-bold tracking-widest text-amber-300 uppercase shadow-lg"
          >
            Rearview
          </motion.div>
        )}
      </AnimatePresence>

      {/* GTA V Special Ability Slow-Mo / Red Mist Edge Vignette */}
      {hud.specialActive && (
        <div
          className={`pointer-events-none fixed inset-0 border-4 transition-opacity duration-200 ${specialRingColor}`}
          aria-hidden="true"
        />
      )}

      {/* Cinematic Vehicle Crash Impact Flash */}
      <AnimatePresence>
        {hud.crashFlash && hud.mode === 'playing' && (
          <motion.div
            key="crash-impact-vignette"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none fixed inset-0 z-10 border-[10px] border-rose-500/80 shadow-[inset_0_0_160px_rgba(239,68,68,0.68)]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Subtle Warm Tipsy Glow after Sunset Cocktails */}
      {hud.tipsyPct > 0 && hud.mode === 'playing' && (
        <div
          className="pointer-events-none fixed inset-0 shadow-[inset_0_0_110px_rgba(245,158,11,0.34)] transition-opacity duration-300"
          style={{ opacity: Math.min(1, hud.tipsyPct / 45) }}
          aria-hidden="true"
        />
      )}

      {/* Subtle On-Foot / ADS Gun Aiming Reticle */}
      {showCrosshair && !hud.isSwitchingCharacter && (
        <div
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-100"
          aria-hidden="true"
        >
          <div className={`relative transition-all duration-100 ${hud.isAiming ? 'h-5 w-5 scale-105' : 'h-7 w-7'}`}>
            <span
              className={`absolute left-1/2 top-0 w-[2px] -translate-x-1/2 shadow-[0_0_2px_#000] ${
                hud.isAiming ? 'h-1.5 bg-amber-300' : 'h-2 bg-stone-100/90'
              }`}
            />
            <span
              className={`absolute left-1/2 bottom-0 w-[2px] -translate-x-1/2 shadow-[0_0_2px_#000] ${
                hud.isAiming ? 'h-1.5 bg-amber-300' : 'h-2 bg-stone-100/90'
              }`}
            />
            <span
              className={`absolute top-1/2 left-0 h-[2px] -translate-y-1/2 shadow-[0_0_2px_#000] ${
                hud.isAiming ? 'w-1.5 bg-amber-300' : 'w-2 bg-stone-100/90'
              }`}
            />
            <span
              className={`absolute top-1/2 right-0 h-[2px] -translate-y-1/2 shadow-[0_0_2px_#000] ${
                hud.isAiming ? 'w-1.5 bg-amber-300' : 'w-2 bg-stone-100/90'
              }`}
            />
            <span
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                hud.isAiming ? 'h-1.5 w-1.5 bg-rose-500 shadow-[0_0_6px_#f43f5e]' : 'h-1 w-1 bg-amber-400'
              }`}
            />
          </div>
        </div>
      )}

      {/* TOP BAR ROW */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left Compact Utility Strip */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePhone}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              phoneOpen
                ? 'bg-sky-500 border-sky-300 text-stone-950'
                : 'bg-[#14100d]/88 border-sky-600/75 text-sky-300 hover:bg-[#1f1914]'
            }`}
            title="Open SuvanPhone (/)"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>SuvanPhone</span>
          </button>

          <button
            type="button"
            onClick={onOpenMissions}
            className="inline-flex items-center gap-1.5 rounded bg-[#14100d]/88 border border-stone-700/80 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Missions & Tactical Map (M)"
          >
            <Map className="h-3.5 w-3.5" />
            <span>Map &amp; Missions</span>
          </button>

          <button
            type="button"
            onClick={onToggleMissionsMode}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              hud.missionsMode
                ? 'bg-amber-500 border-amber-300 text-stone-950'
                : 'bg-[#14100d]/88 border-stone-700/80 text-stone-300 hover:bg-[#1f1914]'
            }`}
            title="Show/Hide City Mission Beacons (Free Roam vs Missions Mode)"
          >
            <Target className="h-3.5 w-3.5" />
            <span>{hud.missionsMode ? 'Missions: ON' : 'Missions: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCheats}
            className="inline-flex items-center gap-1.5 rounded bg-[#14100d]/88 border border-emerald-700/75 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Open Cheat Codes Pad (`)"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Cheats</span>
          </button>

          {/* Live Non-Blocking Camera Angles Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={onToggleCameraMenu}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                cameraMenuOpen
                  ? 'bg-amber-500 border-amber-300 text-stone-950 font-semibold'
                  : hud.freeLookEnabled
                    ? 'bg-[#14100d]/92 border-amber-500/75 text-amber-300 hover:bg-[#1f1914]'
                    : 'bg-[#14100d]/88 border-stone-700/80 text-stone-200 hover:bg-[#1f1914]'
              }`}
              title="Camera Angles & Helpers (Press C to cycle)"
              aria-expanded={cameraMenuOpen}
            >
              <Camera className="h-3.5 w-3.5 shrink-0" />
              <span>{cameraLabel}</span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
                  cameraMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {cameraMenuOpen && (
                <motion.div
                  key="camera-picker-popover"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 top-full mt-1.5 z-30 w-[274px] rounded-md border border-stone-700/90 bg-[#14100d]/95 p-2.5 text-stone-100 shadow-2xl space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2">
                    <div>
                      <div className="font-display text-sm font-bold tracking-wider text-amber-400 uppercase">
                        Camera Angles
                      </div>
                      <div className="text-[10px] text-stone-400 font-mono tabular-nums">
                        Zoom {hud.cameraZoomPct}% · Drag orbit · Scroll zoom
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onCycleCamera}
                      className="rounded border border-stone-700 bg-stone-900 px-2 py-1 text-[10px] font-semibold text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      title="Cycle Next Preset (C)"
                    >
                      Cycle (C)
                    </button>
                  </div>

                  {/* 6-Preset GTA V Camera Grid */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {CAMERA_PRESETS.map((preset) => {
                      const active = hud.cameraMode === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onSetCameraMode(preset.id)}
                          className={`flex flex-col items-start gap-0.5 rounded border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-500 border-amber-300 text-stone-950'
                              : 'bg-stone-900/90 border-stone-800 text-stone-200 hover:border-stone-600 hover:bg-stone-800'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap">
                            <CameraModeIcon mode={preset.id} className="h-3.5 w-3.5 shrink-0" />
                            <span>{preset.shortLabel}</span>
                          </span>
                          <span
                            className={`text-[10px] leading-tight truncate w-full ${
                              active ? 'text-stone-900 font-medium' : 'text-stone-400'
                            }`}
                          >
                            {preset.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Driving & Roaming Helpers: Free-Look, Hold Rearview, Reset */}
                  <div className="grid grid-cols-3 gap-1.5 border-t border-stone-800 pt-2">
                    <button
                      type="button"
                      onClick={onToggleFreeLook}
                      className={`inline-flex items-center justify-center gap-1 rounded border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        hud.freeLookEnabled
                          ? 'bg-emerald-500 border-emerald-300 text-stone-950'
                          : 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                      }`}
                      title="Keep custom orbit angle while driving ([)"
                    >
                      {hud.freeLookEnabled ? (
                        <Unlock className="h-3 w-3 shrink-0" />
                      ) : (
                        <Lock className="h-3 w-3 shrink-0" />
                      )}
                      <span>Free [</span>
                    </button>

                    <button
                      type="button"
                      onPointerDown={() => onSetLookBehind(true)}
                      onPointerUp={() => onSetLookBehind(false)}
                      onPointerLeave={() => onSetLookBehind(false)}
                      onPointerCancel={() => onSetLookBehind(false)}
                      className={`inline-flex items-center justify-center gap-1 rounded border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap select-none ${
                        hud.isLookingBehind
                          ? 'bg-amber-500 border-amber-300 text-stone-950'
                          : 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                      }`}
                      title="Hold to look behind (Right-Click or Alt)"
                    >
                      <Eye className="h-3 w-3 shrink-0" />
                      <span>Rear</span>
                    </button>

                    <button
                      type="button"
                      onClick={onResetCamera}
                      className="inline-flex items-center justify-center gap-1 rounded border border-stone-700 bg-stone-900 px-2 py-1.5 text-[11px] font-semibold text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
                      title="Reset zoom and recenter behind player"
                    >
                      <RotateCcw className="h-3 w-3 shrink-0" />
                      <span>Reset</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onCycleTime}
            className="inline-flex items-center gap-1.5 rounded bg-[#14100d]/88 border border-stone-700/80 px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Change Time of Day"
          >
            {hud.weather === 'rain' ? (
              <CloudRain className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <TimeIcon tod={hud.timeOfDay} />
            )}
            <span>{timeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onCycleRadio}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              hud.radioStationId !== 0
                ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-300'
                : 'bg-[#14100d]/88 border-stone-700/80 text-stone-300 hover:bg-[#1f1914]'
            }`}
            title="Cycle Radio Station (R)"
          >
            <Radio className="h-3.5 w-3.5" />
            <span>{shortRadio}</span>
          </button>

          {/* Sound Mixer Dropdown (Music & Vehicle Sound Sliders + Mute) */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAudioMenuOpen((open) => !open)}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                audioMenuOpen
                  ? 'bg-amber-500 border-amber-400 text-stone-950'
                  : hud.muted
                    ? 'bg-rose-950/85 border-rose-500/70 text-rose-300'
                    : 'bg-[#14100d]/88 border-stone-700/80 text-stone-200 hover:bg-[#1f1914]'
              }`}
              aria-label="Audio mixer"
              title="Adjust Music & Vehicle Sound"
            >
              {hud.muted ? (
                <VolumeX className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">Sound</span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 transition-transform ${audioMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {audioMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="pointer-events-auto absolute left-0 top-full z-40 mt-2 w-64 rounded-md border border-stone-700/90 bg-[#14100d]/96 p-3 shadow-2xl space-y-3 text-stone-100"
                >
                  <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                    <span className="font-display text-xs font-bold tracking-wider uppercase text-amber-400">
                      Sound Mixer
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMute}
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                        hud.muted
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white'
                      }`}
                    >
                      {hud.muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                      <span>{hud.muted ? 'Muted' : 'Mute All'}</span>
                    </button>
                  </div>

                  {/* Music / Radio Volume Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <Music className="h-3.5 w-3.5 shrink-0" />
                        <span>Music (Radio)</span>
                      </span>
                      <span className="font-mono tabular-nums text-stone-300">
                        {hud.muted ? '0%' : `${hud.musicVolume}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={hud.musicVolume}
                      onChange={(e) => onSetMusicVolume(Number(e.target.value))}
                      aria-label="Music volume"
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-800 accent-emerald-400"
                    />
                  </div>

                  {/* Vehicle Sound Volume Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-amber-300">
                        <Car className="h-3.5 w-3.5 shrink-0" />
                        <span>Vehicle Sound</span>
                      </span>
                      <span className="font-mono tabular-nums text-stone-300">
                        {hud.muted ? '0%' : `${hud.vehicleVolume}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={hud.vehicleVolume}
                      onChange={(e) => onSetVehicleVolume(Number(e.target.value))}
                      aria-label="Vehicle sound volume"
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-800 accent-amber-400"
                    />
                    <div className="text-[10px] text-stone-400">
                      Engine, exhaust, chopper rotor, tires &amp; horn
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onOpenQuickstart}
            className="inline-flex items-center gap-1.5 rounded bg-[#14100d]/88 border border-emerald-600/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Open 30-second Quickstart Guide"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          <ShareButton label="Share" className="px-2.5 py-1.5 text-xs font-semibold" />

          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex items-center gap-1.5 rounded bg-[#14100d]/88 border border-sky-600/70 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Send feedback or report a bug"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Feedback</span>
          </button>

          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center justify-center rounded bg-[#14100d]/88 border border-stone-700/80 p-1.5 text-stone-200 hover:bg-[#1f1914] transition-colors cursor-pointer shrink-0"
            aria-label="Pause game"
            title="Pause (Esc)"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>

        {/* Top-Center Active Mission Tracker */}
        {hud.activeMission && (
          <div className="pointer-events-auto hidden md:flex items-center gap-3 rounded bg-[#14100d]/92 border border-amber-500/55 px-4 py-2 text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-display text-sm font-bold tracking-wide text-amber-400 uppercase">
                <span>{hud.activeMission.title}</span>
                <span className="text-stone-400 font-mono text-xs tabular-nums">
                  {hud.activeMission.stepIndex + 1}/{hud.activeMission.totalSteps}
                </span>
                {hud.activeMission.timeRemaining !== null && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      hud.activeMission.timeRemaining < 15 ? 'text-rose-400' : 'text-stone-200'
                    }`}
                  >
                    · {Math.ceil(hud.activeMission.timeRemaining)}s
                  </span>
                )}
              </div>
              <div className="text-stone-200 font-medium">{hud.activeMission.objective}</div>
            </div>
            <button
              type="button"
              onClick={onCancelMission}
              className="rounded p-1 text-stone-400 hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
              title="Cancel mission"
              aria-label="Cancel mission"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Top-Right Cash, Wanted Stars & District */}
        <div className="flex flex-col items-end gap-1 text-right">
          <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-emerald-400 tabular-nums drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
            {formattedCash}
          </div>

          <div
            className="flex items-center gap-1"
            aria-label={`Wanted level ${hud.wantedLevel} of 5`}
          >
            {hud.neverWanted ? (
              <span className="mr-1.5 text-xs font-semibold tracking-wide text-emerald-300 uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                Never Wanted
              </span>
            ) : (
              hud.wantedLevel > 0 && (
                <span className="mr-1.5 text-xs font-semibold tracking-wide text-amber-300 uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  {hud.policeDispatching
                    ? 'Dispatched'
                    : hud.wantedEvading
                      ? 'Evading'
                      : 'Wanted'}
                </span>
              )
            )}
            {[1, 2, 3, 4, 5].map((star) => (
              <WantedStar
                key={star}
                filled={star <= hud.wantedLevel}
                evading={hud.wantedEvading}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-stone-200 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
            <span className="font-semibold text-white">{hud.characterName}</span>
            <span aria-hidden="true">·</span>
            <span>{hud.districtName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-amber-300">Respect {hud.respect}</span>
          </div>
        </div>
      </div>

      {/* CENTER CINEMATIC BANNER */}
      <div className="flex flex-col items-center justify-center">
        <AnimatePresence>
          {hud.banner && (
            <motion.div
              key={hud.banner.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="text-center px-6 py-3"
            >
              <div
                className={`font-display text-4xl sm:text-5xl font-extrabold tracking-wider uppercase drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] ${
                  hud.banner.kind === 'mission_passed' || hud.banner.kind === 'stunt'
                    ? 'text-amber-400'
                    : hud.banner.kind === 'mission_failed'
                      ? 'text-rose-500'
                      : hud.banner.kind === 'romance'
                        ? 'text-rose-400'
                        : hud.banner.kind === 'spray'
                          ? 'text-teal-300'
                          : hud.banner.kind === 'cheat'
                            ? 'text-emerald-400'
                            : 'text-stone-100'
                }`}
              >
                {hud.banner.title}
              </div>
              {hud.banner.subtitle && (
                <div className="mt-1 text-sm sm:text-base font-semibold text-stone-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  {hud.banner.subtitle}
                </div>
              )}
              {(hud.banner.rewardCash || hud.banner.rewardRespect) && (
                <div className="mt-1.5 flex items-center justify-center gap-3 font-mono text-base font-bold tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  {hud.banner.rewardCash && (
                    <span className="text-emerald-400">
                      +${hud.banner.rewardCash.toLocaleString()}
                    </span>
                  )}
                  {hud.banner.rewardRespect && (
                    <span className="text-amber-300">+{hud.banner.rewardRespect} Respect</span>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM ROW: GTA V Rectangular Radar (Left) | Context Prompts (Center) | Switcher + Vehicle/Gear (Right) */}
      <div className="flex items-end justify-between gap-4">
        {/* Bottom-Left GTA V Rectangular Minimap + Segmented Health / Armor / Special Bars */}
        <div className="flex flex-col items-start gap-1.5">
          <div className="w-[270px] sm:w-[360px] rounded-sm border-[2.5px] border-stone-900 bg-[#141714] shadow-[0_6px_20px_rgba(0,0,0,0.82)] overflow-hidden">
            <canvas
              ref={radarCanvasRef}
              width={360}
              height={216}
              className="block h-[162px] sm:h-[216px] w-full"
            />

            {/* Character Health, Armor & Special Ability Readout + Bars */}
            <div className="bg-stone-950/95 px-2 py-1.5 space-y-1 border-t border-stone-800">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                <span className="text-emerald-400">
                  {hud.characterName} HP{' '}
                  <span className="font-mono tabular-nums text-stone-100">
                    {Math.round(hud.health)}%
                  </span>
                </span>
                <span className="text-sky-400">
                  Armor{' '}
                  <span className="font-mono tabular-nums text-stone-100">
                    {Math.round(hud.armor)}%
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-12 gap-[2px]">
                <div className="col-span-6 h-2.5 overflow-hidden rounded-xs bg-stone-800" title={`Health ${hud.health}%`}>
                  <div
                    className={`h-full transition-[width] duration-150 ${
                      hud.health > 50 ? 'bg-emerald-500' : hud.health > 25 ? 'bg-amber-400' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.health))}%` }}
                  />
                </div>
                <div className="col-span-3 h-2.5 overflow-hidden rounded-xs bg-stone-800" title={`Armor ${hud.armor}%`}>
                  <div
                    className="h-full bg-sky-400 transition-[width] duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, hud.armor))}%` }}
                  />
                </div>
                <div
                  className="col-span-3 h-2.5 overflow-hidden rounded-xs bg-stone-800"
                  title={`${hud.abilityName} ${hud.specialPct}% (Press Q)`}
                >
                  <div
                    className={`h-full transition-[width] duration-150 ${
                      hud.specialActive ? 'bg-amber-300' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.specialPct))}%` }}
                  />
                </div>
              </div>
              {hud.inVehicle && (
                <div className="pt-0.5 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                    <span className="text-amber-300 truncate max-w-[190px]">{hud.vehicleName} HP</span>
                    <span className="font-mono tabular-nums text-stone-100">{hud.vehicleHealth}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-xs bg-stone-800" title={`Vehicle Health ${hud.vehicleHealth}%`}>
                    <div
                      className={`h-full transition-[width] duration-150 ${
                        hud.vehicleHealth > 60
                          ? 'bg-emerald-400'
                          : hud.vehicleHealth > 30
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, hud.vehicleHealth))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clickable Special Ability Trigger + Optional Vehicle Health Readout */}
          <div className="pointer-events-auto flex items-center gap-1.5 w-[270px] sm:w-[360px]">
            <button
              type="button"
              onClick={onToggleSpecial}
              className={`flex-1 inline-flex items-center justify-between rounded border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                hud.specialActive
                  ? 'bg-amber-500 border-amber-300 text-stone-950'
                  : 'bg-[#14100d]/88 border-stone-800 text-amber-300 hover:border-amber-500/60'
              }`}
              title={`Toggle ${hud.abilityName} (Q)`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <Zap className="h-3 w-3 shrink-0" />
                <span className="truncate">{hud.abilityName}</span>
              </span>
              <span className="font-mono text-[10px] tabular-nums ml-1">Q · {hud.specialPct}%</span>
            </button>

            {hud.inVehicle && (
              <div
                className="rounded bg-[#14100d]/88 border border-stone-800 px-2 py-1 text-[10px] font-mono tabular-nums text-sky-300 shrink-0"
                title="Vehicle Integrity"
              >
                {hud.vehicleHealth}%
              </div>
            )}
          </div>
        </div>

        {/* Bottom-Center Context Prompts & Live Busted Escape Meter */}
        <div className="flex flex-col items-center gap-1.5 pb-1">
          <AnimatePresence>
            {hud.bustedPct > 0 && hud.mode === 'playing' && (
              <motion.div
                key="busted-meter"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.14 }}
                className="w-[248px] rounded border border-rose-500/80 bg-[#14100d]/95 px-3 py-2 shadow-xl space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-bold tracking-wider uppercase">
                  <span className="text-rose-400">LSPD Arresting · Escape!</span>
                  <span className="font-mono tabular-nums text-amber-300">{hud.bustedPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-sm bg-stone-800">
                  <div
                    className="h-full bg-rose-500 transition-[width] duration-75"
                    style={{ width: `${hud.bustedPct}%` }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {hud.activeMission && (
            <div className="md:hidden rounded bg-[#14100d]/92 border border-amber-500/50 px-3 py-1.5 text-center text-xs text-stone-100">
              <span className="font-semibold text-amber-400">{hud.activeMission.title}:</span>{' '}
              {hud.activeMission.objective}
            </div>
          )}

          {/* Interactive Active Date & Romance HUD Panel (auto-hides after choosing an option) */}
          <AnimatePresence mode="wait">
            {hud.activeDate && hud.mode === 'playing' && datePanelOpen && (
              <motion.div
                key="active-date-panel"
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-auto w-[332px] max-w-[92vw] rounded-md border border-rose-500/75 bg-[#190f13]/94 p-3 text-stone-100 shadow-2xl space-y-2"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-rose-400 shrink-0 bg-stone-900">
                      <Image
                        src={hud.activeDate.portrait}
                        alt={hud.activeDate.name}
                        fill
                        sizes="44px"
                        className="object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-base font-bold tracking-wide text-rose-300 uppercase truncate">
                          {hud.activeDate.name}
                        </span>
                        <span className="rounded bg-rose-500/20 border border-rose-400/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-200 uppercase">
                          {relationshipStage(hud.activeDate.affinity)}
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-300 truncate">
                        {hud.activeDate.atScenicSpot
                          ? `At ${hud.activeDate.dateSpotName}!`
                          : `Pink Beacon: ${hud.activeDate.dateSpotName}`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleEndDate}
                    className="rounded p-1 text-stone-400 hover:bg-rose-950 hover:text-rose-200 transition-colors cursor-pointer shrink-0"
                    title="End Date"
                    aria-label="End Date"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Love Affinity Progress */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-rose-300 inline-flex items-center gap-1">
                      <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />
                      Love Affinity
                    </span>
                    <span className="font-mono tabular-nums text-rose-200">
                      {hud.activeDate.affinity}% · Vibe {hud.activeDate.funPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-[width] duration-200"
                      style={{ width: `${hud.activeDate.affinity}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] italic text-rose-100/90 leading-snug">
                  &ldquo;{hud.activeDate.dialogueLine}&rdquo;
                </p>

                {/* Interactive Romance Actions */}
                <div className="grid grid-cols-6 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleRomanceOption('talk')}
                    className="col-span-2 flex items-center justify-center gap-1 rounded border border-sky-500/45 bg-sky-950/60 py-1.5 px-1.5 text-[10px] font-bold text-sky-200 hover:bg-sky-900/70 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                    <span>Talk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRomanceOption('flirt')}
                    className="col-span-2 flex items-center justify-center gap-1 rounded border border-rose-500/45 bg-rose-950/60 py-1.5 px-1.5 text-[10px] font-bold text-rose-200 hover:bg-rose-900/70 transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-rose-300 shrink-0" />
                    <span>Flirt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRomanceOption('dance')}
                    className="col-span-2 flex items-center justify-center gap-1 rounded border border-fuchsia-500/45 bg-fuchsia-950/55 py-1.5 px-1.5 text-[10px] font-bold text-fuchsia-200 hover:bg-fuchsia-900/65 transition-colors cursor-pointer"
                  >
                    <Music className="h-3.5 w-3.5 text-fuchsia-300 shrink-0" />
                    <span>Dance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRomanceOption('drinks')}
                    className="col-span-3 flex items-center justify-center gap-1 rounded border border-amber-500/55 bg-amber-950/60 py-1.5 px-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-900/70 transition-colors cursor-pointer"
                  >
                    <Wine className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>Drinks $150</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRomanceOption('roses')}
                    className="col-span-3 flex items-center justify-center gap-1 rounded border border-rose-500/45 bg-rose-950/45 py-1.5 px-1.5 text-[10px] font-bold text-rose-200 hover:bg-rose-900/60 transition-colors cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5 text-rose-300 shrink-0" />
                    <span>Roses $250</span>
                  </button>
                </div>
              </motion.div>
            )}

            {hud.activeDate && hud.mode === 'playing' && !datePanelOpen && (
              <motion.div
                key="active-date-mini"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.14 }}
                className="pointer-events-auto flex items-center gap-1.5 rounded-md border border-rose-500/65 bg-[#190f13]/90 px-2.5 py-1.5 text-stone-100 shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => setDismissedDateKey(null)}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-rose-200 hover:text-white transition-colors cursor-pointer"
                  title="Open Romance Menu (B)"
                >
                  <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400 shrink-0" />
                  <span>{hud.activeDate.name.split(' ')[0]}</span>
                  <span className="text-[10px] font-semibold text-rose-300/85">
                    · Romance Menu (B)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleEndDate}
                  className="rounded p-0.5 text-stone-400 hover:bg-rose-950 hover:text-rose-200 transition-colors cursor-pointer"
                  title="End Date"
                  aria-label="End Date"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {(hud.nearGirlfriendPrompt || hud.nearVehiclePrompt || hud.nearMissionPrompt) && (
            <div
              className={`rounded bg-[#14100d]/92 border px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide ${
                hud.nearGirlfriendPrompt
                  ? 'border-rose-500/80 text-rose-200'
                  : 'border-stone-700 text-stone-100'
              }`}
            >
              {hud.nearGirlfriendPrompt || hud.nearVehiclePrompt || hud.nearMissionPrompt}
            </div>
          )}

          {hud.radioStationId !== 0 && hud.inVehicle && (
            <div className="text-xs font-medium text-emerald-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {hud.radioStation}
            </div>
          )}
        </div>

        {/* Bottom-Right GTA V Protagonist Switcher Triad + Vehicle / 6-Weapon Gear Cluster */}
        {!phoneOpen && (
          <div className="flex flex-col items-end gap-2 text-right">
            {/* GTA V 3-Protagonist Portrait Switcher Triad */}
            <div className="pointer-events-auto flex items-center gap-2 rounded-md bg-[#14100d]/92 border border-stone-800 px-2.5 py-2 shadow-xl">
              <span className="text-[10px] font-semibold text-stone-400 uppercase pr-0.5 whitespace-nowrap">
                Crew (V)
              </span>
              {CHAR_ORDER.map((cid) => {
                const prof = PROTAGONISTS[cid];
                const active = hud.characterId === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    disabled={hud.isSwitchingCharacter}
                    onClick={() => onSwitchCharacter(cid)}
                    className={`group flex items-center gap-1.5 rounded-md border pr-2.5 pl-1 py-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-stone-950 shadow-md'
                        : 'bg-stone-900/95 border-stone-800 text-stone-200 hover:border-stone-600 hover:bg-stone-800'
                    }`}
                    style={
                      active
                        ? { backgroundColor: prof.accentHex, borderColor: prof.accentHex }
                        : undefined
                    }
                    title={`Switch to ${prof.name} · ${prof.role} (${prof.abilityName})`}
                  >
                    <span className="relative h-7 w-7 overflow-hidden rounded-full border border-stone-950/80 shrink-0 bg-stone-900">
                      <Image
                        src={CHAR_PORTRAITS[cid]}
                        alt={prof.name}
                        fill
                        sizes="28px"
                        className="object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </span>
                    <span>{prof.name}</span>
                  </button>
                );
              })}
            </div>

            {hud.inVehicle ? (
              <div className="rounded bg-[#14100d]/88 border border-stone-800 px-4 py-2.5 min-w-[210px]">
                <div className="font-display text-sm font-bold tracking-wider text-amber-400 uppercase">
                  {hud.vehicleName}
                </div>

                <div className="mt-1 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-stone-300 uppercase">
                    <span>Vehicle Health</span>
                    <span
                      className={`font-mono tabular-nums font-bold ${
                        hud.vehicleHealth > 60
                          ? 'text-emerald-400'
                          : hud.vehicleHealth > 30
                            ? 'text-amber-300'
                            : 'text-rose-400'
                      }`}
                    >
                      {hud.vehicleHealth}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                    <div
                      className={`h-full transition-[width] duration-150 ${
                        hud.vehicleHealth > 60
                          ? 'bg-emerald-400'
                          : hud.vehicleHealth > 30
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, hud.vehicleHealth))}%` }}
                    />
                  </div>
                </div>

                <div className="mt-0.5 flex items-baseline justify-end gap-3">
                  {hud.isHelicopter && (
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-xl font-bold text-teal-300 tabular-nums">
                        {hud.altitudeFt}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-400 uppercase">FT</span>
                    </div>
                  )}
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-bold text-stone-100 tabular-nums">
                      {hud.speedMph}
                    </span>
                    <span className="text-xs font-semibold text-stone-400 uppercase">MPH</span>
                  </div>
                </div>

                {!hud.isHelicopter && !hud.isAirplane && !hud.isShip && !hud.isTrain && !hud.isMetro ? (
                  <div className="mt-1.5 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-stone-400 uppercase">
                      <span>Nitro</span>
                      <span className="font-mono tabular-nums text-sky-300">{hud.nitroPct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                      <div
                        className="h-full bg-sky-400 transition-[width] duration-100"
                        style={{ width: `${hud.nitroPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-stone-400 uppercase pt-0.5">
                      <span>Fuel</span>
                      <span
                        className={`font-mono tabular-nums ${
                          hud.fuelPct < 20 ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        {hud.fuelPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                      <div
                        className={`h-full transition-[width] duration-100 ${
                          hud.fuelPct < 20 ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${hud.fuelPct}%` }}
                      />
                    </div>
                    {/* Speed Limiter (-/+) & Cruise Control (L) */}
                    <div className="pointer-events-auto flex items-center justify-between gap-1.5 pt-1">
                      <div className="inline-flex items-center rounded border border-stone-700 bg-stone-900/90 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => onAdjustSpeedLimit(-15)}
                          className="px-2 py-0.5 text-stone-200 hover:bg-stone-800 cursor-pointer"
                          title="Decrease Max Car Speed (-)"
                        >
                          −
                        </button>
                        <span className="px-1.5 font-mono text-amber-300 tabular-nums" title="Car Speed Limit (- / +)">
                          Max {hud.speedLimitPct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustSpeedLimit(15)}
                          className="px-2 py-0.5 text-stone-200 hover:bg-stone-800 cursor-pointer"
                          title="Increase Max Car Speed (+)"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleCruise}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                          hud.cruiseControl
                            ? 'bg-emerald-500 border-emerald-300 text-stone-950'
                            : 'bg-stone-900/90 border-stone-700 text-stone-300 hover:border-emerald-400'
                        }`}
                        title="Toggle Cruise Control (L)"
                      >
                        Cruise (L)
                      </button>
                    </div>
                    <div className="pt-0.5 text-[11px] text-stone-400">
                      {hud.isBike
                        ? 'Lean A/D · Shift Boost · -/+ Speed · L Cruise · F Exit'
                        : 'Space Brake · Shift Nitro · -/+ Speed · L Cruise · F Exit'}
                    </div>
                  </div>
                ) : hud.isTrain || hud.isMetro ? (
                  <div className="mt-1.5 text-[11px] text-cyan-300">
                    W/S Drive Along Track · Space Brake · H Horn · F Exit at Station
                  </div>
                ) : hud.isShip ? (
                  <div className="mt-1.5 text-[11px] text-sky-300">
                    WASD Sail Ocean &amp; Rivers · F Exit Ship
                  </div>
                ) : hud.isAirplane ? (
                  <div className="mt-1.5 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-stone-400 uppercase">
                      <span>Aviation Fuel</span>
                      <span
                        className={`font-mono tabular-nums ${
                          hud.fuelPct < 20 ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        {hud.fuelPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                      <div
                        className={`h-full transition-[width] duration-100 ${
                          hud.fuelPct < 20 ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${hud.fuelPct}%` }}
                      />
                    </div>
                    <div className="pt-0.5 text-[11px] text-amber-300">
                      Space Climb · W Throttle · Shift Dive · A/D Bank · F Exit
                    </div>
                  </div>
                ) : (
                  <div className="mt-1.5 text-[11px] text-stone-400">
                    Space Ascend · Shift Descend · WASD Fly · F Exit
                  </div>
                )}
              </div>
            ) : (
              <div className="pointer-events-auto rounded bg-[#14100d]/88 border border-stone-800 px-3 py-2.5 text-xs text-stone-300 space-y-2 min-w-[272px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-stone-100">
                    {hud.isParagliding
                      ? 'Paragliding (G Stow)'
                      : hud.isSwimming
                        ? 'Swimming (Space Jump)'
                        : 'Arsenal (Tab Hands/Gun · G Glide)'}
                  </span>
                  <span className="font-mono text-amber-300 tabular-nums">
                    {hud.weapon === 'fists'
                      ? 'Melee'
                      : hud.weapon === 'extinguisher'
                        ? 'CO2 Unlimited'
                        : hud.weapon === 'rpg'
                          ? `${hud.rpgAmmo} Rockets`
                          : `${hud.ammo} Rounds`}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 rounded bg-stone-900/90 p-1">
                  {WEAPON_OPTIONS.map((w) => {
                    const unlocked = hud.unlockedWeapons.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSelectWeapon(w.id)}
                        className={`inline-flex items-center justify-center gap-1 rounded py-1 px-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          hud.weapon === w.id
                            ? 'bg-amber-500 text-stone-950'
                            : unlocked
                              ? 'text-stone-200 hover:bg-stone-800 hover:text-white'
                              : 'text-stone-500 hover:text-stone-300'
                        }`}
                      >
                        {!unlocked && <Lock className="h-2.5 w-2.5 shrink-0" />}
                        <span>
                          {w.key} {w.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="text-[11px] text-stone-400">
                  Click/J Shoot · Q Special · V Switch · F Enter Vehicle
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
