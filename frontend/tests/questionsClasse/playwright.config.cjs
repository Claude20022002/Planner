// Recette web COU-04 sur le build de production, avec le contrat HTTP joué localement.
const { defineConfig } = require('@playwright/test');

const port = process.env.COU_04_PORT || '4384';

module.exports = defineConfig({
  testDir: '.',
  testMatch: '*.spec.cjs',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    channel: process.env.COU_04_NAVIGATEUR,
    viewport: { width: 390, height: 844 },
  },
  globalSetup: './apercu.cjs',
});
