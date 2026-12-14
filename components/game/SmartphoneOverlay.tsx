'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  BatteryCharging,
  Car,
  CloudRain,
  Compass,
  Crosshair,
  Heart,
  Landmark,
  Moon,
  Shield,
  Signal,
  Sparkles,
  Sun,
  Sunset,
  Truck,
  X,
} from 'lucide-react';
import { MISSIONS } from '@/lib/game/missions';
import { GIRLFRIENDS } from '@/lib/game/models';
import {
  DistrictId,
  GirlfriendId,
  HudSnapshot,
  MissionId,
  TimeOfDay,
  VehicleKind,
  WeatherMode,
} from '@/lib/game/types';

type PhoneTab = 'home' | 'mechanic' | 'ammu' | 'heists' | 'weather' | 'romance' | 'transit';

interface SmartphoneOverlayProps {
  hud: HudSnapshot;
  onClose: () => void;
  onCallMechanic: (kind: VehicleKind) => void;
  onBuyShopItem: (item: 'armor' | 'ammo' | 'rifle' | 'rpg') => void;
  onStartMission: (id: MissionId) => void;
  onSetWeather: (w: WeatherMode) => void;
  onSetTime: (tod: TimeOfDay) => void;
  onInviteGirlfriend: (id: GirlfriendId) => void;
  onClaimGirlfriendPerk: (id: GirlfriendId) => void;
  onFastTravel: (district: DistrictId) => void;
}

const MECHANIC_RIDES: { kind: VehicleKind; name: string; tag: string }[] = [
  { kind: 'jumbojet', name: 'Suvan AT-400 Jumbo Jet', tag: '264 MPH · Max Fuel Burn' },
  { kind: 'monstertruck', name: 'Bigfoot 4x4 Monster Truck', tag: '121 MPH · Mountain 4x4' },
  { kind: 'fighterjet', name: 'F-22 Suvan Fighter Jet', tag: '240 MPH · Armed Jet' },
  { kind: 'tata', name: 'Tata Safari Dark SUV', tag: '129 MPH · Showroom SUV' },
  { kind: 'mahindra', name: 'Mahindra Thar 4x4 ROXX', tag: '124 MPH · 4x4 Showroom' },
  { kind: 'jcb', name: 'JCB 3DX Backhoe Excavator', tag: '66 MPH · Build & Dig' },
  { kind: 'zepto', name: 'Zepto 10-Min Delivery Van', tag: '116 MPH · Express EV' },
  { kind: 'jio', name: 'Jio True 5G Express Van', tag: '115 MPH · Telecom 5G EV' },
  { kind: 'airtel', name: 'Airtel 5G Plus Fleet Van', tag: '118 MPH · Turbo 5G Van' },
  { kind: 'blinkit', name: 'Blinkit Express Courier', tag: '118 MPH · 10-Min Van' },
  { kind: 'bigbasket', name: 'BigBasket Fresh Truck', tag: '99 MPH · Grocery Reefer' },
  { kind: 'amazon', name: 'Amazon Prime Courier Van', tag: '107 MPH · Parcel Sprinter' },
  { kind: 'flipkart', name: 'Flipkart Ekart Express', tag: '102 MPH · Ekart Truck' },
  { kind: 'milktanker', name: 'Suvan Dairy Milk Tanker', tag: '85 MPH · Chilled Tanker' },
  { kind: 'oiltanker', name: 'Bharat Fuel Oil Tanker', tag: '83 MPH · Fuel Hauler' },
  { kind: 'tank', name: 'Rhino Battle Tank', tag: '120mm Cannon · Armor' },
  { kind: 'humvee', name: 'Army Humvee 4x4', tag: '100 MPH · Military' },
  { kind: 'ambulance', name: 'Suvan EMS Ambulance', tag: '+45 HP Heal · Siren' },
  { kind: 'firetruck', name: 'Suvan LSFD Fire Engine', tag: 'Foam Cannon · Fire Center' },
  { kind: 'elita', name: 'Elita-1 Superbike', tag: '176 MPH · Cyber Bike' },
  { kind: 'tractor', name: 'Swaraj 855 Tractor', tag: '44 MPH · Diesel' },
  { kind: 'cuda', name: "1971 Hemi 'Cuda", tag: '149 MPH · Muscle' },
  { kind: 'ferrari', name: 'Ferrari Daytona SP3', tag: '187 MPH · Hypercar' },
  { kind: 'diablo', name: 'Lamborghini Diablo GT', tag: '184 MPH · Supercar' },
  { kind: 'aston', name: 'Aston Martin Vantage GTE', tag: '176 MPH · GT Race' },
  { kind: 'hellcat', name: 'Dodge Challenger Hellcat', tag: '165 MPH · LBWorks' },
  { kind: 'c63', name: 'Mercedes C63 LBWorks', tag: '160 MPH · Coupe' },
  { kind: 'kamaz', name: 'Red Bull Kamaz Dakar', tag: '121 MPH · Red Bull 4x4' },
  { kind: 'bus', name: 'Brisbane LightTram Bus', tag: '88 MPH · Transit' },
  { kind: 'muscle', name: 'Classic Source Coupe', tag: '138 MPH · Classic' },
  { kind: 'infernus', name: 'Infernus GT', tag: '187 MPH · Hypercar' },
  { kind: 'comet', name: 'Comet SR Turbo', tag: '160 MPH · Turbo' },
  { kind: 'kuruma', name: 'Armored Kuruma', tag: '124 MPH · Armored' },
  { kind: 'dominator', name: 'Dominator GTX', tag: '146 MPH · V8 Muscle' },
  { kind: 'nrg500', name: 'NRG-500', tag: '171 MPH · Superbike' },
  { kind: 'maverick', name: 'Maverick', tag: '127 MPH · Chopper' },
  { kind: 'aeroplane', name: 'Pacific Prop Jet', tag: '176 MPH · Airplane' },
  { kind: 'ship', name: 'Harbor Cruiser', tag: '99 MPH · Ocean Ship' },
  { kind: 'truck', name: 'Hauler Semi Truck', tag: '85 MPH · Heavy' },
  { kind: 'cycle', name: 'BMX Cruiser', tag: '58 MPH · Bicycle' },
  { kind: 'voodoo', name: 'Voodoo', tag: '91 MPH · Lowrider' },
  { kind: 'banshee', name: 'Banshee GT', tag: '138 MPH · Roadster' },
];

