import { faker } from '@faker-js/faker';

export interface TestUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  username: string;
  phone: string;
  address: TestAddress;
}

export interface TestAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export class UserFactory {
  /**
   * Create a single test user with randomized but realistic data.
   */
  static create(overrides: Partial<TestUser> = {}): TestUser {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
      id: faker.string.uuid(),
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      password: `Test@${faker.string.alphanumeric(8)}1!`,
      username: faker.internet.username({ firstName, lastName }).toLowerCase(),
      phone: faker.phone.number({ style: 'national' }),
      address: AddressFactory.create(),
      ...overrides,
    };
  }

  /**
   * Create multiple users for bulk/table-driven tests.
   */
  static createMany(count: number, overrides: Partial<TestUser> = {}): TestUser[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  /**
   * Well-known fixture users for stable, deterministic tests.
   */
  static standardUser(): TestUser {
    return {
      id: 'user-standard-001',
      firstName: 'Standard',
      lastName: 'User',
      email: 'standard_user@test.com',
      password: 'secret_sauce',
      username: 'standard_user',
      phone: '555-0100',
      address: AddressFactory.create(),
    };
  }

  static lockedOutUser(): TestUser {
    return {
      ...this.standardUser(),
      id: 'user-locked-001',
      username: 'locked_out_user',
      email: 'locked_out_user@test.com',
    };
  }
}

export class AddressFactory {
  static create(overrides: Partial<TestAddress> = {}): TestAddress {
    return {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zipCode: faker.location.zipCode('#####'),
      country: 'US',
      ...overrides,
    };
  }
}
