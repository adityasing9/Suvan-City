# Suvan City

An open-world 3D action-sandbox game built with **Next.js 15**, **React 19**, **Three.js**, **Tailwind CSS v4**, and the **Web Audio API**. Explore 4 interconnected cities, 2 rural villages, an international airport, flowing rivers connected to the Pacific Ocean, a drivable freight train and elevated sky metro, 29 vehicles (including custom 3D `.glb` models) with unique real-life synthesized engine sounds, 5 playable protagonists, 8 missions, a 5-star police wanted system, swimming, paragliding, and a full in-game smartphone.

**Live Production URL:** https://suvancity.vercel.app  
**Repository:** https://github.com/adityasing9/Suvan-City

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Playable Protagonists & Crew](#playable-protagonists--crew)
3. [World Map, Cities, Villages & Landmarks](#world-map-cities-villages--landmarks)
4. [Vehicles & Traffic AI (29 Types)](#vehicles--traffic-ai-29-types)
5. [Crash Physics & Visuals](#crash-physics--visuals)
6. [Procedural Audio Engine & Radio Stations](#procedural-audio-engine--radio-stations)
7. [Weapons, Wanted Level & Missions](#weapons-wanted-level--missions)
8. [Camera Modes, Weather & Time of Day](#camera-modes-weather--time-of-day)
9. [HUD, SuvanPhone, Tactical Map & Cheat Codes](#hud-suvanphone-tactical-map--cheat-codes)
10. [Train, Sky Metro, Swimming & Paragliding](#train-sky-metro-swimming--paragliding)
11. [Save System & Persistence](#save-system--persistence)
12. [Project Architecture & File Map](#project-architecture--file-map)
13. [Controls](#controls)
14. [Run Locally & Deploy](#run-locally--deploy)

---

## Tech Stack

- **Framework:** Next.js `15.4.9` (App Router) & React `19.2.1`
- **3D Rendering:** Three.js `0.187.0` (`WebGLRenderer`, procedural geometry + `GLTFLoader` for `.glb` vehicles, characters, and cat companion, dynamic Sunset/Noon/Night lighting, rain particles, headlights, and shadow mapping)
- **Styling & UI:** Tailwind CSS `4.1.11`, Lucide React icons, Motion (`motion/react`)
- **Audio:** Zero-asset procedural **Web Audio API** synthesizer (`SoundEngine` in `lib/game/audio.ts`)
- **Persistence:** Browser `localStorage` (`san_palma_save_v1` in `lib/game/storage.ts`)

---

## Playable Protagonists & Crew

Switch between **5 protagonists** anytime with **`V`** (or via the bottom-right Crew Switcher):

1. **Marcus** — Driving Focus special ability; Grove Cul-de-Sac crew leader
2. **Dante** — Tactical / combat specialist
3. **Vince** — Heavy muscle & street brawler
4. **Lucia** — Custom 3D `.glb` character model (`public/models/lucia.glb`) with full animated body movement
5. **Elena** — Custom 3D `.glb` character model (`public/models/elena.glb`) with full animated body movement

Also includes 3 interactive city friends (**Riya**, **Camila**, **Ananya**) with scenic meetups, carry/dance animations, and affinity progression (`E` / `B`).

---

## World Map, Cities, Villages & Landmarks

Suvan City spans an interconnected open world (`-235..555` X and `-470..450` Z):

1. **Suvan City (Capital City)** *(Center)* — Capital City Hall & Golden Dome, **Suvan Capital General Hospital** (`x = -68, z = -56`, press `E` for free full heal), **Suvan Central Park** (`x = -80, z = 80`), walk-up **Shops** (**Burger Shot**, **24/7 SuperMart**, **Ammu-Nation**, **Suvan Roast Cafe**), Pacific Bank, Grove Cul-de-Sac, and Santa Playa Beach & Marina.
2. **Venturas City** *(East)* — Connected via the **Inter-City Suspension Bridge** (`z = 40`) over the **Eastport River**, featuring high-rise towers, helipad, and strip avenues.
3. **Southport Harbor** *(South)* — Connected via the **Southport Causeway** (`x = -40`) over the **South Bay River** (connected directly to the Pacific Ocean), featuring docks, cargo yards, and harbor cruisers.
4. **Northwood Valley & Himalayas** *(North)* — Connected via the **Mountain Pass Highway** (`x = 40`), featuring dense pine forests, snow-capped **Himalayan Peaks**, and **Cascading Waterfalls** feeding the river network.
5. **Suvan Desert** *(Southeast)* — Golden sand dunes, saguaro cacti, desert oasis pond, and roaming camels.
6. **Suvan International Airport** *(Far East)* — Lit `230m` runway, terminal, `30m` ATC tower, hangars, and parked Pacific Prop Jets & Maverick helicopters.
7. **Villages** — **Paleto Creek Village** *(Northwest)* and **East Valley Village** *(Southeast)* with rural cottages, pastures, and cows.
8. **Live 3D Wildlife & Pedestrians** — Deer in forests, cows in villages, camels in the desert, dogs in parks, seagulls over the coast/waterfalls, a cat companion model (`public/models/cat.glb`), and **48 scaled pedestrians** (`1.3x` character scale) strolling sidewalks across all 4 cities.

---

## Vehicles & Traffic AI (29 Types)

### Custom 3D `.glb` Vehicles (`public/models/`)
- `ferrari` — **Ferrari Daytona SP3** (`ferrari_daytona.glb`)
- `cuda` — **1971 Plymouth Hemi 'Cuda** (`hemi_cuda.glb`)
- `diablo` — **2000 Lamborghini Diablo GT** (`diablo.glb`)
- `aston` — **2020 Aston Martin Vantage GTE** (`aston.glb`)
- `c63` — **2017 LB-Works Mercedes-Benz C63** (`c63.glb`)
- `hellcat` — **2015 Dodge Challenger SRT Hellcat** (`hellcat.glb`)
- `muscle` — **Classic Muscle Coupe** (`muscle.glb`)
- `kamaz` — **Kamaz-Master 43509 Dakar Rally Truck** (`kamaz.glb`)
- `bus` — **Brisbane Metro Hess Lightram 25 Bus** (`bus.glb`)

### Additional Road, Off-Road, Sea, Air & Rail Vehicles
- **Cars:** `sabre`, `banshee`, `infernus`, `comet`, `kuruma`, `dominator`, `voodoo`, `taxi`, `cruiser` (Police Interceptor), `rancher`
- **Heavy & Rural:** `tractor` (Swaraj 855), `truck` (Semi Hauler)
- **Two-Wheelers:** `nrg500` (Superbike), `sanchez` (Dirt Bike), `cycle` (BMX Bicycle)
- **Sea:** `ship` (Harbor Cruiser)
- **Air:** `maverick` (Helicopter), `aeroplane` (Pacific Prop Jet)
- **Rail:** `train` (Suvan Freight Express), `metro` (Elevated Sky Metro Monorail)

### Moving Traffic & GTA-Style Stop-and-Enter
- All road vehicles across Suvan Capital, Venturas, Southport, Northwood, and both villages cruise along right-hand lanes and turn cleanly at intersections (`getCityRoadGrid` + `updateTrafficAndPolice`).
- Walking in front of (or right beside) any moving traffic vehicle on foot causes the driver to honk and brake rapidly to a full stop so you can press **`F`** to enter and drive it—just like GTA.
- Street vehicles achieve top speed on paved roads and lose speed off-road; off-road rigs (`tractor`, `rancher`, `sanchez`, `cycle`) maintain traction on dirt and grass.

---

## Crash Physics & Visuals

- Colliding with buildings, obstacles, or other vehicles at speed triggers `onVehicleCollision`:
  - **Visual Banner:** Displays a bold red **`CRASH!`** or **`HEAVY CRASH!`** banner with impact speed (MPH) and remaining vehicle health (`%`).
  - **Effects:** Spawns amber & red spark bursts, triggers camera shake + brief hitstop on heavy impacts, plays metallic impact audio, and reduces vehicle health (reaching `0%` triggers `WASTED`).

---

## Procedural Audio Engine & Radio Stations

Built procedurally in `lib/game/audio.ts` (`SoundEngine`):

- **29 Unique Real-Life Vehicle Sound Profiles:** Each `VehicleKind` uses its own acoustic profile (`PROFILES` table) with dynamic oscillator waveforms (`sawtooth`, `triangle`, `square`, `sine`), 1–7 gear shifts, idle cam lope, supercharger whine (`hellcat`), turbo spool/blow-off (`infernus`, `aston`, `banshee`, `kuruma`, `kamaz`), flat-6 boxer zing (`comet`), low-RPM diesel chug (`tractor`), mechanical chain tick (`cycle`), twin-blade rotor chop (`maverick`), jet turbine (`aeroplane`), rail clack (`train`), electric traction hum (`metro`, `bus`), and marine diesel + wake (`ship`).
- **Weapon Sound:** Firing weapons (`playGunshot`) synthesizes the rhythmic low-RPM tractor diesel chug-thump.
- **6 Radio Stations (`R` to cycle):**
  - `0`: Radio Off
  - `1`: **Radio Suvan · West Coast G-Funk**
  - `2`: **Bounce FM · Funk & Disco**
  - `3`: **K-Desert · Highway Rock**
  - `4`: **Suvan Nights · 80s Synthwave**
  - `5`: **Club Suvan · Deep House**
  - `6`: **Sunset Lo-Fi · Coastal Chill**
- **World & Police Audio:** Dual-mode LSPD wail/yelp sirens, horns (`H`), tire drift screech, and rainstorm ambience.

---

## Weapons, Wanted Level & Missions

- **6 Weapons (`1`–`6`):** `Fists`, `9mm Pistol`, `Micro SMG`, `12-Gauge Shotgun`, `Carbine Rifle`, `RPG Launcher`.
- **5-Star Wanted System:** Crimes escalate LSPD Heat (1–5 stars), spawning pursuing police cruisers and officers with live **Busted / Escape** meters.
- **8 Street, Aerial & Heist Missions** (`lib/game/missions.ts`):
  1. `Grove Street Turf`
  2. `Midtown Turf Takedown`
  3. `Sunset Boulevard Sprint`
  4. `Pier Hotwire`
  5. `Vinewood Supply Drop`
  6. `Heat Wave Evasion`
  7. `Skyline Chopper Run`
  8. `The Suvan City Bank Score`

---

## Camera Modes, Weather & Time of Day

- **6 Camera Modes (`C` to cycle, `[` for Free-Look):**
  - `medium` (Default Chase), `far` (Wide Chase), `first_person` (Hood/FPS), `close` (Action Close), `cinematic` (Dynamic Angles), `top_down` (Classic Overhead).
- **Time of Day:** `Sunset`, `Noon`, and `Night` (with automatic vehicle headlight beams and street/airport lighting).
- **Weather:** Clear or dynamic **Rainstorm** with 3D rain particle streaks and ambient rain audio.

---

## HUD, SuvanPhone, Tactical Map & Cheat Codes

- **HUD (`components/game/GameHud.tsx`):**
  - **Enlarged Minimap Radar (`300×180`):** Live rotating GTA-style radar showing roads, rivers, bridges, and mission/player blips.
  - **Character & Vehicle Health:** Explicit **Character HP %**, **Armor %**, **Special Ability %**, and **Vehicle HP %** bars (color-coded green/amber/red) both under the minimap and inside the bottom-right speedometer panel.
  - **Speedometer & Gear Cluster:** Live MPH, Nitro %, Altitude (FT in helicopters), and Weapon Selector.
- **Tactical Map & Missions (`Tab` — `components/game/GameModals.tsx`):** Enlarged interactive SVG map of all cities, villages, bridges, rivers, rail/metro routes, shops, hospital, helipads, mission beacons, and one-click Fast Travel.
- **SuvanPhone (`/` — `components/game/SmartphoneOverlay.tsx`):** Mechanic vehicle delivery, Ammu-Nation weapon orders, Quick Heist / Missions, Weather & Time-of-Day controls, Radio, and Inter-City Transit.
- **Cheat Codes (`` ` `` — `lib/game/models.ts`):**
  - `HESOYAM` (`MONEY`) — Full Health, Armor, Vehicle Repair & `+$250,000`
  - `AEZAKMI` (`NOCOPS`) — Clear Wanted Stars & Toggle Never Wanted
  - `UZUMYMW` (`GUNS`, `WEAPON`) — Unlock All Weapons + Carbine + RPG + 999 Ammo
  - `LUXURY` (`PDNEJOH`, `SUPERCAR`) — Spawn Infernus GT Supercar
  - `BIKE` (`NRG500`, `MOTO`) — Spawn NRG-500 Superbike
  - `CHOPPER` (`OHDUDE`, `HELI`) — Spawn Maverick Helicopter
  - `LOWRIDER` (`VOODOO`) — Spawn Voodoo Hydraulic Lowrider
  - `TRACTOR` — Spawn Swaraj 855 Tractor
  - `MAXHEAT` — Trigger 5-Star LSPD Pursuit

---

## Train, Sky Metro, Swimming & Paragliding

- **Freight Train (`x = 156`):** Board at **Northwood Rail Station** (`149, -320`), **Suvan Central Rail** (`149, 40`), or **Southport Rail Terminal** (`149, 340`).
- **Elevated Sky Metro (`z = -40, y = 14.35`):** Board via street-level elevator pads at **Downtown** (`0, -51`), **Venturas** (`360, -51`), or **Airport** (`456, -51`).
- **Rail Controls:** Press `F` on a station pad to board, `W/S` to drive, `Space` to brake, `H` for horn, `F` to exit.
- **Swimming:** Enter any deep ocean or river water (`WASD` swim, `Shift` fast swim, `Space` climb onto docks/land).
- **Paragliding:** Press `G` on foot to deploy/stow (`W/S` glide, `A/D` turn, `Space` lift, `Shift` dive).

---

## Save System & Persistence

`lib/game/storage.ts` automatically persists player progress to `localStorage` under `san_palma_save_v1`:
- Cash, Respect, Completed Missions, Collected Stashes, Best Stunt Jump Distance (`m`), Camera Mode, Free-Look toggle, Time of Day, Music/Vehicle Volume (`%`), and Friend Affinity (`riya`, `camila`, `ananya`).

---

## Project Architecture & File Map

```text
suvan-city/
├── app/
│   ├── layout.tsx              # Root layout & fonts
│   ├── page.tsx                # Main entry rendering SanPalmaGame
│   └── globals.css             # Tailwind CSS v4 styles
├── components/game/
│   ├── SanPalmaGame.tsx        # React wrapper mounting Three.js engine & modals
│   ├── TitleScreen.tsx         # Launch screen & cast selector
│   ├── GameHud.tsx             # Radar minimap, HP/Armor/Vehicle health, speedometer, banners
│   ├── GameModals.tsx          # Tactical Map & Missions modal, Pause/Settings, Cheats pad
│   └── SmartphoneOverlay.tsx   # SuvanPhone in-game smartphone UI
├── lib/game/
│   ├── engine.ts               # Core Three.js loop, physics, traffic AI, crashes, missions, radar
│   ├── world.ts                # Multi-city terrain, roads, bridges, rivers, airport, buildings
│   ├── models.ts               # Procedural vehicle/animal/prop meshes, GLB helpers, cheats
│   ├── characters.ts           # Stylized 3D characters, animations, pedestrian & crew presets
│   ├── audio.ts                # Procedural Web Audio engine (29 vehicle profiles, SFX, radio)
│   ├── missions.ts             # 8 mission definitions
│   ├── textures.ts             # Procedural canvas textures (asphalt, grass, water, shadows)
│   ├── storage.ts              # LocalStorage persistence
│   └── types.ts                # Shared TypeScript interfaces & VehicleKind definitions
└── public/
    ├── models/                 # Custom .glb 3D vehicles, characters, and cat companion
    └── images/                 # Protagonist & character portraits
```

---

## Controls

| Key | Action |
|---|---|
| `WASD` / `Arrow Keys` | Move / Drive / Fly / Sail / Swim |
| `Space` | Jump / Handbrake / Helicopter Ascend / Rail Brake |
| `Shift` | Sprint / Nitro Boost / Helicopter Descend / Fast Swim |
| `F` | Enter / Exit Vehicle, Ship, Helicopter, Aeroplane, Train, or Sky Metro |
| `G` | Deploy / Stow Paraglider |
| `E` | Interact (Hospital Heal, Shops, Friends/Meetups) |
| `Q` | Activate Character Special Ability |
| `V` | Switch Playable Protagonist (`Marcus`, `Dante`, `Vince`, `Lucia`, `Elena`) |
| `1`–`6` | Select Weapon (`Fists`, `Pistol`, `SMG`, `Shotgun`, `Rifle`, `RPG`) |
| `Left Click` / `J` | Fire Weapon / Punch |
| `H` | Vehicle / Train Horn |
| `R` | Cycle Radio Station |
| `C` | Cycle Camera Angle |
| `[` | Toggle Free-Look Camera |
| `/` | Open **SuvanPhone** |
| `Tab` | Open **Tactical Map & Missions** |
| `` ` `` | Open **Cheat Codes Pad** |
| `Esc` | Pause Menu |

---

## Run Locally & Deploy

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

Production builds are deployed on Vercel at **https://suvancity.vercel.app**.
