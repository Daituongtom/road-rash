# Road Rash: Outlaw Highway

Retro 16-bit style arcade motorcycle racing and highway combat game built with Vite, TypeScript, HTML5 Canvas 2D, and Web Audio API synthesis. Fully playable on both desktop keyboards and mobile touchscreens (portrait and landscape).

Play live: https://daituongtom.github.io/road-rash/

## Features

- Modular ES6 TypeScript architecture: `Game`, `Road`, `Renderer`, `ParticleSystem`, `Player`, `Rival`, `Police`, `Traffic`, `AudioEngine`, `HudRenderer`, `MenuManager`, and `TouchControls`.
- Pseudo-3D OutRun/Road Rash highway renderer with multi-layer parallax horizon (clouds, distant mountains, lit city skyline silhouette), hills, sweeping curves, jump ramps, oil slicks, traffic, and roadside props.
- Three progressive tracks: Pacific Coast (Easy), Sierra Nevada (Medium), and Napa Midnight (Hard).
- Full 12-racer pack (player plus 11 named AI rivals) with directional left/right melee attacks, high-knockback kicks, 50ms hit-stop impact freeze-frames, counter-attack weapon steals, and shoulder scrape sparks.
- Weapons: Bare Fists, Baseball Bat, Metal Chain, and Steel Crowbar.
- Nitro boost with dynamic camera FOV zoom, blazing exhaust flames, and speed lines, plus off-road bump shake and framerate-independent sub-stepped physics (`<= 1/120s`).
- Chaos-driven highway police motorcycle interceptors with wailing sirens and BUSTED penalties.
- Garage and Upgrade Shop with three motorcycles (Shuriken 400, Panda 600, Diablo 1000), four upgrades (Top Speed, Acceleration, Nitro Tank, Chassis Armor), and starting weapons saved in `localStorage`.
- Zero-asset procedural Web Audio API engine synthesizer, tire screech, police siren, combat SFX (including wooden bat crack and metallic chain clang), and toggleable 90s synth-rock BGM.
- Mobile and tablet touch playability with dedicated portrait arcade gamepad deck, translucent landscape corner thumb overlay, multi-touch slide steering, Auto-Gas with brake override, haptic feedback, and auto-pause on tab switch.

## Desktop Controls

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

## Mobile Touch Controls

- Auto-enabled on touch devices and toggleable anytime via `TOUCH: ON/OFF` on the Title and Pause screens.
- Portrait Mode: 16:9 highway view at the top with a dedicated bottom arcade gamepad deck (0% road obstruction).
- Landscape Mode: Fullscreen highway view with translucent safe-area corner thumb zones keeping the road and rearview mirrors clear.
- Multi-Touch Slide Steer: Press or slide your left thumb across the steer pad to switch left/right without lifting, while tapping `ATK L`, `ATK R`, `KICK`, or `NITRO` with your right thumb.
- Auto-Gas: Enabled by default on touch so you can focus on steering and combat; holding `BRAKE` cleanly overrides Auto-Gas, or toggle `AUTO-GAS` anytime in the utility bar alongside `PAUSE`, `SFX`, `BGM`, and `FULL`.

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
