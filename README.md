### Abdel-ilah El ghalem

Mechanical engineer. I design machines and build digital twins of them that run in the browser.

#### Machine digital twins (live in the browser)

| Machine | What it shows |
|---|---|
| [cmm-bridge-pro](https://github.com/AbdelilahElghalem/cmm-bridge-pro) · [live](https://abdelilahelghalem.github.io/cmm-bridge-pro/) | Bridge coordinate measuring machine: touch probe checks a gearbox housing against its CAD model |

---

# CMM Bridge Pro

[![CI](https://github.com/AbdelilahElghalem/cmm-bridge-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdelilahElghalem/cmm-bridge-pro/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A browser digital twin of a bridge coordinate measuring machine (CMM), by Abdel-ilah El ghalem. A touch probe on a moving bridge checks a gearbox housing against its CAD model. The machine calibrates its stylus on a ceramic sphere, finds the part, touches 302 points, changes the stylus at the rack and gives a verdict: pass, fail or not sure.

**Live:** https://abdelilahelghalem.github.io/cmm-bridge-pro/

The public page is one `index.html`. Everything is inside the file, so it also runs offline: download it and open it.

**The machine from the left** (computer render of the 3D model)

![Realistic render of the complete measuring machine, seen from the front left](images/machine-left-render.jpg)

**The machine from the right** (computer render of the 3D model)

![Realistic render of the complete measuring machine, seen from the front right](images/machine-right-render.jpg)

## What is in this build

- The full 3D machine from the CAD model: granite table, bridge, carriage, quill, six-place stylus rack and fixture
- The real measuring program for the housing: 34 steps, 302 touches, about 5.5 minutes of machine time
- Trapezoid speed profile: 150 mm/s, 1 m/s², and 5 mm/s for every touch
- Live position display, program list, touch map, timeline and 53 results against the CAD sizes
- Part what-if: a good part, a shaft distance 0.15 mm too long, and an ear hole 0.32 mm out of place
- Manual mode: move X, Y and Z by hand. The machine stops before the probe hits something

| Axis | Travel | Drive |
|---|---|---|
| X, carriage | 340 mm | ball screw 16 × 5 mm, 100 W servo |
| Y, bridge | 480 mm | two ball screws, two 100 W servos |
| Z, quill | 240 mm | ball screw, 100 W servo with brake |

## Good to know

This is a concept. The machine has not been built. The measured values come from a simulation with assumed machine errors, so they do not show the accuracy of a real machine.

## Checks

```sh
npm run build                # bundle src/ into index.html
npm test                     # axis limits, move times, speed, slow touches, clearance, stylus change, verdicts
npm run test:perturb         # lowers the travel height by 40 mm: the clearance check must fail
```

The clearance check covers the fast measuring moves. The docking moves at the rack are not included.

## Layout

| Path | Content |
|---|---|
| `index.html` | the generated page. Do not edit it by hand |
| `src/page.html` | page shell and styles |
| `src/js/10-logic.js` | position, timing and height logic, also used by the tests |
| `src/js/20-app.js` | 3D view, panels, timeline and controls |
| `cad/cmm-bridge-pro.step` | the complete machine as a STEP file (AP242), for SolidWorks, Fusion and other CAD programs |
| `src/data/` | recorded measuring run, part height map and packed 3D geometry |
| `tests/run.mjs` | the checks above |
| `tools/build.mjs` | makes `index.html` |

## Development

```sh
npm ci                       # three.js and esbuild, only needed for the build
npm run build
npm test
```

Edit `src/`, run `npm run build`, and commit `index.html` together with the source change. CI fails if they do not match.

Built with the help of an AI assistant (Claude). Product names belong to their owners, and the models of bought parts are simplified.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
