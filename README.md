# F-Online Landing Page

Static website for <https://www.f-online.app>, built with [Astro](https://astro.build) and Tailwind CSS and deployed on Cloudflare Pages.
All content lives in this repository. There is no CMS: to change the website, edit the files below and open a pull request.

## Development

Requires Node.js 22.12 or newer (the version used for builds is pinned in `.node-version`).

```sh
npm install
npm run dev       # dev server on http://localhost:4321/at/
npm run build     # downloads video thumbnails, then builds into dist/
npm run preview   # serve the built dist/ locally
```

### Tests

The tests in `tests/` use [Playwright](https://playwright.dev). They check the build output, such as pages, sitemap, `ads.txt`, `_redirects` and broken internal links. They also check in a browser that the main elements of the important pages are visible (start page, navigation and mobile menu, Fahrschulen, question pages, 404, upgrade page).
They run against the built site, with the question pages built from `tests/fixtures/questions.json` instead of the API:

```sh
npx playwright install chromium   # once
npm run build:fixtures            # build with the question fixture
npm test                          # serves dist/ and runs the tests
```

GitHub Actions runs the build and the tests for every pull request (`.github/workflows/test.yml`).

### Dependency updates

Dependabot opens one pull request per week (Sunday) with all npm and GitHub Actions updates (`.github/dependabot.yml`). Merge it when the tests pass.
To merge these pull requests automatically once the tests pass, set the repository variable `DEPENDABOT_AUTO_MERGE` to `true` (Settings → Secrets and variables → Actions → Variables). It is not set yet.

### Question pages

The pages under `/at/fragenkatalog/` are generated at build time from the F-Online app export.
Set `FONLINE_API_KEY` (in your shell or in a `.env` file) to build them; without it these pages are skipped. Local development works without the key, and CI and the tests use `FONLINE_QUESTIONS_FILE` instead (see Tests).
The Cloudflare Pages build must have `FONLINE_API_KEY` set.

The explanation-video thumbnails are downloaded by `downloadThumbnails.sh` from a Google Sheet into `src/assets/thumbnails/` (not committed) and resized during the build.

## Editing content

| What                          | Where                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| Start page (`/at/`)           | `src/pages/at/index.astro` (login box title/subtitle)                                      |
| Dates of the questions        | `src/data/questionsDate.ts` (last update, used everywhere; ministry date, only in the FAQ) |
| Static pages                  | `src/pages/at/*.astro` (`about-us`, `agb`, `impressum`, `kontakt`, `faq`, `reviews`)       |
| Fragenupdates                 | `src/pages/at/fragenupdate-DD-MM-YYYY.md`, one Markdown file per update                    |
| FAQ                           | `src/data/faq.ts` (shown in this order; the start page shows the first 5)                  |
| Reviews                       | `src/content/reviews.yaml` (newest first; the start page shows the newest 6)               |
| Driving schools (Fahrschulen) | `src/content/driving-schools.yaml`, logos in `src/assets/driving-schools/`                 |
| Team                          | `src/components/Team.astro`, photos in `src/assets/team/`                                  |
| Features ("Warum F-Online?")  | `src/components/Features.astro`, icons in `src/assets/features/`                           |
| Navigation / footer links     | `src/components/Nav.astro`, `src/components/Footer.astro`                                  |
| Redirects                     | `public/_redirects`                                                                        |
| Static files                  | `public/` (served as-is, e.g. `ads.txt`, `media/*.pdf`)                                    |

### PDF shop

`/at/shop/` (`src/pages/at/shop.astro`) sells the question catalogue as PDF, one per module, with PayPal. The page only shows the modules and handles the PayPal buttons: modules, prices and the PayPal client id come from the app (`GET https://app.f-online.at/shop/products`), which also creates and checks the payment and mails the download links (repository `f-online/web`, `ShopService`, see its README). Change prices there, not here.
To test against another backend, build with `PUBLIC_SHOP_API`, e.g. `PUBLIC_SHOP_API=http://app.f-online.local npm run dev`.
The page is not linked yet and kept out of search results (`noindex`, sitemap filter in `astro.config.mjs`).

### Add a Fragenupdate

Copy an existing `src/pages/at/fragenupdate-*.md` file. The file name becomes the URL (`/at/fragenupdate-01-01-2025/`). Adjust the front matter (`title`, `subtitle`, `seoTitle`, `description`, optional `faqLimit`) and write the text in Markdown.

### Add a driving school

Add an entry to `src/content/driving-schools.yaml`. Put a new logo into `src/assets/driving-schools/` and reference it relative to the YAML file. A new `region` value automatically creates a new page `/at/fahrschulen/<region>/`. The build fails with a clear message if a required field is missing or the logo does not exist.

### Add a review

Add an entry to `src/content/reviews.yaml` (`platform` is `ios` or `android`, `stars` 1–5, `date` as `YYYY-MM-DD`).

### Images

Put images into `src/assets/` and render them with Astro's `<Image>` / `<Picture>` components. They are resized and converted to WebP/AVIF at build time. Files in `public/` are not optimized.
