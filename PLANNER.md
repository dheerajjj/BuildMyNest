# BuildMyNest

The mobile-first v2 planner is now the default entry point. See README.md for its guided journey, architecture, local setup, tests and scope limits. The notes below document the **preserved original reference studio**, available at `reference-studio.html`.

Serve with `npm start` or `python -m http.server 8000 --directory dist`. Static hosting should use dist as the root. No keys, external services or accounts required.

Enter a brief like “36 by 60, 3 BHK, west facing, Kerala”. Review all fields. English keyword matching recognises rectangular dimensions in feet, 1–3 bedrooms, cardinal frontage and four style families. Unsupported words are ignored. The road is always drawn at the bottom. Style images are generated references, not renders of the parcel.

## Data flow

app.js collects measurements and preferences, calls model.js for rectangular single-storey zoning, and feeds the same zones to view.js for the SVG and canvas cutaway, the printable schedule and area-based estimate. Projects persist only in this browser. The four styles vary proportions and finishes within one corridor layout family. Editable gaps and rates are examples. No local bylaw checks, survey, structural calculations, fabrication drawings or construction approval. Confirm every dimension and all site and safety requirements professionally.

## Tests

Run `node verify.cjs` for geometry checks. For the browser smoke test install Python Playwright and Chromium with `pip install playwright` and `playwright install chromium`, then run `python test.py` on Linux. Set BROWSER_PATH for a custom Chromium executable.
