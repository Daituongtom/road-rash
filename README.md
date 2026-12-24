# Road Rash: Outlaw Highway

Retro 16-bit style arcade motorcycle racing and highway combat game built with Vite, TypeScript, HTML5 Canvas 2D, and Web Audio API synthesis.

Play live: https://daituongtom.github.io/road-rash/

## Features

- Modular ES6 TypeScript architecture: `Game`, `Road`, `Renderer`, `ParticleSystem`, `Player`, `Rival`, `Police`, `Traffic`, `AudioEngine`, `HudRenderer`, and `MenuManager`.
- Pseudo-3D OutRun/Road Rash highway renderer with multi-layer parallax horizon (clouds, distant mountains, lit city skyline silhouette), hills, sweeping curves, jump ramps, oil slicks, traffic, and roadside props.
- Three progressive tracks: Pacific Coast (Easy), Sierra Nevada (Medium), and Napa Midnight (Hard).
- Full 12-racer pack (player plus 11 named AI rivals) with directional left/right melee attacks, high-knockback kicks, 50ms hit-stop impact freeze-frames, counter-attack weapon steals, and shoulder scrape sparks.
- Weapons: Bare Fists, Baseball Bat, Metal Chain, and Steel Crowbar.
- Nitro boost with dynamic camera FOV zoom, blazing exhaust flames, and speed lines, plus off-road bump shake and framerate-independent sub-stepped physics (`<= 1/120s`).
- Chaos-driven highway police motorcycle interceptors with wailing sirens and BUSTED penalties.
- Garage and Upgrade Shop with three motorcycles (Shuriken 400, Panda 600, Diablo 1000), four upgrades (Top Speed, Acceleration, Nitro Tank, Chassis Armor), and starting weapons saved in `localStorage`.
- Zero-asset procedural Web Audio API engine synthesizer, tire screech, police siren, combat SFX (including wooden bat crack and metallic chain clang), and toggleable 90s synth-rock BGM.

## Controls

- `W` / `Up Arrow`: Accelerate
- `S` / `Down Arrow`: Brake
- `A` / `D` or `Left` / `Right Arrow`: Steer and Lean
- `J` / `Z`: Attack Left (weapon swing or punch, plus counter weapon steal)
- `K` / `X`: Attack Right (weapon swing or punch, plus counter weapon steal)
- `L` / `C`: Kick (high-knockback lateral shove)
- `Space` (or `Shift`): Nitro Boost
- `Esc` / `P`: Pause / Resume
- `M`: Toggle SFX Mute
- `B`: Toggle BGM

## Local Development

```bash
npm install
npm run dev
```

Build and typecheck:

```bash
npm run typecheck
npm run build
```
