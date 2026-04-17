import { faker } from '@faker-js/faker';

export interface TestProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  sku: string;
  inStock: boolean;
  quantity: number;
  imageUrl: string;
}

export class ProductFactory {
  static create(overrides: Partial<TestProduct> = {}): TestProduct {
    return {
      id: faker.string.uuid(),
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price({ min: 5, max: 500 })),
      category: faker.commerce.department(),
      sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
      inStock: faker.datatype.boolean(0.85), // 85% chance in-stock
      quantity: faker.number.int({ min: 0, max: 100 }),
      imageUrl: faker.image.url({ width: 300, height: 300 }),
      ...overrides,
    };
  }

  static createMany(count: number, overrides: Partial<TestProduct> = {}): TestProduct[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  /** Saucedemo product fixtures (stable for UI tests against the demo app) */
  static saucedemoProducts(): TestProduct[] {
    return [
      { id: '4', name: 'Sauce Labs Backpack', description: '', price: 29.99, category: 'bags', sku: 'SLB-001', inStock: true, quantity: 10, imageUrl: '' },
      { id: '0', name: 'Sauce Labs Bike Light', description: '', price: 9.99, category: 'lights', sku: 'SLL-001', inStock: true, quantity: 5, imageUrl: '' },
      { id: '1', name: 'Sauce Labs Bolt T-Shirt', description: '', price: 15.99, category: 'apparel', sku: 'SLT-001', inStock: true, quantity: 20, imageUrl: '' },
    ];
  }
}
