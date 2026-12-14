<div align="center">

# 🌆 SUVAN CITY

**A 3D Open-World Action-Sandbox Game Built with Next.js 15, Three.js, Procedural Web Audio & Vercel Blob**

[![Live Demo](https://img.shields.io/badge/Play%20Live-suvancity.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://suvancity.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.4.9-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.1-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-049ef4?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.11-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable%20App-f59e0b?style=for-the-badge&logo=googlechrome&logoColor=white)](https://suvancity.vercel.app)

Explore **4 interconnected cities**, **2 rural villages**, **Suvan Fire & Extinguisher Center (`-92, -55` with LSFD Fire Engine & CO2 Extinguisher)**, **Reliance Jio & Bharti Airtel 5G Stores, Lattice Towers & Fleet Vans**, **Nightclubs (`Club Suvan VIP` & `Venturas Inferno`)**, **Suvan VIP Pool Party House**, **Mount Suvan Alpine Peaks with climbing mountain highways**, an **interactive Mount Suvan Aerial Cable Car**, **Bigfoot 4x4 Monster Trucks**, **3 swimmable/boatable Scenic Lakes**, **2 glowing 3D Cinemas**, **12 highway & city Advertising Billboards**, **Hospital Reborn respawning**, an **expanded dual-runway international airport**, **Real Animated Construction Sites + JCB 3DX Excavators (Full Functions + Building Demolition!)**, **Suvan Desert**, **4 interactive 3D petrol pumps**, **flowing rivers & ocean**, **drivable train & elevated sky metro**, **49 unique vehicles**, **procedural real-life vehicle audio**, **cinematic slow-mo crashes**, **Missions Mode toggle**, **installable PWA support**, **Share**, and **in-website Send Feedback**.

[Play Live](https://suvancity.vercel.app) · [Quickstart Guide](#-quickstart-guide) · [Tech Stack](#-tech-stack) · [Highlights](#-highlights) · [World Map](#-world-map--regions) · [Showrooms & Luxury Fleet](#-luxury-vehicles-superbike-red-bull-truck--3d-showroom) · [Vehicles (49)](#-vehicles--traffic-ai-49-types) · [Audio Engine](#-procedural-audio-engine--radio) · [Cheats (32)](#-suvanphone-map-website-tools--cheats) · [Controls](#-controls) · [Contribute](#-contributing--local-development)

</div>

---

## ⚡ Quickstart Guide

### 1. Play Instantly Online ([suvancity.vercel.app](https://suvancity.vercel.app))
1. Click **Play** (or **Quickstart Guide** right on the launch screen for a quick in-app walkthrough).
2. **Board Any Vehicle:** Walk in front of any moving traffic car — it honks and stops so you can press **`F`** to enter, or open **SuvanPhone (`/`)** to call your Mechanic for any ride.
3. **Fly the F-22 VTOL Fighter Jet:** Press **`` ` ``** and activate **`FIGHTERJET`** (or head to **Suvan Intl Airport** runway), press **`F`** to board, hold **`Space`** to lift off vertically right from standstill, hold **`W`** for supersonic flight, and click **`Left Click` / `J`** to fire missiles.
4. **Drive Smarter:** Adjust top car speed with **`-` / `+`**, lock **Cruise Control (`L`)**, refuel Fuel & Nitro + repair at any **Petrol Pump**, and restore **`+45 HP`** anytime by boarding a **Suvan EMS Ambulance** (`AMBULANCE`).
5. **Explore or Run Missions:** You start cleanly in **Free Roam** (`Missions: OFF`). Toggle **Missions: ON** in the top HUD bar or press **`M`** (**Map & Missions**) for story missions & one-click Fast Travel. Hold **`Right Click`** to aim, **`Left Click`** to shoot, and press **`Tab`** to switch between your equipped weapon and bare hands.

### 2. Contribute & Build (For Developers)
Want to add new vehicles, landmarks, missions, sound profiles, or performance upgrades? **Fork the repo, improve it, and open a Pull Request!**

1. **Fork** [`adityasing9/Suvan-City`](https://github.com/adityasing9/Suvan-City/fork) to your own GitHub account.
2. **Clone your fork & create a feature branch:**
```bash
git clone https://github.com/<your-username>/Suvan-City.git
cd Suvan-City
git checkout -b feat/your-feature
npm install
npm run dev
```
3. **Test locally** at **[http://localhost:3000](http://localhost:3000)** and verify clean builds with `npm run build` & `npm run lint`.
4. **Push to your fork & open a Pull Request** against `main` on `adityasing9/Suvan-City` with a short summary (and screenshots/clips if visual).

---

## ✨ Highlights

| Feature | Details |
|---|---|
| 🌍 **Multi-City Open World & Alpine Peaks** | **Suvan City (Capital)**, **Venturas City**, **Southport Harbor**, **Northwood Valley & Mount Suvan** (with ascending/descending mountain highways to `z = -512` Summit Overlook), **Suvan Desert**, **Airport**, **3 Scenic Lakes**, plus **Paleto Creek** & **East Valley** villages |
| 🚠 **Aerial Cable Car & Hospital Reborn** | Board the **Mount Suvan Aerial Cableway** (`F` at base `16, -422` or summit `22, -512`), ride `W`/`S` in the panoramic glass cabin or jump mid-span to auto-deploy your Paraglider! Getting **Wasted** now discharges & **Reborns** you at **Suvan Capital General Hospital** (`-68, -56`) |
| ✈️ **Dual-Runway Airport & Jets** | Fly the massive 4-engine **Suvan AT-400 Jumbo Jet** (`JUMBO` · `264 MPH`) off the **500m Main Super-Runway `01L/19R`**, pilot the **F-22 Suvan Fighter Jet** (`Space` VTOL vertical takeoff + missiles via `Left Click`/`J`), **Rhino Battle Tank** (`120mm` cannon), **Army Humvee 4x4**, **Suvan Police HQ**, and live LSPD patrols |
| 🧯 **Fire Extinguisher Center & LSFD** | Visit **Suvan Fire & Extinguisher Center** (`-92, -55`, `E`) to equip the **CO2 Fire Extinguisher (`7`)**, gain `+35 Turnout Armor & +35 HP`, extinguish/repair rides, or drive the **Suvan LSFD Fire Engine** (`FIRETRUCK` · `L-Click`/`J` foam cannon!) |
| 🚑 **EMS Ambulance & Medical** | Board parked or cruising **Suvan EMS Ambulances** (`+45 HP` paramedic heal on entry + pulsing red/blue sirens) or visit **Suvan Capital General Hospital** (`E`) |
| 📡 **Jio True 5G & Airtel 5G Plus** | Visit **Jio Digital Life**, **Jio Plaza 5G**, **Airtel 5G Store** & **Airtel Xstream Hub** (`E` for 5G Special Boost!), spot giant illuminated **5G Telecom Towers** & billboards, and drive **Jio** (`JIO`) & **Airtel** (`AIRTEL`) 5G satellite vans |
| 🪩 **Nightclubs & Pool Party House** | Party with neon lights, DJ decks & animated dancers at **Club Suvan VIP**, **Venturas Inferno Club**, and the **Suvan VIP Pool Party House** (`12, -228` in Vinewood Foothills) — press `E` for HP, Special Ability & Respect! |
| 🚜 **JCB Full Functions & Building Demolition** | Drive **JCB 3DX** at **Real Construction Sites** (live rotating cranes, sliding beam trolleys, spinning cement mixers, rebar & safety cones): **`L-Click`/`J`** Front Loader construct/smash, **`X`/`R-Click`** Rear Backhoe dig/wreck, **`Space`** Dozer brake — **demolish ANY tower or house into collapsing rubble (`+$750`)**! |
| 🚗 **49 Unique Vehicles** | **Suvan LSFD Fire Engine** (`FIRETRUCK`), **Jio True 5G & Airtel 5G Plus Vans**, **Suvan Bigfoot 4x4 Monster Truck** (`MONSTER`), **JCB 3DX Backhoe Excavator** (`JCB`), **Tata Safari Dark**, **Mahindra Thar 4x4 ROXX**, **Milk & Oil Tankers**, **Zepto / Blinkit / BigBasket / Amazon / Flipkart** vans, custom `.glb` exotics, **Elita-1**, **Red Bull Kamaz**, **Jumbo Jet**, VTOL jet, ships, helicopter, train, and sky metro |
| 🏬 **3D Showrooms & Fulfillment Hubs** | Visit glass-walled **Tata Motors**, **Mahindra 4x4**, **Suvan Luxury Motors** showrooms, **Zepto • Blinkit • BigBasket • Amazon • Flipkart** dark stores & courier hubs, plus the **Southport Oil & Milk Tanker Depot** |
| 🔊 **Procedural Real-Life Engine Audio & Custom SFX** | Zero-asset **Web Audio API** engine synthesizer with per-vehicle waveforms, quad-turbofan roar on `jumbojet`, cylinder chop LFOs, 1–7 gear shifts, supercharger/turbo whine, WaveShaper overdrive, and custom sampled gunshot audio (`/sounds/gunshot.mp3`) |
| ⛽ **Petrol Pumps, Fuel & Cruise** | Refuel at **4 interactive Petrol Pumps** (including the **Airport Aviation Fuel Bay**), monitor live **Fuel / Aviation Fuel**, tune top speed with the **Speed Limiter (`-`/`+`)**, and toggle **Cruise Control (`L`)** |
| 💥 **Cinematic Crashes** | High-speed impacts trigger `0.28x` slow-motion dilation, hitstop punch, crimson edge vignette, `+7` camera FOV kick, chassis pitch/hydraulic jolt, multi-layer sparks/fire/smoke bursts, and `CRASH!` / `HEAVY CRASH!` banners |
| 🎯 **Missions Mode vs. Free Roam** | Starts cleanly in **Free Roam** (`Missions: OFF`) with zero clutter; toggle **Missions: ON** anytime in the HUD or launch any of 8 missions from **Map & Missions (`M`)** |
| ⚡ **Optimized Performance** | Spatial collision grid, static world matrix freezing, `1.0x` pixel-ratio cap, alternate-frame shadow map updates, and distance culling (`240m` vehicles, `130m` pedestrians, `135m` animals) |
| 📱 **PWA, Share & Send Feedback** | Install as a standalone app from Chrome/Edge, share formatted invites via **Share**, and submit bug reports/ideas in-app via **Send Feedback** (`POST /api/feedback` → private **Vercel Blob** storage) |

---

## 🎭 Playable Protagonists & Cast

Switch between **5 protagonists** anytime with **`V`** or the bottom-right Crew Switcher:

| Character | Model | Role & Highlights |
|---|---|---|
| **Marcus** | Stylized 3D | Grove Cul-de-Sac crew leader · *Driving Focus* special ability |
| **Dante** | Stylized 3D | Heist mastermind & tactical combat specialist |
| **Vince** | Stylized 3D | Wildcard enforcer & heavy brawler |
| **Lucia** | Custom `.glb` (`lucia.glb`) | Vice & desert runner with animated 3D limbs |
| **Elena** | Custom `.glb` (`elena.glb`) | Capital VIP & courier with animated 3D limbs |

> **City Friends:** Meet **Riya**, **Camila**, and **Ananya** around the map (`E` to interact, `B` for Meetup Menu) with scenic meetup spots, carry/dance animations, and persistent affinity tracking.

---

## 🗺️ World Map & Regions

Spanning `-235..635` X and `-540..450` Z (`-195..610` X, `-530..445` Z playable boundary), connected by 24m paved avenues, bridges, scenic mountain climbing roads, dirt village trails, lakes, rivers, and rail:

| Region | Location | Key Landmarks & Services |
|---|---|---|
| **Suvan City *(Capital)*** | Center | Capital City Hall & Golden Dome, **Suvan Imperial IMAX Cinema** (`-94, 15`), **Downtown Auto Showrooms Mall** (`TATA MOTORS`, `MAHINDRA 4x4`, `SUVAN LUXURY`, `ZEPTO • BLINKIT`), **Suvan Police HQ (LSPD)** (`0, -76`), **Fort Suvan Army Base** (`80, -80`), **Suvan Capital General Hospital** (`-68, -56`, `E` to heal & **Reborn** point after Wasted!), **Suvan Central Park** (`-80, 80`), **Suvan Central Petrol Pump** (`95, 16`), **Vinewood Emerald Lake** (`98, -236`), shops, Grove Cul-de-Sac, Santa Playa Beach |
| **Venturas City** | East | Connected via **Inter-City Suspension Bridge** (`z = 40`) over **Eastport River** · **Venturas Starlight Drive-In Cinema** (`304, 80`), **E-Commerce & Auto Mall** (`ZEPTO • BLINKIT`, `AMAZON • BIGBASKET`, `FLIPKART EKART`, `TATA • MAHINDRA`), casino strip, helipad & **Venturas Highway Petrol Pump** (`335, 95`) |
| **Southport Harbor** | South | Connected via **Southport Causeway** (`x = -40`) over **South Bay River** (linked to Pacific Ocean) · **Oil & Milk Tanker Terminal** (`0, 300`), docks, cargo yards & harbor ships |
| **Northwood Valley & Mount Suvan** | North | Extended ascending/descending **Mount Suvan Alpine Highways** (`x = 40` east climb, `x = -28` west descent, `z = -512` Summit Overlook Plaza), **Mount Suvan Aerial Cable Car** (`16, -422` ↔ `22, -512`), **Northwood Mirror Lake** (`108, -478` with Harbor Cruiser), **Bigfoot 4x4 Monster Trucks**, snow-capped Himalayan peaks, waterfalls & **Northwood Hill Petrol Pump** (`-15, -385`) |
| **Suvan Desert** | Southeast | Golden sand dunes, saguaro cacti, **Suvan Oasis Blue Lake** (`468, 318` scenic oasis lake), highway billboards & roaming camels |
| **Suvan Intl Airport** | Far East | Expanded **`152m × 530m`** apron with **Main Super-Runway `01L/19R` (`38m × 500m`)** + **Parallel Runway `01R/19L` (`32m × 420m`)**, 3 cross taxiways, ATC tower, 3 hangars, **Airport Aviation Fuel Bay (`490, -125`)**, **Suvan AT-400 Jumbo Jet**, **F-22 Fighter Jet**, Prop Jets & Maverick helicopter |
| **Villages** | NW & SE | **Paleto Creek Village** (NW) & **East Valley Village** (SE) connected by **off-road dirt trails**, cottages, pastures & roaming cows |
| **Wildlife, Billboards & Crowd** | World-wide | **10 Illuminated Advertising Billboards** (`Bigfoot 4x4`, `Tata Safari`, `Zepto 10 Min`, `Jumbo Jet`, `Venturas Drive-In`, etc.), deer, cows, camels, dogs, soaring seagulls, `cat.glb` companion, and **scaled pedestrians (`1.3×`)** |

---

## 🚘 Vehicles & Traffic AI (49 Types)

- **Moving Multi-City Traffic:** Civilian cars, **Bigfoot 4x4 Monster Trucks**, **Tata & Mahindra SUVs**, **JCB 3DX Excavators**, **Zepto/Blinkit/BigBasket/Amazon/Flipkart** delivery couriers, **Milk & Oil Tankers**, trucks, buses, police cruisers, Humvees, and ambulances actively navigate right-hand lanes, mountain roads, and intersections across all cities and villages.
- **Showroom Forecourts, Mountains & Lakes:** Parked **Bigfoot 4x4 Monster Trucks** await at Mount Suvan Base, Summit Overlook, and Vinewood Pass; Harbor Cruisers float on **Vinewood Emerald Lake** and **Northwood Mirror Lake**; showroom models await outside dealers; twin-axle **Milk & Oil Tankers** park at terminals; and **JCB 3DX** excavators park inside all **4 Construction Sites**.
- **GTA-Style Stop-and-Enter:** Step in front of (or beside) any moving road vehicle — it honks and brakes to a halt so you can press **`F`** to board cleanly.
- **Road vs. Off-Road & Fuel Physics:**
  - **Bigfoot 4x4 Monster Truck (`monstertruck`)** keeps **`100%` full speed & grip off-road and on alpine slopes**; other off-road rigs (`tractor`, `rancher`, `sanchez`, `kamaz`, `humvee`, `tank`, `mahindra`, `tata`, `jcb`) keep `90%` speed off-road; `cycle` keeps `72%`; street cars drop to `45%` off-road.
  - Per-vehicle petrol tanks (`v.fuel`) and unique **per-vehicle consumption rates** (`fuelBurnRate`): **`jumbojet` (`Suvan AT-400 Jumbo Jet`) consumes the most fuel in the game at `1.85%/s`** (`~2.68%/s` at full quad-turbine takeoff climb), followed by `fighterjet` (`1.10%/s`), `tank` (`0.78%/s`), `aeroplane` (`0.64%/s`), `maverick` (`0.58%/s`), `oiltanker` (`0.56%/s`), `monstertruck` / supercars & `milktanker` / `jcb` (`0.30`–`0.52%/s`), courier vans & Indian SUVs (`0.08`–`0.28%/s`), bikes & compact street cars (`0.09`–`0.16%/s`), and `cycle`/`metro` (`0%`). Pull into any of the **4 Petrol Pumps** (or press **`E`** nearby) to restore `100%` Fuel & Nitro.
- **Speed Limiter & Cruise Control:** Press **`-` / `+`** (or use the bottom-right HUD buttons) to adjust your top speed limit `%`, and press **`L`** to engage/release steady **Cruise Control**.

<details>
<summary><strong>📋 Full 49-Vehicle Roster (Click to expand)</strong></summary>

| Category | Vehicles |
|---|---|
| **Emergency & Rescue** | `firetruck` (**Suvan LSFD Fire Engine** · `FIRETRUCK` — roof water/CO2 cannon), `ambulance` (**Suvan EMS Ambulance**), `cruiser` (**LSPD Interceptor**) |
| **Telecom 5G Fleet (Jio & Airtel)** | `jio` (**Jio True 5G Express Van** · `JIO` — roof 5G satellite relay & EV drive), `airtel` (**Airtel 5G Plus Fleet Van** · `AIRTEL` — turbo 5G dish service van) |
| **Alpine Off-Road & Monster** | `monstertruck` (**Suvan Bigfoot 4x4 Monster Truck** · `MONSTER` — raised coilovers, 0.94m lug tires & 100% mountain grip), `rancher` (**Rancher 4x4**) |
| **Construction & Earthworks** | `jcb` (**JCB 3DX Backhoe Excavator** · `JCB` — articulated front loader & backhoe dig + live building construction via `Left Click`/`J`/`X`) |
| **Indian Auto Showrooms** | `tata` (**Tata Safari Dark SUV** · `TATA`), `mahindra` (**Mahindra Thar 4x4 ROXX** · `MAHINDRA`), `tractor` (**Swaraj 855 Indian Tractor**) |
| **Quick-Commerce & Courier Fleet** | `zepto` (**Zepto 10-Min Delivery Van** · `ZEPTO`), `blinkit` (**Blinkit Express Courier** · `BLINKIT`), `bigbasket` (**BigBasket Fresh Truck** · `BIGBASKET`), `amazon` (**Amazon Prime Courier Van** · `AMAZON`), `flipkart` (**Flipkart Ekart Express** · `FLIPKART`) |
| **Heavy Tankers & Hauling** | `milktanker` (**Suvan Dairy Milk Tanker** · `MILKTANK`), `oiltanker` (**Bharat Fuel Oil Tanker** · `OILTANK`), `truck` (**Semi Hauler**) |
| **Aviation & Fuel Heavyweight** | `jumbojet` (**Suvan AT-400 Jumbo Jet** — 4-engine widebody · `264 MPH` · highest fuel burn `1.85%/s` · `JUMBO`), `fighterjet` (**F-22 Suvan Fighter Jet** — VTOL `Space` takeoff/climb & armed missiles), `aeroplane` (**Pacific Prop Jet**), `maverick` (**Helicopter**) |
| **Military Armor** | `tank` (**Rhino Battle Tank** — 120mm cannon), `humvee` (**Army Humvee 4x4**) |
| **Emergency & Law** | `cruiser` (**LSPD Police Interceptor** + live traffic patrols), `ambulance` (**Suvan EMS Ambulance** — `+45 HP` paramedic heal on entry) |
| **Custom `.glb` Supercars & GT** | `ferrari` (**Ferrari Daytona SP3**), `diablo` (**2000 Lamborghini Diablo GT**), `aston` (**2020 Aston Martin Vantage GTE**), `c63` (**2017 LB-Works Mercedes-Benz C63**) |
| **Custom `.glb` Muscle** | `cuda` (**1971 Plymouth Hemi 'Cuda**), `hellcat` (**2015 Dodge Challenger SRT Hellcat**), `muscle` (**Classic Muscle Coupe**) |
| **Custom `.glb` Heavy & Transit** | `kamaz` (**Red Bull Kamaz-Master 43509 Dakar Truck** · `REDBULL`), `bus` (**Brisbane Metro Hess Lightram 25**) |
| **Street & Performance** | `infernus`, `banshee`, `comet`, `kuruma`, `dominator`, `sabre`, `voodoo` (hydraulics via `X`), `taxi`, `rancher` |
| **Two-Wheelers** | `elita` (**Elita-1 Superbike** `.glb` · 176 MPH), `nrg500` (**NRG-500 Superbike**), `sanchez` (**Dirt Bike**), `cycle` (**BMX Bicycle**) |
| **Sea & Rail** | `ship` (**Harbor Cruiser**), `train` (**Freight Express**), `metro` (**Elevated Sky Monorail**) |

</details>

---

## 🏎️ Luxury Vehicles, Superbike, Red Bull Truck & 3D Showroom

Suvan City showcases **all 14 luxury, exotic, superbike, Dakar rally & flagship rides** — pairing **Draco-compressed `.glb` showroom supercars, muscle icons, the Elita-1 Superbike, and the Red Bull Kamaz-Master 43509 Dakar Truck** with **PBR procedural luxury flagships** (`Infernus GT Luxury`, `Comet SR Turbo`, `Banshee 900R`, `Dominator GTX`, `NRG-500 Superbike`, & `F-22 Suvan Fighter Jet`) rendered in Three.js with ACES filmic lighting, physical clearcoat, carbon aerodynamic trim, and real steering/spinning wheel rigs.

![Suvan City Luxury Fleet, Superbike & Red Bull Truck 3D Showroom](public/images/showcase/luxury-fleet-grid.jpg)

### 🎨 Showcase Gallery & Specs (All Luxury Vehicles, Bike & Red Bull Truck)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/ferrari.jpg" alt="Ferrari Daytona SP3 3D Model" width="100%" />
      <br />
      <strong>Ferrari Daytona SP3</strong> (<code>ferrari_daytona.glb</code>)
      <br />
      <sub><b>187 MPH</b> (68 u/s) · 130 HP · <code>FERRARI</code> / Mechanic</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/diablo.jpg" alt="2000 Lamborghini Diablo GT 3D Model" width="100%" />
      <br />
      <strong>2000 Lamborghini Diablo GT</strong> (<code>diablo.glb</code>)
      <br />
      <sub><b>184 MPH</b> (67 u/s) · 130 HP · V12 Exotic · Mechanic</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/aston.jpg" alt="2020 Aston Martin Vantage GTE 3D Model" width="100%" />
      <br />
      <strong>2020 Aston Martin Vantage GTE</strong> (<code>aston.glb</code>)
      <br />
      <sub><b>176 MPH</b> (64 u/s) · 135 HP · Turbo GT Spec · Mechanic</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/c63.jpg" alt="2017 LB-Works Mercedes C63 3D Model" width="100%" />
      <br />
      <strong>2017 LB-Works Mercedes-Benz C63</strong> (<code>c63.glb</code>)
      <br />
      <sub><b>160 MPH</b> (58 u/s) · 135 HP · Widebody Aero · Mechanic</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/hellcat.jpg" alt="2015 Dodge Challenger SRT Hellcat 3D Model" width="100%" />
      <br />
      <strong>Dodge Challenger SRT Hellcat</strong> (<code>hellcat.glb</code>)
      <br />
      <sub><b>165 MPH</b> (60 u/s) · 140 HP · Supercharger + Hydraulics</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/cuda.jpg" alt="1971 Plymouth Hemi Cuda 3D Model" width="100%" />
      <br />
      <strong>1971 Plymouth Hemi 'Cuda</strong> (<code>hemi_cuda.glb</code>)
      <br />
      <sub><b>149 MPH</b> (54 u/s) · 135 HP · <code>CUDA</code> + Hydraulics</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/elita.jpg" alt="Elita-1 Superbike 3D Model" width="100%" />
      <br />
      <strong>Elita-1 Superbike</strong> (<code>elita_bike.glb</code>)
      <br />
      <sub><b>176 MPH</b> (64 u/s) · 115 HP · 17k RPM Italian V4 · <code>ELITA</code> / Mechanic</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/nrg500.jpg" alt="NRG-500 Superbike 3D Model" width="100%" />
      <br />
      <strong>NRG-500 Superbike</strong> (Procedural Racing Bike)
      <br />
      <sub><b>171 MPH</b> (62 u/s) · 75 HP · 15k RPM Inline-4 + Gold Alloys · <code>BIKE</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/kamaz.jpg" alt="Red Bull Kamaz-Master 43509 Dakar Truck 3D Model" width="100%" />
      <br />
      <strong>Red Bull Kamaz-Master 43509 Dakar Truck</strong> (<code>kamaz.glb</code>)
      <br />
      <sub><b>121 MPH</b> (44 u/s) · 260 HP · Heavy Rally Diesel · <code>REDBULL</code> / Mechanic</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/infernus.jpg" alt="Infernus GT Luxury Procedural 3D Design" width="100%" />
      <br />
      <strong>Infernus GT Luxury</strong> (Procedural PBR Hypercar)
      <br />
      <sub><b>187 MPH</b> (68 u/s) · 135 HP · Ivory Clearcoat + Gold Trim · <code>LUXURY</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/comet.jpg" alt="Comet SR Turbo 3D Model" width="100%" />
      <br />
      <strong>Comet SR Turbo</strong> (Procedural GT Coupe)
      <br />
      <sub><b>160 MPH</b> (58 u/s) · 115 HP · Flat-6 Zing + Carbon Wing &amp; Diffuser</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/banshee.jpg" alt="Banshee 900R Roadster 3D Model" width="100%" />
      <br />
      <strong>Banshee 900R Roadster</strong> (Procedural Supercar)
      <br />
      <sub><b>138 MPH</b> (50 u/s) · 90 HP · Twin-Exhaust Sports Roadster</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/images/showcase/dominator.jpg" alt="Dominator GTX Widebody 3D Model" width="100%" />
      <br />
      <strong>Dominator GTX</strong> (Procedural Widebody Muscle)
      <br />
      <sub><b>146 MPH</b> (53 u/s) · 145 HP · V8 Supercharger Blower + Dual Racing Stripes</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/images/showcase/fighterjet.jpg" alt="F-22 Suvan Fighter Jet 3D Model" width="100%" />
      <br />
      <strong>F-22 Suvan Fighter Jet</strong> (VTOL Armed Jet)
      <br />
      <sub><b>297 MPH</b> (108 u/s) · 260 HP · Vertical Takeoff + Missiles · <code>FIGHTERJET</code></sub>
    </td>
  </tr>
</table>

### 🛠️ Luxury Car Engineering Details

| Layer | Implementation (`models.ts` & `engine.ts`) |
|---|---|
| **GLB Pipeline & Normalization** | `loadCustomGlbModels` uses Three.js `GLTFLoader` + `DRACOLoader` (`1.5.7`), computes bounding-box scale to match `VEHICLE_SPECS[kind].length`, auto-orients the longest horizontal axis along `+Z`, and grounds tires cleanly at `y = 0`. |
| **Live Wheel Steering & Spin** | `attachHemiCudaModel` discovers `WHEEL_LF/LR/RF/RR` & `Wheel2A_*` nodes, extracts local centers into `frontWheelPivots` and `wheelMeshes`, so imported `.glb` wheels physically turn when steering (`A/D`) and spin at road speed. |
| **Procedural PBR Supercar (`Infernus GT Luxury`)** | Crafted in `createLuxurySupercarVisual` (`lib/game/models.ts`) using `MeshPhysicalMaterial` (`metalness: 0.72`, `roughness: 0.12`, `clearcoat: 1.0`), carbon-fiber splitter/wing/louvers, gold-accented intake blades, panoramic tinted canopy, razor LED light bars, and forged gold alloy wheels. |
| **Dynamic Body Physics** | Every car rides on a spring-damped `bodyTilt` rig reacting to acceleration squat, brake dive, cornering roll, jump ramp pitch, hydraulic hops (`X`), and crash impacts. |

---

## 💥 Crash Physics, Fuel & HUD

- **Cinematic Accidents:** Heavy player impacts (`impactSpd > 14`) trigger:
  - `0.28x` slow-motion time dilation (`crashSlowMoTimer`) & `0.055s` freeze-frame hitstop
  - Crimson screen-edge impact vignette (`crashFlash`) & `+7°` camera FOV jolt
  - Chassis pitch tilt + hydraulic suspension kick (`pitchTilt`, `hydraulicVel`)
  - Layered spark, fireball, ember, and dark smoke particle bursts alongside **`CRASH!`** / **`HEAVY CRASH!`** banners showing impact MPH & vehicle HP.
- **Minimap & Vitals (`300×180` Radar):** Bottom-left HUD tracks **Character HP %**, **Armor %**, **Special Ability %**, and **Vehicle HP %**; bottom-right telemetry displays **Vehicle HP %**, **Fuel %**, **Nitro %**, **Max Speed %**, **Cruise (L)** toggle, **MPH**, and **Altitude (FT)**.

---

## 🔊 Procedural Audio Engine & Radio

Powered by `SoundEngine` (`lib/game/audio.ts`) using pure **Web Audio API** synthesis — zero external `.mp3`/`.wav` assets required:

- **Engine Synthesis Across All 49 Rides:** `48` per-vehicle engine/motor `PROFILES` (including 12L diesel pump-truck roar on `firetruck`, 5G EV hum on `jio`, turbo service-van spool on `airtel`, supercharged 8.8L big-block V8 roar on `monstertruck`, Perkins 4.4L backhoe diesel & hydraulic whine on `jcb`, dual-oscillator waveforms, sub-bass mix, harmonic ratios, filter topologies, `WaveShaper` overdrive, 1–7 speed-mapped gears, cylinder-chop LFOs, supercharger whine on `hellcat`/`ferrari`, turbo spool/blow-off on `aston`/`infernus`/`kamaz`/`humvee`/`ambulance`/`oiltanker`/`amazon`/`mahindra`, boxer flat-6 zing on `comet`, crisp EV courier hum on `zepto`, quad high-bypass widebody turbofan roar on `jumbojet`, afterburner turbine on `fighterjet`, rail clack on `train`, VVVF electric chord sweep on `metro`/`bus`, and wake synthesis on `ship`) plus dedicated twin-blade rotor wash for **`maverick`**.
- **Gunshot Audio (`/sounds/gunshot.mp3`):** Preloaded Web Audio `AudioBuffer` playing the custom sampled gunshot track (`playGunshot`) with zero-latency onset, per-weapon pitch & gain tuning (`pistol`, `smg`, `shotgun`, `rifle`, `rpg`), and separate player/NPC voice channels.
- **6 Radio Stations (`R` to cycle):**
  1. `Radio Suvan · West Coast G-Funk`
  2. `Bounce FM · Funk & Disco`
  3. `K-Desert · Highway Rock`
  4. `Suvan Nights · 80s Synthwave`
  5. `Club Suvan · Deep House`
  6. `Sunset Lo-Fi · Coastal Chill`

---

## 🔫 Weapons, Wanted Level & Missions Mode

- **6 On-Foot / Drive-By Weapons (`1`–`6`):** `Fists`, `9mm Pistol`, `Micro SMG`, `12-Gauge Shotgun`, `Carbine Rifle`, `RPG Launcher`. Vehicle cannons/missiles fire from **`tank`** and **`fighterjet`** via **`Left Click`** / **`J`**.
- **5-Star LSPD Pursuit:** Crimes raise Wanted Level (`1`–`5` stars), dispatching police cruisers and officers with live **Evading / Busted** progress indicators.
- **Missions Mode Toggle:** Start exploring cleanly in **Free Roam** (`Missions: OFF` — mission start beacons & mission radar blips hidden). Click **Missions: ON** in the top HUD bar or choose any of the 8 missions inside **Map & Missions (`M`)** to switch into **Missions Mode**:
  - `Grove Street Turf` · `Midtown Turf Takedown` · `Sunset Boulevard Sprint` · `Pier Hotwire` · `Vinewood Supply Drop` · `Heat Wave Evasion` · `Skyline Chopper Run` · `The Suvan City Bank Score`.

---

## 🚆 Train, Sky Metro, Swimming & Paragliding

| Mode | How to Use |
|---|---|
| **Freight Train (`x = 156`)** | Board at **Northwood Rail Station** (`149, -320`), **Suvan Central Rail** (`149, 40`), or **Southport Rail Terminal** (`149, 340`) · `F` board, `W/S` drive, `Space` brake, `H` horn |
| **Sky Metro (`z = -40, y = 14.35`)** | Use elevator pads at **Downtown Metro Station** (`0, -51`), **Venturas Metro Station** (`360, -51`), or **Airport Metro Station** (`456, -51`) · `F` board |
| **Aerial Cable Car** | Board at **Northwood Base (`16, -422`)** or **Mount Suvan Summit (`22, -512`)** · `F` board, `W`/`S` ride glass gondola, `F` mid-span to **Paraglider Base-Jump** |
| **Swimming & Lakes** | Enter deep ocean, rivers, or **3 Scenic Lakes** (`Vinewood Emerald`, `Northwood Mirror`, `Suvan Oasis`) · `WASD` swim, `Shift` fast swim, `Space` climb onto docks |
| **Paragliding** | Press `G` on foot to deploy/stow · `W/S` glide, `A/D` steer, `Space` lift, `Shift` dive |

---

## 📱 SuvanPhone, Map, Website Tools & Cheats

- **SuvanPhone (`/`):** Call Mechanic delivery (including **Suvan AT-400 Jumbo Jet**, **F-22 Fighter Jet**, **Rhino Tank**, **Army Humvee**, **Suvan EMS Ambulance**, **Elita-1 Superbike**, **Red Bull Kamaz Dakar Truck**, **Swaraj 855 Tractor**, and all custom `.glb` rides), buy weapons/ammo from Ammu-Nation, launch missions, switch Weather/Time, tune Radio, or book Inter-City Transit.
- **Tactical Map (`M`):** Live interactive SVG map showing cities, rivers, bridges, petrol pumps, Police HQ, Army Base, Hospital, shops, helipads, rail/metro lines, mission beacons, and Fast Travel.
- **6 Camera Angles (`C` to cycle, `[` Free-Look, `Alt` Rearview, `Right-Click` Aim):** `Medium`, `Far`, `First-Person`, `Close`, `Cinematic`, `Top-Down`.
- **Installable PWA (`PwaInstallControl`):** Custom Suvan City app icons (`/icon-192.png`, `/icon-512.png`, `/apple-touch-icon.png`), web manifest (`app/manifest.ts`), and offline-friendly service worker (`public/sw.js`) let you install Suvan City as a native desktop/mobile app directly from Chrome/Edge.
- **Share with Friends (`ShareButton`):** One-click share (Web Share API on supported devices + formatted clipboard invite copy) available on the Title Screen, top HUD, and Pause menu.
- **In-Website Send Feedback (`FeedbackModal` + `/api/feedback`):** Players can submit star ratings (`1–5`), categorized reports (`Bug Report`, `Feature Idea`, `Vehicles & Map`, `Controls & Lag`, `Compliment`), optional name/handle, and game context snapshots directly from the Title Screen, HUD, or Pause menu — stored securely as JSON records in a private **Vercel Blob** store (`@vercel/blob`) with runtime logging and an optional GitHub Issue fallback.
- **Save System:** Progress persists automatically to `localStorage` (`san_palma_save_v1`) for cash, respect, completed missions, stashes, best stunt distance, settings, and city friend affinity.

<details>
<summary><strong>🎮 All 32 Cheat Codes (Press <code>`</code> to open Cheat Pad or type in-game)</strong></summary>

| Code | Aliases | Effect |
|---|---|---|
| `FIRETRUCK` | `FIRE`, `LSFD`, `EXTINGUISHER` | Spawn Suvan LSFD Fire Engine + Equip CO2 Extinguisher |
| `JIO` | `JIO5G`, `RELIANCE`, `JIOFIBER` | Spawn Jio True 5G Express Van |
| `AIRTEL` | `AIRTEL5G`, `XSTREAM`, `BHARTI` | Spawn Airtel 5G Plus Fleet Van |
| `MONSTER` | `BIGFOOT`, `MT`, `MONSTERTRUCK` | Spawn Suvan Bigfoot 4x4 Monster Truck |
| `JCB` | `EXCAVATOR`, `DIGGER`, `BACKHOE`, `BUILDER` | Spawn JCB 3DX Backhoe Excavator (Dig & Construct!) |
| `TATA` | `SAFARI`, `HARRIER`, `NEXON` | Spawn Tata Safari Dark SUV |
| `MAHINDRA` | `THAR`, `SCORPIO`, `ROXX` | Spawn Mahindra Thar 4x4 ROXX |
| `ZEPTO` | `10MIN` | Spawn Zepto 10-Min Delivery Van |
| `BLINKIT` | — | Spawn Blinkit Express Courier Van |
| `BIGBASKET` | `BB`, `GROCERY` | Spawn BigBasket Fresh Grocery Truck |
| `AMAZON` | `PRIME`, `COURIER`, `DELIVERY` | Spawn Amazon Prime Courier Van |
| `FLIPKART` | `EKART`, `PARCEL` | Spawn Flipkart Ekart Express Truck |
| `MILKTANK` | `MILKTANKER`, `MILK`, `DAIRY`, `AMUL` | Spawn Suvan Dairy Milk Tanker |
| `OILTANK` | `OILTANKER`, `OIL`, `FUELTRUCK` | Spawn Bharat Fuel Oil Tanker |
| `JUMBO` | `AT400`, `CONCORDE`, `AIRLINER`, `BIGJET` | Spawn Suvan AT-400 Jumbo Jet (4-Engine Widebody · Max Fuel Burn) |
| `HESOYAM` | `MONEY` | Full Health, Armor, Vehicle Repair & `+$250,000` |
| `AEZAKMI` | `NOCOPS` | Clear Wanted Stars & Toggle Never Wanted |
| `UZUMYMW` | `GUNS`, `WEAPON` | Unlock All Weapons + Carbine + RPG + 999 Ammo & 25 Rockets |
| `LUXURY` | `PDNEJOH`, `SUPERCAR` | Spawn Infernus GT Luxury Supercar |
| `BIKE` | `NRG500`, `MOTO` | Spawn NRG-500 Superbike |
| `CHOPPER` | `OHDUDE`, `HELI` | Spawn Maverick Helicopter |
| `LOWRIDER` | `VOODOO` | Spawn Voodoo Hydraulic Lowrider |
| `TRACTOR` | `SWARAJ`, `DESI` | Spawn Swaraj 855 Indian Tractor |
| `MAXHEAT` | `BRINGITON` | Trigger 5-Star LSPD Pursuit |
| `CUDA` | `HEMI`, `PLYMOUTH` | Spawn 1971 Plymouth Hemi 'Cuda |
| `FERRARI` | `DAYTONA`, `SP3` | Spawn Ferrari Daytona SP3 |
| `FIGHTERJET` | `JET`, `HYDRA` | Spawn F-22 Suvan Fighter Jet |
| `TANK` | `RHINO`, `AIWPRTON` | Spawn Rhino Battle Tank |
| `HUMVEE` | `ARMY`, `PATRIOT` | Spawn Army Humvee 4x4 |
| `AMBULANCE` | `EMS`, `MEDIC` | Spawn Suvan EMS Ambulance (`+45 HP` on entry) |
| `ELITA` | `ARCEE`, `CYBERBIKE`, `ROTF` | Spawn Elita-1 Custom GLB Superbike |
| `REDBULL` | `KAMAZ`, `DAKAR` | Spawn Red Bull Kamaz-Master 43509 Dakar Truck |

</details>

---

## 🧰 Tech Stack

| Layer | Technology | Version / Spec | Role in Suvan City |
|---|---|---|---|
| **Framework & Runtime** | **Next.js** & **React** | `15.4.9` · `19.2.1` (`standalone`) | App Router shell, OpenGraph/PWA metadata & `/api/feedback` serverless endpoint |
| **Language** | **TypeScript** | `5.9.3` (strict) | End-to-end typed 3D engine state, HUD telemetry, vehicle specs & missions |
| **3D Graphics & Shaders** | **Three.js** | `0.187.0` (`@types/three`) | Open-world rendering, PBR clearcoat materials, ocean shaders, shadows & instanced particles |
| **3D Model Pipeline** | **GLTFLoader** & **DRACOLoader** | Three.js addons · Draco `1.5.7` | Runtime decoding, scaling, and wheel-rig extraction for custom `.glb` cars & characters |
| **Procedural Audio Engine** | **Web Audio API** | Native Browser Audio | Zero-asset synthesizer for 48 vehicle profiles + Maverick rotor, CO2 spray, gunshots, sirens & 6 radio stations |
| **UI Styling & Motion** | **Tailwind CSS v4** & **Motion** | `4.1.11` · `12.23.24` (`motion/react`) | HUD overlay, 300×180 canvas radar, SuvanPhone, Quickstart, Share & Feedback modals |
| **Icons & Utilities** | **Lucide React**, `clsx`, `tailwind-merge`, `cva` | `lucide-react` `0.553.0` | Crisp UI iconography and theme-consistent component variants |
| **Storage & Persistence** | **Vercel Blob** + **`localStorage`** | `@vercel/blob` `^2.9.0` | Private cloud storage for player feedback JSON (`POST /api/feedback`) & client save persistence |
| **PWA & App Install** | **Next.js Web Manifest** & **Service Worker** | `app/manifest.ts` + `public/sw.js` | Native desktop & mobile browser app installation with custom `192×192` & `512×512` icons |
| **Deployment & Tooling** | **Vercel** · **ESLint** · **Bun / npm** | Production (`suvancity.vercel.app`) · ESLint `9.39.1` | Continuous production builds, static checks & hosting |

---

## 📁 Project Architecture

<details>
<summary><strong>🗂️ Directory & File Map (Click to expand)</strong></summary>

```text
suvan-city/
├── app/
│   ├── api/feedback/route.ts   # POST /api/feedback storing JSON submissions in private Vercel Blob
│   ├── layout.tsx              # Root layout, fonts, OpenGraph/Twitter & PWA metadata
│   ├── manifest.ts             # Next.js PWA web app manifest
│   ├── page.tsx                # Main entry rendering SanPalmaGame
│   └── globals.css             # Tailwind CSS v4 styles
├── components/game/
│   ├── SanPalmaGame.tsx        # React wrapper mounting Three.js engine, HUD & modals
│   ├── TitleScreen.tsx         # Launch screen, cast strip, Play CTA, PWA install, Share & Feedback
│   ├── GameHud.tsx             # 300x180 radar, vitals, crash vignette, speedometer, fuel & Missions toggle
│   ├── GameModals.tsx          # Tactical Map & Missions modal, Pause/Settings, Cheats pad, Wasted/Busted
│   ├── SmartphoneOverlay.tsx   # SuvanPhone in-game smartphone UI
│   ├── FeedbackModal.tsx       # Star-rated player feedback modal with game context & GitHub fallback
│   ├── QuickstartModal.tsx     # 30-second interactive in-app Quickstart Guide modal
│   ├── ShareButton.tsx         # Web Share API + clipboard invite share control
│   └── PwaInstallControl.tsx   # Browser PWA install prompt button
├── lib/game/
│   ├── engine.ts               # Core Three.js loop, physics, VTOL jets, traffic AI, crashes, culling, radar
│   ├── world.ts                # Multi-city terrain, roads, bridges, rivers, petrol pumps, police/army bases
│   ├── models.ts               # Procedural vehicle/animal/prop meshes, GLB helpers & 32 cheats
│   ├── characters.ts           # Stylized 3D characters, animations, pedestrian & crew presets
│   ├── audio.ts                # Procedural Web Audio engine (48 PROFILES + Maverick rotor, SFX, 6 stations)
│   ├── missions.ts             # 8 mission definitions
│   ├── textures.ts             # Procedural canvas textures (asphalt, grass, water, shadows)
│   ├── storage.ts              # LocalStorage persistence
│   └── types.ts                # Shared TypeScript interfaces & 49 VehicleKind types
└── public/
    ├── models/                 # Custom .glb 3D vehicles, Lucia & Elena characters, cat companion
    ├── sounds/gunshot.mp3      # Custom sampled gunshot audio played via Web Audio AudioBuffer
    ├── images/
    │   ├── showcase/           # 3D luxury fleet, bikes & Red Bull truck renders in README.md
    │   └── ...                 # Protagonist & character portraits
    ├── sw.js                   # Service worker for PWA installability
    ├── icon-192.png            # PWA & favicon icon (192x192)
    ├── icon-512.png            # PWA & OpenGraph icon (512x512)
    ├── apple-touch-icon.png    # iOS home screen icon (180x180)
    └── favicon.ico             # Browser favicon
```

</details>

---

## ⌨️ Controls

| Key | Action |
|---|---|
| `WASD` / `Arrows` | Move / Drive / Fly / Sail / Swim |
| `Space` | Jump / Handbrake / **Fighter Jet VTOL Takeoff & Climb** / Helicopter Ascend / Rail Brake |
| `Shift` | Sprint / Nitro Boost / Airplane & Helicopter Descend / Fast Swim |
| `F` | Enter / Exit Vehicle, Ambulance, Fighter Jet, Tank, Ship, Helicopter, Aeroplane, Train, or Sky Metro |
| `G` | Deploy / Stow Paraglider |
| `E` | Interact (Hospital Heal, Petrol Pump Refuel, Shops, Friends) |
| `Q` | Activate Character Special Ability |
| `V` | Switch Playable Protagonist (`Marcus`, `Dante`, `Vince`, `Lucia`, `Elena`) |
| `Tab` | Switch between Equipped Weapon & Bare Hands (`Fists`) |
| `1`–`6` | Select Specific Weapon (`Fists`, `Pistol`, `SMG`, `Shotgun`, `Rifle`, `RPG`) |
| `Right Click` (Hold) | **Aim Down Sights (ADS)** — zooms camera & focuses crosshair |
| `Left Click` / `J` | **Shoot / Fire** Weapon, **Tank 120mm Cannon**, **Fighter Jet Missiles**, Drive-By Shoot, or Punch |
| `-` / `+` | Decrease / Increase Car Max Speed Limiter (`%`) |
| `L` | Toggle Cruise Control |
| `X` | Trigger Vehicle / Lowrider Hydraulics Bounce |
| `H` | Vehicle / Train Horn |
| `R` | Cycle Radio Station |
| `C` / Scroll | Cycle Camera Angle / Zoom Distance |
| `[` | Toggle Free-Look Camera |
| `Alt` (Hold) | Rearview Camera |
| `/` | Open **SuvanPhone** |
| `M` | Open **Tactical Map & Missions** |
| `B` | Open Friends Meetup Menu |
| `` ` `` | Open **Cheat Codes Pad** |
| `Esc` | Pause Menu / Close Active Modal |

---

## 🤝 Contributing & Local Development

Contributions are always welcome — whether it's a new `.glb` ride, Web Audio sound synthesis tweak, city district, mission, or bug fix:

1. **Fork** [`adityasing9/Suvan-City`](https://github.com/adityasing9/Suvan-City) and clone your fork.
2. Create a branch (`git checkout -b feat/my-update`), run `npm install && npm run dev`, and test at **[http://localhost:3000](http://localhost:3000)**.
3. Verify your changes compile cleanly (`npm run build && npm run lint`).
4. Push to your fork and submit a **Pull Request**!

> **Optional Local Feedback Storage:** For local persistence testing of `POST /api/feedback`, add `BLOB_READ_WRITE_TOKEN` (from your Vercel project storage settings) to `.env.local`; otherwise feedback submissions log directly to the server console without requiring cloud credentials.

Play the live production build anytime at **[https://suvancity.vercel.app](https://suvancity.vercel.app)**.
