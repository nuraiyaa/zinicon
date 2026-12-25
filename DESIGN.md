# Zinicon — Design System & Design DNA (`DESIGN.md`)

**Brand:** Zinicon — Connected Growth Systems (Websites, Custom Software, Guardrailed AI Automation)
**Target Market:** Global & Local B2B (English-first)
**Design Standards Applied:** `unslop` (anti-slop craft), `design-dna` (3-dimension architecture), `ui-ux-pro-max` (WCAG 4.5:1 & UX patterns), `motion-design-skill` (choreography), `gsap-skills` (`@gsap/react`), `threejs-skills` (lightweight WebGL).

---

## 1. Unslop Direction (5-Line North Star)

- **Product:** Zinicon engineers connected growth systems — high-converting websites, custom software, and guardrailed AI automation — for ambitious businesses globally.
- **Character:** `exact, architectural, grounded`
- **World:** Precision industrial instrumentation and dark architectural slate. Quiet, calibrated chrome; depth comes from surface steps and hairline rules, never glowing blobs or drop shadows.
- **Moments:**
  1. **Hero 3D System Monolith (Three.js):** One crafted interactive WebGL architectural node sculpture in the hero's calm negative space — three interlocking geometric layers (Web, Software, AI Automation) linked by live signal conduits, responding subtly to pointer movement and scroll.
  2. **Live Interactive Product Surfaces:** Real, functional tools rendered like production software — Interactive ROI Calculator, Project Scope Estimator, Workflow Architecture Visualizer, AI Scope Assistant, and Client Portal Health Preview.
- **Signature:** A quiet **1px architectural hairline grid** with subtle intersection crosshairs (`+`) and live monospace telemetry indicators (`99.94% uptime · 42s avg lead response · 100% client ownership`).

---

## 2. Dimension 1: Design System (Measurable Tokens)

### 2.1 Color Palette (Light Architectural Brand DNA: White, Brown & Black)

Derived directly from pixel measurement of the official Zinicon logo (`public/zinicon-logo.png`):
- **Measured Logo White:** `#FFFFFF` (Primary page canvas)
- **Measured Logo Black:** `#231F20` (Headlines, primary ink, primary buttons, strong geometry)
- **Measured Logo Brown:** `#622C14` (Signature brand accent, icons, active telemetry, 3D base slab — 10.6:1 contrast on `#FFFFFF`)

| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Background (Canvas)** | `--bg-canvas` | `#FFFFFF` | Pure white primary page canvas |
| **Surface Low** | `--surface-1` | `#FAF8F6` | Warm alabaster cards, section panels |
| **Surface Mid** | `--surface-2` | `#F2EEEA` | Table headers, secondary panels, inputs |
| **Surface High** | `--surface-3` | `#E8E1DB` | Subtle hover fills |
| **Text Primary (Logo Black)** | `--text-primary` | `#231F20` | Headlines, primary UI labels (Contrast 16.3:1) |
| **Text Secondary** | `--text-secondary` | `#524B47` | Body paragraphs, descriptions (Contrast 8.4:1) |
| **Text Muted** | `--text-muted` | `#7A716B` | Meta captions, timestamps, grid coordinates (Contrast 4.8:1) |
| **Primary Action Bg** | `--btn-primary-bg` | `#231F20` | Exact logo charcoal-black CTA button |
| **Primary Action Ink** | `--btn-primary-ink` | `#FFFFFF` | Pure white text on primary button |
| **Brand Brown (Logo Fill)** | `--accent` | `#622C14` | Exact logo mahogany brown — accents, icons, active states (Contrast 10.6:1) |
| **Brand Brown Hover** | `--accent-hover` | `#4D220F` | Deepened mahogany on hover |
| **Accent Soft** | `--accent-subtle` | `#F5ECE7` | Soft warm brown tint for active pills/featured cards |
| **Border Hairline** | `--border-subtle` | `rgba(35, 31, 32, 0.10)` | Crisp architectural hairlines |
| **Border Hover** | `--border-strong` | `rgba(98, 44, 20, 0.35)` | Interactive brown-tinted hover borders |
| **Semantic Success** | `--status-ok` | `#15803D` | Live uptime dot, verified checks |
| **Semantic Warning** | `--status-warn` | `#B45309` | Human-in-the-loop approval gate indicator |
| **Semantic Error** | `--status-err` | `#B91C1C` | Form validation errors, fallback alerts |

**Strict Prohibitions:**
- Zero foreign hues (no cyan, teal, purple, or neon blue). Every decorative surface and highlight stays strictly within **White, Brown, and Black**.
- No raw emojis anywhere in UI, copy, badges, or icons. All icons are crisp 16–18px vector SVGs (`lucide-react`, stroke-width `1.5`).

### 2.2 Typography

- **Interface & Display:** `Geist` (`next/font/google`) — weights `400`, `500`, `600` only (no 700–900 shouting weights).
- **Telemetry, Code & Metrics:** `Geist Mono` (`next/font/google`) — weights `400`, `500` with `tabular-nums`.
- **Casing Rule:** Sentence case everywhere (no ALL-CAPS tracked labels like `OUR SERVICES`).

