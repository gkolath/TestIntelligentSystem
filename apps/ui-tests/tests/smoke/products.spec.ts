/**
 * Products Page UI Smoke Tests
 * Tags: @smoke @ui @product
 */
import { test, expect } from '../../fixtures/base.fixture';
import { ProductsPage } from '../../pages/products.page';

test.describe('@smoke @ui @product — Products Page', () => {

  test.beforeEach(async ({ authenticatedPage }) => {
    // authenticatedPage fixture handles login; we just verify we're on inventory
    await expect(authenticatedPage).toHaveURL(/inventory\.html/);
  });

  test('should display product inventory with items', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const count = await productsPage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should display at least 6 products (full catalog)', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const count = await productsPage.getProductCount();
    expect(count).toBe(6);
  });

  test('should sort products A-Z by default', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const names = await productsPage.getProductNames();
    const sorted = [...names].sort();
    expect(names).toEqual(sorted);
  });

  test('should sort products Z-A when selected', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    await productsPage.sortBy('za');
    const names = await productsPage.getProductNames();
    const sorted = [...names].sort().reverse();
    expect(names).toEqual(sorted);
  });

  test('should sort products by price low-to-high', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    await productsPage.sortBy('lohi');

    const prices = await authenticatedPage
      .locator('.inventory_item_price')
      .allInnerTexts();

    const numeric = prices.map(p => parseFloat(p.replace('$', '')));
    const sorted = [...numeric].sort((a, b) => a - b);
    expect(numeric).toEqual(sorted);
  });

  test('should add product to cart and update badge', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    await productsPage.addToCart('Sauce Labs Backpack');
    const count = await productsPage.getCartCount();
    expect(count).toBe(1);
  });

  test('should remove product from cart and clear badge', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.removeFromCart('Sauce Labs Backpack');
    const count = await productsPage.getCartCount();
    expect(count).toBe(0);
  });
});
