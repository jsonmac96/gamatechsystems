# GaMatech Systems — Design System

The shared look and feel for every GaMatech product: the marketing site, the six
core systems (M5 Restaurant Suite, M6 Retail Suite, M7 ERP, M8 Payroll & HRIS,
M9 Triage, M10 CRM), internal tools, and printed documents.

**The values here are copied from the live website on `main`** (`tailwind.config.ts`,
`app/globals.css`, `app/layout.tsx`, `lib/site.ts`). If one of those files changes,
update this document in the same commit. Section 11 has drop-in token files, so a
new app can adopt the theme without copying the website's code.

---

## Contents

1. [Brand basics](#1-brand-basics)
2. [Logo](#2-logo)
3. [Colour](#3-colour)
4. [Typography](#4-typography)
5. [Layout, spacing, shape and depth](#5-layout-spacing-shape-and-depth)
6. [Components](#6-components)
7. [Motion](#7-motion)
8. [Accessibility rules](#8-accessibility-rules)
9. [Dark mode](#9-dark-mode)
10. [Documents and print](#10-documents-and-print)
11. [Drop-in tokens](#11-drop-in-tokens)
12. [Checklist for a new app](#12-checklist-for-a-new-app)

---

## 1. Brand basics

| | |
| --- | --- |
| Name | **GaMatech Systems**. Short form **GaMatech**. Always a capital G and a capital M: the name joins **Ga** (Gavieta) and **Ma** (Macoy). Never "Gamatech", "GAMATECH" or "GaMaTech". |
| Tagline | *Business systems that run themselves* |
| Personality | Precise, dependable, quietly technical. Navy carries the weight and orange is the spark. |
| Contact (source of truth: `lib/site.ts`) | sales@gamatechsystems.com · +63 917 185 5534 · www.gamatechsystems.com · Bacolod City, Negros Occidental, Philippines · Mon–Fri, 8 AM–6 PM PHT |

---

## 2. Logo

The logo is a **shield** containing an interlocked **G and M** with an **orange slash**
and a short data line, beside the **GaMatech / SYSTEMS** wordmark.

### Files

| File | Use |
| --- | --- |
| `public/brand/logo.png` | Full lockup, navy, for light backgrounds |
| `public/brand/logo-white.png` | Full lockup, reversed, for navy or dark backgrounds |
| `public/brand/mark.png` | Shield on its own: app icons, favicons, avatars, tight spaces |
| `public/brand/icon-192.png`, `public/favicon.png` | App and browser icons |
| Canva: **GaMatech Systems – Logo Refresh** folder | Master artwork and the A4 letterhead |

The PNGs are raster files. When a vector (SVG) export exists, swap it in at the same
paths and proportions. No page code needs to change.

### Rules

- **Clear space:** keep empty space on every side equal to **half the shield's width**.
- **Minimum size:** the full lockup must be at least **120 px wide** on screen or **30 mm** in print. Below that, use the shield alone, at a minimum of **24 px**.
- **Sizing:** size the logo by height and let the width follow (`h-11 w-auto` in the header).
- **Backgrounds:** use the navy lockup on white or `ink-50`, and the white lockup on `brand-900` or `ink-950`. Never place the logo on orange, on photos without a solid panel behind it, or on mid-tone colours.
- **Never** recolour, stretch, rotate, outline, add shadows to, or rebuild the logo. Never type the wordmark in another font, and never separate the slash or the dots from the shield.
- **Logo colours:** the logo artwork uses navy `#092151` and orange `#F06B0D`. UI colours come from the tokens in section 3, so a component should never sample its colour from the logo.

---

## 3. Colour

### Core colours

| Token | Hex | Role |
| --- | --- | --- |
| `brand-900` (navy) | `#0A1A3E` | Primary brand colour. Headlines, the dark theme background, strong UI. |
| `accent-500` (orange) | `#E7580A` | The spark. Use it as a marker or accent, not as a large fill. |
| `ink-50` (mist) | `#F4F5F9` | Soft page sections and panels |
| White | `#FFFFFF` | Default page background |

### Full colour ranges

Each range runs from 50 (lightest) to 950 (darkest).

| Step | `ink` (neutrals, tinted navy) | `brand` (navy) | `accent` (orange) |
| --- | --- | --- | --- |
| 50 | `#f4f5f9` | `#f1f4fb` | `#fff5ed` |
| 100 | `#e7eaf1` | `#dfe6f5` | `#ffe8d4` |
| 200 | `#ccd2e0` | `#c2d0ec` | `#ffcda8` |
| 300 | `#a6b0c8` | `#95aedd` | `#ffa970` |
| 400 | `#8d9bbb` | `#6286ca` | `#fd7b36` |
| 500 | `#5a6b8c` | `#3f66b3` | `#e7580a` |
| 600 | `#475571` | `#2f4e97` | `#d84c07` |
| 700 | `#2d4272` | `#283f7a` | `#b43808` |
| 800 | `#1d3263` | `#1b2c57` | `#8f2e0f` |
| 900 | `#132857` | `#0a1a3e` | `#74290f` |
| 950 | `#0a1a3e` | `#06112a` | `#3f1105` |

Status colours come from the standard Tailwind scales: `red` for errors, plus `amber`
and `emerald` for warnings and success. Pair each with an icon or label; never rely on
colour alone.

### Semantic tokens (what components actually use)

| Token | Light | Dark |
| --- | --- | --- |
| `--page` | `#FFFFFF` | `#0A1A3E` |
| `--page-soft` | `#F4F7FB` | `#132857` |
| `--text` | `#131C2B` | `#F4F7FB` |
| `--text-soft` | `#2F466A` | `#A6B0C8` |
| `--line` | `#C9D7E9` | `#3F66B3` |
| Focus ring | `accent-500`, 2 px, offset 2 px | same, offset against `ink-950` |
| Text selection | `accent-500` at 25% | same |

### Contrast: which pairs are safe

These figures were measured, not estimated. WCAG AA needs **4.5:1** for normal text
and **3:1** for large text (24 px, or 18.7 px bold) and for icons.

| Pair | Ratio | Verdict |
| --- | --- | --- |
| `brand-900` / `ink-900` on white | 17.1 / 14.3 | Any text |
| `ink-600` on white | 7.5 | Body and secondary text |
| `ink-500` on white | 5.4 | Hints and captions (the lightest grey for text) |
| `ink-400` on white | 2.8 | **Never for text.** Placeholders and dividers only. |
| `accent-700` on white | 6.0 | **Orange text and links** |
| White on `accent-700` | 6.0 | **Orange buttons with normal-size labels** |
| `accent-600` on white, or white on it | 4.2 | Large or bold text (18.7 px+) only |
| `accent-500` on white, or white on it | 3.6 | Large text, icons and decoration only |
| White on `ink-950` | 17.1 | Any text |
| `ink-300` / `ink-400` on `ink-950` | 7.9 / 6.1 | Secondary text in the dark theme |
| `accent-400` / `accent-500` on `ink-950` | 6.6 / 4.7 | Orange text in the dark theme |

**Rule of thumb:** on white, orange text uses `accent-700`. Navy text never goes lighter
than `ink-500`. On navy, use `ink-300` or lighter.

---

## 4. Typography

| | |
| --- | --- |
| Interface font | **Plus Jakarta Sans** (Google Fonts), loaded through `next/font` as `--font-sans` and self-hosted |
| Fallback | `ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif` |
| Code and data | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` |
| Documents (Word, PDF) | **Arial**, which every machine has (see section 10) |

### Type scale

| Role | Class | Size (mobile → desktop) | Weight / line height |
| --- | --- | --- | --- |
| Display / page title | `.h1` | 2.1 rem → 3 rem → 3.75 rem | 700 / 1.08, tight tracking |
| Section title | `.h2` | 1.875 rem → 2.25 rem | 700 / 1.15, tight tracking |
| Card or sub-section title | `.h3` | 1.25 rem → 1.5 rem | 600, tight tracking |
| Lede (intro paragraph) | `.lede` | 1.125 rem → 1.25 rem | 400 / relaxed, `ink-600` |
| Body | `.prose-body` | 1 rem | 400 / 1.75, `ink-700` |
| Small and labels | `text-sm` | 0.875 rem | 600 for labels |
| Hints, table headers | `text-xs` | 0.75 rem | 600, uppercase with wide tracking for table headers |

- Headings use `text-wrap: balance` and paragraphs use `text-wrap: pretty`.
- Use sentence case for headings and buttons ("Book a demo", not "Book A Demo").
- Never set body text below **16 px** on screen. Form inputs stay at 16 px so iOS does not zoom in.

---

## 5. Layout, spacing, shape and depth

| Token | Value | Use |
| --- | --- | --- |
| Content width | `max-w-content` = **72 rem** (1152 px) | `.container-page` |
| Side padding | 20 px → 24 px → 32 px (`px-5 sm:px-6 lg:px-8`) | Page gutters |
| Spacing scale | Tailwind's 4 px grid | Prefer 4, 6, 8, 12, 16 and 24 (×4 px) |
| `--radius` | 1 rem | Base radius |
| Inputs | `rounded-xl` (12 px) | Fields |
| Buttons | `rounded-2xl` (16 px) | Primary and secondary buttons |
| Cards | `rounded-3xl` (24 px), `rounded-4xl` = 32 px for hero panels | Cards and panels |
| Badges | `rounded-full` | Pills and status |

### Shadows

| Token | Value | Use |
| --- | --- | --- |
| `shadow-card` | `0 1px 2px rgb(10 16 32/.06), 0 12px 32px -16px rgb(10 16 32/.18)` | Resting cards |
| `shadow-lift` | `0 24px 60px -24px rgb(10 16 32/.55)` | Hovered or raised cards |
| `shadow-glow` | Orange ring and halo | Primary CTA and highlights |
| `shadow-glow-navy` | Navy ring and halo | Selected navy elements |

The sticky header needs `scroll-padding-top: 7rem` so in-page anchors aren't hidden under it.

---

## 6. Components

All of these exist as classes in `app/globals.css`. Copy them as they are, and don't
create variants of them in individual apps.

### Buttons

| Class | Look | When |
| --- | --- | --- |
| `.btn-cta` | Orange gradient (`accent-600` → `accent-700`), white semibold label, orange halo, lifts 2 px on hover, never wraps | **One** primary action per view |
| `.btn-secondary` | White with an `ink-300` border and navy label; the border and label turn orange on hover | Secondary actions |
| `.btn-ghost` | Orange text link (`accent-700`), semibold | Inline "Learn more →" links |

Rules:
- Button labels are verbs: *Book a demo*, *Send enquiry*, *Export CSV*.
- Labels on orange must be at least **18.7 px bold**, or the button must use `accent-700`. See the contrast table.
- A loading button keeps its width, shows a spinner and is `disabled`.

### Cards

| Class | Use |
| --- | --- |
| `.card` | `rounded-3xl`, white at 90%, an `ink-200` border, `shadow-card`, 28 px padding |
| `.card-interactive` | `.card`, plus a 6 px lift, an orange border and `shadow-lift` on hover. Only for whole-card links. |
| `.admin-card` | Flatter: `rounded-2xl`, `shadow-sm`. Use in dashboards and back-office screens. |

### Section label

`.eyebrow`: a 24 × 2 px orange rule followed by navy semibold text (`brand-700`). This
is the signature brand detail. Use it above section titles.

### Forms

| Class | Spec |
| --- | --- |
| `.field-label` | `text-sm`, semibold, `ink-800`, 6 px below |
| `.field` | `rounded-xl`, `ink-300` border, white, 16 px × 12 px padding. On focus: `accent-500` border and a 2 px orange ring at 35%. |
| `.field-error` | Red border and red focus ring, plus `.error-text` below with an icon |
| `.field-hint` | `text-xs`, `ink-500` |

Every input has a visible label (placeholders are not labels). Errors appear next to
the field and are announced with `aria-describedby`.

### Data (dashboards, admin, the M5–M10 apps)

- `.table-head`: `text-xs`, semibold, uppercase, wide tracking, `ink-500`.
- `.table-cell`: `text-sm`, `ink-700`, 16 px × 12 px padding.
- `.badge`: a rounded pill in `text-xs` semibold. Use tinted backgrounds, for example `bg-accent-50 text-accent-800` or `bg-emerald-50 text-emerald-800`.
- Numbers use `tabular-nums` and are right-aligned. Currency is **₱** with two decimals in tables.

### Decoration

- `.hairline`: a 1 px divider that fades at both ends.
- `.gradient-text`: an orange-to-navy gradient. **Use at most once per page**, on a hero word.
- `.blob`: blurred background shapes behind heroes. Only ever decorative (`pointer-events-none`).

---

## 7. Motion

| Token | Value |
| --- | --- |
| Signature easing | `cubic-bezier(0.16, 1, 0.3, 1)` (a quick start with a soft landing) |
| Hover transitions | 200–300 ms |
| Entrances | `fade-up` 0.7 s (18–24 px rise), `fade-in` 0.8 s, `scale-in` 0.6 s from 96% |
| Ambient | `float` 7 s, `drift` 22 s, `gradient-pan` 9 s, `marquee` 38 s, `sheen` 2.8 s on the CTA |
| Data | `bar-grow` 1.1 s for chart bars, `dash` and `flow` for animated connector lines |

Rules:
- Motion explains or rewards an action. It never blocks or delays content.
- **Respect `prefers-reduced-motion`:** every animation and transition collapses to an instant change (already handled in `globals.css`, so copy that block).
- Content revealed on scroll is hidden **only** when JavaScript has run (`html.js-anim [data-reveal]`), so a failed script never leaves the page blank.

---

## 8. Accessibility rules

These rules are required, not optional:

1. Meet WCAG 2.1 AA contrast. Use the table in section 3.
2. Show a visible focus style on every interactive element (`:focus-visible` gives a 2 px orange ring), and never remove outlines.
3. Include a skip link to `#main` on every page.
4. Keep tap targets at least 44 × 44 px.
5. Give every image `alt` text; decorative images get `alt=""` and `aria-hidden`.
6. Never use colour alone to carry meaning. Add an icon or text to statuses and errors.
7. Honour `prefers-reduced-motion`.
8. Allow no horizontal scrolling at 320 px wide. Use `overflow-x: clip` on `body`, not `hidden`, so sticky headers keep working.

---

## 9. Dark mode

- Switch it with the `dark` class on `<html>` (`darkMode: "class"`). The marketing site ships in **light**; apps may offer a toggle.
- The dark background is `ink-950` / `#0A1A3E`, the brand navy itself. Raised panels use `ink-900` with a faint white top highlight.
- Body text is `ink-50` to `ink-200`, secondary text `ink-300`, orange text `accent-400`.
- Cards become frosted panels (`bg-ink-900/50` with a `white/[0.06]` gradient and a `white/10` border).
- Use the **white** logo lockup.

---

## 10. Documents and print

The letterhead exists in two forms: **Canva** (*GaMatech Systems Letterhead (A4)*, in the
Logo Refresh folder) and **Word** (`GaMatech Systems Letterhead.dotx` / `.docx`). Every
proposal, quote and letter starts from one of them.

| Element | Spec |
| --- | --- |
| Page | A4, portrait |
| Margins | 0.75 in at the sides, 1.75 in at the top (clears the header), 1 in at the bottom |
| Header | Logo lockup on the left, about 2.3 in wide. Contact block on the right in Arial 8 pt, `#3D4A66`, right-aligned: email, website, phone, address. |
| Header rule | A full-width 1 pt line in `#D9DDE5`, with a 0.5 in orange (`#F06B0D`) accent on the left |
| Footer | A 0.5 pt line in `#D9DDE5`. "GaMatech Systems · Business systems that run themselves" on the left in 7.5 pt `#6B7386`, and **www.gamatechsystems.com** on the right in bold navy. |
| Body | Arial 11 pt, `#1F2937`, 1.15 line spacing, 8 pt after each paragraph |
| Title | Arial 22 pt bold navy |
| Heading 1 / 2 / 3 | 16 pt bold navy / 13 pt bold navy / 11 pt bold orange |
| Tables | Navy header row with white text; light `ink-50` banding; no vertical rules |

Print colours: navy `#0A1A3E` (CMYK about 100 / 85 / 35 / 45) and orange `#E7580A`
(CMYK about 0 / 75 / 100 / 0). Ask the printer for a proof before any large run.

---

## 11. Drop-in tokens

### a) CSS variables (any framework)

```css
:root {
  /* brand */
  --gm-navy: #0a1a3e;       /* brand-900 */
  --gm-orange: #e7580a;     /* accent-500 */
  --gm-orange-text: #b43808;/* accent-700: orange text and buttons on white */
  --gm-mist: #f4f5f9;       /* ink-50 */

  /* semantic */
  --gm-page: #ffffff;
  --gm-page-soft: #f4f7fb;
  --gm-text: #131c2b;
  --gm-text-soft: #2f466a;
  --gm-text-muted: #5a6b8c; /* ink-500: lightest grey allowed for text */
  --gm-line: #c9d7e9;
  --gm-focus: #e7580a;

  /* shape and depth */
  --gm-radius-field: 12px;
  --gm-radius-button: 16px;
  --gm-radius-card: 24px;
  --gm-shadow-card: 0 1px 2px rgb(10 16 32 / .06), 0 12px 32px -16px rgb(10 16 32 / .18);
  --gm-shadow-lift: 0 24px 60px -24px rgb(10 16 32 / .55);

  /* type and motion */
  --gm-font: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --gm-ease: cubic-bezier(0.16, 1, 0.3, 1);
}

.dark {
  --gm-page: #0a1a3e;
  --gm-page-soft: #132857;
  --gm-text: #f4f7fb;
  --gm-text-soft: #a6b0c8;
  --gm-text-muted: #8d9bbb;
  --gm-line: #3f66b3;
}
```

### b) Tailwind preset (`gamatech.preset.js`)

```js
/** Shared GaMatech theme. Use it in an app with: presets: [require("./gamatech.preset")] */
module.exports = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink:    { 50:"#f4f5f9",100:"#e7eaf1",200:"#ccd2e0",300:"#a6b0c8",400:"#8d9bbb",500:"#5a6b8c",600:"#475571",700:"#2d4272",800:"#1d3263",900:"#132857",950:"#0a1a3e" },
        brand:  { 50:"#f1f4fb",100:"#dfe6f5",200:"#c2d0ec",300:"#95aedd",400:"#6286ca",500:"#3f66b3",600:"#2f4e97",700:"#283f7a",800:"#1b2c57",900:"#0a1a3e",950:"#06112a" },
        accent: { 50:"#fff5ed",100:"#ffe8d4",200:"#ffcda8",300:"#ffa970",400:"#fd7b36",500:"#e7580a",600:"#d84c07",700:"#b43808",800:"#8f2e0f",900:"#74290f",950:"#3f1105" },
      },
      fontFamily: {
        sans: ["var(--font-sans, ui-sans-serif)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      maxWidth: { content: "72rem" },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        glow: "0 0 0 1px rgb(231 88 10 / 0.28), 0 18px 50px -18px rgb(231 88 10 / 0.45)",
        "glow-navy": "0 0 0 1px rgb(10 26 62 / 0.18), 0 18px 50px -18px rgb(10 26 62 / 0.5)",
        lift: "0 24px 60px -24px rgb(10 16 32 / 0.55)",
        card: "0 1px 2px rgb(10 16 32 / 0.06), 0 12px 32px -16px rgb(10 16 32 / 0.18)",
      },
      transitionTimingFunction: { brand: "cubic-bezier(0.16, 1, 0.3, 1)" },
    },
  },
};
```

Then copy the `@layer base` and `@layer components` blocks from `app/globals.css` into
the app's stylesheet, so `.btn-cta`, `.card`, `.eyebrow`, `.field` and the rest behave
identically.

### c) Design tokens (JSON, for Figma, Flutter or React Native)

```json
{
  "color": {
    "navy":        { "value": "#0A1A3E" },
    "orange":      { "value": "#E7580A" },
    "orangeText":  { "value": "#B43808" },
    "mist":        { "value": "#F4F5F9" },
    "text":        { "value": "#131C2B" },
    "textSoft":    { "value": "#2F466A" },
    "textMuted":   { "value": "#5A6B8C" },
    "line":        { "value": "#C9D7E9" },
    "pageSoft":    { "value": "#F4F7FB" },
    "logoNavy":    { "value": "#092151", "comment": "logo artwork only" },
    "logoOrange":  { "value": "#F06B0D", "comment": "logo artwork only" }
  },
  "font": {
    "ui":       { "value": "Plus Jakarta Sans" },
    "document": { "value": "Arial" }
  },
  "radius": { "field": { "value": "12px" }, "button": { "value": "16px" }, "card": { "value": "24px" }, "pill": { "value": "9999px" } },
  "motion": { "ease": { "value": "cubic-bezier(0.16, 1, 0.3, 1)" }, "hover": { "value": "200ms" }, "enter": { "value": "700ms" } }
}
```

---

## 12. Checklist for a new app

- [ ] Plus Jakarta Sans loaded and self-hosted (`next/font/google` or equivalent)
- [ ] Tailwind preset or CSS variables from section 11 installed
- [ ] `globals.css` base and component layers copied, including reduced-motion and focus styles
- [ ] Logo from `public/brand/` (navy on light, white on dark); favicon and app icon from the mark
- [ ] Light theme by default; dark theme via the `dark` class, if the app offers one
- [ ] One `.btn-cta` per view; orange text uses `accent-700`
- [ ] No text lighter than `ink-500` on white
- [ ] Contact details read from one config (like `lib/site.ts`), never hard-coded
- [ ] Skip link, visible focus, 44 px tap targets, no horizontal scroll at 320 px
- [ ] Documents and proposals start from the GaMatech letterhead template
