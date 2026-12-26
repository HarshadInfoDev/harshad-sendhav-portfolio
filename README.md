# Harshad Sendhav: portfolio and online CV

Live site: https://harshadinfodev.github.io/harshad-sendhav-portfolio/

Built with Angular 22 (standalone components, signals, SCSS) and prerendered to static HTML. The 3D is Three.js in a Web Worker, scroll motion is GSAP ScrollTrigger. The page is complete without either.

## The design: Red Ledger

Named after the red cloth-bound account books that merchants in Gujarat keep, because most of the work shown here is about receivables. The page is bound like one:

- **Three chapters of colour.** Red cloth for the cover and the close, blue-black ink for the portrait and the project work, white paper for the skills and the career. The page fades from one to the next as you scroll, and the 3D lights follow.

- **Lacquered blocks.** One wall of 6,480 blocks (2,420 on phones) forms the portrait, turns into a second portrait, rebuilds itself as the technology stack and closes as a third portrait.
- **White running stitch.** It shows progress: reading position, time on the career line, a connection, a payment.
- **One cool lamp.** It marks what is selected. The theme button turns the ink chapters to paper, in the 3D scene as well.
- **Anek Latin**, a variable typeface by the Indian foundry Ek Type. Its width axis sets the hierarchy: wide for headings, narrow for data.

## Update the content

| Change                                              | File                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| All text, skills, experience, projects and links    | `src/app/data/profile.ts`                                                                        |
| Downloadable CV                                     | Replace `public/cv/Harshad_Sendhav_CV.pdf` (same file name)                                      |
| Portraits                                           | See below                                                                                        |
| Page title, description, social and search metadata | `src/index.html`                                                                                 |
| Colours and type                                    | `src/styles.scss` (`cloth`, `ink` and `paper` at the top; a section picks one with `data-scene`) |

Keep `profile.ts` and the CV consistent.

### Replace a portrait

There are three: `hero`, `about` and `contact`. Remove the background first and save a PNG with transparency, at least 1200 pixels tall, cropped at the chest or hips. Then:

```bash
npm run portrait -- hero path/to/cutout.png   # colour and depth files for the 3D wall
npm run build && npm run posters              # still images for visitors without 3D
npm run images                                # social preview and touch icon
npm run build
```

Also update the `alt` texts in `src/app/sections/` (hero, about, contact).

## Commands

```bash
npm install
npm start        # local development
npm test         # unit tests
npm run build    # production build
npm run qa       # browser checks on the build (needs Google Chrome)
```

`npm run qa` covers five screen sizes in both themes, navigation, the interactive previews, every 3D scene, CV download, accessibility (axe), SEO metadata and loading speed. Set `QA_BROWSER=firefox` or `webkit` for the other engines and `QA_URL` to run it against the live site.

Every push to `main` is tested in Chrome, Firefox and WebKit and then deployed. Pushes to `redesign/**` branches are only tested.

## Structure

```
src/app/data/       content
src/app/stage/      the 3D wall: page side (stage.ts), worker, scene (wall.ts), block positions
src/app/core/       theme, chapters of colour and scroll motion
src/app/layout/     header and navigation
src/app/sections/   one component per page section
src/app/demos/      interactive project previews
src/app/ui/         icons
scripts/            portraits, posters, images and browser checks
```

The page decides where the 3D goes. Elements with `data-slot` are laid out by CSS, and the wall fits itself to them. `?stage=off` shows the posters, `?stage=force` draws even without a graphics card.

## When the 3D does not run

Reduced motion, data saver, very little memory, no graphics card or no WebGL in workers: the same places show still images of the scenes. On a slow graphics card the scene lowers its resolution, then drops shadows, then hands over to the stills. It draws only while something changes.

## Licences

Three.js is MIT. GSAP is free under its [standard licence](https://gsap.com/standard-license). Anek Latin is under the SIL Open Font License (`public/fonts/OFL.txt`).
