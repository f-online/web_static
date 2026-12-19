// Browser checks against the built site (astro preview). External requests (app, Matomo, PayPal, images
// on img.f-online.at) are blocked, so the tests only depend on what is in this repository.
import { test, expect, type Page } from '@playwright/test';

const pageErrors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  pageErrors.set(page, errors);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
});

test.afterEach(async ({ page }) => {
  expect(pageErrors.get(page), 'JavaScript errors on the page').toEqual([]);
});

async function expectLayout(page: Page) {
  await expect(page.getByRole('link', { name: 'F-Online Logo F-Online' }).first()).toBeVisible();
  await expect(page.locator('footer')).toContainText('Made with ♥ by F-Online.');
  await expect(page.locator('footer').getByRole('link', { name: 'Impressum' })).toHaveAttribute('href', '/at/kontakt/');
}

test('start page shows the main sections', async ({ page }) => {
  const response = await page.goto('/at/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/F-Online/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.f-online.app/at/');

  await expectLayout(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kostenlos für den Führerschein lernen');
  await expect(page.locator('form[action="//app.f-online.at/auth"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Registrieren' }).first()).toBeVisible();

  for (const section of ['Was andere Nutzer sagen', 'Warum F-Online?', 'Unser Team', 'Häufige Fragen']) {
    await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Mehr Reviews anzeigen' })).toBeVisible();

  // numbers from src/data/stats.ts
  await expect(page.getByText('beantwortete Fragen pro Tag')).toBeVisible();
  await expect(page.locator('dt strong', { hasText: 'kostenlos' })).toBeVisible();

  // USPs first, then the other features
  for (const usp of ['Kosten? Keine!', 'Alle offiziellen Fragen', 'Erklärvideos', 'Spaced Repetition']) {
    await expect(page.getByRole('heading', { level: 3, name: usp })).toBeVisible();
  }

  // FAQ entries open without JavaScript (<details>)
  const faq = page.locator('details').first();
  await faq.locator('summary').click();
  await expect(faq).toHaveAttribute('open', '');
});

test('desktop navigation links to the main pages', async ({ page }) => {
  await page.goto('/at/');
  const nav = page.locator('nav').first();
  for (const [name, href] of [
    ['Fahrschulen', '/at/fahrschulen/'],
    ['Hilfe', '/at/faq/'],
    ['Über uns', '/at/about-us/'],
    ['Kontakt', '/at/kontakt/'],
  ]) {
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
  await nav.getByRole('link', { name: 'Hilfe', exact: true }).click();
  await expect(page).toHaveURL('/at/faq/');
});

test('reviews show highlighted passages', async ({ page }) => {
  await page.goto('/at/reviews/');
  // **...** in src/content/reviews.yaml
  await expect(
    page.locator('mark').filter({ hasText: 'Zu 100% die beste App zum lernen für den Schein!' }),
  ).toBeVisible();
  await expect(page.getByText('**')).toHaveCount(0);
});

test('login page has its own form', async ({ page }) => {
  await page.goto('/at/');
  await page.locator('nav').first().getByRole('link', { name: 'Anmelden', exact: true }).click();
  await expect(page).toHaveURL('/at/login/');

  await expectLayout(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Anmelden');
  const form = page.locator('form[action="//app.f-online.at/auth"][method="post"]');
  await expect(form.getByLabel('E-Mail:')).toHaveAttribute('autocomplete', 'username');
  await expect(form.getByLabel('Passwort:')).toHaveAttribute('autocomplete', 'current-password');
  await expect(form.getByRole('button', { name: 'Anmelden' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Passwort vergessen?' })).toHaveAttribute(
    'href',
    'https://app.f-online.at/#forgotpwd',
  );
  await expect(page.getByRole('link', { name: 'Kostenloses Lernkonto erstellen' })).toHaveAttribute(
    'href',
    'https://app.f-online.at/#register',
  );
});

test('Mediadaten page is linked from the footer and the Kontakt page', async ({ page }) => {
  await page.goto('/at/kontakt/');
  await expect(page.locator('main').getByRole('link', { name: 'Mediadaten' })).toHaveAttribute(
    'href',
    '/at/mediadaten/',
  );
  await page.locator('footer').getByRole('link', { name: 'Werben auf F-Online' }).click();
  await expect(page).toHaveURL('/at/mediadaten/');

  await expectLayout(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Jeden dritten Führerscheinanfänger in Österreich erreichen',
  );
  for (const section of ['Marktführer-Reichweite', 'Kaufwillige Zielgruppe', 'Starke Werbeformen']) {
    await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
  }
  await expect(page.getByText('gelernte Fragen pro Tag')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Jetzt anfragen' })).toHaveAttribute(
    'href',
    'mailto:werbung@f-online.at?subject=Anfrage%20F-Online%20Werbung',
  );
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens and closes', async ({ page }) => {
    await page.goto('/at/');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeHidden();

    await page.getByRole('button', { name: 'Menü öffnen' }).click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Startseite' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Fahrschulen' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/at/login/');

    await menu.getByRole('button', { name: 'Menü schließen' }).click();
    await expect(menu).toBeHidden();
  });
});

const staticPages: [string, string][] = [
  ['/at/about-us/', 'Die erste und einzige kostenlose Führerschein-Lernplattform in Österreich'],
  ['/at/agb/', 'Allgemeine Geschäftsbedingungen'],
  ['/at/faq/', 'Häufige Fragen'],
  ['/at/kontakt/', 'Kontakt & Impressum'],
  ['/at/reviews/', 'Was andere Nutzer sagen'],
  ['/at/fragenupdate-01-01-2025/', 'Fragenupdate 01.01.2025'],
  ['/at/fragenupdate-29-03-2024/', 'Fragenupdate 29.03.24'],
];

for (const [path, heading] of staticPages) {
  test(`page ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expectLayout(page);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
  });
}

test('driving schools are listed per region', async ({ page }) => {
  await page.goto('/at/fahrschulen/');
  await expectLayout(page);
  const regions = page.locator('h3 a[href^="/at/fahrschulen/"]');
  expect(await regions.count()).toBeGreaterThan(2);
  await expect(page.locator('img[alt]').filter({ visible: true }).nth(1)).toBeVisible();

  const region = (await regions.first().textContent())!.trim();
  await regions.first().click();
  await expect(page.getByRole('heading', { name: region }).first()).toBeVisible();
  await expect(page.getByText(/^https?:\/\//).first()).toBeVisible();
});

test('question catalogue lists all questions', async ({ page }) => {
  await page.goto('/at/fragenkatalog/alle-fragen/');
  for (const id of [12, 537, 858]) {
    await expect(page.getByRole('link', { name: `Frage ${id}`, exact: true })).toHaveAttribute(
      'href',
      `/at/fragenkatalog/frage/${id}/`,
    );
  }
  await page.getByRole('link', { name: 'Frage 537', exact: true }).click();
  await expect(page).toHaveURL('/at/fragenkatalog/frage/537/');
});

test('question with image and explanation video', async ({ page }) => {
  await page.goto('/at/fragenkatalog/frage/12/');
  await expect(page.getByText('Vorrang > Vorrang > Frage 12')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('links einbiegen');
  await expect(page.getByRole('img', { name: 'Bild zur Frage 12' })).toHaveAttribute(
    'src',
    'https://img.f-online.at/100163.gif',
  );
  await expect(page.getByRole('checkbox')).toHaveCount(4);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await expect(page.getByText('Du benötigst eine einfache Erklärung?')).toBeVisible();
  await expect(page.locator('a[href="https://youtu.be/_KZw9iwFPW0?t=1952"]').first()).toBeVisible();
});

test('question without image', async ({ page }) => {
  await page.goto('/at/fragenkatalog/frage/537/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Bei welchen Fahrmanövern ist eine rutschende Kupplung gefährlich?',
  );
  await expect(page.locator('img[src^="https://img.f-online.at/"]')).toHaveCount(0);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
});

test('unknown pages show the 404 page', async ({ page }) => {
  const response = await page.goto('/at/gibt-es-nicht/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Falsch abgebogen?' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hier entlang' })).toHaveAttribute('href', '/at/');
});

test('upgrade page without account asks to log in', async ({ page }) => {
  await page.goto('/upgrade/');
  await expect(page.locator('#upgrade-login')).toBeVisible();
  await expect(page.locator('#upgrade-pay')).toBeHidden();
  await expect(page.locator('#upgrade-success')).toBeHidden();
});

test('upgrade page with account shows the payment step', async ({ page }) => {
  const paypal = page.waitForRequest(/https:\/\/www\.paypal\.com\/sdk\/js\?client-id=.*&currency=EUR/);
  await page.goto('/upgrade/?account=test@example.com');
  await paypal;
  await expect(page.locator('#upgrade-login')).toBeHidden();
  await expect(page.locator('#upgrade-pay')).toBeVisible();
  await expect(page.locator('[data-account]').first()).toHaveText('test@example.com');
  await expect(page.getByText('Werbefreies Lernkonto test@example.com für 4,99 EUR')).toBeVisible();
});

test('shop page shows the modules from the API and pays with PayPal', async ({ page }) => {
  // fake app API (f-online/web, ShopController) and a fake PayPal SDK that exposes its callbacks
  const orders: unknown[] = [];
  await page.route('https://app.f-online.at/shop/products', (route) =>
    route.fulfill({
      json: {
        clientId: 'test-client',
        currency: 'EUR',
        products: [
          { id: 'GW', name: 'Grundwissen (Basismodul)', price: 490 },
          { id: 'B', name: 'B – Auto', price: 590 },
        ],
      },
    }),
  );
  await page.route('https://app.f-online.at/shop/order', (route) => {
    orders.push(route.request().postDataJSON());
    return route.fulfill({ json: { id: 'ORDER123' } });
  });
  await page.route('https://app.f-online.at/shop/order/ORDER123/capture', (route) =>
    route.fulfill({
      json: {
        email: 'buyer@example.com',
        links: [{ module: 'B', name: 'B – Auto', url: 'https://app.f-online.at/shop/download/ORDER123/B/1/x' }],
      },
    }),
  );
  await page.route(/^https:\/\/www\.paypal\.com\/sdk\/js\?client-id=test-client&currency=EUR$/, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: 'window.paypal = { Buttons: function (options) { window.paypalOptions = options; return { render: function () {} }; } };',
    }),
  );

  await page.goto('/at/shop/');
  await expectLayout(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Fragenkatalog als PDF' })).toBeVisible();
  await expect(page.locator('#shop-total')).toHaveText(/0,00/);
  await expect(page.locator('#shop-hint')).toBeVisible();

  await page.getByRole('checkbox', { name: /B – Auto/ }).check();
  await expect(page.locator('#shop-total')).toHaveText(/5,90/);
  await page.getByRole('checkbox', { name: /Rücktrittsrecht/ }).check();
  await expect(page.locator('#shop-hint')).toBeHidden();

  await page.waitForFunction(() => 'paypalOptions' in window);
  const orderId = await page.evaluate(() => (window as any).paypalOptions.createOrder());
  expect(orderId).toBe('ORDER123');
  expect(orders).toEqual([{ modules: ['B'] }]);

  await page.evaluate(() => (window as any).paypalOptions.onApprove({ orderID: 'ORDER123' }));
  await expect(page.locator('#shop-success')).toBeVisible();
  await expect(page.locator('#shop-email')).toHaveText('buyer@example.com');
  await expect(page.getByRole('link', { name: 'Fragenkatalog B – Auto (PDF)' })).toHaveAttribute(
    'href',
    'https://app.f-online.at/shop/download/ORDER123/B/1/x',
  );
});

test('shop page tells when the shop is not available', async ({ page }) => {
  // all external requests are blocked, so the API cannot be reached
  await page.goto('/at/shop/');
  await expect(page.locator('#shop-unavailable')).toBeVisible();
  await expect(page.locator('#shop-form')).toBeHidden();
});
