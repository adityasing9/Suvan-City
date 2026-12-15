'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { BookOpen, MessageSquarePlus, Monitor, Play } from 'lucide-react';
import { HudSnapshot } from '@/lib/game/types';
import { PwaInstallControl } from './PwaInstallControl';
import { ShareButton } from './ShareButton';

const CAST_CARDS = [
  {
    name: 'Marcus',
    role: 'Street Wheelman',
    src: '/images/char-marcus.jpg',
    border: 'border-emerald-400/80',
    accent: 'text-emerald-300',
  },
  {
    name: 'Dante',
    role: 'Heist Mastermind',
    src: '/images/char-dante.jpg',
    border: 'border-sky-400/80',
    accent: 'text-sky-300',
  },
  {
    name: 'Vince',
    role: 'Wildcard Enforcer',
    src: '/images/char-vince.jpg',
    border: 'border-orange-400/80',
    accent: 'text-orange-300',
  },
  {
    name: 'Lucia',
    role: 'Vice & Desert Runner',
    src: '/images/char-lucia.jpg',
    border: 'border-rose-400/80',
    accent: 'text-rose-300',
  },
  {
    name: 'Elena',
    role: 'Capital VIP & Courier',
    src: '/images/char-elena.jpg',
    border: 'border-purple-400/80',
    accent: 'text-purple-300',
  },
];

interface TitleScreenProps {
  hud: HudSnapshot;
  onStart: () => void;
  onOpenFeedback: () => void;
  onOpenQuickstart: () => void;
}

