# Maintaining the website

Technical notes for running the website, the paper-finding agent and the review workflow. The public overview is in the [README](../README.md).

## Repository layout

```
site/                 the published website (pages, assets/, data/), served as-is by GitHub Pages
agent/                the paper-finding agent and its memory (seen, rejected, backfill)
scripts/              build helpers: build_journey.py, stamp_assets.py
docs/                 these notes and docs/JOURNEY.md
.github/workflows/    publishing the site, the weekly paper search, applying a review
```

**Paths in the rest of this file** that name a page (`index.html`), `assets/` or `data/` are inside `site/`. Paths that start with `agent/`, `scripts/`, `docs/` or `.github/` are at the top of the repository.

### Inside `site/`

| Path | Contents |
|---|---|
| `research.html` | Research: the water-cycle map only, with the cues that invite a click on the farm (`assets/farm-cue.js`) and, under the map, the featured study: the irrigation card (`.feature-card` in `assets/site.css`), whose crop-circle time-lapse plays once when it scrolls into view and again on a hover (`assets/study-cards.js`). Clicking the farm opens `irrigation.html`; every other part still opens its pop-up of papers. |
| `satellites.html` | Satellites: the second way into the research. `research.html` and `satellites.html` share the heading "My research" and two picture tabs, **Water cycle** and **Satellites**, each with a one-line description (`.research-tabs` in `assets/water-cycle.css`, thumbnails in `assets/research-tabs/`); the current one is filled, and the fill slides across when switching where the browser supports view transitions between pages. On the sky, **Orbit** and **Spectrum** switch between two arrangements of the same satellites: a ring around a turning Earth on the Milky Way (Ehsan's photo, split into `space-glow.webp` and its stars in `space-stars.bin`, which are redrawn sharp), in launch order with each launch year; and the electromagnetic spectrum (long waves on the left, as on NASA's chart), with the atmosphere's windows, a wave, the bands, the wavelength scale and what each part shows (soil moisture, through clouds, rain, heat, vegetation). Switching flies each satellite to its new place while the sky gives way to the spectrum and the Earth grows into the horizon under it. Clicking a satellite, dragging the ring (orbit only) or the arrow keys selects one; the panel below shows its agency, launch year and instrument, then its studies as the map's paper cards and its work in progress. A click on a satellite also scrolls the page down to that panel once the ring has turned, keeping the satellite in view above it (`showStudies()` in `assets/satellites.js`); the arrows, arrow keys and dragging only turn the ring. All of it is data at the top of `assets/satellites.js` (`SATELLITES` with each satellite's `wave` and `waveText`, `AGENCIES`, `USES`, `OPACITY`); papers are looked up by DOI in `assets/journals.js`. `satellites.html#smap` selects SMAP, `?view=spectrum` opens the spectrum. The Earth is drawn with WebGL 2 from NASA's Blue Marble at 4096 px (`earth-day-4k.webp`), NASA cloud and city-light maps (`earth-clouds.webp`, `earth-lights-4k.webp`) and an ocean mask for the sun's glint (`earth-water.webp`, GLOBE, NOAA); `earth-static.webp` stands in until it is ready and where WebGL 2 is missing. `cygnss.webp` repeats the CYGNSS picture as the lead satellite and two companions; `gosat-gw.svg` is a drawing, not an official picture. The sky is a full-width band whose top and bottom fade gradually into the page through a CSS mask (`applyMask()`; longer fades in the orbit view, shorter in the spectrum, morphing between the two). The agency key and the Orbit / Spectrum switch sit in a bar above it, on the page's colours. Coming back to the water cycle with its tab plays the water-cycle tour again (`fromSatellites()` in `assets/water-cycle.js`). The switch to the spectrum is deliberately slow (about 2.5 s), and the Earth turns far slower as the horizon than in the ring. A satellite's `size` draws thin or sparse pictures (SMAP, NISAR) larger; the chosen satellite is drawn bigger still. Styles in `assets/satellites.css`. |
| `assets/publications.js` | Publications at the bottom of `research.html` and `satellites.html`: every paper in `assets/journals.js`, by year (the default, last three years first), by part of the water cycle or by satellite, with folding groups and "Show all" at the bottom. Which papers belong to each part and satellite is the `PARTS` and `SATELLITES` lists at the top of the file; add a new paper there as well as in `journals.js`. Styles in `assets/water-cycle.css` (search for "Publications"). |
| `assets/about-gallery.js` | The Gallery section of the About page: the gallery page's map (Toner, from `assets/gallery-map.js`) with a numbered pin for every place in `data/gallery.json`, and a card per place under it. The places marked `"about": true` come first, newest first, numbered 1, 2, …, and their cards show; the other places are numbered on from there, newest first, and their cards wait behind a **Load more** button. The cards sit three to a row (two on phones), so the first six fill two rows. `data/gallery.json` is fetched with `cache: 'no-cache'`, as on the gallery page, so a change to it shows at once. A pin or card opens the place in the gallery; pointing at one highlights the other. The cards are drawn at once, but Leaflet, MapLibre and the tiles load only when the section comes near the screen, so the home page stays light for visitors who never scroll that far. The map opens on all the pins (and again when its box changes width, unless the visitor has moved it); there is no layers menu, and where Toner can't be drawn it shows Terrain. Until November 2026 this was a drawn map of the United States (`assets/about/us-map.svg`, made by `scripts/build_us_map.mjs`), with pins only for US places. |
| `assets/gallery-map.js` | The map pieces shared by the gallery page and the About page, loaded before `assets/gallery.js` and `assets/about-gallery.js`: the Toner style and its MapLibre layer (`tonerStyle()`, `tonerLayer()`, the colours in `TONER`), the Terrain fallback (`TERRAIN`), `loadLeaflet()` (for the About page, which loads Leaflet only when needed) and `spreadPins()`, which sets pins that would overlap side by side. |
| `irrigation.html` | Irrigation: a banner photo with the title, then "Why irrigation matters" and "The gap", told as on the Irrigation page of the old Google Site (statements, each with its pictures beside the facts; `assets/irrigation.css`, `assets/irrigation/`), then my irrigation studies (the storyline), the essential reading list and the research library. |
| `gallery.html` | Gallery: a map with a pin per place (`data/gallery.json`), a panel with that place's pictures, and a viewer. Under them, the Videos section (`assets/videos.js`, `data/youtube.json`, `data/videos.json`; see Videos). `assets/gallery.css`, `assets/gallery.js`; Leaflet 1.9.4 is in `assets/vendor/leaflet/` (BSD-2 licence), the map offers four basemaps, none needing a key (`BASEMAPS` in `assets/gallery.js`): Toner (the default; black and white, after Stamen), Terrain (Esri World Topo), NASA Blue Marble relief (GIBS shaded relief and bathymetry, with Esri's place names and borders on top) and Dark gray (Esri's Dark Gray Canvas with its own labels; Esri lists it as in mature support, no longer updated). The layers button under the zoom buttons switches them; `data-basemap` on `#gl-map` in `gallery.html` sets the default, `gallery.html?map=terrain` (or `bluemarble`, `dark`) opens with another, and a choice a visitor makes in the layers menu is remembered in their browser (a remembered choice that no longer exists falls back to the default; remembered choices were reset once when Toner became the default).<br><br>**Toner** is drawn in the browser by MapLibre GL JS 5.24 (BSD-3) through the maplibre-gl-leaflet bridge 0.1.4 (ISC), both in `assets/vendor/maplibre/`, from [OpenFreeMap](https://openfreemap.org)'s vector tiles (OpenMapTiles schema, no key, no account, no usage limits). MapLibre (about 280 KB compressed) loads only when Toner is shown. The style (`tonerStyle()` in `assets/gallery-map.js`, shared with the About page) is adapted from MapTiler's open [Toner GL style](https://github.com/openmaptiles/maptiler-toner-gl-style) (code BSD-3, design CC BY 4.0; licence in `assets/vendor/maplibre/LICENSE-toner-style.md`), with its fonts mapped to the Noto Sans that OpenFreeMap serves and its fill patterns drawn in code. Its colours are `TONER` in `gallery-map.js`: `water` is a lighter black (`#2E2E2E`) than Stamen's pure black, so the oceans don't weigh down the world view; set it to `#000000` for the original look. Without WebGL, or if MapLibre fails to load, the map falls back to Terrain (and says why in the browser console). Physical, Satellite, Topographic contours and Streets were dropped on November 3, 2026, at Ehsan's request. CARTO's basemaps were dropped in October 2026 when they started answering "API key required". |
| `assets/ej-32.png`, `ej-64.png`, `ej-180.png` | The EJ mark (the old Google Site's favicon), used as the favicon and before the name in every header; on My journey it sits before the page title. The mark and name link to About. |
| `journey.html` | My journey: the painted landscape with landmarks that grow, a linked timeline, pictures that fan out above each stop, links to each stop's papers and code, and skill bars that grow along the timeline, generated by `scripts/build_journey.py` (see `docs/JOURNEY.md`). |
| `index.html` | About, the home page (what the site address and search results open; until November 2026 the home page was the water-cycle research page, now `research.html`): photo (`assets/about/`, cropped to a circle in `assets/about.css`), name, roles, a short bio and profile links, with the 2026 award badge under the photo; Experience: the heading, then a full-width card leading to My journey, with a crop of the journey painting (`assets/about/journey-wide.webp`); More about me: a card linking to his NASA Early Career Scientist Spotlight interview, showing the interview's portrait (loaded from the NASA page, with his local photo as a fallback); education; and My studies: two cards leading to the water cycle (`research.html`) and the satellites (`satellites.html`), then the featured irrigation card across both columns (the same card as under the map on `research.html`). The two research cards come alive (`assets/study-cards.js`): the water-cycle card fetches the real map from `research.html` and plays its tour, part by part, with the part's badge and name in a chip; the satellites card turns a small Earth and the ring of satellites (pictures in `assets/about/`, made by `scripts/build_card_pictures.py`). Each plays one round when it scrolls into view and keeps playing while the mouse is on it; hovering one rests the others; with reduced motion they stay still. Until a card is ready it shows its still picture (`assets/about/research-*.webp`; the satellites picture's labels are positioned in `index.html`). Then **Gallery**: a map of the United States with a numbered pin per place in `data/gallery.json` and a card per place, newest first, each opening that place in the gallery (`assets/about-gallery.js`; see Gallery below). Then **Blog**: one line per post (date, title, source and reading time), written in `index.html`; add a post there when it goes on `blog.html`. The publication list moved to the research pages (`assets/publications.js`); a script at the top forwards old links: the research page's parts (`#research/<part>`, `#explore`, `#pubs`, `?tour`, `?popup=`, `?cue=`) to `research.html`, the old irrigation sections and `?preview` to `irrigation.html`, and `#publications` to the list on `research.html`. The page has a canonical link to the site address, so search engines list it as the home page. Styles in `assets/about.css`. |
| `about.html` | Forwards to `index.html` (keeping any `#section`), so old links and bookmarks to the About page still work; `about.html#publications` goes to the list on `research.html`. Marked `noindex`. |
| `assets/icons.svg` | Icons for the profile links (Google Scholar, ResearchGate, GitHub, LinkedIn, YouTube, and the envelope for the Contact form), used in every page's footer, on the About page and in the Contact panel, each in its site's own colour (`--b-*` in `assets/site.css`; GitHub's mark is black only, so it uses GitHub's purple) as `<svg><use href="assets/icons.svg#i-github"/></svg>`. Brand icons from Simple Icons (CC0); LinkedIn and the envelope from Bootstrap Icons (MIT). Each link has an `aria-label` and `title` with the site's name, so the name is read out and shown on hover without being printed. |
| `assets/nav.js` | The header menu on every page and the Contact panel. The menu (About, Research, My journey, Gallery, Blog, Satellite Lab, Contact) is one list, `MENU`, at the top of the file; the script rewrites each page's `<nav aria-label="Main">` from it, so every page shows the same menu even if a page's HTML falls behind. The HTML copies (kept for visitors without JavaScript, and in `scripts/build_journey.py` for My journey) should still match it. "Research" is marked as the current section (`data-section="current"`) on the irrigation and human-driven processes pages, "Blog" on each post. Contact (`href="#contact"`, also the envelope icons) opens a panel on the right: on screens 1000 px and wider it pushes the page left, on narrower screens it slides over the page. It has a message form (name, the visitor's email, subject, message) and the profile links; no email address appears anywhere on the site. The form posts to [Web3Forms](https://web3forms.com), which emails each message to the address its access key was made for, with the visitor's address as reply-to. The key is `FORM_KEY` in `assets/nav.js` (it is safe to publish; free plan: 250 messages a month). To deliver messages to a different address, create a new form at web3forms.com with that address and replace the key. With an empty key, the form says it isn't connected yet and points to LinkedIn. `window.siteContact.open({ subject, message })` opens it prefilled; the irrigation page's "Suggest a paper" box uses this. `#contact` on any page opens it. **Light and dark:** a sun or moon button after the menu switches the theme on every page. The choice is saved in `localStorage` (`theme`) and applied by a one-line script in each page's `<head>` (also in `scripts/build_journey.py`), before the page draws; with no choice saved the site follows the device. The **Satellites page** (`satellites.html`) is the exception: it opens in the dark theme, and its switch is saved for that page only (`theme-satellites`), so going back to another page returns to that page's theme. The switch uncovers the new theme in a circle from the button (View Transitions; an instant switch elsewhere and with reduced motion), and fires a `themechange` event on `document`. Any style written for dark mode needs both forms: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) … }` and `:root[data-theme="dark"] …`. Styles in `assets/site.css` (and the journey page's colours in `assets/journey-page.css`). |
| `blog.html`, `blog-big-ratchet.html`, `blog-hundred-small-ideas.html`, `assets/blog.css`, `assets/blog.js`, `assets/blog/` | The blog, set in Alegreya and Alegreya Sans (blog content only; the menu and footer keep the site font). `blog.html` is a list: each post has its date and reading time, its title, a passage in Ehsan's own words (from the post itself; the spotlight uses the sentence NASA pulled out), and a picture that opens larger on click (`assets/blog.js`). The Big Ratchet is a page here (`blog-big-ratchet.html`, his original text and figure, first posted in December 2021). The permafrost article and the NASA spotlight link straight to LinkedIn and NASA; `blog-permafrost.html` and `blog-early-career.html` only forward old links there. The permafrost post shows Ehsan at his AGU 2022 poster (`assets/blog/ice-wall-poster.webp`, the right half of his LinkedIn cover, kept at its own shape with `is-natural`); clicking it opens the whole cover (`assets/blog/ice-wall-cover.webp`), credited for the dragon artwork (Karakter.de, © 2016 HBO). To add a post, copy a `<li class="bl-post">` in `blog.html`. |
| `human.html` | Human-driven processes landscape. The farm on the main map now opens a pop-up instead; this page stays reachable from the pop-up's "Explore the agricultural water cycle" link. |
| `assets/site.css` | Shared page typography, layout and light/dark theme. Labels are set in ordinary sentence case: no all-caps, widely spaced labels, no numbers on things that are not steps, and no pale tinted icon tiles (the icon views use solid colour circles). Numbers stay where there is a real order: the tour badges on the map, the chapters, the reading path and the agent's four steps. |
| `assets/water-cycle.css` | Explorer layout and hover/focus animations. |
| `assets/water-cycle.js` | Map research descriptions and accessible interaction controller. |
| `assets/journals.js` | Journals (acronym, cover colour, masthead) and the papers shown as paper cards in the map pop-ups; also gives the study cards their journal chip and PDF link. |
| `assets/journals/` | Journal marks for the mastheads, cropped from the papers' first pages. |
| `assets/papers/` | Published PDFs that may be shared (see Hosting PDFs). |
| `data/papers.json` | Rows of the research landscape table. |
| `data/editor_picks.json` | Rising papers (editor's picks) and their notes. Still recorded by the review workflow, but not shown on the page. |
| `data/reading_list.json` | The ordered essential reading list. |

### Outside `site/`

| Path | Contents |
|---|---|
| `.github/workflows/pages.yml` | Publishes `site/` to GitHub Pages on every change to `site/` on `main`, and on demand from the Actions tab. It also publishes a preview of each open pull request that changes `site/` (see Previews of pull requests). |
| `scripts/build_journey.py` | Builds `site/journey.html` from the timeline data in the script (see `docs/JOURNEY.md`). |
| `agent/fetch_youtube.py`, `.github/workflows/youtube.yml` | Lists the YouTube channel (every video and playlist) into `site/data/youtube.json` for the Gallery's Videos, every Monday; needs the secret `YOUTUBE_API_KEY` (see Videos). |
| `scripts/build_card_pictures.py` | Builds the pictures for the live Satellites card on the About page (`site/assets/about/sat-*.webp`, `earth-card*.webp`) from the satellites page's own. Needs Pillow, NumPy and CairoSVG. Run it after changing the satellites on the ring. |
| `scripts/stamp_assets.py` | Stamps every asset link in `site/` with a fingerprint of the file, so browsers fetch new versions. Run after changing anything in `site/assets/`. |
| `agent/find_papers.py` | Paper-finding agent (Python 3.9+, standard library only). |
| `agent/config.json` | Search phrases and agent settings. |
| `agent/apply_review.py` | Applies the tickboxes in the agent's pull request: removes or restores papers, records Rising papers. |
| `agent/seen.json` | IDs of every paper Claude (or the keyword rules) has judged, so rejected papers are not proposed or paid for again. Created on the first run. |
| `agent/backfill.json` | Progress of the backfill of older papers: the next year to search and the year to stop after. |
| `agent/rejected.json` | Papers you unticked during review. Created on the first rejection. |
| `.github/workflows/find-papers.yml` | Weekly search and the year-by-year backfill; opens the review pull request. |
| `.github/workflows/apply-review.yml` | Runs when you tick or untick a paper in the pull request description. |
| `.github/workflows/privacy-check.yml` | Fails if a personal email address appears in a file, a new commit or a pull request's text (see Privacy). |
| `CLAUDE.md` | Standing notes for Claude sessions on this repository, including the privacy rules. |

## Fonts

Titles use Young Serif and all other text Atkinson Hyperlegible Next (chosen November 2026). Both are self-hosted in `site/assets/fonts/` (from Fontsource, SIL Open Font License, with their licences) and declared at the top of `assets/site.css` as `--head` and `--sans`; each page preloads the two main files. Young Serif has one weight, so titles are never given a fake bold (`font-synthesis-weight: none`). Small interface labels that used `--head` (journey tags and logos, the irrigation agent's steps) use `--sans`. The blog keeps Alegreya for its posts.

## Research landscape table

The page fetches `data/papers.json` at load time, so it must be served over HTTP. Opening the file directly (`file://`) leaves the table empty. To preview locally:

```bash
python -m http.server -d site   # from the top of the repository, then open http://localhost:8000
```

Each paper is one object in `papers`:

```json
{
  "id": "10.1016/j.rse.2019.111226",
  "title": "Quantification of irrigation water using remote sensing of soil moisture in a semi-arid region",
  "authors": "Jalilvand, E., Tajrishy, M., Ghazi Zadeh Hashemi, S.A., Brocca, L.",
  "first_author": "Jalilvand",
  "year": 2019,
  "date": null,
  "venue": "Remote Sensing of Environment",
  "doi": "10.1016/j.rse.2019.111226",
  "url": null,
  "status": "published",
  "type": "article",
  "questions": { "where": false, "when": false, "how_much": true },
  "domain": "Agricultural plains south of Lake Urmia, Iran",
  "region": "Asia",
  "scale": "regional",
  "period": { "start": 2012, "end": 2015 },
  "approach": "SM2RAIN inversion of coarse satellite soil moisture",
  "methods": ["sm"],
  "data": ["AMSR2"],
  "keywords": ["SM2RAIN", "irrigation water use", "AMSR2", "semi-arid"],
  "summary": "One plain-language sentence.",
  "note": null,
  "resources": [
    { "type": "data", "label": "Zenodo", "url": "https://doi.org/10.5281/zenodo.0000000" },
    { "type": "code", "label": "GitHub", "url": "https://github.com/owner/repo" }
  ],
  "resources_checked": "2026-10-21",
  "added": null,
  "needs_review": false,
  "source": "seed"
}
```

| Field | Notes |
|---|---|
| `id` | Lowercase DOI, or the URL when there is no DOI. Used for de-duplication. |
| `status` | `published` or `preprint`. Preprints get a pulsing "not yet peer reviewed" badge. |
| `date` | `YYYY-MM-DD` publication or posting date. Rows within 90 days get a **New** badge. `null` if unknown. |
| `questions` | Whether the study maps where irrigation occurs, detects when it occurs, or estimates how much water is used. |
| `region` | `Global`, `Africa`, `Asia`, `Europe`, `North America`, `South America`, `Oceania` or `Multiple`. Drives the region filter. |
| `scale` | `field`, `regional`, `national`, `continental` or `global`. |
| `period` | First and last year of data analysed, or `null`. |
| `methods` | Any of `sm` (satellite soil moisture), `et` (ET or thermal), `imagery` (optical or radar), `model` (land surface or Earth system model), `da` (data assimilation), `ml` (machine learning). Drives the approach filter. |
| `note` | Optional extra line in the row's details, such as a preprint's earlier title. |
| `resources` | Optional list of datasets (`"type": "data"`) and software (`"type": "code"`) published with the paper, at most four. Shown as **Data** and **Code** links in the "Data & code" column, and listed in full in the row's details. Add, fix or remove entries by hand at any time. |
| `resources_checked` | Date the agent last looked for data and code links for this paper. Delete it to have the agent look again on its next run. |
| `added` | Date the agent added the row. The table opens newest first; visitors re-sort by clicking a column heading (Year, Study, Study area, Period). |
| `needs_review` | Set by the agent when it could not fill every column. Shown as "Check details" in the review preview only. |
| `source` | `seed` (added by hand) or `agent`. |

## Paper-finding agent

Each run, the agent:

1. Searches [OpenAlex](https://openalex.org) for works that match the phrases in `agent/config.json`, published in the last `lookback_days`, or since 14 days before the table's last update if that is earlier, so no stretch of time is ever skipped. In a backfill run it also searches one past year (see [Backfill](#backfill)). Every result is read, using cursor paging; `max_results_per_query` is only a safety limit, and the report says if it was reached.
2. Skips known and previously seen IDs, Zenodo and figshare copies, and papers that don't mention "irrigation" and any term in `must_mention_any`. Without an API key it also requires "irrigation" in the title; with a key, Claude judges relevance from the abstract. Papers dropped by this cheap check are not stored in `seen.json`, so they are re-checked for free on later runs.
3. Classifies each remaining paper. With `ANTHROPIC_API_KEY` set, Claude Haiku 5.5 reads the abstract and fills every column; papers Claude can't classify (for example after repeated rate-limit errors) are left for the next run, and the error is shown in the pull request description, or the run fails if nothing could be proposed. Without a key, keyword rules fill the questions, methods, data and period, and the row is marked `needs_review`.
4. Checks every preprint in the table for a peer-reviewed version with a near-identical title and the same first author. If it finds one, the row switches to the published DOI and venue, and a `note` records the change.
5. Looks for datasets and software linked to each new paper, and to existing papers not checked in the last `data_links_recheck_days`. Sources: [DataCite](https://datacite.org) records (Zenodo, PANGAEA, figshare, Mendeley Data and others) that cite the paper's DOI, the publisher's "is supplemented by" links in Crossref, and repository links (GitHub, Zenodo, HydroShare, Earth Engine and similar) written in the abstract. Links found for existing papers are listed in the pull request description so they can be checked before merging.
6. Writes `data/papers.json` and `agent/seen.json` only if something changed, and prints a Markdown report. A run that only re-checked papers for links and found none opens no pull request.

The workflow runs every Monday at 13:17 UTC, and can also be started from the Actions tab, with an optional `days` input and a **backfill** tickbox. When there are changes, it opens a pull request from `agent/new-papers`, with the report as its description. The Monday run is skipped while a review is still open, so edits on the review branch are never overwritten; a manual run always runs and replaces any open review. The report ends with how many abstracts Claude read and the approximate API cost.

### Backfill

The backfill fills the table with older papers, one publication year per pull request, newest year first. `agent/backfill.json` holds the next year to search (`next_year`) and the last one (`first_year`, 2015).

- **Start it** from the Actions tab: Find new irrigation papers > Run workflow > tick **backfill**.
- **Each run** searches the recent window as usual, plus all of `next_year`. A year with no new papers is skipped straight to the year before, up to `backfill_years_per_run` years per run.
- **Citation bar.** Papers from the current and previous year (`free_years`) are included whatever their citations. Older papers need at least `per_year` citations per year of age, up to `max`: with the defaults, 6 citations for a paper from 2024, 18 for 2020 and 33 for 2015. Change `citations_for_older_papers` in `agent/config.json` to raise or lower the bar.
- **Chaining.** Backfill pull requests carry the `backfill` label. Merging one starts the next year automatically, so you only review and merge. If a year has more than `backfill_max_per_year` relevant papers, it continues over several pull requests before moving on.
- **Restarting.** Edit `next_year` in `agent/backfill.json` to search a year again. Papers already judged are remembered in `seen.json`, so a repeat run costs little. When `next_year` is below `first_year`, the backfill is finished and stops.
- **Failures.** If a search fails and the run has nothing to propose, the run is marked failed, because no pull request means nothing would start the next year. Run the workflow again with backfill ticked.

### Reviewing a pull request

1. **Preview it.** The pull request description starts with a link to `https://ehsanjalilvand.com/irrigation.html?preview#landscape`. The preview shows the proposed papers on the real page, badged **Proposed**, with **Check details** on rows that have empty columns. Adding `?preview` to the page address works at any time; with no open review it shows the published table.
2. **Untick papers to reject them.** Each paper is a tickbox in the description. Unticking one makes `apply-review.yml` move it to `agent/rejected.json` within a minute; it stays in `seen.json` and is never proposed again. Ticking it again restores it. The preview can lag a few minutes behind because GitHub caches raw files.
3. **Mark Rising papers.** Under each paper is a **Rising** tickbox. Tick it to feature the paper as your pick. To add your note, edit the pull request description and type it after `Note:` on that line; it appears on the pick's card. Unticking removes the pick.
4. **Fix details if needed.** Edit `data/papers.json` on the `agent/new-papers` branch (the preview has an "Edit details on GitHub" link), and set `needs_review` to `false` on rows you complete.
5. **Merge.** The site updates about a minute later.

Run it locally:

```bash
python agent/find_papers.py --dry-run             # report only, no files written
python agent/find_papers.py --days 365            # wider window, writes files
python agent/find_papers.py --backfill            # also search the next backfill year
python agent/find_papers.py --year 2015 --dry-run # search one year without touching backfill.json
```

Environment variables: `ANTHROPIC_API_KEY` and `OPENALEX_API_KEY` (both optional), `LOOKBACK_DAYS` (overrides the config), `BACKFILL` (`true` to backfill), and `REPORT_PATH` (writes the report to a file).

### Configuration (`agent/config.json`)

| Key | Default | Purpose |
|---|---|---|
| `queries` | 9 phrases | OpenAlex search phrases, one request each. |
| `lookback_days` | 60 | Minimum search window for recent papers. |
| `max_results_per_query` | 20000 | Safety limit on results read per phrase and window. |
| `max_new_per_run` | 20 | Cap on recent papers proposed in one pull request. Extra relevant papers stay unseen and are proposed by the next run. |
| `backfill_max_per_year` | 120 | Cap on backfilled papers in one pull request. |
| `backfill_years_per_run` | 4 | How many empty years one backfill run may move through. |
| `citations_for_older_papers` | 1 free year, 3 per year, max 50 | Citation bar for backfilled papers (see [Backfill](#backfill)). |
| `max_classifications_per_run` | 2000 | Cap on Claude calls in one run, which bounds its cost and run time. |
| `must_mention_any` | satellite and model terms | A paper must mention at least one term. |
| `claude_model` | `claude-haiku-5-5` | Model used when an API key is set. |
| `claude_seconds_between_calls` | 1.5 | Pause between Claude requests, to stay under the API's per-minute rate limit. Lower it if your API tier allows more requests. |
| `find_data_links` | `true` | Look for data and code links (step 5). |
| `data_links_per_run` | 80 | Cap on existing papers checked for links in one run. |
| `data_links_recheck_days` | 180 | How long before an existing paper is checked for links again. |

## Essential and Rising

**Essential** comes from the reading list: every paper in `data/reading_list.json` that is also in the table gets a green Essential tag, an "Essential" status filter and a link to its place in the list. To tag a paper Essential, add it to the reading list.

**Rising** papers are your picks among recent work: not essential yet, but worth reading now.

Rising papers live in `data/editor_picks.json`, separate from the table data:

```json
{
  "picks": [
    { "id": "10.1016/j.agwat.2026.110866", "note": "Why this paper matters, in one or two sentences.", "picked": "2026-10-21" }
  ]
}
```

`id` must match a paper's `id` in `data/papers.json`. The page currently does not show Rising papers (the cards above the table, the star tag and the Rising filter were removed to keep the table minimal); the file is kept so picks can be shown again later.

## Essential reading list

`data/reading_list.json` holds the reading list, shown as a grid of small cards with tabs for each group. It is a list of `stages`, each with a `key` (`big`, `where`, `when` or `how_much`, which sets the group's color to match the question colors) and a `title`, plus its `items`. Items are numbered in order across stages. Each item needs `title`, `authors`, `year`, `venue`, a short journal name for the card (`venue_short`, for example `RSE` or `HESS`), a `doi` (or `url`) and a one-sentence `why`, which appears when the card is opened. Reorder, add or remove items freely; the page renumbers itself, and every item that is also in the table is tagged Essential there.

## Repository settings

- **Pages:** Settings → Pages → Build and deployment → Source → **GitHub Actions**. `.github/workflows/pages.yml` then publishes `site/` whenever it changes on `main`. (Before October 30, 2026 the site was served from the top of `main`; that setting no longer works, because the top of the repository has no pages.)
- **Workflow permissions:** Settings → Actions → General → Read and write permissions, and tick "Allow GitHub Actions to create and approve pull requests". Without this, the pull request step fails.
- **Secrets (optional):**
  - `ANTHROPIC_API_KEY`: a weekly run of 10 to 20 abstracts costs well under a cent at current [Haiku 5.5 pricing](https://platform.claude.com/docs/en/about-claude/pricing).
  - `OPENALEX_API_KEY`: free, from openalex.org → Settings → API. A weekly run (about 15 to 20 requests) fits in the no-key allowance.
- GitHub disables scheduled workflows in public repositories after 60 days without activity. Re-enable from the Actions tab if that happens.

## Previews of pull requests

Every open pull request from this repository that changes `site/` gets a preview: the whole site as it would be after merging, at `https://ehsanjalilvand.com/preview/pr-<number>/`. A comment on the pull request (from github-actions) links it, with direct links to the pages the pull request changes. Look at it before merging.

- **How:** `.github/workflows/pages.yml` runs on pull requests too (`pull_request_target`, so it is the workflow on `main` that runs). Each run publishes the live site and, next to it in `preview/`, a copy of `site/` for every open pull request. The copy is GitHub's merge of the pull request into `main`, or the pull request's own branch when that merge is not of its latest commit (for example while GitHub is still working it out, or when the two conflict). The pull request's files are only copied, never run. Pull requests from forks get no preview.
- **When:** a preview appears or is updated a few minutes after a pull request is opened or gets a new commit (one publish at a time, so it can take a little longer when several are waiting). It goes away at the next publish after the pull request is closed or merged.
- **Marked as a preview:** every preview page has a "Preview of pull request #N" button at the bottom left, linking back to the pull request, and a `noindex` tag, so search engines leave it out. Visits to `/preview/` are never counted (`assets/nav.js`).
- **Size:** each preview is a full copy of the site (about 90 MB, mostly the paper PDFs). GitHub Pages allows 1 GB, so up to about ten open pull requests at once is fine.

## Visit counting

GitHub Pages keeps no visitor logs (a repository's Insights → Traffic counts visits to the code on github.com, not to the site), so visits are counted with [Statcounter](https://statcounter.com). Its log of recent visits shows each one's approximate location, network (the internet provider, or the organization when someone browses from work), device, how they arrived and the pages they read. The free plan keeps the most recent 500 page loads in detail.

- **Switching it on:** at the top of `site/assets/nav.js`, set `STATCOUNTER.project` and `STATCOUNTER.security` to the numbers after `sc_project=` and `sc_security=` in the project's install code (statcounter.com → the project → Settings → Reinstall code). It is on: project 13365857 ("Personal website" in the Statcounter account). With `project` set to 0, nothing is loaded. Run `python scripts/stamp_assets.py` afterwards.
- **Your own visits:** open any page with `?notrack` (for example `https://ehsanjalilvand.com/?notrack`) once on each of your browsers and devices; that browser is no longer counted. `?track` undoes it.
- **The footer** says visits are counted with Statcounter while it is on.
- **Previews** of pull requests (`/preview/…`) are never counted.
- **What it can't see:** names or email addresses, and most robots and scrapers, which don't run the script.
- **No public visitor map:** a map of visitors would need the data out of Statcounter automatically, and its API is only on paid plans.

## Privacy

Everything around this repository is public, not only the site: files, code comments, commit messages, branch names, pull request and issue text and comments, and the logs of Actions runs. None of them should carry personal information: a personal email address or phone number, a home address or town, names or details of relatives, birth dates, ID or immigration details, health, finances or travel dates. Describe privacy-related changes neutrally ("Gallery: remove two photos"), and strip location data (EXIF, GPS) from pictures before adding them. `CLAUDE.md` gives Claude sessions the same rules.

- **Privacy check.** `.github/workflows/privacy-check.yml` runs on every push to `main` and on every pull request, including when its description is edited. It fails when a personal email address (Gmail, Yahoo, Outlook and the like) is in a file, in a new commit's author, committer or message, or in the pull request's title or description. Its log names the file, commit or pull request, never the address, because Actions logs of a public repository are public.
- **Your own commits.** Under GitHub → Settings → Emails, turn on "Keep my email addresses private" and "Block command line pushes that expose my email", so commits carry the GitHub noreply address.
- **Edited descriptions and comments** keep their earlier versions in an edit history anyone can open. To remove a version: click "edited" on the description or comment, choose the version, then "Delete revision from history". Only the repository owner can do this.

## Satellite Lab

The shared menu opens Satellite Lab in a new tab on Render. Before retiring the classroom, restore the individual demo at https://ejalilva.github.io/Satellite-lab/?v=0f2543d. The animated wordmark in `site/assets/satellite-lab.svg` stays still for visitors who prefer reduced motion. The About page also offers a password request through Contact. Visitors can edit the suggested message and send it themselves. Keep passwords out of the site.

To switch destinations, replace the exact `labUrl` value from `site/assets/nav.js` throughout that file, the fallback menus in `site/*.html` and `scripts/build_journey.py`. Run `python scripts/stamp_assets.py` and check the new link on both About and My journey.

## Site address

The site is served at https://ehsanjalilvand.com, the custom domain set under Settings → Pages; it replaced the old Google Site. The GitHub address, https://ejalilva.github.io/irrigation-studies/, forwards there. Links, the canonical link in `index.html` and `site_url` in `agent/config.json` use the custom domain.

## Storyline: "Every answer revealed another question"

The irrigation studies are told as six chapters in a small diagram, in place of a list of study cards. The chapter titles follow the seminar "Simulating the largest human intervention in the water cycle":

| Chapter | Year | Lane | Title | Study |
|---|---|---|---|---|
| 1 | 2019 | How much | The Columbus voyage | RSE 2019 |
| 2 | 2021 | Where | The devil is in the details | JSTARS 2021 (Sustainability 2021 noted in its card) |
| 3 | 2023 | How much | Paradigm shift | WRR 2023 |
| 4 | 2026 | When | Patterns in the plot | RSE 2026 |
| 5 | Now | Where | Redraw the map | foundation-model mapping, in progress |
| 6 | Next | How much | Coming full circle | where, when and how much together in NASA LIS with NISAR |

**Layout.**
- **Lanes:** there is one lane per question, in the logical order (Where?, When?, How much?). The lane labels are set larger than the card text so the three questions read first.
- **Chapter cards:** each chapter sits in the lane of the question it answers. It shows the chapter name in words and the year on one line ("Chapter one · 2019"; `chapterName()` in `irrigation.html`), with the question tag after them on narrow screens, the chapter icon, the chapter title, one plain line on what was done, and what it left open. The 80 px icon sits over the card's top-right corner, breaking out of its border.
- **Arrows:** each arrow leaves the middle of a chapter's top or bottom edge (marked by a dot), turns once with a rounded corner in the empty part of the next chapter's lane, and enters that chapter from the left with a solid head. A dotted "combined" bracket joins chapters 3 and 4 into chapter 6 from below, and chapter 5's arrow also enters it.

**Study card.** Hovering or focusing a chapter shows its study card beside it. Clicking or tapping keeps the card open, and Escape or a click elsewhere closes it. A published chapter's card holds:
- the chapter title and seminar subtitle
- the study figure (click to enlarge)
- the journal card
- one finding
- what the chapter left open

Chapters 5 and 6 instead show a short text, the models or parts involved, and a link to the map pop-up ("Where is irrigation?" or "How much water?").

**Phones.** Below 1100 px the chapters stack in order with a small arrow between them. A tapped chapter's card opens under it.

**Editing.** Everything comes from `CHAPTERS` in `irrigation.html`:
- `year`, `q` (`where`, `when` or `how_much`) and `icon`, the name of the chapter's picture in `assets/chapters/`
- `title`, `sub`, `what`, `left`
- for published chapters: `study` (a study `id` in `STUDIES`), `finding` and an optional `also`
- for the last two chapters: `topic`, `more`, `text` and `chips`
- `feeds: true` joins the bracket
- `next: true` gives the dashed border of a future chapter

**Chapter icons.** Ehsan supplied the six icons: `voyage`, `details`, `shift`, `patterns`, `map` and `circle`.
- **Files:** each is saved in `assets/chapters/` as transparent WebP, trimmed to its content and squared at 176 px.
- **Backing:** each icon has a `<name>-back.png` mask, the icon's outline with the gaps between its parts closed, holes filled and a thin margin added. The page fills that shape with the card colour (`--paper`) behind the icon, cut to the card itself (`clip-path` on `.j-ico::before`), so the card's coloured top border and right edge don't show through the icon. Above and beside the card the icon stays fully transparent over the lane. Each mask also covers the border's row from where the drawing starts to the card's top-right corner, so no piece of the border shows beside the drawing. The masks are wired up in `assets/study-grid.css` (`.j-ico-<name>::before`).
- **Cache:** the icons and masks load with a version (`ICON_V` in `irrigation.html`, and `?v=` on each mask URL in `assets/study-grid.css`). Bump both whenever an icon changes; otherwise browsers can keep showing the old picture for up to 10 minutes after GitHub Pages deploys.
- **Changing an icon:** save the new transparent image and rebuild its mask the same way: alpha above 40, morphological closing with a 9 px disk at 256 px, hole fill, a 3 px dilation, then resize to 176 px. An icon whose outline is open, like the dashed `circle` (replaced on 26 October 2026), uses its convex hull instead of the hole fill, so its whole inside is covered. The `shift` icon (paper planes, replaced on 26 October 2026) is scattered, so its backing is a plain disc around the icon's centre, which matches the circle's. Because both are mostly dark line art, they get a thin light halo in dark mode (`.j-ico-circle` and `.j-ico-shift` in `assets/study-grid.css`).

`renderJourney()` draws everything and redraws the arrows when the layout changes. The figures and paper details still come from `STUDIES` and `assets/journals.js`.

**Chapter reader.** Every study card ends with "Read the full chapter →", which opens the whole chapter in a dialog (`#chapter-reader`, built by `chapterHTML()` in `irrigation.html`). Each chapter has its own address, `irrigation.html#chapter-1` to `#chapter-6`, so a chapter can be linked directly. The reader shows, in order:
- the chapter's story: `story`, a list of paragraphs written from Ehsan's account of how each study led to the next and from the old site's "Irrigation studies" section
- the study's figures, chosen by index into the study's `images`: `lead` (one full-width figure), `compare` (two figures on a slider; Chapter four's 2021 and 2022 irrigation-day maps, as on the old site's Juxtapose embed) and `readFigs` (the rest, side by side). Each figure enlarges on click.
- "What the study found": the study's `findings`, from the old site's bullets
- the journal card with the chapter's `finding`, the `also` study, `chips`, and what the chapter left open
- `links` (for example AgroTrack on GitHub) and `posts`: social-media posts about the study, each with `who`, `handle`, `date`, `url` and a one-line `text` in our own words
- previous and next chapter buttons; the arrow keys also move between chapters

Closing the reader returns focus to the chapter last read and sets the address back to `#studies`. The reader's styles are at the end of `assets/study-grid.css` (`.chapter-reader`, `.cr-*`, `.cmp` for the slider).

## Figures

The study figures appear in the storyline's study cards (see above) and enlarge in a dialog when clicked. `assets/study-grid.css` styles the storyline, the study cards and that dialog. Each study's figure is its `image` (`src`, `alt`, `caption`, `source`, optional `credit`), or the first of its `images`. A chapter with `figs: 2` shows the first two of its study's `images` side by side, and each enlarges on its own. "Patterns in the plot" uses this to show the 2021 Central Valley irrigation-day map next to Fig. 8a of the paper, the Nebraska irrigation-schedule heat map with the season start and end that AgroTrack detected. That heat map was extracted from the article PDF and saved as `assets/studies/agrotrack-heatmap.webp`; its source is recorded in `data/study-figure-sources.json`.

Three figures were retrieved from Ehsan's personal irrigation page on October 22, 2026 and saved locally under `assets/studies/`. `data/study-figure-sources.json` records their DOI associations and source URLs. WebP conversion is lossless, with original pixels and transparency retained.

The Rabiei et al. (2021) figure was not found on the personal page. Its existing journal Figure 13 was retrieved successfully through the browser, saved locally, and credited to the paper (CC BY).

AgroTrack uses the original 2021 and 2022 irrigation-day maps from the Juxtapose comparison embedded on the personal irrigation page. Both are saved locally as original PNGs and displayed side by side, with individual enlargement controls. All five studies have figures. Use an `image` object (`src`, `alt`, `caption`, `source`, optional `credit`) for one figure, or an `images` array for a comparison. Failed image loads are explicitly labeled instead of replaced by synthetic resolution illustrations.

The journey page (`journey.html`) is linked as "My journey" in every page's header, and from the Experience card on About. Its design, data and cut-out landmarks are described in `docs/JOURNEY.md`.

## Why irrigation matters and the gap (irrigation.html)

The top of the irrigation page follows the Irrigation page of the old Google Site
([ehsanjalilvand.com/research/irrigation](https://www.ehsanjalilvand.com/research/irrigation)): its banner, its statements
and its pictures, in the same order, a little more compact. Every picture, the two GIFs and the embeds from that page
are archived, with credits and where each sat, in `archive/old-site/irrigation/` (not published). The page's own copies
are in `site/assets/irrigation/`, plus `assets/why/food-demand.webp`.

- **Banner** (`.ir-hero`): the canal-at-dawn photo from the old page (Max Pixel, credited in the corner) behind the title,
  the lead and the links to each section. The photo is set in `assets/irrigation.css`.
- **Story rows** (`.ir-row`): a bold statement (`.ir-say`), then its pictures (`.ir-media`) beside its facts
  (`.ir-text`). `.ir-flip` puts the pictures on the right; `.ir-row-wide` gives a wide picture the full width. On phones
  every row stacks: statement, pictures, facts.
- **Why it matters**: fresh water is very limited (the 100-litre bottles and, under them, the old page's "70% of this
  half-teaspoon…" lettering, both pictures on a white card because the lettering was drawn for a white page); doubling food production (canal, rainfed vs irrigated, farmer, beside the quick facts in three
  groups); climate change makes it worse (the facts, then WRI Aqueduct's interactive water-stress map from Tableau Public, as wide as the text: `assets/aqueduct.js` embeds it with Tableau's Embedding API, draws the fixed-size dashboard at its own size and scales it to the width); irrigation
  changes the climate (the McDermid et al., 2023 figure beside its effects).
- **The gap**: monitoring withdrawals is hard (the Foster et al., 2020 metering map); modeling irrigation is hard (the two
  satellite time-lapses, once GIFs, now short MP4 loops that play muted like GIFs; with reduced motion they stay on their
  first frame and get controls). The bridge line then leads into the studies.
- **Facts corrected from the old page** (October 2026): 2.3 billion food-insecure people in 2021, not 2.4 (FAO, 2022);
  Foley et al. is 2011, not 2009; the climate-change irrigation figure is Döll (2002, *Climatic Change*): two-thirds of
  the area equipped for irrigation in 1995 may need more water, not "~70% by 2070" (Döll and Siebert, 2002 is a
  different paper); "over 90% in the Middle East and Southeast Asia" is now "parts of the Middle East and South Asia";
  meters are costly "even in wealthy countries" (the old page said "developing"); McDermid, not MacDermid.
- Left out from the old page: a meme with a film still of a public figure, the round 1–4 study badges (the storyline
  replaces the old study list), the AgroTrack interactive image and slider, and the posts on X (the chapters have
  their own).
- Ehsan does not want AI-generated pictures here; use real photos, satellite views or his own figures.

## How the maps show a part's research

`data-popup` on `#explore` (set in both `research.html` and `human.html`) chooses one of three behaviours. To compare them without editing, add `?popup=summary`, `?popup=hover` or `?popup=click` to the page address.

- **`summary` (the default since 26 October 2026).** Hovering a part plays its animation at once. After `SUMMARY_DELAY` (900 ms, in `assets/water-cycle.js`), the text under the part's label appears: no box, the same transparent background and page-colour halo as the plain description. It holds:
  - the one-line description;
  - a chip for each paper (journal short name and year, in the journal's colour from `assets/journals.js`);
  - counts of other work (`3 papers · 4 ongoing · 3 planned`), worked out from each project's status: "planned" or "not started" counts as planned, "earlier" or "contribution" as earlier, and anything else as ongoing;
  - "Click to explore".

  A click on the part or on the text opens the dialog.

  **Placement.** The text goes under the label first, then above it, then beside it. It takes the first spot that stays inside the map (it may hang up to 64 px into the page margin under the map) and covers no other map label.
  - Parts with a pinned spot (`data-desc="x y start|end"`, such as Runoff & rivers and Human-driven processes) keep it.
  - Lakes has `data-desc="above"`, because text under its label would cover the lake.

  During the tour the description stays plain. On phones and touch screens it appears at once on tap, and a second tap opens the dialog.
- **`hover`.** A panel with the part's full research (the same content as the dialog, built by `fillTopic()`) opens over the side of the map that covers the part least. It is 300–400 px wide, fills the visible height of the map and scrolls inside. Moving into it keeps it open, a click pins it, and Escape, × or a click elsewhere closes it; ⤢ opens the dialog. Ehsan found this too busy; it is kept for comparison.
- **`click`.** The original behaviour: a plain one-line description under the label at once, and a click opens the dialog.

## Paper cards in the map pop-ups

When a map part opens, each of its projects whose link is a paper listed in `PAPERS` in `assets/journals.js` shows as a paper card under **Papers**. Other projects (ongoing, planned, unlisted conference work) follow under **Other work** in the plain style. A card has:

- a small **masthead** in the journal's own style, always on white like the paper. Elsevier journals get the Elsevier tree, a grey title box and the journal's cover. WRR gets its wordmark and the AGU logo. MDPI journals get the journal logo and the MDPI logo. Frontiers gets its logo, JSTARS the IEEE running header, IJSWR its banner, and the 2015 congress paper the congress and University of Tabriz logos;
- a rule and an **acronym chip** in a colour taken from the journal's cover or logo, with the year;
- the title linked to the paper, then the authors in plain text: all of them when there are three or fewer; otherwise the first author and always Ehsan ("Jalilvand, E., et al.", "Hashemi, M.G.Z., Jalilvand, E., et al." or "Kwon, Y., … Jalilvand, E., et al."), with **All authors** to expand, and the project's `text` from `topics` as a muted line;
- a **PDF** button with the license, when the PDF is hosted here.

The marks were cropped from the first pages of the papers and from screenshots Ehsan supplied, and are stored in `assets/journals/` (covers about 120 × 150 px, logos 56–120 px tall). The study cards on the main page use the same journal colours for their chips and link the hosted PDF under **Findings & authors**.

- **Add a paper:** add an entry to `PAPERS`, keyed by the DOI in lower case (or by the paper's address when it has no DOI, with `url` set), with `year`, `journal` (exactly as in `JOURNALS`), `details`, `title` and `authors` (full list in order). If only some authors are known, end the list with `et al.` and the card will not offer **All authors**. Optional fields:
  - `kind` (for example `Commentary`, `Review` or `Conference paper`) shows before the year.
  - `license` is the license as printed on the paper.
  - `pdf` is a hosted copy (see below).

  Then link the project in `topics` to `https://doi.org/<doi>`.
- **Add a journal:** add it to `JOURNALS` with its `acr`, a `color` from its cover dark enough for white text (at least 4.5:1), and a `mast` (see the comment at the top of `assets/journals.js`). Without a `mast` the card shows a plain band in the journal colour; Water Resources Management uses this until its first page is supplied.

### Hosting PDFs

PDFs live in `assets/papers/`. Only post a published PDF when the paper's license or publisher allows it:

- **Open access** (CC BY, CC BY-NC-ND): yes, unmodified and credited. This covers JSTARS 2021, Sustainability 2021, Climate 2022, JAG 2022 and Frontiers 2026.
- **AGU (WRR):** the final PDF can be posted 6 months after publication if the AGU copyright statement is visible on it ([AGU author policies](https://www.agu.org/publications/authors/policies)). WRR 2023 is posted. The 2026 commentary can be posted from March 2027.
- **Elsevier subscription articles** (RSE 2019, J. Hydrol. 2018, COMPAG 2024, ISPRS J. 2024, RSE 2025, RSE 2026): the published PDF cannot be posted publicly. The accepted manuscript can, on a personal site, with a CC BY-NC-ND license and a link to the DOI ([Elsevier sharing policy](https://www.elsevier.com/about/our-business/policies/sharing)). To share these, add the accepted manuscripts as `pdf`, with a first-page note naming the license and the DOI.

### The farm opens the irrigation page

The farm (the center pivot and the river-fed fields, the `human` part) no longer opens a pop-up: its entry in `topics` (`assets/water-cycle.js`) has `"href": "irrigation.html"`, so a click goes to that page, and `"hrefCue"` sets the hint ("Click to open the irrigation page →"). Hovering it still shows its line and paper chips like every other part. The other parts keep their pop-ups. The `human` entry's `projects` are still used by those chips, and by `human.html`, which stays as it is.

**Farm cues** (`assets/farm-cue.js`, styles under "Farm cues" in `assets/water-cycle.css`) invite the click. `data-cue` on `#explore` in `research.html` picks them (today `beacon,tag`); add `?cue=` to the address to try others without editing, for example `index.html?cue=coach` or `?cue=beacon,alive`, or `?cue=none`:

- `beacon`: gold rings pulse out from the pivot field and the river-fed fields.
- `tag`: a "Start here" tag bobs just below the pivot; it is a link to the irrigation page.
- `alive`: the farm keeps working at rest (the pivot turns, the pump runs), so it is the one part of the map that moves.
- `coach`: a one-time note beside the farm, "Irrigation is my main focus. Click the farm to see why it matters and how I study it.", with a Got it button. It is remembered in the browser once closed or once the farm is hovered (with `?cue=coach` in the address it shows every time).

All cues stay hidden until the tour has played (`body.tour-pending` before it, `body.touring` while it runs), then the "Start here" tag drops in and the rings fade up (`body.cues-in`, for about a second). The rings step aside while the farm is highlighted. With reduced motion there is no automatic tour, so the cues show at once and nothing moves. The card under the map ("My focus · Human-driven processes") is a second way to the page for visitors who scroll past the map.

## Water-cycle explorer

The two landscapes are inline SVG in `research.html` and `human.html`, so they work under the GitHub Pages repository path without an iframe or external hosting. Update project text and status labels in the `topics` object in `assets/water-cycle.js`. The controller is isolated from the existing studies and literature scripts. Animations run on hover or keyboard focus and respect reduced-motion settings. On touchscreens, one tap highlights a map area and a second tap opens it. The map is kept deliberately sparse: there is no instruction text, list of parts or touchscreen note around it. When a part is highlighted, its `short` line from `topics` and "Click to explore →" ("Tap again to explore" after a first tap on touchscreens) appear as plain text in the white space just outside the drawing, close to the part; clicking or tapping the text opens the part. The text is always left-aligned. By default it sits right under the part's map label and starts at the label's left edge. For labels left of their badge, `data-desc-right` (map units) marks where the drawing begins to the right, and the text wraps to more lines to stay clear of it. A scene item's `data-desc` attribute changes this: `above` puts it above the label, and `"x y start"` or `"x y end"` pins its top-left or top-right corner to a point in map units (used for Runoff & rivers and the farm, whose nearest white space is under the block). The Soil moisture and Lakes badges sit a little away from the block, and Vegetation & ET and Drainage a little to the left, so their text has white space under the label. The text stays up while the mouse moves onto it, and it is clamped inside the map's box. On phones it sits under the map with the part's title. With nothing highlighted, nothing is shown. The map parts stay keyboard-focusable, so the map is still usable without a mouse.

**Size.** On the main page the map's `viewBox` is cropped to the drawing (`0 65 1130 640`), and on screens wider than about 1110px the map extends into the page margins to within 20px of the window edge, up to 170px each side (`--bleed` in `assets/water-cycle.css`). Phones use their own framing (`frameLandscape` in `assets/water-cycle.js`).

**Updating CSS or JavaScript.** Every page loads its files from `assets/` with a version query (`?v=…`). Browsers keep cached copies for a while, and without a new version a visitor can get the new page with the old styles and script: labels then show large and black, the tour does not run, or the menu and Contact behave differently from page to page. After changing anything in `assets/`, run `python scripts/stamp_assets.py`: it sets every version to a fingerprint of the file's content, on every page at once. `scripts/build_journey.py` does the same for `journey.html`.

**Soil block.** Both faces of the block are split, in face-local units, into a surface layer (0–14, top 5 cm), a root zone (14–44, to about 1 m) with plant roots, an unsaturated layer (44–56), and groundwater (56–94) whose top is the water table. Each band is drawn in its face's own plane with a `matrix(...)` transform (left face `matrix(1 .51143 0 1 280 390)`, right face `matrix(1 -.39048 0 1 630 569)`), so bands, labels and arrows follow the isometric slope. On hover of Soil moisture the surface wets and dries quickly, a wetting front then fills the root zone and lingers, and water moves up the roots as it dries; keep the `surface-wet`, `wetting-front` and `uptake-show` timings equal so the stages stay in order. Drainage arrows run down the left face from the root zone to the water table. The river ends at a small sea on the front corner of the block (part of Runoff & rivers), shown in section on the block's edge as a shallow wedge rather than a fall down the soil face. The beach stops on either side of the river mouth and the sea starts in the river's colour, so the river runs straight into the sea.

**Corn.** The three plants above the roots are corn: a stalk with arching leaves, a tassel and an ear in its husk with silk. The plant grows from its base (`corn-grow`), and the tassel and ear appear as it matures (`corn-tassel`, `corn-cob`).

**Linked parts.** Some animations belong to two parts: elements with a `data-link` attribute (for example `data-link="soil vegetation"`) run when either named part is highlighted, because the controller gives them the `link-run` class, and the tour restarts and speeds them with that part. Soil moisture and Vegetation share the 7-second soil cycle: the corn above the roots grows as the roots take up water, then forms tassels and yellow cobs. Rain and Runoff & rivers share a 6-second cycle: a shower falls, then the river swells (`river-swell`, a stroke on the river outline) and a plume spreads into the sea before both recede. Keep linked animations at the same duration so they stay in step. In the tour, a linked element plays only on the step of the part named first in its `data-link` (the cause), so the rain falls once, on the Rain step, and the corn grows with the roots on the Soil moisture step.

**Farm (Human-driven processes).** The pivot rotates in the field plane about its central well, making two turns while the pump runs and resting while it is off. Its towers and falling spray ride the arm inside `.pivot-counter` groups, which counter-rotate and undo the field projection so they stay upright; keep the `pivot-turn` and `pivot-counter` timings identical or they drift apart. The well runs from the pivot down to a screen in the groundwater on the right face. The pivot and pump share a 16-second cycle: the pump runs for 12 seconds while the arm makes two 6-second turns (chevrons rise up the well, water in the aquifer moves toward the screen, the pivot sprays), then rests. On the first turn the pivot field goes from dry light brown to wet dark brown behind the arm, and on the second turn from dark brown to green; each layer is a circle whose stroke is as wide as its diameter, revealed with `stroke-dashoffset` so it draws a growing pie. The field returns to bare soil at the end of the cycle. While it runs, a cone of depression forms in the water table around the well. Its shape follows the steady-state Thiem profile, deepest at the well (24 units) and returning to the undisturbed water table 125 units away, and it deepens and widens quickly at first and then more slowly, roughly with the logarithm of time, before recovering the same way once the pump stops. The undisturbed water table shows as a dashed line while the cone is present. Keep `pivot-turn`, `pivot-counter`, `cone`, `pump-on`, `wt-original`, `pump-spray`, `footprint`, `field-wet` and `field-green` at 16 seconds with matching percentages. The farm's tour step is fixed at 5 seconds (`data-tour-step` on its group, up to 4x speed) so the tour shows both turns. The river-fed fields draw from a diversion dam (weir, intake gate and main canal) on the river bend. Each field has its own lateral canal and gets a 4-second turn in rotation (animation delays 0, -8 s and -4 s): its lateral fills and flows, water advances along the furrows, and the bare field turns dark brown or the cropped fields turn greener and their plants grow, then each field slowly dries until its next turn. A CSS animated `transform` replaces an element's SVG `transform` attribute, so animated elements that need a position sit inside a positioned group.

**Labels.** Map labels have a halo in the page colour (`paint-order: stroke`). Badge labels sit on the white margin around the landscape, except Runoff & rivers, which sits on the land beside the river and keeps dark text on a light halo in both themes (`.maplabel.on-map`).

**Snow.** Snowfall, the snow caps, the cloud and sun, the meltwater and a river swell share one 12-second cycle:
- **Snowfall (0–38%):** snow falls from the cloud and the caps build up.
- **Sun (36–46%):** the snow stops and the sun replaces the cloud.
- **Melt (44–82%):** the caps start melting at once, and meltwater runs down the mountain into the river.
- **River (48–92%):** the river swells and spreads its plume into the sea, as it does after rain, and stays high while the caps melt.
- **Reset:** the sun gives way to the cloud for the next snowfall.

The flakes sit in a `.snow-shower` group, the cloud is `.snow-cloud` and the sun `.snow-sun` (opacity 0 by default, so it stays hidden with reduced motion). The meltwater path has the `snowmelt` class. The river swell and plume for snow are copies of the rain ones (`.river-swell-melt`, `.river-plume-melt`, `data-link="snow"`) inside the Runoff & rivers part; a CSS rule keeps them still when that part itself is explored. Keep all of these at the same length and the same -3.6 s delay; the delay makes the still map, and the start of a hover, land late in the snowfall with the caps nearly full. The snow tour step is fixed at 4 seconds (`data-tour-step="4000"`) so the tour shows the whole cycle at 3x speed.

**Intro tour.** When the page opens and the map is at least half in view, after half a second each map part plays briefly in turn, in badge order: 01 Snow & frozen ground, 02 Human-driven processes, 03 Rain together with 04 Runoff & rivers (the river rises in the same step; `data-tour-with="rain"` on the river's group), 05 Lakes, 06 Vegetation & ET, 07 Soil moisture, 08 Drainage. The badge numbers on the map, and the `n` values in `topics`, follow this order; and then the map waits (about 17 seconds on the main page, 5 on the human-driven page). Each step lasts between 1.6 and 3.2 seconds, long enough for the part's slowest animation to finish most of a cycle at up to 3x speed; speeds return to normal when the step ends. While the tour runs, only the part being shown animates. It stops at once if the visitor clicks or taps anywhere, presses a key, focuses a part, or moves the mouse across the map onto a part; a mouse resting or nudged over the map does not stop it. It also stops if the map is scrolled out of view or the tab is hidden. It does not run with reduced motion or when the page opens on a research dialog. It plays once per visit: once it finishes or the visitor stops it, the browser remembers this in `sessionStorage` (`water-cycle-tour-v3-main` and `water-cycle-tour-v3-human`) for the rest of that visit (that browser tab), so coming back to Research from another page does not replay it, while a new visit plays it again; a tour cut short by scrolling or switching tabs plays again on the next page load. Until the tour has had its chance, the page has `body.tour-pending`. Add `?tour` to the page address to replay it as a first-time visitor. The orange **Play tour** button above the map replays it at any time and reads **Stop tour** while it runs, which is also how a visitor stops the automatic tour without touching the map; with reduced motion it steps through the highlights without movement. There is no separate Motion button. The earlier resolution illustration is retained in the expandable “Seeing irrigation at different scales” section.

## Gallery

`gallery.html` is deliberately short: the map, the panel and a list of the places under the map (which is also how keyboard and screen-reader users reach them). Everything comes from `data/gallery.json`:

- **A place** has an `id` (also its address: `gallery.html#smapvex22` opens it), `kind` (`field`, green pin; `visit`, terracotta pin, for research visits; or `talk`, blue pin, for conferences and presentations), `title`, `where`, `date`, `lat` and `lon`, one or two sentences of `text`, and `photos`.
- **A place's only picture** (Sharif) fills the panel at its own shape, from the large file.
- **A photo** is `{ "file": "name", "caption": "...", "credit": "Photo: ..." }` (credit optional) for two files in `assets/gallery/`: `name.webp`, about 1400 px on the long side, and `name-sm.webp`, about 480 px (for a tall photo, 400 px wide instead, so its tile stays sharp). Strip location data when saving (the pictures here were re-encoded without EXIF). Add `"wide": true` to show a photo across the whole panel at its own shape instead of as a cropped tile; wide photos load the large file. The ALASKA letters, the Last Frontier title picture, the SMAPVEX22 team photo, the AGU25 stage and two of the IGARSS 2026 photos are wide. The panel lists photos in the order of the array, two tiles to a row; a tile with a wide photo (or nothing) on both sides spans the row instead of sitting beside an empty cell, still cropped, from the large file (the AGU25 close-up).
- **Cropping a tile.** Tiles are cropped to 4:3 from the middle. For a tall photo whose subject is near the top or bottom, `"position"` sets the CSS `object-position` of the crop, such as `"50% 15%"` (keep the middle across, and the part 15% of the way down). The About page card uses it too when that photo is the cover. Today: the bald eagle (`50% 15%`), the campfire (`50% 72%`) and the AGU25 close-up (`50% 20%`).
- **Small pictures.** The viewer shows a picture narrower than 700 px at no more than 1.5 times its own width, so it is not blown up into a blur. The three Alaska photos cut from Ehsan's "Alaska, the Last Frontier" collage (`alaska-sea-stacks`, `alaska-spruce-valley`, `alaska-shore`) are only about 400 px wide; replacing them with the original photos, under the same names, would make the large views sharper.
- **On the About page.** The home page's Gallery section shows every place as a numbered pin on the same map as the gallery page, and a card per place under it. The places with `"about": true` come first (newest first, by the year and last month of its `date`) and their cards show; the others follow, newest first, numbered on from there, and their cards wait behind **Load more**. Today the first six are IGARSS 2026, AGU24, Alaska, Michigan, SMAPVEX22 and the Sharif geoportal; AGU25, EGU and CNR IRPI are behind Load more. **When Ehsan asks for photos or a place to be added to the gallery, add them to the gallery page only; don't add `"about"` unless he asks for that place's card to show first on the About page** (a new place still gets a pin there, and its card goes behind Load more). Keep the first cards about this many. Two optional fields are for that card only: `place`, a short location ("Washington, DC"; else `where` is used), and `cover`, the `file` of the photo it shows (else the first photo that is not `wide`, else the video's poster). Today IGARSS 2026 shows the podium close-up, EGU the 2018 photo in Vienna and Michigan the corn.
- **To add a talk or conference**, add a place with `"kind": "talk"` and its pictures (a research visit: `"kind": "visit"`). A meeting held at the same venue in several years is one place, as EGU is. Pins are placed so that all of them fit the map beside the panel.
- **Pins close together.** At any zoom, pins that would overlap (closer than a pin's width and a 4 px gap) are set side by side, west to east, in a row centred on their middle (`spread()` in `assets/gallery.js`, rerun on every zoom). At the world view this keeps Michigan, the two Washington, DC talks and Harvard Forest in one readable row, and Perugia beside Vienna; AGU24 (Walter E. Washington Convention Center) and IGARSS 2026 (Washington Hilton), 2 km apart, stay side by side up to zoom 10.5 and are at their own venues from zoom 11. `spreadPins()` is in `assets/gallery-map.js`, and the About page map uses it too, with its smaller pins on phones (28 px instead of 34).
- **Pins open on hover.** Resting the mouse on a pin for 150 ms (so passing over it does not count) opens its panel; a click or tap does the same. The panel stays open when the mouse moves on, so its pictures can be reached; another pin replaces it, and × or Escape closes it. The tooltip shows the title and date.
- **A video:** a place can have one `"video": { "src": "assets/media/<name>.mp4", "poster": "assets/media/<name>.webp", "caption": "..." }` (H.264 MP4 about 1280 px wide, encoded with `-movflags +faststart`). It sits in its own box across the top of the panel and plays there silently while the panel is open and in view, so pointing at the pin starts it.
- **Clips among the photos:** any entry in `photos` can be a clip instead: `{ "file": "name", "video": "assets/media/name.mp4", "caption": "...", "sound": false }`. Its `file` pictures (`assets/gallery/name.webp` and `-sm.webp`, as for a photo) are the poster; `wide`, `position` and the order work as for photos, so a clip is a 4:3 tile or spans the panel at 16:9. A place can have any number. Each plays silently while the panel is open and at least half of it is in view, and pauses otherwise. `"sound": false` marks a clip saved without sound: its button says "Play" rather than "Play with sound", and it shows no speaker or muted badge. The viewer gives a tall clip a box of its own shape (`is-tall`), as tall as the screen allows. The place's counts say "7 pictures and 3 videos" (on the About card, "7 photos and 3 videos"); the number on the pin counts pictures and clips together. The Alaska place has three: the hike and the sea lions (wide) and the campfire (a tile, its photo as the poster).
- **Preparing a phone clip:** iPhone clips are HEVC in HDR (HLG, BT.2020) and carry location and creation date. Convert them to SDR H.264 with tone mapping, at up to 1280 px, without audio, data tracks or metadata, then remux so the file has only the standard MP4 brands:
  `ffmpeg -i IN.mov -map 0:v:0 -an -sn -dn -map_metadata -1 -map_chapters -1 -vf "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,scale=w=1280:h=1280:force_original_aspect_ratio=decrease:force_divisible_by=2" -c:v libx264 -preset veryfast -crf 27 -maxrate 2M -bufsize 4M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart tmp.mp4`, then `ffmpeg -i tmp.mp4 -map 0:v:0 -c copy -map_metadata -1 -movflags +faststart OUT.mp4` (the first pass can leave a Dolby Vision `dby1` brand behind). The 47-second sea lion clip uses `-crf 28 -maxrate 1400k -bufsize 2800k` to stay near 8 MB. The Alaska clips were saved without sound, as nothing in their audio had been checked for what it says; keep a clip's sound only once it has been listened to. With the mouse on the playing video a speaker shows; a click plays it in the viewer with sound and controls, from the start. With reduced motion or data saver it never plays by itself (the poster shows with a play button). A place with a video and no pictures gets a video camera on its pin in place of a count. The AGU24 talk (December 2024, Walter E. Washington Convention Center, Washington, DC; Ehsan's AGU24 badge is in the recording) is the first, and the same clip plays at the 2023 NASA stop on My journey.

### Videos (Gallery and My journey)

Under the pictures, `gallery.html` has a **Videos** section (`assets/videos.js`, styles at the end of `assets/gallery.css`): tabs for **All videos** and one per YouTube playlist (with their counts), a large player and, beside it (under it on phones), the chosen tab's videos in a list as tall as the player that scrolls, about five in view. Resting the mouse on a video in the list plays a silent preview in its small picture; a click or tap plays it in the large player with sound. On a playlist's tab, **Play the whole playlist** plays it in order.

- **The channel's videos and playlists** come from `site/data/youtube.json` (first filled in by hand from the channel's pages on 8 November 2026: 14 videos, most viewed first, and the 5 playlists), which `agent/fetch_youtube.py` writes from the YouTube Data API: every public video (title, date, length, picture), newest first, and every playlist with its videos in the playlist's order. `.github/workflows/youtube.yml` runs it every Monday, by hand from the Actions tab (**List my YouTube videos > Run workflow**), and whenever the script, the workflow or `site/data/videos.json` changes; on `main` a new list republishes the site. New uploads and playlists therefore appear by themselves. Do not edit `youtube.json` by hand.
- **It needs a key:** the Actions secret `YOUTUBE_API_KEY`. In [Google Cloud Console](https://console.cloud.google.com/), create a project, enable **YouTube Data API v3** (APIs & Services > Library), create an API key (Credentials > Create credentials > API key) and restrict it to that API; then in the repository, Settings > Secrets and variables > Actions > New repository secret, name `YOUTUBE_API_KEY`. A run uses a handful of the 10,000 free daily units. Without the key the run changes nothing, and after the chosen videos the Gallery lists the channel and the playlists in `playlists` (id, title, count), each played by YouTube's own player.
- **`site/data/videos.json`** holds what is not on the channel and the choices:
  - `channel_id`: the channel the script lists.
  - `videos`: the videos listed first under All videos, in this order (the first is in the large player when the page opens): YouTube videos (`youtube`: the id, the part after `watch?v=`, `youtu.be/` or `embed/` in YouTube's embed code) and clips kept on the site, such as the AGU24 talk (`src`, an MP4 in `assets/media/`, and `poster`), each with `title`, and optionally `kind`, `meta`, `date` and `length`. The channel's other videos go where `{"rest": true}` stands in the list (at the end without it). Today the list is the ChatGPT and Earth Engine video, the channel's other videos, then the AGU24 talk.
  - `hide`: YouTube video or playlist ids to leave out of the Gallery.
  - `journey`: videos or playlists for **My journey**, each with `stop` (the stop's short name, `"Amirkabir"`, or year and short name when a name repeats, `"2023 NASA"`), `title`, and `youtube` (a video id) or `youtube_playlist` (a playlist id). Each becomes the large card in front of that stop's pictures: while the stop is selected it plays silently through YouTube's player, and a click opens it in the viewer with sound. Run `python scripts/build_journey.py` after changing it. The Amirkabir stop has the channel's uploads (`UU6SyjY2pXoI0UK1tfY7uxcw`, the channel id with `UC` changed to `UU`) until the course playlist's id goes there.

YouTube's player is loaded from `youtube-nocookie.com`, only for a preview or a play. Previews are muted, which is what lets browsers start them without a click; YouTube decides what its player shows while loading (its logo, sometimes a title bar). A video whose owner turned off embedding opens on YouTube instead. With reduced motion or data saver on there are no previews.

Today's places come from the old site's Gallery: the SMAPVEX22 campaign (July 2022; the pin is at Harvard Forest, Massachusetts, to be confirmed), the Michigan State crop measurements (July–September 2022) and Alaska (May 2023: the ALASKA picture from the old site, the Lake Clark photo from Drive, and the four pictures of Ehsan's "Alaska, the Last Frontier" collage, added on November 3, 2026). The barred owl in SMAPVEX22 (`smapvex22-owl`) is Ehsan's photo from Harvard Forest, 26 July 2022. Photos credited to Gaetan Pique are from his shared VEXSMAP-22 folder; the old site credited him for the TDR and bulk-density photos.

Added on November 14, 2026, from photos Ehsan shared: **Irrigation mapping with Prithvi at AGU25** (`agu25`, Ernest N. Morial Convention Center, New Orleans; AGU25 ran 15–19 December 2025), his oral talk "Fine-Tuning Prithvi-EO-2.0 foundation model for high-resolution irrigation mapping with limited labeled data" in session IN41A, 18 December 2025 (both photos kept that camera date): a close-up at the podium and the stage with the slide; **Irrigation mapping with foundation models at IGARSS 2026** (`igarss2026`, Washington Hilton, Washington, DC; IGARSS ran 9–14 August 2026), on mapping irrigation by fine-tuning geospatial foundation models, with four photos of the talk; and two more Alaska photos, a bald eagle on driftwood (31 May 2023, the camera date) and a driftwood campfire on the beach. The captions describe only what the photos show; the IGARSS 2026 talk's exact title is not recorded here.

Also added on November 14, 2026: **Iranian wetland geoportal at Sharif University** (`sharif-geoportal`, Sharif University of Technology, Tehran), Ehsan presenting the group's geoportal system for Iran's wetlands on 14 October 2018 (the date Ehsan gave; the photo file has no date). And three Alaska clips: a hike below snow-capped peaks (31 May 2023), sea lions hauled out on the rocks seen from the boat (2 June 2023) and the beach campfire (30 May 2023), whose earlier photo is a frame of that clip and is now its poster. The dates are the clips' own; since the last one is from June, the Alaska place's date is now May–June 2023.

Added on November 9, 2026, from photos Ehsan shared: **Visiting researcher at CNR IRPI** (`irpi-italy`, 2016–2017, the pin at Perugia city level) with five photos from the office, and **EGU General Assembly, 2017 and 2018** (`egu-vienna`, Austria Center Vienna) with the EGU 2017 poster (EGU2017-14156, unrolled in the Perugia office) and a photo with colleagues at EGU 2018. Two of the seven files kept their camera dates: the office photo, 16 January 2017, and the EGU 2018 photo, 10 April 2018 (EGU 2018 ran 8–13 April). The other five had none; Ehsan said the 2017 photos are from Italy and EGU 2017, and the poster's title is his EGU 2017 abstract. The six 2017 photos also fan out at the Italy stop on My journey, from the same files.

## Blog and process connections (October 2026)

Blog sources checked October 30, 2026:

- Original text: https://www.ehsanjalilvand.com/blog
- Permafrost: https://www.linkedin.com/pulse/ice-wall-permafrost-going-break-army-dead-ancient-carbon-jalilvand
- Spotlight: https://science.gsfc.nasa.gov/600/ECSS/spotlight/Ehsan-Jalilvand/

The Big Ratchet post retains the earlier text's projections and flags its unclear “relative to 20 50” baseline instead of inventing a correction. Its original water-stress image returned HTTP 403, so the text links to the source page for that figure and the Farsi audio. `ratchet-original-1.png` is the original agricultural-innovation figure; the book cover is `ratchet-original-3.jpg`. They are copied from the author's existing blog and retain its content. The decorative spacecraft art and quote at the old page's bottom were not added to the post.

**A hundred small ideas** (`blog-hundred-small-ideas.html`, December 2026) tells the story behind the site (My journey and its hand-painted gouache art, the water cycle and the satellites, the paper-finding agent and research library where the redesign began, Satellite Lab and its logo) as one running text without section headings, and its award, Best Interactive Website in the [Best Personal Academic Websites Contest 2026](https://theacademicdesigner.com/2026/winners-of-the-best-personal-academic-websites-contest-2026/). Its picture is the contest's badge, `assets/award-2026.png` (a copy with the embedded badge data removed). The badge is a link (`.bl-badge` in `assets/blog.css`), not a picture that opens larger, and is shown at 220 px at most because the file is only 300 px wide. The same badge sits under the photo on the home page (`.ab-award` in `assets/about.css`): the badge opens the contest page, "Read the story" the post. The wording is Ehsan's own; the passage on `blog.html` is quoted from the post, so change both together. "Send me a request" opens Contact with the Satellite Lab request filled in, like the link on the home page (`data-request-lab`).

**Loops in a post** (`.blog-loop` in `assets/blog.css` and `assets/blog.js`): short silent recordings of the site's own pages, in `assets/blog/` as an MP4 with a still picture (WebP) for before it plays. `journey-skills` moves along the timeline of My journey, so the skills add up; `research-water-cycle-satellites` shows the water cycle first (the pointer rests on the farm and on the soil, and the soil moisture papers open) and then the ring of satellites turning from SMAP to Aqua and back, with a short fade between the two pages and from the end back to the start; `satellite-lab-first-page` shows the first page of Satellite Lab while its logo plays once (the S separates into color bands, the double L opens into a satellite that scans the ground). Each plays while it is in view and has a pause button; with reduced motion or data saver on it waits for the button. They were recorded in December 2026 from the pages at 1080 px wide, with a few changes for the recording: the menu hidden (on the water cycle also the featured card and the publications under the map), the skill bars slightly closer together, the ring turning more slowly and the Earth turning with it. The Satellite Lab loop was recorded from the sign-in page in the Satellite Lab repository (`app/login.html`, December 2026), unchanged, at 1200 × 750. If one of these pages changes a lot, record its loop again. The post links to the YouTube video that gave Ehsan the idea for the logo (a short on logos made from the letters of a name); it is a plain link, not an embedded player.

New posts go in `blog.html` as another `<li class="bl-post">` (and, for a post hosted here, a page like `blog-big-ratchet.html`). Keep Blog in `scripts/build_journey.py` when regenerating the journey page.
