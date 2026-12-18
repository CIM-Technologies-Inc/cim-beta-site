# CIM Beta Site (Vercel)

Static site, no build step.

- `index.html` - beta invitation / pitch page
- `manual.html` - user manual (GENERATED - do not hand-edit)
- `assets/` - shared CSS and the hero image
- `_src/content.py` - the manual text. Edit this, then run `python _src/build.py` to regenerate `manual.html`.
- `vercel.json` - clean URLs (/manual instead of /manual.html)

## Deploy
1. In Vercel: Add New > Project > import the repo, set **Root Directory** to `docs/beta-site`, Framework Preset **Other**, leave build command empty. Deploy.
2. Or from this folder with the CLI: `npx vercel --prod`.

## Before going live - confirm
- Contact email (currently hello@fusionedge.com, used by the Join form and the "report a problem" section).
- Beta terms, pricing/perks and duration (the page says these will be confirmed individually).
- Catalog figures on the pitch page (48+ products, 7+ brands, 4 categories) - taken from the live catalog site; update if they change.
- Replace the illustrated visuals with real Revit screenshots when you have them.
