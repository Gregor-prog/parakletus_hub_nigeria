# GSI, TRCA and TTC: three identities

Each site has one idea, and everything on it comes from that idea. Change the words freely; before changing the look, check it still belongs to the idea.

| | GSI | TRCA | TTC |
|---|---|---|---|
| Idea | The map turned over: put the South on top and it can be read | A tally: four strokes, and the fifth that ties them together | A Nigerian exercise book, filled in by the teacher |
| Colour | Brand green, ink, sage (from the GSI brand guide) | Marigold, ink, red | One violet ink on pink, sky, mint and mango card |
| Type | Anek, with small files for other scripts | Ojuju, Schibsted Grotesk | Besley, Andika, Playwrite Nigeria |
| Picture | A map made of the word "research" | Halftone photos of hands (CC0 and public domain) | Times tables drawn on a circle of 200 points |
| Mark | The approved logo | Proposed, awaiting approval | Proposed, awaiting approval |

## Rules that aren't about looks

- Fees and dates say "Proposed" until they are marked approved in the console (`admin.…/programmes`).
- No facilitator is named, here or on a page, until they have agreed in writing. This repo is public: names go in through the console only.
- PenPal access is listed as planned, never promised. No payments are taken on these sites.
- TTC certificates show completion and assessed competencies. They are not an external accreditation, and TTC is being designed to line up with the National EdTech Strategy, not approved under it.
- GSI's map follows UNCTAD's grouping of developing economies and draws no national borders. A speaker of each language should check `app/gsi/words.ts`.

## How it works

- `app/_landing/scene.tsx`: a section that holds still while the scroll moves its picture. Without JavaScript, on very short screens, or for people who ask for less motion, it is an ordinary section.
- `lib/programmes`: the programme list. `defaults.ts` shows until the private store is connected (`PROGRAMMES_REPO`, `PROGRAMMES_TOKEN`).
- `scripts/gsi-map.mjs`: makes `app/gsi/world.json` from Natural Earth outlines.
