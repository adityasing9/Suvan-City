'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Car, Check, Compass, MessageSquarePlus, Music, Play, RotateCcw, Terminal, Volume2, VolumeX, X } from 'lucide-react';
import { MISSIONS } from '@/lib/game/missions';
import { CHEAT_CODES, GIRLFRIENDS } from '@/lib/game/models';
import { ShareButton } from './ShareButton';
import { DistrictId, HudSnapshot, MissionId, TimeOfDay } from '@/lib/game/types';
import {
  ARMY_BASE_POS,
  CABLE_CAR_STATIONS,
  CINEMA_SPOTS,
  CLUB_SPOTS,
  CONSTRUCTION_SITE_COORDS,
  FIRE_CENTER_POS,
  HOSPITAL_POS,
  LAKES,
  METRO_STATIONS,
  NORTHWOOD_ROAD_X,
  NORTHWOOD_ROAD_Z,
  PARTY_HOUSE_POS,
  PETROL_PUMPS,
  POLICE_STATION_POS,
  ROAD_X,
  ROAD_Z,
  SHOP_SPOTS,
  SHOWROOM_SPOTS,
  SOUTHPORT_ROAD_X,
  SOUTHPORT_ROAD_Z,
  TELECOM_SPOTS,
  TRAIN_STATIONS,
  VENTURAS_ROAD_X,
  VENTURAS_ROAD_Z,
} from '@/lib/game/world';

interface MissionDrawerProps {
  hud: HudSnapshot;
  onClose: () => void;
  onStartMission: (id: MissionId) => void;
  onCancelMission: () => void;
  onFastTravel: (district: DistrictId) => void;
}

const DISTRICTS: { id: DistrictId; name: string; vibe: string }[] = [
  { id: 'downtown', name: 'Suvan City (Capital)', vibe: 'Capital Hall, Tata & Mahindra Showrooms, Hospital' },
  { id: 'grove', name: 'Grove Cul-de-Sac', vibe: 'Safe House, Indian Tractor & Riya' },
  { id: 'beach', name: 'Santa Playa Beach', vibe: 'Sunset Pier, Marina & Maverick Helipad' },
  { id: 'hills', name: 'Vinewood Hills', vibe: 'Suvan City Sign & Ananya' },
  { id: 'highway', name: 'Inter-City Bridge', vibe: 'Eastport Channel Suspension Span' },
  { id: 'venturas', name: 'Venturas City', vibe: 'East City · Showrooms, Courier Hubs & Casino Towers' },
  { id: 'southport', name: 'Southport Harbor', vibe: 'South City · Port Docks & Helipad' },
  { id: 'northwood', name: 'Northwood Valley & Mt. Suvan', vibe: 'North City · Alpine Peaks, Cable Car, Monster Trucks & Mirror Lake' },
  { id: 'airport', name: 'Suvan Intl Airport', vibe: 'Dual 500m Runways, Jumbo Jet & Fuel Bay' },
  { id: 'paleto_village', name: 'Paleto Creek Village', vibe: 'NW Alpine River Cottages & Bridge' },
  { id: 'east_village', name: 'East Valley Village', vibe: 'SE Countryside Farms & Trails' },
  { id: 'desert', name: 'Suvan Desert', vibe: 'Golden Dunes, Cacti, Camels & Oasis' },
];

// Map world coordinates (-235..635, -540..450) into SVG viewBox (0..400, 0..380)
function mapX(wx: number): number {
  return ((wx + 235) / 870) * 400;
}
function mapY(wz: number): number {
  return ((wz + 540) / 990) * 380;
}

