---
name: Orbyt
description: Open-source growth platform (CRM, cold email, inbox, workflows, AI) with a sub-account per client, in an Orbit identity: forest green, one lime satellite, warm paper.
colors:
  ink: "oklch(0.17 0.028 165)"
  ink-2: "oklch(0.25 0.035 165)"
  forest: "oklch(0.31 0.075 163)"
  signal: "oklch(0.5 0.135 163)"
  lime: "oklch(0.91 0.2 122)"
  paper: "oklch(0.974 0.014 105)"
  card: "oklch(0.995 0.005 105)"
  muted: "oklch(0.955 0.014 105)"
  accent: "oklch(0.935 0.03 125)"
  border: "oklch(0.89 0.014 110)"
  input: "oklch(0.79 0.018 120)"
  muted-ink: "oklch(0.45 0.025 165)"
  state-ok: "oklch(0.48 0.13 155)"
  state-warn: "oklch(0.52 0.12 70)"
  state-destructive: "oklch(0.5 0.2 27)"
  dark-signal: "oklch(0.84 0.19 130)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "clamp(3rem, 7vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  accent:
    fontFamily: "Instrument Serif, serif"
    fontStyle: italic
    fontWeight: 400
  code:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.875rem"
rounded:
  marketing: "0.75rem"
  app: "0.625rem"
  panel: "2.75rem"
  pill: "9999px"
---

# Design System: Orbyt

## Overview

**Creative North Star: "The orbit."** Everything in a growth stack revolves around one customer: the CRM record, the email sequence, the inbox thread, the deal, the workflow. The brand says that with one shape. A planet, a ring tilted -22° that passes behind it and then in front, and a single lime satellite riding the ring.

The mark is drawn once ([brand.tsx](src/components/brand.tsx)) and reused: in the header, the favicon (`src/app/icon.svg`), the downloadable files in `public/brand/`, and as the idea behind the hero scene, where the channels Orbyt really reaches (email, SMS, WhatsApp, voice, forms, webhooks, AI, billing) ride three rings around a customer card.

It rejects: decorative illustration standing in for the product, invented customers or numbers, hero-metric strips, rows of identical icon cards as page structure, eyebrow labels, gradient text, and glass as decoration. The marketing site shows the real app (screens of a made-up workspace, labelled "Sample data") and says only what the code does today.

## Colors

One system, one satellite.

- **Ink** (`#03130C`): text, the app sidebar, dark bands. A green-black, never neutral black.
- **Forest** (`#003C25`): large deep panels and the colour field behind product screens.
- **Signal** (`#007A4C`): the action colour: primary buttons, links, selection, focus. Deep enough for white text. In dark mode it becomes a bright lime-green (`#A1E24C`) with ink text.
- **Lime** (`#CCF541`): the satellite. Highlights on dark fields (active nav icon, footer accents), the closing call-to-action panel, and the dot in the mark. **Never text on paper.**
- **Paper** (`#F8F7ED`): the page. A warm white, never pure.
- State colours (ok, warn, destructive) always come with a text label, and `ok` is deliberately close to signal: success and brand are allowed to feel related.

Product screens sit on a **wash**: a base colour with two soft pools of light (`WASH` in [product-shot.tsx](src/components/product-shot.tsx)). It is pure CSS, so the site is finished before any generated artwork exists.

## Typography

- **Bricolage Grotesque** for every heading, in the app and on the site. Heavy, tightly tracked (-0.035 to -0.045em), with real character. The global rule `h1, h2, h3 { font-family: var(--font-heading) }` carries it everywhere.
- **Geist** for reading and the whole app. Plain on purpose.
- **Instrument Serif, italic** for exactly one word per headline, the one that carries the idea ("orbit", "Yours to keep"). Class `serif-em`.
- **Geist Mono** only for code and data.
- The name is always set lowercase, "orbyt".

## Layout and shape

- Marketing is generous and rounded (radius 0.75rem; big panels 2.75rem; buttons and the header are pills). The signed-in app is denser (radius 0.625rem) and keeps its content within 2000px.
- Feature rows alternate: wide screens get the full width under the text, small pictures sit beside it. Pictures are always labelled "Sample data", under the picture so they never cover it.
- The header is a floating pill on paper. The footer is ink with a giant lowercase wordmark whose letters lift on hover.

## Motion

One authored entrance: headline words rise, then the rest settles in. One continuous motion: the orbit (rings turn slowly, the chips turn back so they stay upright; hovering pauses it). Everything else is tied to scroll: blocks reveal once, a slow logo marquee. All of it is visible without JavaScript and switches off under `prefers-reduced-motion`.

## Components

- **Primary action** is always `Button variant="signal"`. One per screen.
- **Orbit scene** ([orbit-scene.tsx](src/components/orbit-scene.tsx)): the hero picture. Pure CSS.
- **Product shot** and the two **vignettes** (a sequence stopping when someone replies; an AI draft awaiting a decision) in [product-shot.tsx](src/components/product-shot.tsx) and [vignettes.tsx](src/components/vignettes.tsx).
- **Logo wall** ([logo-wall.tsx](src/components/logo-wall.tsx)): real brand marks from `src/lib/logos.ts` (simple-icons, CC0). A name without a free mark is set in type, never redrawn from memory.

## Do's and Don'ts

- **Do** show the real product and label made-up data.
- **Do** say only what the code does today; features behind a licence key (SSO, audit log, white-label) are named as such.
- **Do** keep lime off paper-coloured text, and keep one serif word per headline.
- **Don't** invent customers, ratings, logos or numbers.
- **Don't** use gradient text, glass as decoration, a heavy coloured side border on a card, or a kicker above a heading.
- **Don't** ship the railway-timetable metaphor again: no departure boards, station clocks, signal red or boarding screens.

## Signed-in app surface

The app uses the same tokens: an ink sidebar with a lime active icon, paper content, signal buttons, Bricolage headings. Agency owners and admins also get an Agency view (`/app/agency`) listing every sub-account with its numbers. Dialogs and dropdowns are the app's own components, never the browser's.

## Not recorded

Customer proof, pricing figures and a licensed brand-asset set do not exist yet. When they do, add them here rather than approximating.
