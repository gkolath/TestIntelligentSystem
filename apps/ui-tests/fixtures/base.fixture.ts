/**
 * Extended Playwright fixtures.
 *
 * Each fixture is a lazily-instantiated, auto-cleaned-up page object.
 * Tests destructure what they need — setup/teardown is zero-boilerplate.
 *
 * Usage:
 *   import { test } from '../fixtures/base.fixture';
 *   test('my test', async ({ loginPage, productsPage }) => { ... });
 */
import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ProductsPage } from '../pages/products.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { config } from '../../../config/environments';

type Pages = {
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  authenticatedPage: Page; // page already logged in as standard user
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await use(loginPage);
  },

  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  // Pre-authenticated page — skips login ceremony in tests that don't test auth
  authenticatedPage: async ({ page }, use) => {
    await page.goto(config.baseUrl);

    await page.fill('[data-test="username"]', config.credentials.testUser);
    await page.fill('[data-test="password"]', config.credentials.testPassword);
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');

    await use(page);

    // Cleanup: clear cart cookie / local storage so tests don't bleed state
    await page.evaluate(() => window.localStorage.clear());
  },
});

export { expect } from '@playwright/test';
