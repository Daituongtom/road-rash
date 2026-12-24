# Road Rash: Outlaw Highway

Retro 16-bit style arcade motorcycle racing and highway combat game built with Vite, TypeScript, HTML5 Canvas 2D, and Web Audio API synthesis.

Play live: https://daituongtom.github.io/road-rash/

## Features

- Pseudo-3D OutRun/Road Rash road engine with hills, sweeping curves, jump ramps, oil slicks, traffic, and roadside props.
- Three progressive tracks: Pacific Coast (Easy), Sierra Nevada (Medium), and Napa Midnight (Hard).
- Full motorcycle brawler combat: punch, kick, weapon swings (club, heavy chain, steel crowbar), and mid-fight weapon steals.
- Seven named rivals with telegraphed attacks, plus highway police interceptors with siren chases and BUSTED penalties.
- Bike Shop and Garage with three unlockable motorcycles (Shuriken 400, Panda 600, Diablo 1000), chassis armor upgrades, nitro tank upgrades, and starting weapons saved in `localStorage`.
- Zero-asset procedural Web Audio API engine synthesizer, tire screech, police siren, combat SFX, and toggleable 16-bit rock BGM.

## Controls

- `W` / `Up Arrow`: Throttle
- `S` / `Down Arrow`: Brake
- `A` / `D` or `Left` / `Right Arrow`: Steer
- `J` / `Z` / `Space`: Punch (and steal rival weapons up close)
- `K` / `X`: Kick (lateral shove)
- `L` / `C`: Weapon Swing
- `Shift`: Nitro Boost
- `Esc` / `P`: Pause / Resume
- `M`: Toggle Mute
- `B`: Toggle BGM

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run typecheck
npm run build
```
