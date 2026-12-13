'use client';

import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Car,
  Compass,
  Flame,
  Fuel,
  HeartPulse,
  Map,
  Plane,
  Play,
  Smartphone,
  Target,
  Terminal,
  X,
} from 'lucide-react';
import { HudSnapshot } from '@/lib/game/types';

interface QuickstartModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onStartFromTitle?: () => void;
}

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
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4 select-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#15110e] border border-stone-700/90 p-5 sm:p-7 text-stone-100 shadow-2xl space-y-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickstart-modal-title"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-3.5">
          <div>
            <h2
              id="quickstart-modal-title"
              className="flex items-center gap-2 font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-amber-400 uppercase"
            >
              <BookOpen className="h-6 w-6 text-amber-400 shrink-0" />
              <span>Suvan City Quickstart Guide</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-400">
              Everything you need in 30 seconds — driving, VTOL fighter jets, Free Roam vs. Missions, and cheats.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
            aria-label="Close quickstart guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4-Card Visual Guide Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {/* Card 1 */}
          <div className="rounded-lg border border-stone-800 bg-[#1c1612] p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-display text-base font-bold tracking-wide text-emerald-300 uppercase">
              <Compass className="h-4 w-4 text-emerald-400" />
              <span>1. Hit the Streets (First 30s)</span>
            </div>
            <ul className="space-y-1.5 text-stone-300 leading-relaxed">
              <li>
                <span className="font-mono text-amber-300">WASD / Arrows</span> to walk or drive; move mouse (or{' '}
                <span className="font-mono text-amber-300">[</span> Free-Look) to pan camera.
              </li>
              <li>
                <span className="font-semibold text-white">Stop &amp; Steal Cars:</span> Step in front of any moving car — it honks and brakes to a halt, then press{' '}
                <span className="font-mono text-amber-300">F</span> to board.
              </li>
              <li>
                <span className="font-mono text-amber-300">V</span> switches between 5 protagonists (Marcus, Dante, Vince, Lucia, Elena).
              </li>
              <li className="flex items-start gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Press <span className="font-mono text-amber-300">/</span> for <strong>SuvanPhone</strong> to summon any ride (Ferrari, Tractor, Tank, Jet, Ambulance) right to you.
                </span>
              </li>
            </ul>
          </div>

          {/* Card 2 */}
          <div className="rounded-lg border border-stone-800 bg-[#1c1612] p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-display text-base font-bold tracking-wide text-sky-300 uppercase">
              <Plane className="h-4 w-4 text-sky-400" />
              <span>2. Fly the F-22 Fighter Jet &amp; Air</span>
            </div>
            <ul className="space-y-1.5 text-stone-300 leading-relaxed">
              <li>
                <span className="font-semibold text-white">VTOL Takeoff Anywhere:</span> Board an{' '}
                <strong>F-22 Fighter Jet</strong> (<span className="font-mono text-amber-300">FIGHTERJET</span> cheat or Airport runway) and hold{' '}
                <span className="font-mono text-amber-300">Space</span> to lift vertically right from standstill.
              </li>
              <li>
                Hold <span className="font-mono text-amber-300">W</span> for supersonic thrust,{' '}
                <span className="font-mono text-amber-300">A/D</span> to bank,{' '}
                <span className="font-mono text-amber-300">Shift</span> to dive, and{' '}
                <span className="font-mono text-amber-300">Left Click / J</span> to fire missiles!
              </li>
              <li>
                <span className="font-semibold text-white">Paraglide &amp; Sea:</span> Press{' '}
                <span className="font-mono text-amber-300">G</span> on foot to deploy/stow your Paraglider, or swim/sail across ocean &amp; rivers.
              </li>
            </ul>
          </div>

          {/* Card 3 */}
          <div className="rounded-lg border border-stone-800 bg-[#1c1612] p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-display text-base font-bold tracking-wide text-amber-300 uppercase">
              <Car className="h-4 w-4 text-amber-400" />
              <span>3. Speed Control, Fuel &amp; Healing</span>
            </div>
            <ul className="space-y-1.5 text-stone-300 leading-relaxed">
              <li>
                Press <span className="font-mono text-amber-300">- / +</span> to limit max car speed %, or{' '}
                <span className="font-mono text-amber-300">L</span> to lock steady <strong>Cruise Control</strong>. Press{' '}
                <span className="font-mono text-amber-300">X</span> for lowrider hydraulics bounce.
              </li>
              <li className="flex items-start gap-1.5">
                <Fuel className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Pull into any <strong>Petrol Pump</strong> to auto-refuel Tank &amp; Nitro to 100% (+20 vehicle HP).
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <HeartPulse className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Board any <strong>Suvan EMS Ambulance</strong> (<span className="font-mono text-amber-300">AMBULANCE</span>) for instant{' '}
                  <strong>+45 HP</strong> paramedic heal, or visit Suvan Hospital (<span className="font-mono text-amber-300">E</span>).
                </span>
              </li>
            </ul>
          </div>

          {/* Card 4 */}
          <div className="rounded-lg border border-stone-800 bg-[#1c1612] p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-display text-base font-bold tracking-wide text-rose-300 uppercase">
              <Target className="h-4 w-4 text-rose-400" />
              <span>4. Missions Mode, Map &amp; Cheats</span>
            </div>
            <ul className="space-y-1.5 text-stone-300 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <Map className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Starts in clean <strong>Free Roam</strong>. Toggle <strong>Missions: ON</strong> in the top HUD or press{' '}
                  <span className="font-mono text-amber-300">Tab</span> for Map, Missions &amp; Fast Travel.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Press <span className="font-mono text-amber-300">`</span> (or type directly) for 15 cheats:{' '}
                  <span className="font-mono text-emerald-300">FIGHTERJET</span>,{' '}
                  <span className="font-mono text-emerald-300">TANK</span>,{' '}
                  <span className="font-mono text-emerald-300">AMBULANCE</span>,{' '}
                  <span className="font-mono text-emerald-300">HESOYAM</span> (+$250k),{' '}
                  <span className="font-mono text-emerald-300">AEZAKMI</span> (no cops).
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Flame className="h-3.5 w-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span>
                  Weapons <span className="font-mono text-amber-300">1–6</span> · Shoot <span className="font-mono text-amber-300">Click / J</span> · Camera{' '}
                  <span className="font-mono text-amber-300">C</span> · Radio <span className="font-mono text-amber-300">R</span> · Trains &amp; Sky Metro at stations (<span className="font-mono text-amber-300">F</span>).
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-4">
          <div className="text-xs text-stone-400">
            Pro tip: Press <span className="font-mono text-stone-200">Esc</span> anytime to pause, tweak audio levels, or reopen this guide.
          </div>
          <div className="flex items-center gap-2.5">
            {isTitle && onStartFromTitle ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-stone-700 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartFromTitle();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-5 py-2 font-display text-sm font-bold tracking-wider text-stone-950 uppercase hover:bg-amber-400 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play Now</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-amber-500 px-5 py-2 font-display text-sm font-bold tracking-wider text-stone-950 uppercase hover:bg-amber-400 cursor-pointer"
              >
                Back to Game
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
