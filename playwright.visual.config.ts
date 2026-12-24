import { defineConfig } from '@playwright/test';
import config from './playwright.config';

export default defineConfig(config, {
  testMatch: '**/style-parity.spec.ts',
  testIgnore: [],
  outputDir: 'test-results/visual',
});
