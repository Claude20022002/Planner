/** Parcours du studio sur le build Vite, avec la base jetable des parcours. */
const { defineConfig, devices } = require("@playwright/test");

const portApi = process.env.PARCOURS_PORT_API || "5001";
const portSite = process.env.PARCOURS_PORT_SITE || "5174";
const baseURL = `http://localhost:${portSite}`;
const vite = { VITE_API_URL: "/api", VITE_PROXY_TARGET: `http://127.0.0.1:${portApi}` };

module.exports = defineConfig({
  testDir: "./tests/parcours",
  testMatch: "**/studio-mesures.spec.cjs",
  workers: 1,
  use: {
    ...devices["Desktop Chrome"], baseURL, locale: "fr-FR", viewport: { width: 1440, height: 900 },
    ...(process.env.STUDIO_CHROME ? { channel: process.env.STUDIO_CHROME } : {}),
  },
  webServer: [
    {
      command: "node tests/parcours/serveur.mjs",
      url: `http://127.0.0.1:${portApi}/health`,
      reuseExistingServer: false,
      timeout: 400_000,
      env: { NODE_ENV: "test", PARCOURS_PORT_API: portApi, PARCOURS_PORT_SITE: portSite },
    },
    {
      command: `npx --no-install vite build --outDir dist/mesures && npx --no-install vite preview --outDir dist/mesures --port ${portSite} --strictPort`,
      url: baseURL,
      reuseExistingServer: false,
      timeout: 400_000,
      env: { ...vite, VITE_COOKIE_CSRF: "csrf_token" },
    },
  ],
});
