# Nabaskar Brahma · portfolio

A product design portfolio: research-led case studies, and the products I designed and then built in code.

**Concept: one night at the cinema.** The home page is told like a film: the nb ident and a title card, now showing (a holographic Y2K ticket for each case study; clicking tears the stub and the project's colour opens into the case study), an intermission, B-sides (graphic design as a 3D ring), after hours (3D), behind the scenes, and one footer with the contact pond. Full system in [DESIGN.md](DESIGN.md).

Stack: Astro 5 (static) · Instrument Serif, Geist, Geist Mono · GSAP ScrollTrigger + Lenis smooth scroll (both off with reduced motion) · GSAP page transitions (a curtain that starts covered on the next page), Draggable + Inertia for things you can pick up.

## Run it

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview
```

Deploy `dist/` to any static host (Vercel, Netlify, Cloudflare Pages). `site` in `astro.config.mjs` is your domain.

## What's on the home page

1. **Opening titles.** The nb mark and “Design, now showing” in a big serif; letters turn italic under the cursor. Project cards, a ticket stub and shapes float around it, placed on a 1600 × 900 frame that scales with the smaller side of the screen so nothing ever lands on anything else (`spots` and `bits` in `Hero.astro`; `m` = phone spot). The first scroll holds the opening still and pushes the camera in: one shared zoom from the centre, the title splits, then the reel slides up over it like a sheet. “Get your ticket” lands on ticket No. 01.
2. **Now showing.** One holographic ticket per case study: Presently, Margin, Burrow, Focus Forest, ThriftUp, Portfolios, This portfolio.
3. **Intermission + B-sides.** Graphic design as a 3D ring of cards: T-shirts (on a shirt), a poster, logos, channel art and an album cover. Scroll, drag or tab to turn it; tap to enlarge.
4. **After hours.** 3D renders scattered around a pinned title; link to all of them at `/3d`.
5. **Behind the scenes.** About, how I work, three credits (experience, award, education).
6. **Footer (every page).** The contact pond, a pile of shapes, links.

## Editing

| What | Where |
| --- | --- |
| Projects: order, card colour, line bullets, problem, what I did, outcome, proof numbers, links, which pictures the card shows | `src/data/projects.ts` |
| A case study's full page | `src/pages/work/<slug>.astro` (parts in `src/components/case/`, layout in `src/layouts/CaseStudy.astro`) |
| Graphic design covers | `src/data/graphics.ts` (images in `src/assets/graphics/`; `kind: 'T-shirt'` puts a design on a shirt) |
| 3D renders | `src/data/three-d.ts` |
| Name, email, socials, status line | `src/data/site.ts` |
| Tokens and type | `src/styles/global.css` |
| Shapes (striped circles, checker bands…) | `src/components/Shape.astro` |
| The nb mark | `src/components/Mark.astro` (favicon: `public/favicon.svg`) |
| Footer, contact form and the pile of shapes | `src/components/Footer.astro` |
| Something you can pick up and throw | add `data-drag` to it (`src/scripts/drag.ts`) |

To hide a project from every list but keep its page, set `hidden: true`. Ruko, Lathe, What if and Berth are hidden this way. Every number on the site must be stated on its case page or in the project's repo, and must be an outcome, not a count of effort.

## Before you publish

- [ ] **Testimonials:** ask your Hygge Energy manager, or a mentor, for one or two lines. (`testimonials` in `site.ts` is not shown anywhere yet; tell Claude where you want them.)
- [ ] **AI:** the "This portfolio" case study says the site was built by directing AI coding agents. Check you're happy with that wording; add a line to other case studies only where it's true.
- [ ] **Résumé:** it still lists the older project set. Update `src/data/resume.ts` (add Presently, Burrow, Lathe and the OSS PRs), then `npm run resume`.
- [ ] **Web3Forms:** set `PUBLIC_WEB3FORMS_KEY` on your host. Without it, the contact form opens the visitor's mail app.
- [ ] **What if:** its subhead says "No video", but the page plays preview videos. Reword one or the other.

## Letters and the résumé

`/letter` still renders letters sent from the old mailroom. The résumé works as before: content in `src/data/resume.ts`, and `npm run resume` prints an ATS-safe PDF to `public/`.

## Research notes

`.handoff/research/*.md` hold the source facts for each case study, gathered from the repos and live apps.
