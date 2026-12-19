// Checks on the build output in dist/ (no browser needed).
import { test, expect } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const read = (path: string) => readFileSync(join(dist, path), 'utf-8');

function files(dir: string): string[] {
  return readdirSync(join(dist, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

test('all pages are built', () => {
  const pages = [
    '404.html',
    'upgrade/index.html',
    'at/index.html',
    'at/about-us/index.html',
    'at/agb/index.html',
    'at/faq/index.html',
    'at/kontakt/index.html',
    'at/login/index.html',
    'at/mediadaten/index.html',
    'at/reviews/index.html',
    'at/shop/index.html',
    'at/fahrschulen/index.html',
    'at/fragenupdate-01-01-2025/index.html',
    'at/fragenupdate-18-11-2024/index.html',
    'at/fragenupdate-02-04-2024/index.html',
    'at/fragenupdate-29-03-2024/index.html',
    'at/fragenkatalog/alle-fragen/index.html',
    // from tests/fixtures/questions.json
    'at/fragenkatalog/frage/12/index.html',
    'at/fragenkatalog/frage/537/index.html',
    'at/fragenkatalog/frage/858/index.html',
  ];
  for (const page of pages) {
    expect(existsSync(join(dist, page)), page).toBe(true);
  }
  // one page per driving school region
  expect(files('at/fahrschulen').filter((file) => file.endsWith('index.html')).length).toBeGreaterThan(2);
});

test('static files for apps, ads and hosting are there', () => {
  expect(read('ads.txt')).toContain('google.com');
  expect(read('app-ads.txt')).toContain('google.com');
  expect(JSON.parse(read('.well-known/apple-app-site-association'))).toHaveProperty('applinks');
  expect(read('_headers')).toContain('/.well-known/apple-app-site-association');
  expect(existsSync(join(dist, 'media/fonline_ad_technology_providers.pdf'))).toBe(true);

  const redirects = read('_redirects');
  expect(redirects).toMatch(/^\/ \/at\/ 301$/m);
  expect(redirects).toMatch(/^\/at\/frage\/\* https:\/\/app\.f-online\.at\/#question\/:splat 302$/m);
  expect(redirects).toMatch(/^\/sitemap\/\* \/:splat 200$/m);
  expect(redirects).toMatch(/^\/at\/impressum\/ \/at\/kontakt\/ 301$/m);
});

test('sitemap lists the pages', () => {
  const sitemap = files('.')
    .filter((file) => /^sitemap-\d+\.xml$/.test(file))
    .map(read)
    .join('\n');
  expect(read('sitemap-index.xml')).toContain('https://www.f-online.app/sitemap-0.xml');
  expect(sitemap).toContain('<loc>https://www.f-online.app/at/</loc>');
  expect(sitemap).toContain('<loc>https://www.f-online.app/at/fahrschulen/</loc>');
  expect(sitemap).toContain('<loc>https://www.f-online.app/at/fragenkatalog/frage/12/</loc>');
  expect(sitemap).not.toContain('/upgrade/');
  expect(sitemap).not.toContain('/shop/');
  expect(sitemap).not.toContain('404');

  expect(read('robots.txt')).toContain('Sitemap: https://www.f-online.app/sitemap-index.xml');
  expect(read('at/index.html')).toContain('<link rel="sitemap" href="/sitemap-index.xml">');
  expect(read('at/index.html')).not.toContain('noindex');
  expect(read('upgrade/index.html')).toContain('<meta name="robots" content="noindex">');
  expect(read('at/shop/index.html')).toContain('<meta name="robots" content="noindex">');
});

test('no JavaScript bundles are shipped', () => {
  // the site works without client-side JS; only small inline scripts (Matomo, PayPal on /upgrade/ and /at/shop/) are allowed
  expect(files('.').filter((file) => /\.m?js$/.test(file))).toEqual([]);
});

test('internal links and assets point to existing files', () => {
  // sources of the path-only rules in _redirects (e.g. "/at/frage/*")
  const redirectSources = read('_redirects')
    .split('\n')
    .filter((line) => line.startsWith('/'))
    .map((line) => line.split(/\s+/)[0]);
  const redirected = (path: string) =>
    redirectSources.some((source) =>
      source.endsWith('*') ? path.startsWith(source.slice(0, -1)) : path === source || path === `${source}/`,
    );
  const exists = (path: string) => {
    const file = join(dist, decodeURIComponent(path));
    return existsSync(file) && (!path.endsWith('/') || existsSync(join(file, 'index.html')));
  };

  const broken: string[] = [];
  for (const page of files('.').filter((file) => file.endsWith('.html'))) {
    for (const [, url] of read(page).matchAll(/(?:href|src|srcset)="(\/[^/"][^"]*)"/g)) {
      // srcset: "url 480w, url 720w"
      for (const candidate of url.split(',').map((part) => part.trim().split(' ')[0])) {
        const path = candidate.split(/[?#]/)[0];
        if (!exists(path) && !redirected(path)) broken.push(`${page}: ${candidate}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test('the dates of the questions come from one file', () => {
  // src/data/questionsDate.ts is the only place to change them
  const source = readFileSync('src/data/questionsDate.ts', 'utf-8');
  const date = (name: string) => source.match(new RegExp(`${name} = '([\\d.]+)'`))![1];
  const lastUpdate = date('QUESTIONS_LAST_UPDATE');
  const ministryDate = date('QUESTIONS_MINISTRY_DATE');

  expect(read('at/index.html')).toContain(`Stand: ${lastUpdate}`);
  const faq = read('at/faq/index.html');
  expect(faq).toContain(`letzte Aktualisierung der offiziellen Fragen vom ${lastUpdate}`);
  expect(faq).toContain(`Fragenstand Ministerium: ${ministryDate}`);
  expect(faq).toContain(`Fragenstand: ${lastUpdate}`);
});
