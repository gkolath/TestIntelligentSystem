import { TestSuite } from './types';

/**
 * Central registry mapping test suites to source files they depend on.
 * This enables Test Impact Analysis: only run tests affected by changed code.
 */
export const TEST_REGISTRY: TestSuite[] = [
  {
    name: 'Auth API Tests',
    path: 'apps/api-tests/tests/auth',
    tags: ['@smoke', '@critical', '@api', '@auth'],
    risk: 'critical',
    affectedByFiles: ['**/auth/**', '**/login/**', '**/session/**'],
  },
  {
    name: 'Product API Tests',
    path: 'apps/api-tests/tests/products',
    tags: ['@smoke', '@api', '@product'],
    risk: 'high',
    affectedByFiles: ['**/product/**', '**/catalog/**', '**/inventory/**'],
  },
  {
    name: 'Cart API Tests',
    path: 'apps/api-tests/tests/cart',
    tags: ['@regression', '@api', '@cart'],
    risk: 'high',
    affectedByFiles: ['**/cart/**', '**/basket/**'],
  },
  {
    name: 'Checkout API Tests',
    path: 'apps/api-tests/tests/checkout',
    tags: ['@critical', '@api', '@checkout'],
    risk: 'critical',
    affectedByFiles: ['**/checkout/**', '**/payment/**', '**/order/**'],
  },
  {
    name: 'Login UI Smoke',
    path: 'apps/ui-tests/tests/smoke/login.spec.ts',
    tags: ['@smoke', '@ui', '@auth'],
    risk: 'critical',
    affectedByFiles: ['**/login/**', '**/auth/**', '**/pages/login*'],
  },
  {
    name: 'Product UI Tests',
    path: 'apps/ui-tests/tests/smoke/products.spec.ts',
    tags: ['@smoke', '@ui', '@product'],
    risk: 'high',
    affectedByFiles: ['**/product/**', '**/pages/product*'],
  },
  {
    name: 'Cart UI Tests',
    path: 'apps/ui-tests/tests/smoke/cart.spec.ts',
    tags: ['@smoke', '@ui', '@cart'],
    risk: 'high',
    affectedByFiles: ['**/cart/**', '**/pages/cart*'],
  },
  {
    name: 'E2E Checkout Flow',
    path: 'apps/ui-tests/tests/e2e/checkout-flow.spec.ts',
    tags: ['@critical', '@e2e', '@checkout'],
    risk: 'critical',
    affectedByFiles: ['**/checkout/**', '**/cart/**', '**/pages/**'],
  },
  {
    name: 'Full Regression UI',
    path: 'apps/ui-tests/tests',
    tags: ['@regression'],
    risk: 'medium',
    affectedByFiles: ['**'],
  },
];