export function MissionDrawer({
  hud,
  onClose,
  onStartMission,
  onCancelMission,
  onFastTravel,
}: MissionDrawerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/78 p-4 sm:p-6"
    >
      <div className="w-full max-w-7xl max-h-[94vh] overflow-y-auto rounded-lg bg-[#15110e] border border-stone-700/80 p-5 sm:p-7 text-stone-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-wide text-amber-400 uppercase">
              Suvan City Tactical Map &amp; Missions
            </h2>
            <p className="mt-1 text-sm text-stone-400 tabular-nums">
              Cash ${hud.cash.toLocaleString()} · Respect {hud.respect} · Stashes {hud.stashesFound}/
              {hud.totalStashes} · Best Stunt {hud.bestStuntMeters}m
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-2 text-stone-400 hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
            aria-label="Close missions panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2-Column Split: Tactical City Map (Left) + Mission List (Right) */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Live Interactive Suvan City Map + Fast Travel */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-md border border-stone-800 bg-[#1a2219] p-3">
              <div className="flex items-center justify-between text-xs text-stone-400 mb-2">
                <span className="font-semibold text-stone-200">City Map (Click a Mission Beacon)</span>
                <span className="font-mono tabular-nums">
                  X:{hud.playerX} Z:{hud.playerZ}
                </span>
              </div>

              <svg
                viewBox="0 0 400 380"
                className="w-full h-auto rounded border border-stone-800 bg-[#2d382a]"
                role="img"
                aria-label="Suvan City tactical map"
              >
                {/* Pacific Ocean, Eastport Channel & South Bay */}
                <rect x="0" y="0" width={mapX(-154)} height="380" fill="#174c66" />
                <rect
                  x={mapX(174)}
                  y={mapY(-280)}
                  width={mapX(270) - mapX(174)}
                  height={mapY(260) - mapY(-280)}
                  fill="#174c66"
                />
                <rect
                  x={mapX(-150)}
                  y={mapY(168)}
                  width={mapX(160) - mapX(-150)}
                  height={mapY(252) - mapY(168)}
                  fill="#174c66"
                />
                {/* Suvan Desert (SE) & Suvan Central Park */}
                <rect
                  x={mapX(345)}
                  y={mapY(155)}
                  width={mapX(535) - mapX(345)}
                  height={mapY(410) - mapY(155)}
                  fill="#c29f61"
                />
                <rect
                  x={mapX(-105)}
                  y={mapY(55)}
                  width={mapX(-55) - mapX(-105)}
                  height={mapY(105) - mapY(55)}
                  fill="#3f7d34"
                />
                {/* Santa Playa Sandy Coast */}
                <rect
                  x={mapX(-156)}
                  y="0"
                  width={mapX(-128) - mapX(-156)}
                  height="380"
                  fill="#b5945d"
                />
                {/* Mount Suvan Northern Peaks & 3 Scenic Lakes */}
                <rect
                  x={mapX(-65)}
                  y={mapY(-530)}
                  width={mapX(85) - mapX(-65)}
                  height={mapY(-442) - mapY(-530)}
                  fill="#64748b"
                  opacity="0.55"
                />
                {LAKES.map((lk) => (
                  <circle
                    key={lk.id}
                    cx={mapX(lk.x)}
                    cy={mapY(lk.z)}
                    r={(lk.r / 870) * 400}
                    fill="#174c66"
                    stroke="#38bdf8"
                    strokeWidth="0.9"
                  />
                ))}
                {/* Vinewood Mountain Ridge */}
                <rect
                  x={mapX(-130)}
                  y={mapY(-268)}
                  width={mapX(170) - mapX(-130)}
                  height={mapY(-148) - mapY(-268)}
                  fill="#6a5842"
                  opacity="0.65"
                />

                {/* Suvan City Road Grid */}
                {ROAD_X.map((rx) => (
                  <line
                    key={`rx-${rx}`}
                    x1={mapX(rx)}
                    y1={mapY(-132)}
                    x2={mapX(rx)}
                    y2={mapY(132)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}
                {ROAD_Z.map((rz) => (
                  <line
                    key={`rz-${rz}`}
                    x1={mapX(-132)}
                    y1={mapY(rz)}
                    x2={mapX(144)}
                    y2={mapY(rz)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}

                {/* Inter-City Bridges & Mountain Pass */}
                <line
                  x1={mapX(120)}
                  y1={mapY(40)}
                  x2={mapX(280)}
                  y2={mapY(40)}
                  stroke="#d97706"
                  strokeWidth="4.5"
                />
                <line
                  x1={mapX(-40)}
                  y1={mapY(120)}
                  x2={mapX(-40)}
                  y2={mapY(260)}
                  stroke="#38bdf8"
                  strokeWidth="4.5"
                />
                <line
                  x1={mapX(40)}
                  y1={mapY(-120)}
                  x2={mapX(40)}
                  y2={mapY(-280)}
                  stroke="#a855f7"
                  strokeWidth="4.5"
                />

                {/* Venturas City Road Grid */}
                {VENTURAS_ROAD_X.map((rx) => (
                  <line
                    key={`vrx-${rx}`}
                    x1={mapX(rx)}
                    y1={mapY(-128)}
                    x2={mapX(rx)}
                    y2={mapY(128)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}
                {VENTURAS_ROAD_Z.map((rz) => (
                  <line
                    key={`vrz-${rz}`}
                    x1={mapX(272)}
                    y1={mapY(rz)}
                    x2={mapX(448)}
                    y2={mapY(rz)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}

                {/* Southport Harbor Road Grid */}
                {SOUTHPORT_ROAD_X.map((rx) => (
                  <line
                    key={`srx-${rx}`}
                    x1={mapX(rx)}
                    y1={mapY(252)}
                    x2={mapX(rx)}
                    y2={mapY(428)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}
                {SOUTHPORT_ROAD_Z.map((rz) => (
                  <line
                    key={`srz-${rz}`}
                    x1={mapX(-128)}
                    y1={mapY(rz)}
                    x2={mapX(48)}
                    y2={mapY(rz)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}

                {/* Northwood Valley & Mount Suvan Climbing Highways */}
                {NORTHWOOD_ROAD_X.map((rx) => (
                  <line
                    key={`nrx-${rx}`}
                    x1={mapX(rx)}
                    y1={mapY(-448)}
                    x2={mapX(rx)}
                    y2={mapY(-272)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}
                {NORTHWOOD_ROAD_Z.map((rz) => (
                  <line
                    key={`nrz-${rz}`}
                    x1={mapX(-48)}
                    y1={mapY(rz)}
                    x2={mapX(128)}
                    y2={mapY(rz)}
                    stroke="#63615f"
                    strokeWidth="3.5"
                  />
                ))}
                <line x1={mapX(40)} y1={mapY(-440)} x2={mapX(40)} y2={mapY(-512)} stroke="#78716c" strokeWidth="3.2" />
                <line x1={mapX(-28)} y1={mapY(-440)} x2={mapX(-28)} y2={mapY(-512)} stroke="#78716c" strokeWidth="3.2" />
                <line x1={mapX(-28)} y1={mapY(-512)} x2={mapX(40)} y2={mapY(-512)} stroke="#78716c" strokeWidth="3.2" />
                <line
                  x1={mapX(CABLE_CAR_STATIONS.base.x)}
                  y1={mapY(CABLE_CAR_STATIONS.base.z)}
                  x2={mapX(CABLE_CAR_STATIONS.summit.x)}
                  y2={mapY(CABLE_CAR_STATIONS.summit.z)}
                  stroke="#fb923c"
                  strokeWidth="2.2"
                  strokeDasharray="3 2"
                />

                {/* Hill Range Scenic Loop Road (z = -200 & connectors) */}
                <line x1={mapX(-120)} y1={mapY(-200)} x2={mapX(120)} y2={mapY(-200)} stroke="#63615f" strokeWidth="3.5" />
                <line x1={mapX(-120)} y1={mapY(-120)} x2={mapX(-120)} y2={mapY(-200)} stroke="#63615f" strokeWidth="3.5" />
                <line x1={mapX(120)} y1={mapY(-120)} x2={mapX(120)} y2={mapY(-200)} stroke="#63615f" strokeWidth="3.5" />

                {/* Village Off-Road Dirt Trails (Paleto Creek NW & East Valley SE) */}
                <rect x={mapX(-178)} y={mapY(-400)} width={mapX(-128) - mapX(-178)} height={mapY(-320) - mapY(-400)} fill="none" stroke="#a17c52" strokeWidth="2.2" strokeDasharray="3 2" />
                <rect x={mapX(300)} y={mapY(232)} width={mapX(358) - mapX(300)} height={mapY(308) - mapY(232)} fill="none" stroke="#a17c52" strokeWidth="2.2" strokeDasharray="3 2" />

                {/* Grove Cul-de-Sac Circle & Pier */}
                <circle cx={mapX(146)} cy={mapY(120)} r="14" fill="#63615f" />
                <circle cx={mapX(146)} cy={mapY(120)} r="5" fill="#4f6d3a" />
                <rect
                  x={mapX(-224)}
                  y={mapY(11)}
                  width={mapX(-140) - mapX(-224)}
                  height="10"
                  fill="#8c6239"
                />

                {/* Suvan Intl Airport Tarmac, Taxiways & Dual Super-Runways */}
                <rect
                  x={mapX(448)}
                  y={mapY(-385)}
                  width={mapX(600) - mapX(448)}
                  height={mapY(145) - mapY(-385)}
                  fill="#3f3f46"
                />
                {[-245, -85, 75].map((tz) => (
                  <line
                    key={`taxi-${tz}`}
                    x1={mapX(472)}
                    y1={mapY(tz)}
                    x2={mapX(585)}
                    y2={mapY(tz)}
                    stroke="#71717a"
                    strokeWidth="2.5"
                  />
                ))}
                <line
                  x1={mapX(524)}
                  y1={mapY(-370)}
                  x2={mapX(524)}
                  y2={mapY(130)}
                  stroke="#fbbf24"
                  strokeWidth="3.2"
                  strokeDasharray="6 4"
                />
                <line
                  x1={mapX(574)}
                  y1={mapY(-330)}
                  x2={mapX(574)}
                  y2={mapY(90)}
                  stroke="#fde047"
                  strokeWidth="2.4"
                  strokeDasharray="5 4"
                />

                {/* Paleto Creek & East Valley Village Roads */}
                <line
                  x1={mapX(-155)}
                  y1={mapY(-360)}
                  x2={mapX(-40)}
                  y2={mapY(-360)}
                  stroke="#9c734b"
                  strokeWidth="3"
                />
                <line
                  x1={mapX(280)}
                  y1={mapY(120)}
                  x2={mapX(280)}
                  y2={mapY(270)}
                  stroke="#9c734b"
                  strokeWidth="3"
                />
                <line
                  x1={mapX(280)}
                  y1={mapY(270)}
                  x2={mapX(345)}
                  y2={mapY(270)}
                  stroke="#9c734b"
                  strokeWidth="3"
                />

                {/* Inter-City Railway (x = 156) & Elevated Metro (z = -40) */}
                <line
                  x1={mapX(156)}
                  y1={mapY(-440)}
                  x2={mapX(156)}
                  y2={mapY(420)}
                  stroke="#d6d3d1"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <line
                  x1={mapX(-125)}
                  y1={mapY(-40)}
                  x2={mapX(468)}
                  y2={mapY(-40)}
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                />

                {/* Train & Metro Station Markers */}
                {TRAIN_STATIONS.map((ts, i) => (
                  <rect
                    key={`ts-${i}`}
                    x={mapX(ts.x) - 3.5}
                    y={mapY(ts.z) - 3.5}
                    width="7"
                    height="7"
                    fill="#f59e0b"
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                ))}
                {METRO_STATIONS.map((ms, i) => (
                  <circle
                    key={`ms-${i}`}
                    cx={mapX(ms.x)}
                    cy={mapY(-40)}
                    r="3.8"
                    fill="#38bdf8"
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                ))}

                {/* District Labels */}
                <text x={mapX(-136)} y={mapY(-395)} fill="#bbf7d0" fontSize="7" fontWeight="700" textAnchor="middle">
                  PALETO
                </text>
                <text x={mapX(312)} y={mapY(310)} fill="#bbf7d0" fontSize="7" fontWeight="700" textAnchor="middle">
                  EAST VILLAGE
                </text>
                <text x={mapX(6)} y={mapY(-520)} fill="#e2e8f0" fontSize="6.5" fontWeight="800" textAnchor="middle">
                  MT. SUVAN &amp; CABLE CAR
                </text>
                <text x={mapX(40)} y={mapY(-360)} fill="#e9d5ff" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  NORTHWOOD
                </text>
                <text x={mapX(0)} y={mapY(-4)} fill="#fde047" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  SUVAN CAPITAL
                </text>
                <text x={mapX(440)} y={mapY(275)} fill="#fef3c7" fontSize="8" fontWeight="700" textAnchor="middle">
                  DESERT
                </text>

                {/* Hospital (+), Fire Center (FD), Police HQ (PD) & Army Base (★) Markers */}
                <g transform={`translate(${mapX(HOSPITAL_POS.x)}, ${mapY(HOSPITAL_POS.z)})`}>
                  <circle r="5.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                  <text y="2.6" fill="#ffffff" fontSize="8" fontWeight="800" textAnchor="middle">
                    +
                  </text>
                </g>
                <g transform={`translate(${mapX(FIRE_CENTER_POS.x)}, ${mapY(FIRE_CENTER_POS.z)})`}>
                  <rect x="-5.5" y="-4.5" width="11" height="9" rx="2" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
                  <text y="2.2" fill="#fde047" fontSize="5.2" fontWeight="900" textAnchor="middle">
                    FD
                  </text>
                </g>
                <g transform={`translate(${mapX(POLICE_STATION_POS.x)}, ${mapY(POLICE_STATION_POS.z)})`}>
                  <circle r="5.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.2" />
                  <text y="2.6" fill="#ffffff" fontSize="6.5" fontWeight="800" textAnchor="middle">
                    PD
                  </text>
                </g>
                <g transform={`translate(${mapX(ARMY_BASE_POS.x)}, ${mapY(ARMY_BASE_POS.z)})`}>
                  <rect x="-5.5" y="-5.5" width="11" height="11" rx="2" fill="#4d7c0f" stroke="#ffffff" strokeWidth="1.1" />
                  <text y="2.5" fill="#fef08a" fontSize="6.5" fontWeight="800" textAnchor="middle">
                    ★
                  </text>
                </g>
                {PETROL_PUMPS.map((pp, idx) => (
                  <g key={`pp-${idx}`} transform={`translate(${mapX(pp.x)}, ${mapY(pp.z)})`}>
                    <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.1" />
                    <text y="2.5" fill="#0f172a" fontSize="6.5" fontWeight="900" textAnchor="middle">
                      F
                    </text>
                  </g>
                ))}
                {SHOP_SPOTS.map((sh) => (
                  <rect
                    key={sh.id}
                    x={mapX(sh.x) - 3}
                    y={mapY(sh.z) - 3}
                    width="6"
                    height="6"
                    fill={`#${sh.color.toString(16).padStart(6, '0')}`}
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                ))}
                {SHOWROOM_SPOTS.map((sr) => (
                  <g key={`sr-${sr.id}`} transform={`translate(${mapX(sr.x)}, ${mapY(sr.z)})`}>
                    <rect
                      x="-6.5"
                      y="-4.5"
                      width="13"
                      height="9"
                      rx="1.5"
                      fill="#09090b"
                      stroke={sr.color}
                      strokeWidth="1.2"
                    />
                    <text y="2.2" fill={sr.color} fontSize="4.8" fontWeight="800" textAnchor="middle">
                      {sr.short}
                    </text>
                  </g>
                ))}
                {CONSTRUCTION_SITE_COORDS.map((cs) => (
                  <g key={`cs-${cs.id}`} transform={`translate(${mapX(cs.x)}, ${mapY(cs.z)})`}>
                    <rect
                      x="-6.5"
                      y="-4.5"
                      width="13"
                      height="9"
                      rx="1.5"
                      fill="#facc15"
                      stroke="#18181b"
                      strokeWidth="1.2"
                    />
                    <text y="2.2" fill="#18181b" fontSize="5" fontWeight="900" textAnchor="middle">
                      {cs.short}
                    </text>
                  </g>
                ))}
                {CINEMA_SPOTS.map((cin) => (
                  <g key={`cin-${cin.id}`} transform={`translate(${mapX(cin.x)}, ${mapY(cin.z)})`}>
                    <circle r="5" fill="#c026d3" stroke="#ffffff" strokeWidth="1" />
                    <text y="2.2" fill="#ffffff" fontSize="5.5" fontWeight="900" textAnchor="middle">
                      M
                    </text>
                  </g>
                ))}
                {TELECOM_SPOTS.map((tel) => (
                  <g key={`tel-${tel.id}`} transform={`translate(${mapX(tel.x)}, ${mapY(tel.z)})`}>
                    <rect x="-5.5" y="-4" width="11" height="8" rx="1.5" fill={tel.color} stroke="#ffffff" strokeWidth="1" />
                    <text y="2" fill="#ffffff" fontSize="4.6" fontWeight="900" textAnchor="middle">
                      {tel.short}
                    </text>
                  </g>
                ))}
                {CLUB_SPOTS.map((cl) => (
                  <g key={`cl-${cl.id}`} transform={`translate(${mapX(cl.x)}, ${mapY(cl.z)})`}>
                    <circle r="5.2" fill="#ec4899" stroke="#ffffff" strokeWidth="1.1" />
                    <text y="2" fill="#ffffff" fontSize="5" fontWeight="900" textAnchor="middle">
                      C
                    </text>
                  </g>
                ))}
                <g transform={`translate(${mapX(PARTY_HOUSE_POS.x)}, ${mapY(PARTY_HOUSE_POS.z)})`}>
                  <circle r="6" fill="#9333ea" stroke="#fde047" strokeWidth="1.3" />
                  <text y="2.2" fill="#fde047" fontSize="6" fontWeight="900" textAnchor="middle">
                    P
                  </text>
                </g>
                <text x={mapX(360)} y={mapY(-4)} fill="#fde68a" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  VENTURAS
                </text>
                <text x={mapX(524)} y={mapY(-394)} fill="#fbbf24" fontSize="7.5" fontWeight="700" textAnchor="middle">
                  SUVAN INTL AIRPORT
                </text>
                <text x={mapX(-40)} y={mapY(340)} fill="#bae6fd" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  SOUTHPORT
                </text>

                {/* Pay 'n' Spray Markers */}
                {[
                  { x: 95, z: 96 },
                  { x: -65, z: 16 },
                  { x: 335, z: 16 },
                  { x: -65, z: 315 },
                  { x: 72, z: -305 },
                ].map((sp, i) => (
                  <rect
                    key={`sp-${i}`}
                    x={mapX(sp.x) - 4}
                    y={mapY(sp.z) - 4}
                    width="8"
                    height="8"
                    fill="#2dd4bf"
                    stroke="#0f172a"
                    strokeWidth="1.3"
                  />
                ))}

                {/* Helipad Markers (All 4 Cities) */}
                {[
                  { x: -144, z: 72 },
                  { x: 408, z: -92 },
                  { x: 14, z: 388 },
                  { x: -16, z: -408 },
                ].map((hp, i) => (
                  <g key={`hp-${i}`} transform={`translate(${mapX(hp.x)}, ${mapY(hp.z)})`}>
                    <circle r="6" fill="#0284c7" stroke="#f8fafc" strokeWidth="1.2" />
                    <text y="2.8" fill="#ffffff" fontSize="7.5" fontWeight="800" textAnchor="middle">
                      H
                    </text>
                  </g>
                ))}

                {/* Clickable Mission Beacons */}
                {MISSIONS.map((m) => {
                  const hex = `#${m.markerColor.toString(16).padStart(6, '0')}`;
                  const mx = mapX(m.startPos.x);
                  const my = mapY(m.startPos.z);
                  return (
                    <g
                      key={m.id}
                      onClick={() => {
                        onStartMission(m.id);
                        onClose();
                      }}
                      className="cursor-pointer"
                    >
                      <title>{`Start ${m.title}`}</title>
                      <circle cx={mx} cy={my} r="7" fill={hex} stroke="#111827" strokeWidth="2" />
                    </g>
                  );
                })}

                {/* Girlfriend Heart Markers */}
                {GIRLFRIENDS.map((gf) => (
                  <g key={gf.id}>
                    <title>{`${gf.name} — ${gf.district}`}</title>
                    <circle
                      cx={mapX(gf.homePos.x)}
                      cy={mapY(gf.homePos.z)}
                      r="6"
                      fill="#f43f5e"
                      stroke="#fff1f2"
                      strokeWidth="1.8"
                    />
                  </g>
                ))}

                {/* Live Player Marker */}
                <circle
                  cx={mapX(hud.playerX)}
                  cy={mapY(hud.playerZ)}
                  r="6"
                  fill="#ffffff"
                  stroke="#18181b"
                  strokeWidth="2.4"
                />
              </svg>

              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-stone-400">
                <span>White: You</span>
                <span aria-hidden="true">·</span>
                <span className="text-rose-400">Pink: Girlfriends</span>
                <span aria-hidden="true">·</span>
                <span className="text-teal-300">Square: Pay &apos;n&apos; Spray</span>
                <span aria-hidden="true">·</span>
                <span className="text-sky-300">H: Helipad</span>
              </div>
            </div>

            {/* Fast Travel Districts */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                Fast Travel
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DISTRICTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      onFastTravel(d.id);
                      onClose();
                    }}
                    className="flex items-center justify-between rounded-md border border-stone-800 bg-[#1c1612] px-3 py-2.5 text-left hover:border-amber-500/60 hover:bg-[#241c16] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-xs text-stone-100 truncate">{d.name}</div>
                      <div className="text-[11px] text-stone-400 truncate">{d.vibe}</div>
                    </div>
                    <Compass className="h-4 w-4 text-amber-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: All 7 Missions */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                Street &amp; Aerial Missions ({hud.completedMissions.length}/{MISSIONS.length} Completed)
              </h3>
              {hud.activeMission && (
                <button
                  type="button"
                  onClick={onCancelMission}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  Cancel Active Mission
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {MISSIONS.map((m) => {
                const completed = hud.completedMissions.includes(m.id);
                const isActive = hud.activeMission?.id === m.id;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border p-3.5 ${
                      isActive
                        ? 'border-amber-500/70 bg-amber-950/25'
                        : 'border-stone-800 bg-[#1c1612]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-xl font-bold tracking-wide text-stone-100">
                          {m.title}
                        </span>
                        {completed && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                            Done
                          </span>
                        )}
                        {isActive && (
                          <span className="text-xs font-semibold text-amber-400">Active</span>
                        )}
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">{m.summary}</p>
                      <div className="flex items-center gap-2 text-xs text-stone-400 tabular-nums">
                        <span>Contact: {m.giver}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-mono">
                          +${m.rewardCash.toLocaleString()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300">+{m.rewardRespect} Respect</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onStartMission(m.id);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded bg-amber-500 px-4 py-2 text-xs font-bold tracking-wider text-stone-950 uppercase hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{isActive ? 'Restart' : completed ? 'Replay' : 'Start'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onSetTime: (tod: TimeOfDay) => void;
  onToggleMute: () => void;
  onSetMusicVolume: (pct: number) => void;
  onSetVehicleVolume: (pct: number) => void;
  onRespawn: () => void;
  onOpenMissions: () => void;
  onOpenFeedback: () => void;
  onOpenQuickstart: () => void;
}

export function PauseModal({
  hud,
  onResume,
  onSetTime,
  onToggleMute,
  onSetMusicVolume,
  onSetVehicleVolume,
  onRespawn,
  onOpenMissions,
  onOpenFeedback,
  onOpenQuickstart,
}: PauseModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-lg bg-[#15110e] border border-stone-700/80 p-6 text-stone-100 shadow-2xl space-y-5">
        <div className="border-b border-stone-800 pb-3">
          <h2 className="font-display text-3xl font-extrabold tracking-wide text-amber-400 uppercase">
            Paused
          </h2>
          <p className="text-xs text-stone-400 mt-0.5 tabular-nums">
            {hud.districtName} · ${hud.cash.toLocaleString()} · Respect {hud.respect}
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
            Time of Day
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-md bg-stone-900 p-1">
            {(['sunset', 'noon', 'night'] as TimeOfDay[]).map((tod) => (
              <button
                key={tod}
                type="button"
                onClick={() => onSetTime(tod)}
                className={`rounded py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  hud.timeOfDay === tod
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                {tod}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 rounded-md bg-[#1c1612] border border-stone-800 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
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

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-medium">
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

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-medium">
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
          </div>
        </div>

        <div className="rounded-md bg-[#1c1612] border border-stone-800 p-3.5 text-xs text-stone-300 space-y-1.5">
          <div className="font-semibold text-stone-100 mb-1">Controls</div>
          <div className="flex justify-between">
            <span className="text-stone-400">Move / Drive / Fly</span>
            <span className="font-mono">WASD / Arrows</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Enter Tractor, Car, Bike or Chopper</span>
            <span className="font-mono">F</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Date Nearby Girlfriend</span>
            <span className="font-mono">E</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Switch Protagonist / Special Ability</span>
            <span className="font-mono">V / Q</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Aim / Fire or Punch</span>
            <span className="font-mono">R-Click / L-Click or J</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Switch Weapon ↔ Bare Hands / Arsenal</span>
            <span className="font-mono">Tab / 1–6</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Drift / Jump / Heli Ascend</span>
            <span className="font-mono">Space</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Nitro / Sprint / Heli Descend</span>
            <span className="font-mono">Shift</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">SuvanPhone / Map / Cheats</span>
            <span className="font-mono">/ · M · `</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Camera Angles / Zoom</span>
            <span className="font-mono">C / Scroll</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Rearview (Hold) / Free-Look</span>
            <span className="font-mono">Alt / [</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-400">Lowrider Hydraulics / Radio</span>
            <span className="font-mono">X / R</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full rounded bg-amber-500 py-2.5 font-display text-lg font-bold tracking-wider text-stone-950 uppercase hover:bg-amber-400 transition-colors cursor-pointer"
          >
            Resume
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenMissions}
              className="rounded border border-stone-700 bg-stone-900 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Map &amp; Missions
            </button>
            <button
              type="button"
              onClick={onRespawn}
              className="rounded border border-stone-700 bg-stone-900 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Return to Grove
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenQuickstart}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-emerald-600/70 bg-stone-900 py-2 text-xs font-semibold text-emerald-300 hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Quickstart Guide</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <ShareButton label="Share Game" className="w-full justify-center py-2 text-xs font-semibold" />
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center justify-center gap-1.5 rounded border border-sky-600/70 bg-stone-900 py-2 text-xs font-semibold text-sky-300 hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>Send Feedback</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface EndStateOverlayProps {
  kind: 'wasted' | 'busted';
  onRespawn: () => void;
}

export function EndStateOverlay({ kind, onRespawn }: EndStateOverlayProps) {
  const isBusted = kind === 'busted';
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/80 p-6 text-center"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="space-y-4 max-w-md"
      >
        <h2
          className={`font-display text-6xl sm:text-7xl font-extrabold tracking-widest uppercase drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] ${
            isBusted ? 'text-amber-400' : 'text-rose-500'
          }`}
        >
          {isBusted ? 'BUSTED' : 'WASTED'}
        </h2>
        <p className="text-sm sm:text-base text-stone-200">
          {isBusted
            ? 'The LSPD boxed you in. Paid $250 bail — your Sabre GT is waiting back at Grove.'
            : 'Discharged from Suvan Capital General Hospital ($200 medical fee) — reborn and ready.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onRespawn}
            className="inline-flex items-center gap-2 rounded bg-amber-500 px-6 py-3 font-display text-lg font-bold tracking-wider text-stone-950 uppercase hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isBusted ? 'Respawn at Grove' : 'Reborn at Hospital'}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface CheatPadModalProps {
  neverWanted: boolean;
  onClose: () => void;
  onActivateCheat: (code: string) => void;
}

export function CheatPadModal({
  neverWanted,
  onClose,
  onActivateCheat,
}: CheatPadModalProps) {
  const [typedCode, setTypedCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = typedCode.trim().toUpperCase();
    if (!norm) return;
    const isKnown =
      norm === 'SICK' ||
      norm === 'CARRY' ||
      CHEAT_CODES.some((c) => c.code === norm || c.aliases.includes(norm));
    if (!isKnown) {
      setErrorMsg(`Unknown cheat code "${norm}"`);
      return;
    }
    setErrorMsg(null);
    setTypedCode('');
    onActivateCheat(norm);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/78 p-4"
    >
      <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-lg bg-[#15110e] border border-emerald-700/60 p-5 sm:p-6 text-stone-100 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-emerald-400">
              <Terminal className="h-5 w-5" />
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide uppercase">
                Suvan City Cheat Codes
              </h2>
            </div>
            <p className="mt-1 text-xs text-stone-400">
              Type a code below and press Enter, click Activate, or type the code directly while playing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
            aria-label="Close cheat codes"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitCode} className="space-y-1.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={typedCode}
              onChange={(e) => {
                setTypedCode(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter cheat code (e.g. HESOYAM, LUXURY, UZUMYMW)..."
              autoFocus
              className="flex-1 rounded-md border border-stone-700 bg-stone-950 px-3 py-2 font-mono text-xs sm:text-sm tracking-wider text-emerald-300 placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-stone-950 hover:bg-emerald-400 cursor-pointer shrink-0"
            >
              Apply
            </button>
          </div>
          {errorMsg && <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>}
        </form>

        <div className="space-y-2">
          {CHEAT_CODES.map((ch) => {
            const isNeverWantedOn = ch.code === 'AEZAKMI' && neverWanted;
            return (
              <div
                key={ch.code}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-stone-800 bg-[#1c1612] p-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-stone-900 border border-emerald-600/50 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-emerald-400">
                      {ch.code}
                    </span>
                    <span className="text-sm font-semibold text-stone-100 truncate">
                      {ch.label}
                    </span>
                  </div>
                  <p className="text-xs text-stone-400">{ch.description}</p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onActivateCheat(ch.code);
                  }}
                  className={`rounded px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isNeverWantedOn
                      ? 'bg-emerald-600 text-stone-950 hover:bg-emerald-500'
                      : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                  }`}
                >
                  {isNeverWantedOn ? 'Turn Off' : 'Activate'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