| Scale | Size (Desktop / Mobile) | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | `56px` / `36px` | `500` | `1.06` | `-0.035em` | Hero H1 |
| `heading-lg` | `36px` / `28px` | `500` | `1.15` | `-0.025em` | Section H2 |
| `heading-md` | `22px` / `20px` | `500` | `1.25` | `-0.015em` | Card titles, sub-sections |
| `body-lg` | `18px` / `16px` | `400` | `1.55` | `-0.01em` | Hero lead copy |
| `body-md` | `15px` / `15px` | `400` | `1.6` | `0em` | Standard paragraphs |
| `label-sm` | `13px` / `13px` | `500` | `1.4` | `-0.005em` | Buttons, nav links, form labels |
| `mono-meta` | `12px` / `12px` | `400` | `1.4` | `0.01em` | Telemetry, pricing breakdowns, timestamps |

### 2.3 Spacing, Grid & Geometry

- **Base Grid:** Strict `4px` spacing scale (`4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 128`).
- **Container Max Width:** `1200px` (`px-6` mobile, `px-8` desktop), framed by vertical hairline rails.
- **Border Radius:**
  - Buttons & Inputs: `6px` (`rounded-md`)
  - Cards & Panels: `10px` (`rounded-[10px]`)
  - Pills & Status Dots: `9999px` (`rounded-full`)
- **Touch Targets:** Minimum `44x44px` interactive hit area on mobile; `36–40px` desktop buttons with clear `2px` `--accent` focus-visible rings.

---

## 3. Dimension 2: Design Style & Copy Craft

- **Composition:** Asymmetric precision. Headlines sit on calm empty space; dense interactive tools sit inside structured bordered panels that look like real software rather than marketing boxes.
- **Copy Rules (`unslop`):**
  - Plain, concrete engineering language. State exactly what Zinicon builds and what measurable outcome it produces.
  - Zero hype words (`supercharge`, `revolutionize`, `seamless`, `game-changing`, `unlock`, `magic`).
  - No exclamation marks in UI headlines or buttons.
  - No periods at the end of headlines, labels, or buttons.
  - Every metric or claim is grounded and realistic (e.g., *"Lead response reduced from 4 hours to 42 seconds"* instead of *"10x your business"*).

---

## 4. Dimension 3: Motion Identity & Visual Effects

### 4.1 Brand Motion Identity (`motion-design-skill` + `gsap-skills`)

- **Archetype:** `Premium / Corporate` — disciplined, crisp, zero bouncy overshoot.
- **Signature Easing:** `power3.out` (`cubic-bezier(0.2, 0, 0, 1)`) for entrances; `power2.inOut` for state transitions.
- **Duration Palette:**
  - Quick micro-interaction: `160ms` (hover, focus, tab indicator)
  - Standard reveal: `420ms` (cards, tool state updates)
  - Deliberate section choreography: `650ms` (hero stagger, scroll reveals)
- **Implementation Rules (`gsap-react`):**
  - All GSAP code lives in client components inside `useGSAP(() => { ... }, { scope: containerRef })` with automatic cleanup.
  - ScrollTrigger animations trigger once (`once: true`) with subtle `y: 18` + `opacity: 0` reveals — never trapping scroll or causing CLS.
  - Full `prefers-reduced-motion` compliance via `gsap.matchMedia()` so motion disables gracefully when requested.

### 4.2 Interactive 3D Hero Visual (`threejs-skills`)

- **Concept:** **"Connected System Architecture"** — Three stacked/orbiting translucent dark-slate architectural planes with crisp wireframe edges representing:
  1. `Layer 01 — Web Interface`
  2. `Layer 02 — Core Software`
  3. `Layer 03 — Guardrailed AI`
- **Behavior:** Subtle continuous kinetic rotation, animated signal pulses traveling along 3D conduit lines between layers in `--accent` (`#14B8A6`), gentle mouse-driven tilt, and smooth pause when tab is hidden or `prefers-reduced-motion` is enabled.
- **Performance Guardrails:** Pure procedural Three.js geometry (zero heavy `.glb` downloads), capped pixel ratio (`Math.min(window.devicePixelRatio, 2)`), clean WebGL disposal on unmount, lazy client-only dynamic import so SSR and LCP stay blazing fast.

---

## 5. Pre-Delivery Quality Checklist

- [ ] Zero raw emojis; all icons are uniform `lucide-react` SVGs (`1.5` stroke).
- [ ] Zero purple gradients, glowing blobs, or gradient text.
- [ ] Minimum `4.5:1` contrast on all text and interactive controls.
- [ ] Keyboard navigable with visible focus rings and `aria-labels` on icon buttons.
- [ ] `prefers-reduced-motion` respected across GSAP and Three.js.
- [ ] Responsive verification across `375px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow.
