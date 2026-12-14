'use client';

import { ReactNode, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  Car,
  Compass,
  Flame,
  Fuel,
  HeartPulse,
  Map,
  Plane,
  Play,
  Radio,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Terminal,
  TrainFront,
  X,
} from 'lucide-react';
import { HudSnapshot } from '@/lib/game/types';

interface QuickstartModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onStartFromTitle?: () => void;
}

function KeyCap({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center rounded border border-stone-600/90 border-b-2 border-b-black bg-[#0d0a08] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-amber-300 shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]">
      {children}
    </kbd>
  );
}

function GuideRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-[12px] leading-snug text-stone-300">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

const QUICK_CHEATS = [
  { code: 'JUMBO', desc: 'AT-400 Jet' },
  { code: 'FIGHTERJET', desc: 'F-22 Jet' },
  { code: 'TANK', desc: 'Rhino Tank' },
  { code: 'AMBULANCE', desc: '+45 HP EMS' },
  { code: 'HESOYAM', desc: '+$250k & HP' },
];

export function QuickstartModal({ hud, onClose, onStartFromTitle }: QuickstartModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const isTitle = hud.mode === 'title';

  return (
    <motion.div
      key="quickstart-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 backdrop-blur-md p-3 sm:p-5 select-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18 }}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-amber-500/30 bg-gradient-to-b from-[#1b140f] via-[#15100c] to-[#100c09] text-stone-100 shadow-[0_24px_80px_rgba(0,0,0,0.88),0_0_45px_rgba(245,158,11,0.1)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickstart-modal-title"
      >
        {/* Top Accent Light Bar */}
        <div
          className="h-[3px] w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-sky-400"
          aria-hidden="true"
        />

        <div className="p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-stone-800/90 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-amber-400/60 bg-stone-900 shadow-lg">
                <Image
                  src="/icon-192.png"
                  alt="Suvan City"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="quickstart-modal-title"
                    className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide uppercase bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent"
                  >
                    Suvan City Quickstart
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                    <Sparkles className="h-3 w-3" />
                    30s Briefing
                  </span>
                </div>
                <p className="mt-0.5 text-xs sm:text-sm text-stone-400">
                  Master street cruising, VTOL fighter jets, Free Roam vs. Missions, and cheats at a glance.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-800 bg-stone-900/80 p-1.5 text-stone-400 hover:border-stone-600 hover:bg-stone-800 hover:text-stone-100 transition-colors cursor-pointer"
              aria-label="Close quickstart guide"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 4-Card Visual Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Card 01: Streets & Crew */}
            <div className="relative overflow-hidden rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/35 via-[#181411] to-[#120e0b] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                    <Compass className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="font-display text-base font-bold tracking-wide text-emerald-300 uppercase">
                    Hit the Streets
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold tracking-widest text-emerald-400/75">
                  01
                </span>
              </div>

              <ul className="space-y-2">
                <GuideRow icon={<Car className="h-3.5 w-3.5 text-emerald-400" />}>
                  Move &amp; drive with <KeyCap>W</KeyCap> <KeyCap>A</KeyCap> <KeyCap>S</KeyCap>{' '}
                  <KeyCap>D</KeyCap> · toggle free camera look with <KeyCap>[</KeyCap>.
                </GuideRow>
                <GuideRow icon={<Sparkles className="h-3.5 w-3.5 text-amber-300" />}>
                  <strong className="text-stone-100">Hijack Traffic:</strong> Step in front of any moving car so it honks &amp; halts, then press <KeyCap>F</KeyCap> to board.
                </GuideRow>
                <GuideRow icon={<Compass className="h-3.5 w-3.5 text-emerald-400" />}>
                  Press <KeyCap>V</KeyCap> anytime to swap between <strong className="text-stone-100">5 protagonists</strong> across the map.
                </GuideRow>
                <GuideRow icon={<Smartphone className="h-3.5 w-3.5 text-sky-400" />}>
                  Press <KeyCap>/</KeyCap> for <strong className="text-stone-100">SuvanPhone</strong> to spawn any ride via Mechanic.
                </GuideRow>
              </ul>
            </div>

            {/* Card 02: Air & Sea */}
            <div className="relative overflow-hidden rounded-xl border border-sky-500/25 bg-gradient-to-br from-sky-950/35 via-[#181411] to-[#120e0b] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-sky-500/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-300">
                    <Plane className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="font-display text-base font-bold tracking-wide text-sky-300 uppercase">
                    Rule the Skies &amp; Sea
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold tracking-widest text-sky-400/75">
                  02
                </span>
              </div>

              <ul className="space-y-2">
                <GuideRow icon={<Plane className="h-3.5 w-3.5 text-sky-400" />}>
                  <strong className="text-stone-100">VTOL Fighter Jet:</strong> Hold <KeyCap>Space</KeyCap> to lift vertically right from standstill — no long runway needed!
                </GuideRow>
                <GuideRow icon={<Flame className="h-3.5 w-3.5 text-orange-400" />}>
                  <KeyCap>W</KeyCap> supersonic thrust · <KeyCap>A</KeyCap>/<KeyCap>D</KeyCap> bank ·{' '}
                  <KeyCap>Shift</KeyCap> dive · <KeyCap>Click</KeyCap> / <KeyCap>J</KeyCap> missiles.
                </GuideRow>
                <GuideRow icon={<Sparkles className="h-3.5 w-3.5 text-sky-300" />}>
                  <strong className="text-stone-100">Maverick Chopper:</strong> <KeyCap>Space</KeyCap> ascend ·{' '}
                  <KeyCap>Shift</KeyCap> descend · <KeyCap>WASD</KeyCap> steer.
                </GuideRow>
                <GuideRow icon={<Compass className="h-3.5 w-3.5 text-cyan-300" />}>
                  Press <KeyCap>G</KeyCap> on foot to <strong className="text-stone-100">Paraglide</strong>, or board Harbor Ships with <KeyCap>F</KeyCap>.
                </GuideRow>
              </ul>
            </div>

            {/* Card 03: Driving, Petrol & EMS */}
            <div className="relative overflow-hidden rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-950/30 via-[#181411] to-[#120e0b] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300">
                    <Fuel className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="font-display text-base font-bold tracking-wide text-amber-300 uppercase">
                    Driving Tools, Fuel &amp; EMS
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold tracking-widest text-amber-400/75">
                  03
                </span>
              </div>

              <ul className="space-y-2">
                <GuideRow icon={<Car className="h-3.5 w-3.5 text-amber-400" />}>
                  Tune top car speed with <KeyCap>-</KeyCap> / <KeyCap>+</KeyCap> · lock steady <strong className="text-stone-100">Cruise Control</strong> with <KeyCap>L</KeyCap>.
                </GuideRow>
                <GuideRow icon={<Flame className="h-3.5 w-3.5 text-orange-400" />}>
                  Hold <KeyCap>Shift</KeyCap> for Nitro Boost · <KeyCap>Space</KeyCap> drift · <KeyCap>X</KeyCap> hydraulics bounce.
                </GuideRow>
                <GuideRow icon={<Fuel className="h-3.5 w-3.5 text-amber-300" />}>
                  Pull into any <strong className="text-stone-100">Petrol Pump</strong> bay to auto-refuel Fuel &amp; Nitro to 100% (+20 HP repair).
                </GuideRow>
                <GuideRow icon={<HeartPulse className="h-3.5 w-3.5 text-rose-400" />}>
                  Enter any <strong className="text-stone-100">Suvan EMS Ambulance</strong> for instant <strong className="text-rose-300">+45 HP</strong> heal (or Hospital <KeyCap>E</KeyCap>).
                </GuideRow>
              </ul>
            </div>

            {/* Card 04: Missions, Transit & Cheats */}
            <div className="relative overflow-hidden rounded-xl border border-rose-500/25 bg-gradient-to-br from-rose-950/30 via-[#181411] to-[#120e0b] p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-rose-500/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-500/20 border border-rose-400/40 text-rose-300">
                    <ShieldAlert className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="font-display text-base font-bold tracking-wide text-rose-300 uppercase">
                    Missions, Transit &amp; Cheats
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold tracking-widest text-rose-400/75">
                  04
                </span>
              </div>

              <ul className="space-y-2">
                <GuideRow icon={<Map className="h-3.5 w-3.5 text-amber-400" />}>
                  Starts cleanly in <strong className="text-stone-100">Free Roam</strong>. Toggle <strong className="text-amber-300">Missions: ON</strong> in HUD or press <KeyCap>M</KeyCap> for Map &amp; Fast Travel.
                </GuideRow>
                <GuideRow icon={<TrainFront className="h-3.5 w-3.5 text-cyan-300" />}>
                  <KeyCap>R-Click</KeyCap> Aim · <KeyCap>L-Click</KeyCap> Shoot · <KeyCap>Tab</KeyCap> Gun ↔ Bare Hands · <KeyCap>1</KeyCap>–<KeyCap>7</KeyCap> Arsenal/CO2 · <KeyCap>F</KeyCap> Train/Metro.
                </GuideRow>
                <GuideRow icon={<Radio className="h-3.5 w-3.5 text-purple-300" />}>
                  Camera <KeyCap>C</KeyCap> · Rearview <KeyCap>Alt</KeyCap> · Free-Look <KeyCap>[</KeyCap> · 6 Radio stations <KeyCap>R</KeyCap>.
                </GuideRow>
              </ul>

              {/* Cheat Pills Strip */}
              <div className="rounded-lg border border-emerald-500/20 bg-black/35 px-2.5 py-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Terminal className="h-3 w-3" />
                    <span>Type Anytime or Press</span>
                    <KeyCap>`</KeyCap>
                  </span>
                  <span>32 Total Cheats</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CHEATS.map((c) => (
                    <span
                      key={c.code}
                      className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px]"
                    >
                      <span className="font-mono font-bold text-emerald-300">{c.code}</span>
                      <span className="text-stone-400">· {c.desc}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/90 pt-4">
            <div className="flex items-center gap-2 text-xs text-stone-400">
              <KeyCap>Esc</KeyCap>
              <span>Pause anytime to adjust music/vehicle audio, view controls, or send feedback.</span>
            </div>

            <div className="flex items-center gap-2.5">
              {isTitle && onStartFromTitle ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-stone-700 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartFromTitle();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 font-display text-sm font-bold tracking-wider text-stone-950 uppercase shadow-lg hover:from-amber-400 hover:to-orange-400 transition-all cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Play Now</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 font-display text-sm font-bold tracking-wider text-stone-950 uppercase shadow-lg hover:from-amber-400 hover:to-orange-400 transition-all cursor-pointer"
                >
                  Back to Suvan City
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
