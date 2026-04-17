/**
 * Login UI Smoke Tests
 * Tags: @smoke @ui @auth @critical
 *
 * Tests against saucedemo.com — a public demo e-commerce app.
 */
import { test, expect } from '../../fixtures/base.fixture';
import { config } from '../../../../config/environments';

test.describe('@smoke @ui @auth @critical — Login', () => {

  test('should display login form on page load', async ({ loginPage }) => {
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ loginPage, page }) => {
    await loginPage.login(config.credentials.testUser, config.credentials.testPassword);
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('should show error for locked out user', async ({ loginPage }) => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    const error = await loginPage.getErrorText();
    expect(error).toContain('locked out');
  });

  test('should show error for wrong password', async ({ loginPage }) => {
    await loginPage.login(config.credentials.testUser, 'wrong_password');
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('should show error when username is missing', async ({ loginPage }) => {
    await loginPage.login('', config.credentials.testPassword);
    await expect(loginPage.errorMessage).toBeVisible();
    const error = await loginPage.getErrorText();
    expect(error.toLowerCase()).toContain('username');
  });

  test('should show error when password is missing', async ({ loginPage }) => {
    await loginPage.login(config.credentials.testUser, '');
    await expect(loginPage.errorMessage).toBeVisible();
  });
});
