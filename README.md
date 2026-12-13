# Suvan City

An open-world 3D action-sandbox game built with **Next.js 15**, **React 19**, **Three.js**, and **Tailwind CSS**, featuring 4 interconnected cities, 2 rural villages, an international airport, flowing rivers connected to the ocean, drivable trains & elevated sky metro, swimming, paragliding, missions, and cheats.

**Live Production URL:** https://suvancity.vercel.app

---

## World Map: Capital City, 3 Cities, 2 Villages, Desert & Himalayas

1. **Suvan City (Capital City)** (Center) — Capital City Hall & Golden Dome, **Suvan Capital General Hospital** (`x = -68, z = -56`, press `E` for free full heal), **Suvan Central Park** (`x = -80, z = 80`), walk-up **Shops** (**Burger Shot**, **24/7 SuperMart**, **Ammu-Nation**, **Suvan Roast Cafe**), Pacific Bank, Grove Cul-de-Sac, Santa Playa Beach & Marina.
2. **Venturas City** (East) — Connected via the **Inter-City Suspension Bridge** (`z = 40`) over the **Eastport River**.
3. **Southport Harbor** (South) — Connected via the **Southport Causeway** (`x = -40`) over the **South Bay River** (connected to the Pacific Ocean).
4. **Northwood Valley & Himalayas** (North) — Connected via the **Mountain Pass Highway** (`x = 40`), featuring dense pine forests, snow-capped **Himalayan Peaks**, and **Cascading Waterfalls** feeding the rivers.
5. **Suvan Desert** (Southeast) — Golden sand dunes, saguaro cacti, desert oasis pond, and roaming camels.
6. **Suvan International Airport** (Far East) — Lit `230m` runway, terminal, `30m` ATC tower, hangars, and parked Pacific Prop Jets.
7. **Paleto Creek Village** (NW) & **East Valley Village** (SE) — Rural cottages, pastures, and roaming cows.
8. **Live Animals** — Deer in forests, cows in villages, camels in the desert, dogs in parks, and seagulls over the coast and waterfalls.

---

## How to Drive the Train & Sky Metro

Both the **Suvan Freight Express** (ground railway at `x = 156`) and the **Sky Metro Monorail** (elevated track at `z = -40, y = 14.35`) run automatically and can be boarded and driven anytime:

### Train Stations (Ground Level along `x = 156`)
- **Northwood Rail Station** (`x = 149, z = -320`)
- **Suvan Central Rail** (`x = 149, z = 40`)
- **Southport Rail Terminal** (`x = 149, z = 340`)

### Sky Metro Stations (Street-Level Elevator Pads along `z = -51`)
- **Downtown Metro Station** (`x = 0, z = -51`)
- **Venturas Metro Station** (`x = 360, z = -51`)
- **Airport Metro Station** (`x = 456, z = -51`)

### Boarding & Controls
1. Walk up to any glowing **Train Station** (amber ring) or **Metro Station** (cyan ring) boarding pad—or stand near the train itself—until you see **`Press F to Board`**.
2. Press **`F`** to board the cab (the train/metro automatically pulls up to your station).
3. Drive with **`W` / `S`** (or `Up` / `Down`), **`Space`** to brake, **`H`** for the horn, and **`F`** to exit safely back onto the street/station.

---

## Vehicles, Swimming & Paragliding

- **Cars, Trucks, Bikes & Cycles**: `Sabre GT`, `Infernus GT`, `Comet SR`, `Banshee GT`, `Armored Kuruma`, `Dominator GTX`, `Voodoo`, `Swaraj 855 Tractor`, `Hauler Semi Truck`, `NRG-500`, `Sanchez`, and `BMX Cruiser` (`cycle`). Street vehicles reach full speed on paved roads and slow down off-road; off-road rigs (`Tractor`, `Rancher`, `Sanchez`, `Cycle`) handle dirt/grass better.
- **Ships (`Harbor Cruiser`)**: Sail across the **Pacific Ocean**, **South Bay River**, and **Eastport River** (`WASD` to steer/throttle, `F` to exit).
- **Aeroplane (`Pacific Prop Jet`) & Helicopter (`Maverick`)**: `W` throttle, `Space` climb/ascend, `Shift` dive/descend, `A/D` bank/turn.
- **Swimming**: Walk or jump into deep ocean or river water to swim (`WASD` swim, `Shift` fast swim, `Space` leap onto docks/land).
- **Paragliding**: Press **`G`** anytime on foot to deploy the paraglider wing (`W/S` glide, `A/D` steer, `Space` updraft lift, `Shift` dive, `G` or land to stow).

---

## Key Controls & Cheats

| Key | Action |
|---|---|
| `WASD` / `Arrows` | Move / Drive / Fly / Swim |
| `Space` | Jump / Handbrake / Ascend / Climb / Rail Brake |
| `Shift` | Sprint / Nitro Boost / Descend / Dive |
| `F` | Enter / Exit Vehicle, Ship, Train, or Sky Metro |
| `G` | Deploy / Stow Paraglider |
| `Q` | Character Special Ability |
| `/` | Open **SuvanPhone** (Mechanic, Ammu-Nation, Quick Heist, Weather, Inter-City Transit) |
| `Tab` | Open **Tactical Map & Missions** (Fast Travel to all Cities, Villages & Airport) |
| `` ` `` | Open **Cheat Codes Pad** (`HESOYAM`, `AEZAKMI`, `UZUMYMW`, `LUXURY`, `BIKE`, `CHOPPER`, `LOWRIDER`, `TRACTOR`, `MAXHEAT`) |

---

## Run Locally

```bash
npm install
npm run dev
```
