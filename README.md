# Travel public website — design prototype

Independent B2C travel prototype using Next.js App Router, React and TypeScript. Its cream / dark green visual identity and layouts are preserved. Selected VA TRAVEL programmes supply factual seed data; a separate consumer storytelling and photography direction supplies the presentation. No VA TRAVEL UI, styling, branding or default photography is reused.

## Run

`npm install` then `npm run dev`. Open http://127.0.0.1:3001 (3000 is already used by another local project).

`npm run build` verifies the production build. `npm run typecheck` checks TypeScript.

## GitHub Pages preview

`.github/workflows/pages.yml` builds and publishes the static site on pushes to `main`, or when run manually. A public preview does not receive or store travel requests.

The workflow sets `GITHUB_PAGES=true` and `NEXT_PUBLIC_BASE_PATH=/<repository-name>`. Next.js exports `out/` with directory URLs, and `publicAsset` prefixes image/icon paths. Local development keeps its original URLs. The exported files contain only the public website; imported source snapshots and historical photo archives are not part of the Pages artifact.

To verify the same subpath locally in PowerShell:

```powershell
$env:GITHUB_PAGES = 'true'
$env:NEXT_PUBLIC_BASE_PATH = '/travel-b2c-preview'
npm run build
node scripts/serve-export.mjs
```

Open `http://127.0.0.1:3002/travel-b2c-preview/`. Remove those environment variables before starting normal local development in the same terminal.

## Replace the temporary identity

Edit `src/config/brand.ts` for name, logo URL, favicon, primary/secondary/accent colours, contact details, social URLs, domain and legal/footer copy. Layout reads colours into CSS variables and metadata reads the brand name. No permanent logo is provided; the compass is a generic decorative icon.

## Content and future integrations

`src/content/en.ts` contains the primary English copy. `src/content/languages.ts` lists English, Spanish, German, French, Italian, Romanian, Simplified Chinese, Japanese, Russian and Turkish. Header language selection loads a separate local dictionary, preserves the current route/query and trip choices, and remembers only the language preference in local storage. Shared `?lang=es` links open in that language, including on GitHub Pages. The document language, accessibility labels, form validation and browser title follow the selected language. Translation is client-side for this static preview; the initial exported HTML and server metadata remain English. There is no translation service or database dependency at runtime.

`src/content/locales/*.json` contains automatically translated drafts of UI, destination copy, programmes, accessibility labels and preview/privacy explanations. `src/content/locale-overrides.ts` separately adapts key consumer headings and journey titles. These drafts still need native-speaker editorial review before a commercial launch. Internal destination IDs, interest values and form values remain canonical; entered names, notes and contact details are never translated. `node scripts/extract-translations.cjs` refreshes the source phrase inventory; `node scripts/verify-locales.mjs` checks dictionary coverage and factual numbers.

`src/content/catalog.ts` holds typed countries, destinations, tour facts, daily itineraries, interests, accommodation, activities and transport, separate from UI components. `src/content/journey-stories.ts` independently authors consumer titles, subtitles, daily introductions and experience themes. `src/content/photography.ts` is the independent B2C image library and assigns hero, featured/card, gallery sequence and daily imagery separately for each journey. `Tour.visible` controls public publishing; source ids are provenance only. Replace these records with a typed repository/API adapter when the independent B2C database and admin are chosen.

The homepage now leads with a centred trip starter. Visitors can choose dates, travel style and party size in the first screen, then enter the day builder directly with those choices. The trip builder at `/build-your-trip` follows the supplied day-by-day HTML/video reference: trip details, an arrival-day service choice, a daily activity selector beside a live map, an itinerary summary and a request preview. It supports up to three experiences per later day, one optional arrival-day experience, add/remove day, child ages, a flight-ticket preference, and accommodation/transport choices. Selected places update the OpenStreetMap map using Leaflet loaded in the browser; the map requires internet access. A shared in-memory TripProvider retains choices during client-side navigation. Starting a tour loads its route and day count while retaining dates and contact details. The layout condenses the day list into a horizontal selector on mobile.

Source-based tour pages show all original days. Each day leads with a consumer title, concise introduction and experience themes; the place tag stays visible, and “See itinerary details” reveals the retained factual programme and overnight information. A selected tour's dates that differ from its original length are flagged for manual route adaptation. Free-form builder stops, activity durations, arrival timing and map routes are illustrative. Forms validate contact details, phone digit count, date order, future dates and partial date selections. Completion states clearly that no request was sent or saved.

