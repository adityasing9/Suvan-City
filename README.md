<div align="center">

# 🌆 SUVAN CITY

**An Open-World 3D Action-Sandbox Game Built with Next.js 15, Three.js & Procedural Web Audio**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-suvancity.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://suvancity.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.4.9-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.1-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-049ef4?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.11-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

Explore **4 interconnected cities**, **2 rural villages**, an **international airport**, **flowing rivers & ocean**, **drivable train & elevated sky metro**, **29 vehicles** (including custom `.glb` supercars, muscle cars, trucks & bus) with **unique real-life synthesized engine sounds**, **5 playable protagonists**, **8 missions**, **5-star police pursuits**, **swimming**, **paragliding**, and **SuvanPhone**.

[Play Live](https://suvancity.vercel.app) · [World Map](#-world-map--regions) · [Vehicles](#-vehicles--traffic-ai-29-types) · [Audio Engine](#-procedural-audio-engine--radio) · [Controls](#-controls) · [Run Locally](#-run-locally)

</div>

---

## ✨ Highlights

| Feature | Details |
|---|---|
| 🌍 **Multi-City Open World** | **Suvan City (Capital)**, **Venturas City**, **Southport Harbor**, **Northwood Valley & Himalayas**, **Suvan Desert**, **Suvan International Airport**, plus **Paleto Creek** & **East Valley** villages |
| 🚗 **29 Unique Vehicles** | Custom 3D `.glb` supercars, muscle cars, Dakar truck & articulated bus alongside bikes, cycles, ships, jets, helicopters, freight train, and sky metro |
| 🔊 **29 Real-Life Engine Sounds** | Zero-asset **Web Audio API** synthesizer with per-vehicle waveforms, 1–7 gear shifts, supercharger/turbo whine, diesel chug, and tractor gunshot audio |
| 🚦 **GTA-Style Living Traffic** | Vehicles cruise right-hand lanes across all cities and honk + brake to a full stop when you step in front so you can press `F` to enter |
| 💥 **Crash & Health HUD** | Bold **`CRASH!`** / **`HEAVY CRASH!`** alerts with impact MPH, sparks, camera shake, enlarged `300×180` radar minimap, and color-coded **Character HP** & **Vehicle HP** bars |
| 📱 **SuvanPhone & Cheats** | In-game smartphone for Mechanic delivery, Ammu-Nation, Quick Heist, Weather/Time, and Inter-City Transit — plus 9 classic cheat codes |

---

## 🎭 Playable Protagonists & Crew

Switch between **5 protagonists** anytime with **`V`** or the bottom-right Crew Switcher:

| Character | Model | Role & Highlights |
|---|---|---|
| **Marcus** | Stylized 3D | Grove Cul-de-Sac crew leader · *Driving Focus* special ability |
| **Dante** | Stylized 3D | Tactical & street combat specialist |
| **Vince** | Stylized 3D | Heavy muscle & brawler |
| **Lucia** | Custom `.glb` (`lucia.glb`) | Animated 3D character with full moving limbs |
| **Elena** | Custom `.glb` (`elena.glb`) | Animated 3D character with full moving limbs |

> **City Friends:** Meet **Riya**, **Camila**, and **Ananya** around the map (`E` to interact, `B` for Meetup Menu) with scenic spots, carry/dance poses, and persistent affinity tracking.

---

## 🗺️ World Map & Regions

Spanning `-235..555` X and `-470..450` Z, connected by bridges, highways, rivers, and rail:

| Region | Location | Key Landmarks & Activities |
|---|---|---|
| **Suvan City *(Capital)*** | Center | Capital City Hall & Golden Dome, **Suvan Capital General Hospital** (`-68, -56`, press `E` to heal), **Suvan Central Park** (`-80, 80`), **Burger Shot**, **24/7 SuperMart**, **Ammu-Nation**, **Suvan Roast Cafe**, Pacific Bank, Grove Cul-de-Sac, Santa Playa Beach |
| **Venturas City** | East | Connected via **Inter-City Suspension Bridge** (`z = 40`) over **Eastport River** · High-rise towers, helipad & strip avenues |
| **Southport Harbor** | South | Connected via **Southport Causeway** (`x = -40`) over **South Bay River** (linked to Pacific Ocean) · Docks, cargo yards & harbor cruisers |
| **Northwood Valley & Himalayas** | North | Connected via **Mountain Pass Highway** (`x = 40`) · Pine forests, snow-capped **Himalayan Peaks** & **Cascading Waterfalls** |
| **Suvan Desert** | Southeast | Golden sand dunes, saguaro cacti, desert oasis pond & roaming camels |
| **Suvan Intl Airport** | Far East | Lit `230m` runway, terminal, `30m` ATC tower, hangars & parked Pacific Prop Jets + Mavericks |
| **Villages** | NW & SE | **Paleto Creek Village** (NW) & **East Valley Village** (SE) with cottages, pastures & cows |
| **Wildlife & Crowd** | World-wide | Deer, cows, camels, dogs, seagulls, `cat.glb` companion, and **48 scaled pedestrians** (`1.3×`) across all 4 cities |

---

## 🚘 Vehicles & Traffic AI (29 Types)

- **Moving Multi-City Traffic:** Road vehicles actively cruise right-hand lanes and turn at intersections across Suvan Capital, Venturas, Southport, Northwood, and both villages.
- **GTA-Style Stop-and-Enter:** Step in front of (or right next to) any moving vehicle on foot — it honks and brakes rapidly to a full stop so you can press **`F`** to board.
- **Road vs. Off-Road Physics:** Street cars hit top speed on paved roads and slow down off-road; off-road rigs (`tractor`, `rancher`, `sanchez`, `cycle`) retain strong off-road traction.

<details>
<summary><strong>📋 Full 29-Vehicle Roster (Click to expand)</strong></summary>

| Category | Vehicles |
|---|---|
| **Custom `.glb` Supercars & GT** | `ferrari` (Ferrari Daytona SP3), `diablo` (2000 Lamborghini Diablo GT), `aston` (2020 Aston Martin Vantage GTE), `c63` (2017 LB-Works Mercedes-Benz C63) |
| **Custom `.glb` Muscle** | `cuda` (1971 Plymouth Hemi 'Cuda), `hellcat` (2015 Dodge Challenger SRT Hellcat), `muscle` (Classic Muscle Coupe) |
| **Custom `.glb` Heavy & Transit** | `kamaz` (Kamaz-Master 43509 Dakar Truck), `bus` (Brisbane Metro Hess Lightram 25) |
| **Street & Performance** | `infernus`, `banshee`, `comet`, `kuruma`, `dominator`, `sabre`, `voodoo`, `taxi`, `cruiser` (Police Interceptor), `rancher` |
| **Rural & Hauling** | `tractor` (Swaraj 855), `truck` (Semi Hauler) |
| **Two-Wheelers** | `nrg500` (Superbike), `sanchez` (Dirt Bike), `cycle` (BMX Bicycle) |
| **Sea, Air & Rail** | `ship` (Harbor Cruiser), `maverick` (Helicopter), `aeroplane` (Pacific Prop Jet), `train` (Freight Express), `metro` (Elevated Sky Monorail) |

</details>

---

## 💥 Crash Physics & HUD Readouts

- **Crash Alerts:** Colliding at speed triggers `onVehicleCollision` with amber/red spark bursts, camera shake, hitstop on heavy impacts, and a bold **`CRASH!`** / **`HEAVY CRASH!`** banner showing impact speed (`MPH`) and remaining vehicle health (`%`).
- **Clear Health Bars:**
  - Bottom-left under the enlarged **`300×180` Minimap Radar**: **Character HP %**, **Armor %**, **Special Ability %**, and **Vehicle HP %**.
  - Bottom-right Speedometer Panel: **Vehicle Health %** bar, **Nitro %**, **MPH**, and **Altitude (FT)** for aircraft.

---

## 🔊 Procedural Audio Engine & Radio

Powered by `SoundEngine` (`lib/game/audio.ts`) using pure **Web Audio API** synthesis — zero external audio files required:

- **29 Distinct Real-Life Engine Profiles:** Each vehicle has its own oscillator waveforms (`sawtooth`, `triangle`, `square`, `sine`), 1–7 gear shifts, idle cam chop, supercharger whine (`hellcat`), turbo spool/blow-off (`infernus`, `aston`, `banshee`, `kuruma`, `kamaz`), flat-6 boxer zing (`comet`), diesel chug (`tractor`), chain freewheel tick (`cycle`), twin-blade rotor wash (`maverick`), jet turbine (`aeroplane`), rail clack (`train`), electric traction hum (`metro`, `bus`), and marine diesel + wake (`ship`).
- **Gunshot Audio:** Weapon fire (`playGunshot`) synthesizes the rhythmic low-RPM tractor diesel chug-thump.
- **6 Radio Stations (`R` to cycle):**
  1. `Radio Suvan · West Coast G-Funk`
  2. `Bounce FM · Funk & Disco`
  3. `K-Desert · Highway Rock`
  4. `Suvan Nights · 80s Synthwave`
  5. `Club Suvan · Deep House`
  6. `Sunset Lo-Fi · Coastal Chill`

---

## 🔫 Weapons, Wanted Level & Missions

- **6 Weapons (`1`–`6`):** `Fists`, `9mm Pistol`, `Micro SMG`, `12-Gauge Shotgun`, `Carbine Rifle`, `RPG Launcher`.
- **5-Star LSPD Pursuit:** Crimes escalate heat from 1 to 5 stars, dispatching pursuing police cruisers and officers with live **Busted / Escape** progress meters.
- **8 Missions (`lib/game/missions.ts`):** `Grove Street Turf` · `Midtown Turf Takedown` · `Sunset Boulevard Sprint` · `Pier Hotwire` · `Vinewood Supply Drop` · `Heat Wave Evasion` · `Skyline Chopper Run` · `The Suvan City Bank Score`.

---

## 🚆 Train, Sky Metro, Swimming & Paragliding

| Mode | How to Use |
|---|---|
| **Freight Train (`x = 156`)** | Board at **Northwood Rail** (`149, -320`), **Suvan Central** (`149, 40`), or **Southport Rail** (`149, 340`) · Press `F` to board, `W/S` drive, `Space` brake, `H` horn |
| **Sky Metro (`z = -40, y = 14.35`)** | Use street-level elevator pads at **Downtown** (`0, -51`), **Venturas** (`360, -51`), or **Airport** (`456, -51`) · Press `F` to board |
| **Swimming** | Enter deep ocean or river water · `WASD` swim, `Shift` fast swim, `Space` climb onto docks/land |
| **Paragliding** | Press `G` on foot to deploy/stow · `W/S` glide, `A/D` steer, `Space` lift, `Shift` dive |

---

## 📱 SuvanPhone, Map, Cameras & Cheats

- **SuvanPhone (`/`):** Call Mechanic vehicle delivery, order from Ammu-Nation, launch Quick Heist/Missions, toggle Weather (`Clear` / `Rain`) & Time (`Sunset` / `Noon` / `Night`), control Radio, or book Inter-City Transit.
- **Tactical Map (`Tab`):** Interactive world map with bridges, rivers, rail/metro routes, shops, hospital, helipads, mission beacons, and one-click Fast Travel.
- **6 Camera Angles (`C` to cycle, `[` for Free-Look):** `Medium`, `Far`, `First-Person`, `Close`, `Cinematic`, `Top-Down`.
- **Save System:** Automatically persisted to `localStorage` (`san_palma_save_v1`) for cash, respect, completed missions, stashes, best stunt distance, settings, and friend affinity.

<details>
<summary><strong>🎮 All 9 Cheat Codes (Press <code>`</code> to open Cheat Pad)</strong></summary>

| Code | Aliases | Effect |
|---|---|---|
| `HESOYAM` | `MONEY` | Full Health, Armor, Vehicle Repair & `+$250,000` |
| `AEZAKMI` | `NOCOPS` | Clear Wanted Stars & Toggle Never Wanted |
| `UZUMYMW` | `GUNS`, `WEAPON` | Unlock All Weapons + Carbine + RPG + 999 Ammo |
| `LUXURY` | `PDNEJOH`, `SUPERCAR` | Spawn Infernus GT Luxury Supercar |
| `BIKE` | `NRG500`, `MOTO` | Spawn NRG-500 Superbike |
| `CHOPPER` | `OHDUDE`, `HELI` | Spawn Maverick Helicopter |
| `LOWRIDER` | `VOODOO` | Spawn Voodoo Hydraulic Lowrider |
| `TRACTOR` | — | Spawn Swaraj 855 Tractor |
| `MAXHEAT` | — | Trigger 5-Star LSPD Pursuit |

</details>

---

## 📁 Project Architecture

<details>
<summary><strong>🗂️ Directory & File Map (Click to expand)</strong></summary>

```text
suvan-city/
├── app/
│   ├── layout.tsx              # Root layout & fonts
│   ├── page.tsx                # Main entry rendering SanPalmaGame
│   └── globals.css             # Tailwind CSS v4 styles
├── components/game/
│   ├── SanPalmaGame.tsx        # React wrapper mounting Three.js engine & modals
│   ├── TitleScreen.tsx         # Launch screen & cast selector
│   ├── GameHud.tsx             # 300x180 radar, HP/Armor/Vehicle health, speedometer, banners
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

</details>

---

## ⌨️ Controls

| Key | Action |
|---|---|
| `WASD` / `Arrows` | Move / Drive / Fly / Sail / Swim |
| `Space` | Jump / Handbrake / Helicopter Ascend / Rail Brake |
| `Shift` | Sprint / Nitro Boost / Helicopter Descend / Fast Swim |
| `F` | Enter / Exit Vehicle, Ship, Helicopter, Aeroplane, Train, or Sky Metro |
| `G` | Deploy / Stow Paraglider |
| `E` | Interact (Hospital Heal, Shops, Friends) |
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

## 🛠️ Run Locally

```bash
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser, or play the live production build at **[https://suvancity.vercel.app](https://suvancity.vercel.app)**.
