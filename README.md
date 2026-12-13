# Suvan City

An open-world 3D action-sandbox game built with **Next.js 15**, **React 19**, **Three.js**, **Tailwind CSS v4**, and the **Web Audio API**, featuring 4 interconnected cities, 2 rural villages, an international airport, flowing rivers connected to the Pacific Ocean, drivable freight train and elevated sky metro, 29 vehicles (including custom 3D `.glb` models) with unique real-life synthesized engine sounds, 5 playable protagonists, missions, wanted system, swimming, paragliding, and a full in-game smartphone.

**Live Production URL:** https://suvancity.vercel.app  
**Repository:** https://github.com/adityasing9/Suvan-City

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Playable Protagonists & Crew](#playable-protagonists--crew)
3. [World Map & Regions](#world-map--regions)
4. [Vehicles & Traffic AI (29 Types)](#vehicles--traffic-ai-29-types)
5. [Audio Engine (Web Audio API)](#audio-engine-web-audio-api)
6. [Weapons, Wanted Level & Missions](#weapons-wanted-level--missions)
7. [HUD, SuvanPhone, Map & Cheats](#hud-suvanphone-map--cheats)
8. [Train, Sky Metro, Swimming & Paragliding](#train-sky-metro-swimming--paragliding)
9. [Project Architecture & File Map](#project-architecture--file-map)
10. [Controls](#controls)
11. [Run Locally & Deploy](#run-locally--deploy)

---

## Tech Stack

- **Framework:** Next.js `15.4.9` (App Router) & React `19.2.1`
- **3D Rendering:** Three.js `0.187.0` (`WebGLRenderer`, procedural geometry + `GLTFLoader` for custom `.glb` vehicles and characters, dynamic time-of-day lighting for Sunset / Noon / Night, weather/rain particles, shadows, and headlights)
- **Styling & UI:** Tailwind CSS `4.1.11`, Lucide React icons, Motion (`motion/react`)
- **Audio:** Zero-asset procedural **Web Audio API** synthesizer (`SoundEngine` in `lib/game/audio.ts`)
- **Persistence:** `localStorage` save/load (`lib/game/storage.ts`) for cash, respect, completed missions, and stats

---

## Playable Protagonists & Crew

Switch between **5 protagonists** anytime with **`V`** (or via the bottom-right Crew Switcher):

1. **Marcus** — Driving Focus special ability; Grove Cul-de-Sac crew leader
2. **Dante** — Tactical / combat specialist
3. **Vince** — Heavy muscle & street brawler
4. **Lucia** — Custom 3D `.glb` character model (`public/models/lucia.glb`) with animated body movement
5. **Elena** — Custom 3D `.glb` character model (`public/models/elena.glb`) with animated body movement

Also includes 3 interactive city friends/social spots (**Riya**, **Camila**, **Ananya**) with scenic meetups and activities (`E` / `B`).

---

## World Map & Regions

Suvan City spans a large multi-city open world (`PLAYABLE_MIN/MAX` across `-235..555` X and `-470..450` Z):

1. **Suvan City (Capital City)** *(Center)* — Capital City Hall & Golden Dome, **Suvan Capital General Hospital** (`x = -68, z = -56`, press `E` for free full heal), **Suvan Central Park** (`x = -80, z = 80`), walk-up **Shops** (**Burger Shot**, **24/7 SuperMart**, **Ammu-Nation**, **Suvan Roast Cafe**), Pacific Bank, Grove Cul-de-Sac, and Santa Playa Beach & Marina.
2. **Venturas City** *(East)* — Connected via the **Inter-City Suspension Bridge** (`z = 40`) over the **Eastport River**, featuring high-rise towers, helipad, and strip roads.
3. **Southport Harbor** *(South)* — Connected via the **Southport Causeway** (`x = -40`) over the **South Bay River** (flowing directly into the Pacific Ocean), featuring docks, cargo yards, and harbor cruisers.
4. **Northwood Valley & Himalayas** *(North)* — Connected via the **Mountain Pass Highway** (`x = 40`), featuring dense pine forests, snow-capped **Himalayan Peaks**, and **Cascading Waterfalls** feeding the rivers.
5. **Suvan Desert** *(Southeast)* — Golden sand dunes, saguaro cacti, desert oasis pond, and roaming camels.
6. **Suvan International Airport** *(Far East)* — Lit `230m` runway, terminal, `30m` ATC tower, hangars, and parked aeroplanes & helicopters.
7. **Villages** — **Paleto Creek Village** *(Northwest)* and **East Valley Village** *(Southeast)* with rural cottages, pastures, and cows.
8. **Live 3D Wildlife & Pedestrians** — Deer in forests, cows in villages, camels in the desert, dogs in parks, seagulls over the coast/waterfalls, and 48 scaled pedestrians strolling sidewalks across all 4 cities.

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
- Road vehicles across all 4 cities and both villages actively cruise along right-hand lanes and turn at intersections (`getCityRoadGrid` + `updateTrafficAndPolice`).
- Walking in front of (or right beside) any moving traffic vehicle on foot causes it to honk and brake rapidly to a full stop so you can press **`F`** to enter and drive it—just like GTA.
- Street vehicles reach full speed on paved roads and slow down off-road; off-road vehicles (`tractor`, `rancher`, `sanchez`, `cycle`) retain strong off-road traction.

---

## Audio Engine (Web Audio API)

Built procedurally in `lib/game/audio.ts` (`SoundEngine`):

- **29 Unique Real-Life Vehicle Sound Profiles:** Each `VehicleKind` has its own acoustic profile (oscillator waveforms `sawtooth`/`triangle`/`square`/`sine`, 1–7 gears, idle cam lope, supercharger whine on `hellcat`, turbo whistle/blow-off on `infernus`/`aston`/`banshee`/`kuruma`/`kamaz`, flat-6 boxer zing on `comet`, low-RPM diesel chug on `tractor`, mechanical chain tick on `cycle`, twin-blade rotor chop on `maverick`, jet turbine on `aeroplane`, rail clack on `train`, electric traction hum on `metro`/`bus`, and marine diesel + wake on `ship`).
- **Weapon Sound:** Firing weapons (`playGunshot`) synthesizes the rhythmic low-RPM tractor diesel chug-thump.
- **World & Police Audio:** Dual-mode LSPD wail/yelp sirens, vehicle horns (`H`), tire drift screech, impact crashes, rainstorm ambience, and **6 Radio Stations** (`R` to cycle).

---

## Weapons, Wanted Level & Missions

- **6 Weapons (`1`–`6`):** `Fists`, `9mm Pistol`, `Micro SMG`, `12-Gauge Shotgun`, `Carbine Rifle`, `RPG Launcher`.
- **5-Star Wanted System:** Committing crimes escalates LSPD Heat (1–5 stars), spawning pursuing police cruisers and officers with live Busted/Escape meters.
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

## HUD, SuvanPhone, Map & Cheats

- **HUD (`components/game/GameHud.tsx`):**
  - Enlarged bottom-left **GTA V Rectangular Minimap Radar** (`300×180`) with **Character HP %**, **Armor %**, **Special Ability %**, and **Vehicle HP %** bars.
  - Bottom-right **Crew Switcher**, **Speedometer (MPH)**, **Vehicle Health bar**, **Nitro bar**, and **Weapon Selector**.
  - Center **Cinematic Banners** including **`CRASH!`** / **`HEAVY CRASH!`** alerts with impact speed and remaining vehicle health on collisions, plus mission/stunt/district banners.
- **Tactical Map & Missions (`Tab` — `components/game/GameModals.tsx`):** Large interactive SVG world map showing all cities, bridges, rivers, rail/metro lines, shops, hospital, helipads, mission beacons, and one-click Fast Travel.
- **SuvanPhone (`/` — `components/game/SmartphoneOverlay.tsx`):** Mechanic vehicle delivery, Ammu-Nation weapon orders, Quick Heist / Missions, Weather & Time-of-Day controls, Radio, and Inter-City Transit.
- **Cheat Codes (`` ` ``):** `HESOYAM`, `AEZAKMI`, `UZUMYMW`, `LUXURY`, `BIKE`, `CHOPPER`, `LOWRIDER`, `TRACTOR`, `MAXHEAT`.

---

## Train, Sky Metro, Swimming & Paragliding

- **Freight Train (`x = 156`):** Board at **Northwood Rail Station** (`149, -320`), **Suvan Central Rail** (`149, 40`), or **Southport Rail Terminal** (`149, 340`).
- **Elevated Sky Metro (`z = -40, y = 14.35`):** Board via street-level elevator pads at **Downtown** (`0, -51`), **Venturas** (`360, -51`), or **Airport** (`456, -51`).
- **Rail Controls:** Press `F` on a station pad to board, `W/S` to drive, `Space` to brake, `H` for horn, `F` to exit.
- **Swimming:** Enter any deep ocean or river water (`WASD` swim, `Shift` fast swim, `Space` climb out).
- **Paragliding:** Press `G` on foot to deploy/stow (`W/S` glide, `A/D` turn, `Space` lift, `Shift` dive).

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
│   ├── engine.ts               # Core Three.js game loop, physics, traffic AI, missions, radar
│   ├── world.ts                # Multi-city terrain, roads, bridges, rivers, airport, buildings
│   ├── models.ts               # Procedural vehicle/animal/prop meshes + GLB helpers
│   ├── characters.ts           # Stylized 3D characters, animations, pedestrian & crew presets
│   ├── audio.ts                # Procedural Web Audio engine (29 vehicle profiles, SFX, radio)
│   ├── missions.ts             # 8 mission definitions, districts, shops, cheats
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
| `E` | Interact (Hospital Heal, Shops, Girlfriends/Meetups) |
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
