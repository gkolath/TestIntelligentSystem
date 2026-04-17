import * as dotenv from 'dotenv';

dotenv.config();

export type Environment = 'local' | 'staging' | 'production';

export interface EnvironmentConfig {
  baseUrl: string;
  apiBaseUrl: string;
  mockBaseUrl: string;
  credentials: {
    adminUser: string;
    adminPassword: string;
    testUser: string;
    testPassword: string;
  };
  timeouts: {
    default: number;
    navigation: number;
    api: number;
  };
  retries: number;
  headless: boolean;
}

const configs: Record<Environment, EnvironmentConfig> = {
  local: {
    baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
    apiBaseUrl: process.env.API_BASE_URL || 'https://api.saucedemo.com',
    mockBaseUrl: process.env.MOCK_BASE_URL || 'http://localhost:8080',
    credentials: {
      adminUser: process.env.ADMIN_USER || 'standard_user',
      adminPassword: process.env.ADMIN_PASSWORD || 'secret_sauce',
      testUser: process.env.TEST_USER || 'standard_user',
      testPassword: process.env.TEST_PASSWORD || 'secret_sauce',
    },
    timeouts: { default: 30000, navigation: 60000, api: 10000 },
    retries: 1,
    headless: false,
  },
  staging: {
    baseUrl: process.env.BASE_URL || 'https://staging.saucedemo.com',
    apiBaseUrl: process.env.API_BASE_URL || 'https://staging-api.saucedemo.com',
    mockBaseUrl: process.env.MOCK_BASE_URL || 'http://wiremock:8080',
    credentials: {
      adminUser: process.env.ADMIN_USER || 'admin',
      adminPassword: process.env.ADMIN_PASSWORD || '',
      testUser: process.env.TEST_USER || 'test_user',
      testPassword: process.env.TEST_PASSWORD || '',
    },
    timeouts: { default: 45000, navigation: 90000, api: 15000 },
    retries: 2,
    headless: true,
  },
  production: {
    baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
    apiBaseUrl: process.env.API_BASE_URL || 'https://api.saucedemo.com',
    mockBaseUrl: '',
    credentials: {
      adminUser: process.env.ADMIN_USER || '',
      adminPassword: process.env.ADMIN_PASSWORD || '',
      testUser: process.env.TEST_USER || '',
      testPassword: process.env.TEST_PASSWORD || '',
    },
    timeouts: { default: 60000, navigation: 120000, api: 20000 },
    retries: 3,
    headless: true,
  },
};

export function getConfig(): EnvironmentConfig {
  const env = (process.env.TEST_ENV || 'local') as Environment;
  if (!configs[env]) {
    throw new Error(`Unknown environment: ${env}. Valid: ${Object.keys(configs).join(', ')}`);
  }
  return configs[env];
}

export const config = getConfig();
