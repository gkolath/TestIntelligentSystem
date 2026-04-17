// Test execution tags for risk-based and targeted test selection
export const Tags = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  CRITICAL: '@critical',
  API: '@api',
  UI: '@ui',
  E2E: '@e2e',
  AUTH: '@auth',
  CART: '@cart',
  CHECKOUT: '@checkout',
  PRODUCT: '@product',
  FLAKY: '@flaky',
  SKIP_CI: '@skip-ci',
} as const;

export type Tag = typeof Tags[keyof typeof Tags];

// Risk-based tag priority: higher index = higher risk
export const TAG_PRIORITY: Tag[] = [
  Tags.CRITICAL,
  Tags.SMOKE,
  Tags.E2E,
  Tags.REGRESSION,
  Tags.AUTH,
  Tags.CHECKOUT,
  Tags.CART,
  Tags.PRODUCT,
  Tags.API,
  Tags.UI,
];
