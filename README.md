# Octavia — The Christmas Magic

**An Interactive 3D Christmas Experience · Cinematic Edition**

Octavia — The Christmas Magic is an interactive 3D Christmas experience built with Three.js, WebGL, and MediaPipe. It combines a cinematic Christmas tree reveal, an interactive gift galaxy, particle effects, personalized greetings, photo experiences, and camera-based hand interactions.

The project has evolved from a galaxy-style particle Christmas tree into a cinematic, interactive Christmas environment with a dedicated 3D gift collection.

## Project Highlights

- **Cinematic Christmas Opening** — A cinematic introduction featuring a Christmas tree forming from the ground upward, a flying Santa sleigh, animated reindeer, descending presents, and atmospheric winter effects.
- **Interactive 3D Gift Galaxy** — Twenty individual gifts arranged in three elliptical orbital lanes around the Christmas tree.
- **3D Gift Interaction** — Select, explore, and open virtual Christmas gifts to reveal interactive rewards.
- **Multiple Visual Themes** — Smooth transitions between Pink Gold, Aurora Blue, Classic Green Gold, and Violet Nebula.
- **Particle Effects** — Galaxy particles, snowfall, meteor effects, fireworks, glowing trails, and animated text.
- **Personalized Christmas Greetings** — Customize greetings, recipient names, and festive messages.
- **Photo Experience** — Upload personal photos, explore a 3D photo gallery, and create photo-based particle fireworks.
- **Hand Gesture Interaction** — Use MediaPipe Hands for camera-based gestures and interactive scene control.
- **Music and Sound Effects** — Integrated Christmas music and interactive sound effects.
- **Local Experience** — Personalized greetings and photo ornaments are stored locally in the browser; no cloud-sharing account is required.

## Cinematic Christmas Experience

The cinematic opening presents a continuous visual sequence:

1. The Christmas tree gradually forms from the ground upward.
2. Santa and the reindeer fly around the tree in a rising spiral.
3. Wrapped 3D presents descend and settle around the scene.
4. Interactive gifts reveal their contents when opened.
5. The scene concludes with a Christmas greeting from Octavia.

The sleigh, reindeer, presents, and winter environment are created with procedural Three.js geometry and materials.

## Gift Galaxy

The Gift Galaxy is a separate interactive 3D experience built around twenty virtual gifts.

Features include:

- Three elliptical orbital lanes.
- Individual gift nodes with visible orbital tracks.
- Detailed 3D gift boxes, decorative ribbons, and metallic accents.
- Interactive gift selection and opening.
- Virtual Christmas rewards.
- Camera controls for orbiting and zooming.
- Navigation between gifts and return to the Christmas tree.

The Gift Galaxy uses the existing Three.js renderer and camera infrastructure.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Three.js | 3D rendering and scene management |
| WebGL2 / GLSL ES 3.00 | GPU-accelerated graphics |
| Vite | Development server and production build |
| MediaPipe Hands | Hand tracking and gesture recognition |
| JavaScript ES Modules | Application architecture |
| IndexedDB | Local photo and gallery persistence |

## User Interaction

### Mouse and Touch

| Input | Action |
| --- | --- |
| Mouse drag / Single-finger drag | Rotate the 3D view |
| Mouse wheel / Pinch | Zoom in and out |
| Click the canvas | Trigger particle interactions |
| Click a gift | Select or enter the Gift Galaxy |
| Open Gift | Reveal the selected virtual reward |

### Keyboard Shortcuts

| Key | Function |
| --- | --- |
| `Space` | Pause / Resume automatic rotation |
| `I` | Replay the cinematic opening |
| `X` / `2` | Switch between tree and nebula modes |
| `T` / `1` | Return to the Christmas tree |
| `G` / `Esc` | Focus a photo / Exit focus or interaction |
| `M` | Toggle music and sound effects |
| `N` | Switch Christmas music |
| `R` | Reset camera view |
| `F` | Toggle fullscreen |
| `H` | Show / Hide the toolbar |

### Camera-Based Hand Gestures

When camera interaction is enabled:

- **Fist:** Form the Christmas tree.
- **Open Palm:** Spread the scene into a 3D nebula.
- **Pinch:** Interact with photos and visual elements.
- **Hand Movement:** Control scene rotation and distance.
- **Gesture Countdown:** Trigger the particle fireworks experience.

Camera access requires user permission and a compatible browser environment.

## Project Structure

```text
octavia-christmas/
├── docs/
│   └── images/
├── public/
│   ├── audio/
│   ├── mediapipe/
│   └── favicon.svg
├── src/
│   ├── config/
│   ├── scene/
│   └── ...
├── tests/
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Getting Started

### Requirements

- Node.js
- npm
- A modern browser with WebGL2 support

### Installation

Clone the repository and install dependencies:

```bash
npm install
```

### Development

Start the local development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Testing

Run the project tests:

```bash
npm test
```

### Production Build

Build the production version:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

The generated production files are placed in the `dist/` directory.

## Deployment and Configuration

The project is built with Vite and can be deployed to compatible static hosting platforms.

The current Vite configuration uses a relative asset base:

```js
base: './'
```

This edition does not use a cloud-sharing backend. Uploaded photo ornaments and personalized greeting settings are stored locally in the browser on the device where they are added. They are not synchronized between colleagues or devices.

Do not commit private credentials, service-role keys, or other server-side secrets to the repository.

## Development Updates

### Cinematic Christmas Edition

Introduced a cinematic opening sequence, procedural Santa sleigh and reindeer, descending 3D presents, and interactive gift animations.

### Octavia Gift Galaxy

Introduced a twenty-gift orbital collection and a separate interactive 3D gift galaxy.

### Gift Galaxy Orbit Redesign

Rebuilt the gift collection with three separated orbital lanes, individual gift nodes, decorative gold tracks, and improved 3D gift appearance.

### Gift Galaxy Stability Update

Improved gift selection, orbital positioning, camera transitions, and interaction stability.

### Gift Galaxy Camera Stability Patch

Introduced exclusive camera ownership while the Gift Galaxy is active, preventing competing camera transformations from the Christmas tree animation loop.

## Project Origin and Licensing

This project is an independently modified and extended version of an existing galaxy Christmas tree project.

The upstream project and its original license should be acknowledged and preserved in accordance with the applicable license terms.

Modifications and additional development in this repository focus on the Octavia cinematic experience, interactive Gift Galaxy, camera stability, and related improvements. Cloud-based tree sharing and QR-code sharing have been removed from this edition.

Please refer to the repository's `LICENSE` file and applicable third-party notices for licensing and redistribution requirements.

---

**Octavia — The Christmas Magic**

*A Christmas Wish from Octavia.*
