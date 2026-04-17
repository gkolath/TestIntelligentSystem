/**
 * Cart UI Smoke Tests
 * Tags: @smoke @ui @cart
 */
import { test, expect } from '../../fixtures/base.fixture';
import { ProductsPage } from '../../pages/products.page';
import { CartPage } from '../../pages/cart.page';

test.describe('@smoke @ui @cart — Cart', () => {

  test('should show added products in cart', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const cartPage = new CartPage(authenticatedPage);

    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.cartLink.click();

    await cartPage.waitForUrl(/cart\.html/);
    const names = await cartPage.getItemNames();
    expect(names).toContain('Sauce Labs Backpack');
  });

  test('should show correct item count after adding multiple products', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);

    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.addToCart('Sauce Labs Bike Light');

    const count = await productsPage.getCartCount();
    expect(count).toBe(2);
  });

  test('should remove item from cart page', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const cartPage = new CartPage(authenticatedPage);

    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.cartLink.click();

    await cartPage.removeItem('Sauce Labs Backpack');
    const count = await cartPage.getItemCount();
    expect(count).toBe(0);
  });

  test('should navigate back to products from cart', async ({ authenticatedPage }) => {
    const cartPage = new CartPage(authenticatedPage);
    await authenticatedPage.goto('https://www.saucedemo.com/cart.html');
    await cartPage.continueShoppingButton.click();
    await expect(authenticatedPage).toHaveURL(/inventory\.html/);
  });
});