export function SmartphoneOverlay({
  hud,
  onClose,
  onCallMechanic,
  onBuyShopItem,
  onStartMission,
  onSetWeather,
  onSetTime,
  onInviteGirlfriend,
  onClaimGirlfriendPerk,
  onFastTravel,
}: SmartphoneOverlayProps) {
  const [tab, setTab] = useState<PhoneTab>('home');
  const hasRifle = hud.unlockedWeapons.includes('rifle');
  const hasRpg = hud.unlockedWeapons.includes('rpg');

  return (
    <motion.div
      initial={{ opacity: 0, y: 44, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 44, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-auto fixed bottom-4 right-4 z-25 w-[278px] rounded-[26px] border-[3px] border-stone-600 bg-[#0d1117] p-2.5 text-stone-100 shadow-[0_18px_40px_rgba(0,0,0,0.85)]"
    >
      {/* Phone Inner Screen */}
      <div className="overflow-hidden rounded-[18px] border border-stone-800 bg-[#141923]">
        {/* Top SuvanPhone Status Bar */}
        <div className="flex items-center justify-between bg-[#0f131b] px-3 py-1.5 text-[10px] font-semibold text-stone-300 border-b border-stone-800/80">
          <div className="flex items-center gap-1.5">
            <Signal className="h-3 w-3 text-emerald-400" />
            <span>SuvanPhone 5G</span>
          </div>
          <span className="font-mono text-emerald-400 tabular-nums">
            ${hud.cash.toLocaleString()}
          </span>
          <div className="flex items-center gap-1.5">
            <BatteryCharging className="h-3.5 w-3.5 text-amber-300" />
            <button
              type="button"
              onClick={onClose}
              className="rounded p-0.5 text-stone-400 hover:bg-stone-800 hover:text-white cursor-pointer"
              aria-label="Close phone"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Screen Body */}
        <div className="h-[312px] overflow-y-auto p-3">
          {tab === 'home' && (
            <div className="space-y-3">
              <div className="rounded-lg bg-gradient-to-br from-[#1f2937] to-[#111827] border border-stone-700/70 p-2.5">
                <div className="text-[10px] font-semibold tracking-wider text-amber-400 uppercase">
                  Active Protagonist
                </div>
                <div className="mt-0.5 flex items-baseline justify-between">
                  <span className="font-display text-xl font-bold tracking-wide text-white uppercase">
                    {hud.characterName}
                  </span>
                  <span className="text-[11px] font-medium text-stone-300">{hud.abilityName}</span>
                </div>
                <div className="mt-1 text-[11px] text-stone-400">{hud.districtName}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTab('romance')}
                  className="col-span-2 flex items-center justify-between gap-2 rounded-xl border border-rose-500/55 bg-gradient-to-r from-rose-950/75 to-amber-950/45 px-3 py-2.5 hover:from-rose-900/75 hover:to-amber-900/55 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Heart className="h-6 w-6 fill-rose-400 text-rose-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-rose-100">Girlfriends</div>
                      <div className="text-[10px] text-rose-300">
                        Date Riya, Camila &amp; Ananya · VIP Perks
                      </div>
                    </div>
                  </div>
                  <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setTab('mechanic')}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-sky-500/40 bg-sky-950/55 p-2.5 hover:bg-sky-900/60 transition-colors cursor-pointer"
                >
                  <Car className="h-5 w-5 text-sky-400" />
                  <span className="text-xs font-bold text-stone-100">Mechanic</span>
                  <span className="text-[10px] text-sky-300">Tractor &amp; Rides</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('ammu')}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-amber-500/40 bg-amber-950/50 p-2.5 hover:bg-amber-900/55 transition-colors cursor-pointer"
                >
                  <Crosshair className="h-5 w-5 text-amber-400" />
                  <span className="text-xs font-bold text-stone-100">Ammu-Nation</span>
                  <span className="text-[10px] text-amber-300">Rifle &amp; RPG</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('heists')}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-950/55 p-2.5 hover:bg-emerald-900/60 transition-colors cursor-pointer"
                >
                  <Landmark className="h-5 w-5 text-emerald-400" />
                  <span className="text-xs font-bold text-stone-100">Quick Heist</span>
                  <span className="text-[10px] text-emerald-300">$50K Bank Score</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('weather')}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-950/55 p-2.5 hover:bg-indigo-900/60 transition-colors cursor-pointer"
                >
                  <CloudRain className="h-5 w-5 text-indigo-300" />
                  <span className="text-xs font-bold text-stone-100">Weather</span>
                  <span className="text-[10px] text-indigo-300">
                    {hud.weather === 'rain' ? 'Rainstorm' : 'Clear'} · {hud.timeOfDay}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('transit')}
                  className="col-span-2 flex items-center justify-between gap-2 rounded-xl border border-teal-500/45 bg-gradient-to-r from-teal-950/75 to-sky-950/55 px-3 py-2.5 hover:from-teal-900/75 hover:to-sky-900/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Compass className="h-5 w-5 text-teal-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-teal-100">Inter-City Transit</div>
                      <div className="text-[10px] text-teal-300">
                        Suvan · Venturas · Southport · Northwood
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {tab === 'romance' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-rose-400 uppercase inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 fill-rose-400" />
                  Suvan Girlfriends
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>

              <div className="space-y-2">
                {GIRLFRIENDS.map((gf) => {
                  const aff = hud.girlfriendAffinity[gf.id] ?? 15;
                  const unlockedPerk = aff >= 50;
                  const isDating = hud.activeDate?.girlfriendId === gf.id;
                  return (
                    <div
                      key={gf.id}
                      className={`rounded-lg border p-2.5 space-y-2 ${
                        isDating
                          ? 'border-rose-400 bg-rose-950/45'
                          : 'border-stone-800 bg-[#1b2230]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-rose-400/80 shrink-0 bg-stone-900">
                          <Image
                            src={gf.portrait}
                            alt={gf.name}
                            fill
                            sizes="44px"
                            className="object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-stone-100 truncate">
                              {gf.name}
                            </span>
                            <span className="font-mono text-[10px] font-bold text-rose-300 tabular-nums">
                              {aff}%
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-400 truncate">{gf.title}</div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-stone-800">
                            <div
                              className="h-full bg-gradient-to-r from-rose-500 to-amber-400"
                              style={{ width: `${aff}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] text-stone-300 leading-snug">{gf.perkDesc}</div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onInviteGirlfriend(gf.id);
                            onClose();
                          }}
                          className="rounded bg-rose-600 px-2 py-1.5 text-[10px] font-bold text-white uppercase hover:bg-rose-500 transition-colors cursor-pointer"
                        >
                          {isDating ? 'On Date' : 'Date Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onClaimGirlfriendPerk(gf.id)}
                          className={`rounded border px-2 py-1.5 text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                            unlockedPerk
                              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35'
                              : 'border-stone-700 bg-stone-900 text-stone-500'
                          }`}
                        >
                          {unlockedPerk ? 'Claim Perk' : '50% Perk'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'mechanic' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-sky-400 uppercase">
                  Mechanic Delivery
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>
              <p className="text-[11px] text-stone-400">
                Instant street drop right in front of you.
              </p>
              <div className="space-y-1.5">
                {MECHANIC_RIDES.map((ride) => (
                  <button
                    key={ride.kind}
                    type="button"
                    onClick={() => onCallMechanic(ride.kind)}
                    className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-[#1b2230] px-3 py-2 text-left hover:border-sky-400/60 hover:bg-[#232c3d] transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-100">{ride.name}</div>
                      <div className="text-[10px] text-stone-400">{ride.tag}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-300 uppercase">
                      <Truck className="h-3 w-3" />
                      Deliver
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'ammu' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                  Ammu-Nation Mobile
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => onBuyShopItem('rifle')}
                  className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-[#1b2230] px-3 py-2 text-left hover:border-amber-400/60 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-100">
                      Carbine Rifle {hasRifle ? '(+120)' : '(Key 5)'}
                    </div>
                    <div className="text-[10px] text-stone-400">Rapid precision assault rifle</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">$800</span>
                </button>

                <button
                  type="button"
                  onClick={() => onBuyShopItem('rpg')}
                  className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-[#1b2230] px-3 py-2 text-left hover:border-amber-400/60 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-100">
                      RPG-7 Launcher {hasRpg ? '(+6)' : '(Key 6)'}
                    </div>
                    <div className="text-[10px] text-stone-400">High-explosive anti-vehicle rockets</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">$1,500</span>
                </button>

                <button
                  type="button"
                  onClick={() => onBuyShopItem('armor')}
                  className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-[#1b2230] px-3 py-2 text-left hover:border-sky-400/60 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-sky-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-stone-100">Heavy Armor + Medkit</div>
                      <div className="text-[10px] text-stone-400">Full 100 Health &amp; 100 Armor</div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">$400</span>
                </button>

                <button
                  type="button"
                  onClick={() => onBuyShopItem('ammo')}
                  className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-[#1b2230] px-3 py-2 text-left hover:border-amber-400/60 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-100">Ammo &amp; Rocket Pack</div>
                    <div className="text-[10px] text-stone-400">+150 Rounds (+5 RPG if owned)</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">$350</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'heists' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                  Quick Heists &amp; Jobs
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>

              <div className="space-y-1.5">
                {[...MISSIONS].reverse().map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onStartMission(m.id);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      m.id === 'pacific_heist'
                        ? 'border-emerald-500/60 bg-emerald-950/55 hover:bg-emerald-900/65'
                        : 'border-stone-800 bg-[#1b2230] hover:border-amber-400/50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-stone-100 truncate">{m.title}</div>
                      <div className="text-[10px] text-stone-400 truncate">{m.giver}</div>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-emerald-400 shrink-0">
                      +${m.rewardCash.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'weather' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-indigo-300 uppercase">
                  Weather &amp; Time
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold text-stone-400 uppercase">
                  Pacific Weather
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSetWeather('clear')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-bold cursor-pointer ${
                      hud.weather === 'clear'
                        ? 'border-amber-400 bg-amber-500 text-stone-950'
                        : 'border-stone-700 bg-[#1b2230] text-stone-200'
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetWeather('rain')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-bold cursor-pointer ${
                      hud.weather === 'rain'
                        ? 'border-sky-400 bg-sky-500 text-stone-950'
                        : 'border-stone-700 bg-[#1b2230] text-stone-200'
                    }`}
                  >
                    <CloudRain className="h-4 w-4" />
                    Rainstorm
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold text-stone-400 uppercase">
                  Time of Day
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'sunset', label: 'Sunset', Icon: Sunset },
                      { id: 'noon', label: 'Noon', Icon: Sun },
                      { id: 'night', label: 'Night', Icon: Moon },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSetTime(id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[11px] font-bold cursor-pointer ${
                        hud.timeOfDay === id
                          ? 'border-amber-400 bg-amber-500 text-stone-950'
                          : 'border-stone-700 bg-[#1b2230] text-stone-300'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'transit' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-teal-300 uppercase inline-flex items-center gap-1">
                  <Compass className="h-3.5 w-3.5" />
                  Inter-City Transit
                </span>
                <button
                  type="button"
                  onClick={() => setTab('home')}
                  className="text-[11px] font-semibold text-stone-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>
              <p className="text-[11px] text-stone-400">
                Drive across the Eastport Suspension Bridge (east from Grove) or hop instantly:
              </p>
              <div className="space-y-1.5">
                {(
                  [
                    { id: 'airport', name: 'Suvan Intl Airport', sub: 'Dual 500m Runways & Jumbo Jet' },
                    { id: 'downtown', name: 'Suvan City (Capital)', sub: 'Capital Hall, Central Park, Hospital & Shops' },
                    { id: 'desert', name: 'Suvan Desert', sub: 'Golden Dunes, Cacti, Camels & Oasis' },
                    { id: 'venturas', name: 'Venturas City', sub: 'East City · Casino Towers & Helipad' },
                    { id: 'southport', name: 'Southport Harbor', sub: 'South City · Port Docks & Helipad' },
                    { id: 'northwood', name: 'Northwood & Mt. Suvan', sub: 'Alpine Peaks, Cable Car & Mirror Lake' },
                    { id: 'paleto_village', name: 'Paleto Creek Village', sub: 'NW Rural Cottages & River Bridge' },
                    { id: 'east_village', name: 'East Valley Village', sub: 'SE Countryside Farms & Trails' },
                    { id: 'highway', name: 'Inter-City Bridge', sub: 'Suspension Span' },
                    { id: 'grove', name: 'Grove Cul-de-Sac', sub: 'Home Base & Safe House' },
                    { id: 'beach', name: 'Santa Playa Beach', sub: 'Pier & West Helipad' },
                  ] as { id: DistrictId; name: string; sub: string }[]
                ).map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => {
                      onFastTravel(dest.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-stone-800 bg-stone-900/90 px-3 py-2 text-left hover:border-teal-500/60 hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-semibold text-stone-100">{dest.name}</div>
                      <div className="text-[10px] text-stone-400">{dest.sub}</div>
                    </div>
                    <Compass className="h-4 w-4 text-teal-300 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Home Bar */}
        <div className="flex items-center justify-center bg-[#0f131b] py-1.5 border-t border-stone-800/80">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="h-1.5 w-20 rounded-full bg-stone-600 hover:bg-stone-400 transition-colors cursor-pointer"
            title="Phone Home"
            aria-label="Phone Home"
          />
        </div>
      </div>
    </motion.div>
  );
}
