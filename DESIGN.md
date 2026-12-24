---
name: Cambia Paisagem
description: An embroidered Portuguese handkerchief, made for one person
colors:
  red: "#c8102e"
  red-deep: "#9c0a22"
  blue: "#1746a2"
  yellow: "#ffc21a"
  green: "#0b7a4b"
  white: "#ffffff"
  ink: "#2a0a10"
typography:
  display:
    fontFamily: "Sansita Swashed"
    fontWeight: 700
  body:
    fontFamily: "Hanken Grotesk"
    fontSize: 1.0625rem
    lineHeight: 1.6
rounded:
  base: 6px
---

# Design

## Idea

The site looks like a *lenço dos namorados*: a bright cloth, embroidered by hand for one person. That is the promise of the tagline, "Portugal tailored for you". The tokens are in `src/styles/global.css`.

## Colour

Colour comes in whole sections of cloth, not in accents. A section picks a cloth with one class, which sets the colours of the text, thread and buttons inside it.

- `.cloth-red`: openings and endings (hero, page heads, contact).
- `.cloth-yellow`: transfers, and the request bar on tour pages.
- `.cloth-blue`: featured tours and the GetYourGuide strip.
- `.cloth-white`: everything that is read or filled in.
- `.label`: a white label sewn onto a coloured cloth, for forms and facts.

Green is only for stems. It is too dark for text on red.

## Type

Sansita Swashed for headings, Hanken Grotesk for the rest. Both are in `src/assets/fonts`. The satin thread texture is only for the title on the home page.

## Stitches

- A dashed line is a seam: section edges, secondary buttons, frames and separators.
- `Frame.astro`: the scalloped frame, for the main photo or video of a page.
- `Motif.astro`: flower, bird, heart and bus. Use one large motif per section. More looks like a souvenir shop.
- `Thread.astro`: the running thread in the left margin of the home page.

## Motion

The thread is sewn while the visitor scrolls. Everything else stays still, apart from small hover effects. Nothing moves with `prefers-reduced-motion`, and the video then waits for a click.
