import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  readonly title: Locator;
  readonly productItems: Locator;
  readonly sortDropdown: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly burgerMenu: Locator;

  constructor(page: Page) {
    super(page, '/inventory.html');
    this.title = page.locator('.title');
    this.productItems = page.locator('.inventory_item');
    this.sortDropdown = page.locator('[data-test="product_sort_container"]');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.burgerMenu = page.locator('#react-burger-menu-btn');
  }

  async getProductCount(): Promise<number> {
    return this.productItems.count();
  }

  async getProductNames(): Promise<string[]> {
    return this.productItems.locator('.inventory_item_name').allInnerTexts();
  }

  async addToCart(productName: string): Promise<void> {
    const product = this.productItems.filter({ hasText: productName });
    await product.locator('button[data-test^="add-to-cart"]').click();
  }

  async removeFromCart(productName: string): Promise<void> {
    const product = this.productItems.filter({ hasText: productName });
    await product.locator('button[data-test^="remove"]').click();
  }

  async getCartCount(): Promise<number> {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    return parseInt(await this.cartBadge.innerText(), 10);
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async clickProduct(name: string): Promise<void> {
    await this.productItems.filter({ hasText: name }).locator('.inventory_item_name').click();
  }
}
