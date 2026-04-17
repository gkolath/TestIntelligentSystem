import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['**/tests/**/*.test.ts'],
  transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: '../../tsconfig.json' }] },
  moduleNameMapper: {
    '^@config/(.*)$': '<rootDir>/../../config/$1',
    '^@utils/(.*)$': '<rootDir>/../../utils/$1',
    '^@data/(.*)$': '<rootDir>/../../data/$1',
  },
  setupFilesAfterFramework: [],
  testTimeout: 30000,
  reporters: [
    'default',
    ['jest-allure2-reporter', { resultsDir: '../../allure-results' }],
    ['jest-junit', { outputDirectory: '../../test-results', outputName: 'api-results.xml' }],
  ],
  collectCoverageFrom: ['clients/**/*.ts', 'validators/**/*.ts'],
  coverageDirectory: '../../test-results/api-coverage',
};

export default config;
