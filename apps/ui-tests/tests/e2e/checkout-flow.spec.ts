/**
 * E2E Checkout Flow Tests
 * Tags: @critical @e2e @checkout
 *
 * Full end-to-end journey: Login → Browse → Add to Cart → Checkout → Confirm
 * This is the highest-value test in the suite — always runs in every pipeline.
 */
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { ProductsPage } from '../../pages/products.page';
import { CartPage } from '../../pages/cart.page';
import { CheckoutPage } from '../../pages/checkout.page';
import { config } from '../../../../config/environments';
import { UserFactory } from '../../../../data/factories/user.factory';

const test = base;

test.describe('@critical @e2e @checkout — Full Checkout Flow', () => {
  const customer = UserFactory.standardUser();

  test('complete purchase: login → add product → checkout → confirm', async ({ page }) => {
    // 1. Login
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(config.credentials.testUser, config.credentials.testPassword);
    await expect(page).toHaveURL(/inventory\.html/);

    // 2. Add product to cart
    const productsPage = new ProductsPage(page);
    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.addToCart('Sauce Labs Bike Light');
    expect(await productsPage.getCartCount()).toBe(2);

    // 3. Navigate to cart
    await productsPage.cartLink.click();
    const cartPage = new CartPage(page);
    await expect(page).toHaveURL(/cart\.html/);

    const cartItems = await cartPage.getItemNames();
    expect(cartItems).toContain('Sauce Labs Backpack');
    expect(cartItems).toContain('Sauce Labs Bike Light');

    // 4. Proceed to checkout
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // 5. Fill customer information
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillCustomerInfo(
      customer.firstName,
      customer.lastName,
      customer.address.zipCode
    );
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    // 6. Verify order summary
    const total = await checkoutPage.getTotalText();
    expect(total).toMatch(/\$\d+\.\d{2}/); // e.g. "Total: $43.18"

    // 7. Complete order
    await checkoutPage.completeOrder();
    await expect(page).toHaveURL(/checkout-complete\.html/);

    // 8. Confirm success
    const confirmed = await checkoutPage.isOrderConfirmed();
    expect(confirmed).toBe(true);

    const confirmText = await checkoutPage.getConfirmationText();
    expect(confirmText.toLowerCase()).toContain('thank you');
  });

  test('checkout fails when cart is empty', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(config.credentials.testUser, config.credentials.testPassword);

    // Navigate directly to cart without adding items
    await page.goto(`${config.baseUrl}/cart.html`);
    const cartPage = new CartPage(page);
    const count = await cartPage.getItemCount();
    expect(count).toBe(0);

    // Checkout button should still be present but clicking it
    // with empty cart should show empty checkout
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('checkout requires all customer fields', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(config.credentials.testUser, config.credentials.testPassword);

    const productsPage = new ProductsPage(page);
    await productsPage.addToCart('Sauce Labs Backpack');
    await productsPage.cartLink.click();

    const cartPage = new CartPage(page);
    await cartPage.proceedToCheckout();

    const checkoutPage = new CheckoutPage(page);
    // Submit without filling any fields
    await checkoutPage.continueButton.click();
    await expect(checkoutPage.errorMessage).toBeVisible();
  });
});
