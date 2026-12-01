# Orbyt brand assets: what exists, and what to generate

## Already made (nothing to do)

| What | Where | Made with |
| --- | --- | --- |
| Logo mark, wordmark, app icon | `apps/web/src/components/brand.tsx`, `apps/web/public/brand/*.svg`, `apps/web/src/app/icon.svg` | Drawn in SVG |
| Hero "orbit" scene | `apps/web/src/components/orbit-scene.tsx` | Code (pure CSS) |
| Colour washes behind product screens | `WASH` in `apps/web/src/components/product-shot.tsx` | Code (CSS gradients) |
| Integration logos (Gmail, WhatsApp, Claude, Gemini, Ollama, Stripe, PostgreSQL, Redis, Docker, GitHub, Zapier, n8n, Make) | `apps/web/src/lib/logos.ts` | **simple-icons, CC0**: free to use. The owners keep their trademarks, so use them only to say what Orbyt connects to. |
| Product screens | `apps/web/public/shots/*.png` | Real screenshots of a made-up demo workspace (labelled "Sample data") |

Outlook, Twilio, OpenAI and Slack have no free logo in that set, so the site shows their names in type. Do not redraw them from memory.

## Worth generating with an image AI

Use the same **style brief** for every prompt, so the set looks like one family:

> Palette: deep forest green `#003C25`, near-black green `#03130C`, warm off-white `#F8F7ED`, and one vivid lime accent `#CCF541`. Soft studio lighting, matte materials, calm and precise, lots of empty space. No text, no letters, no logos, no people, no stock-photo feel.

### 1. Open Graph / social share card (the highest value)

- **Size:** 1200 × 630 px, PNG. **Save as:** `apps/web/public/brand/og.png`
- **Prompt:**
  > A wide editorial composition on a deep forest green background. On the right, a matte near-black planet with a thin tilted ring passing behind and in front of it, and one small glowing lime sphere riding the ring. On the left, a large clean empty area for a headline. Faint dashed concentric orbit lines spread across the whole canvas. Soft studio lighting, subtle grain, minimal and premium. [style brief]
- **Then:** add the headline "Keep every lead in orbit." on top in Bricolage Grotesque (the italic serif word "orbit" in lime), or ask me to wire it up as a generated `opengraph-image`.

### 2. A 3D hero object (planet, ring and satellite)

- **Size:** 2000 × 2000 px, **transparent background** PNG. **Save as:** `apps/web/public/brand/orbit-object.png`
- **Prompt:**
  > A single 3D rendered object on a transparent background: a smooth matte near-black planet, a thin tilted ring passing behind and in front of it, and one small glossy lime sphere on the ring. Soft studio lighting, shallow reflections, no floor, no shadow plane. Clean, minimal, precise geometry. [style brief]
- **Use:** the closing call-to-action panel and the 404 page. Ask me to place it.

### 3. Spot illustrations for empty states (6 small images)

Used where the app says "nothing here yet": Contacts, Deals, Tasks, Inbox, Sequences, Workflows.

- **Size:** 800 × 600 px each, transparent PNG or SVG. **Save as:** `apps/web/public/brand/empty-<name>.png`
- **Prompt (change the subject each time):**
  > A minimal flat illustration in a calm, geometric style, on a transparent background: [SUBJECT]. Built from simple rounded shapes in forest green, near-black green and off-white, with one small lime accent. A thin tilted orbit line ties it to the brand. No text, no people, no gradients, generous empty space.
- **Subjects:** an empty address book / a pipeline with empty columns / a checklist with one box ticked / an open mailbox with one letter arriving / a paper plane leaving an orbit / three connected nodes.

### 4. Optional: richer colour washes for product screens

The CSS washes already look finished. If you want generated ones instead:

- **Size:** 2400 × 1500 px, JPG. **Save as:** `apps/web/public/brand/wash-forest.jpg`, `wash-lime.jpg`, `wash-ink.jpg`
- **Prompt:**
  > An abstract soft colour field, like a blurred long-exposure landscape of light: deep forest green blending into a glowing lime at one corner, smooth and out of focus, subtle film grain, no objects, no horizon, no text. (For the lime one, start from pale lime and a touch of mint. For the ink one, start from near-black green with one dim green glow.) [style brief]

## What I will do once you have the files

Tell me which ones you generated. Wiring is small: the share card goes in the page metadata, the 3D object goes into the closing panel, the illustrations go into the empty states, and the washes replace the CSS gradients in `product-shot.tsx`.

## Licensing notes

- simple-icons is CC0, but each brand mark is the property of its owner. Keep them to "works with" contexts.
- Fonts (Bricolage Grotesque, Geist, Geist Mono, Instrument Serif) are open source (SIL OFL) and load from Google Fonts at build time.
- Check the terms of whichever image AI you use before shipping its output commercially.
