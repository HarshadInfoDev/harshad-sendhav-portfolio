# Harshad Sendhav: portfolio and online CV

Live site: https://harshadinfodev.github.io/harshad-sendhav-portfolio/

Built with Angular 22 (standalone components, signals, SCSS) and prerendered to static HTML. Static sections are never hydrated, so visitors download very little JavaScript.

## Update the content

| Change | File |
| --- | --- |
| All text, skills, experience, projects and links | `src/app/data/profile.ts` |
| Downloadable CV | Replace `public/cv/Harshad_Sendhav_CV.pdf` (same file name) |
| Page title, description, social and search metadata | `src/index.html` |
| Project screenshots | Replace the file in `scripts/source/`, then run `npm run images` |
| Colours and type | `src/styles.scss` |

Keep `profile.ts` and the CV consistent. Every push to `main` is tested and deployed by GitHub Actions.

## Commands

```bash
npm install
npm start        # local development
npm test         # unit tests
npm run build    # production build
npm run qa       # browser checks on the build (needs Google Chrome)
npm run images   # regenerate screenshots and the social preview
```

`npm run qa` covers five screen sizes in both themes, navigation, CV download, accessibility (axe), SEO metadata and loading speed. Set `QA_URL` to run it against the live site.

## Structure

```
src/app/data/       content
src/app/layout/     header and navigation
src/app/sections/   one component per page section
src/app/ui/         icon and tag components
scripts/            image generation and browser checks
```

The Hanken Grotesk font is used under the SIL Open Font License (`public/fonts/OFL.txt`).