export function TitleScreen({ hud, onStart, onOpenFeedback, onOpenQuickstart }: TitleScreenProps) {
  const hasProgress = hud.completedMissions.length > 0 || hud.stashesFound > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-20 flex flex-col justify-between bg-gradient-to-r from-[#110b07]/88 via-[#110b07]/38 to-transparent p-8 sm:p-14"
    >
      {/* Top App Logo */}
      <div className="flex items-center">
        <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-amber-400/70 shadow-md shrink-0">
          <Image
            src="/icon-192.png"
            alt="Suvan City App Logo"
            fill
            sizes="36px"
            className="object-cover"
          />
        </div>
      </div>

      {/* Left-aligned bespoke SVG Title Lockup & Start CTA */}
      <div className="max-w-lg space-y-6">
        <div className="space-y-3">
          <svg
            viewBox="0 0 540 156"
            className="w-full max-w-[460px] h-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
            role="img"
            aria-label="Suvan City"
          >
            <defs>
              <linearGradient id="spGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef3c7" />
                <stop offset="52%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#c2410c" />
              </linearGradient>
            </defs>
            <g transform="translate(458, 12)" opacity="0.92">
              <path
                d="M28 118 C25 84, 30 56, 36 32"
                stroke="#f59e0b"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M36 34 C16 24, 6 34, 2 44 C14 38, 24 38, 36 36 Z" fill="#4ade80" />
              <path d="M36 34 C54 20, 68 28, 74 38 C60 34, 48 34, 36 36 Z" fill="#4ade80" />
              <path d="M36 34 C22 14, 14 14, 6 20 C18 20, 28 24, 36 34 Z" fill="#22c55e" />
              <path d="M36 34 C50 12, 62 12, 70 18 C58 18, 46 24, 36 34 Z" fill="#22c55e" />
              <path d="M36 34 C32 10, 42 4, 52 6 C44 14, 40 22, 36 34 Z" fill="#86efac" />
            </g>

            <text
              x="4"
              y="72"
              fill="#120c08"
              stroke="#120c08"
              strokeWidth="12"
              strokeLinejoin="round"
              fontFamily="var(--font-display), Impact, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="4"
            >
              SUVAN CITY
            </text>
            <text
              x="4"
              y="72"
              fill="url(#spGold)"
              fontFamily="var(--font-display), Impact, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="4"
            >
              SUVAN CITY
            </text>

            <rect x="6" y="90" width="396" height="3" fill="#4ade80" opacity="0.9" />
            <text
              x="6"
              y="124"
              fill="#f5efe6"
              fontFamily="var(--font-display), sans-serif"
              fontSize="26"
              fontWeight="700"
              letterSpacing="5.5"
            >
              GROVE · CAPITAL CITY · VENTURAS · NORTHWOOD
            </text>
          </svg>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-stone-200/90">
            Explore **Suvan City** (the Capital City) and travel across 4 cities, 2 villages,
            deserts, Himalayan waterfalls, and an international airport by car, ship, train,
            sky metro, plane, or paraglider.
          </p>

          {/* Bespoke GTA V Cast Portrait Strip */}
          <div className="flex items-center gap-3 pt-1">
            {CAST_CARDS.map((c) => (
              <div key={c.name} className="flex items-center gap-2.5 pr-1">
                <div
                  className={`relative h-12 w-12 overflow-hidden rounded-md border-2 ${c.border} shadow-lg shrink-0 bg-stone-900`}
                >
                  <Image
                    src={c.src}
                    alt={`${c.name} — ${c.role}`}
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="leading-tight">
                  <div className="font-display text-sm font-bold tracking-wide text-stone-100 uppercase">
                    {c.name}
                  </div>
                  <div className={`text-[11px] font-medium ${c.accent}`}>{c.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / Phone Gate: Big "SWITCH TO DESKTOP" + tiny Play Anyway for external KBM */}
        <div className="md:hidden rounded-xl border-2 border-amber-500/65 bg-stone-950/92 p-4 text-center shadow-2xl backdrop-blur-md space-y-2.5">
          <div className="inline-flex items-center justify-center gap-2 text-amber-400">
            <Monitor className="h-6 w-6" />
          </div>
          <div className="font-display text-2xl font-extrabold tracking-wider text-amber-400 uppercase leading-tight">
            SWITCH TO DESKTOP
          </div>
          <p className="text-xs text-stone-300 leading-relaxed">
            Suvan City is built for Desktop &amp; Laptop with full keyboard &amp; mouse controls.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-1 rounded border border-stone-700 bg-stone-900/90 px-2.5 py-1 text-[10px] font-medium text-stone-400 hover:text-stone-200 hover:border-stone-500 transition-colors cursor-pointer"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>Play anyway (keyboard &amp; mouse connected)</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button
            type="button"
            onClick={onStart}
            className="hidden md:inline-flex items-center gap-3 rounded-md bg-amber-500 px-8 py-3.5 font-display text-xl font-bold tracking-wider text-stone-950 uppercase transition-transform duration-150 hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{hasProgress ? 'Continue Roam' : 'Play'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <PwaInstallControl />
            <button
              type="button"
              onClick={onOpenQuickstart}
              className="inline-flex items-center gap-1.5 rounded border border-emerald-500/60 bg-[#14100d]/88 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Read the 30-second Quickstart Guide"
            >
              <BookOpen className="h-4 w-4" />
              <span>Quickstart Guide</span>
            </button>
            <ShareButton label="Share with Friends" className="px-4 py-2.5 text-sm font-semibold" />
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center gap-1.5 rounded border border-sky-500/60 bg-[#14100d]/88 px-4 py-2.5 text-sm font-semibold text-sky-300 hover:bg-[#1f1914] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Send feedback or report a bug"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Send Feedback</span>
            </button>
          </div>

          {hasProgress && (
            <div className="flex items-center gap-2.5 text-sm text-stone-300 tabular-nums">
              <span className="font-mono font-semibold text-emerald-400">
                ${hud.cash.toLocaleString()}
              </span>
              <span aria-hidden="true">·</span>
              <span>{hud.completedMissions.length}/8 Missions</span>
              <span aria-hidden="true">·</span>
              <span>
                {hud.stashesFound}/{hud.totalStashes} Stashes
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Single flat control-hint line */}
      <div className="text-xs sm:text-sm font-medium tracking-wide text-stone-300/85">
        WASD Drive · F Board · R-Click Aim · L-Click Shoot · Tab Hands/Gun · V Crew · / SuvanPhone · M Map · Esc Pause
      </div>
    </motion.div>
  );
}
