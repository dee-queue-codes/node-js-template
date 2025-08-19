/** @type {import('jest').Config} */
export default {
  // ts-jest preset for native ESM
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',

  // Treat .ts as ESM
  extensionsToTreatAsEsm: ['.ts'],

  // ts-jest options (ESM output + dedicated tsconfig for tests)
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
        tsconfig: 'tsconfig.jest.json',
      },
    ],
  },

  collectCoverage: true,
  coverageDirectory: 'coverage',
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleFileExtensions: ['ts', 'js', 'mjs'],
  coveragePathIgnorePatterns: ['/node_modules/', '/dist/', '/built/'],

  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',

    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  
};