## Flight preference and Aviasales

The trip-details step asks whether flight tickets are needed, with no preselected answer. The choice remains in the in-memory draft and appears in the summary and completion preview. Choosing Yes reveals a voluntary Aviasales link that opens in a new tab; No hides it. Routes, flight dates, passenger ages and counts are selected on Aviasales; no traveller/contact/request information is sent in the link. Airfare and booking are separate from the tour, and no ticket purchase takes place here. All new copy supports the same ten languages.

By default this is an ordinary, untracked `https://www.aviasales.com/` link: it does **not** earn commissions. To activate referral tracking, generate an Aviasales homepage link for this website's project in the Travelpayouts dashboard, then set the public build-time variable `NEXT_PUBLIC_AVIASALES_AFFILIATE_URL` to that exact URL. For GitHub Pages, set the repository Actions variable `AVIASALES_AFFILIATE_URL` and rerun the deployment. Supported HTTPS link hosts are `aviasales.com`, `www.aviasales.com`, `avs.io` and `tp.media`; other hosts/credentials/nonstandard ports fail the build. Never put account credentials or API keys in this variable. A configured referral link shows the commission disclosure and has `rel="sponsored"`. This configuration does not itself create a partner account or guarantee approval, attribution or revenue. Follow [Travelpayouts' official link instructions](https://support.travelpayouts.com/hc/en-us/articles/5711895629714-Aviasales-affiliate-links).

`src/config/flights.ts` owns the destination/referral configuration. `src/content/flights.ts` owns the consumer copy, and `src/components/flights.tsx` owns the choice and external link. No external widget script, live fare API, database or backend was added.

## Imported content and photographs

The three independently adapted programmes come from the source project's `server/data/tours.json`: id 0 (8 days / 7 nights), id 4 (8 days / 7 nights), id 5 (5 days / 4 nights). Do not mix these day sequences with the differently arranged catalogue export in `scripts/catalogue/programmes-eng.json`.

`data/imports/va-travel-tours.snapshot.json` preserves original multilingual programmes. The former eighteen source photograph copies are archived under `data/imports/source-photography`, outside the public website, with source paths and hashes retained in `photo-provenance.json`.

Nine new B2C editorial assets and their small variants live in `public/images/b2c`. They were generated using the built-in image generation tool and are explicitly identified as illustrative concepts in the website footer, gallery note and descriptive alt text. They do not document actual tours, hosts or exact landmark locations. `data/b2c-photography.json` records complete prompts, generator and hashes. `docs/b2c-art-direction.md` describes the visual brief and future replacement rules. `scripts/prepare-b2c-images.mjs` prepares the local variants explicitly; it is never a build/startup dependency.

`scripts/import-travel-source.mjs` is an explicit one-time factual import utility, never a startup/build task. Images are excluded by default; `--archive-source-photos` optionally preserves source photos in the non-public historical archive without assigning any consumer imagery. It reads the source and writes only into this B2C project. **There is no live sync, shared database, source mutation or dependency on VA TRAVEL at runtime.** B2C stories and image assignments remain independent.

Run `node scripts/verify-content.mjs` to check source durations, complete experience-led days with factual details, relationships, independent photo variants, absence of source image defaults and absence of public monetary amounts. Passing the original source root as an optional argument also checks that its data and image fingerprints remain unchanged.

`TravelImage` defines practical image roles and responsive sizes for heroes, journey cards, destinations, experiences, galleries, editorial sections and daily itinerary thumbnails. Stable aspect/height rules and object-fit crops let admins replace images without changing layouts. Local image replacements should provide full and small variants; arbitrary external URLs fall back to a single source.

## Prototype boundaries

Forms do not transmit or persist personal information. Completion explicitly says it is a preview. No payments, public prices or automatic booking confirmation. An authenticated admin, request storage, email delivery, full translations, operational availability and final privacy policy are intentionally deferred. No fictional reviews or ratings.

The B2C photography library is served locally and follows its own editorial direction. Google Fonts still requires internet access. The public preview supports ten languages; production backend integrations remain outside this visual refinement.
