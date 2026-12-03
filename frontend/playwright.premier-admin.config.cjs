// @ts-check
/**
 * Parcours du premier administrateur d'une base neuve (EXP-06) : `npm run test:premier-admin`.
 * À part des parcours de démonstration, qui partagent une base où des administrateurs existent
 * déjà : ici la base est neuve (tests/premier-admin/serveur.mjs), et la commande d'exploitation
 * crée le premier compte. Ports 5002 (serveur) et 5175 (site) par défaut ; conteneur MySQL des
 * tests comme les parcours (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD).
 */
const { defineConfig, devices } = require("@playwright/test");
const { portApi, portSite } = require("./tests/premier-admin/environnement.cjs");

module.exports = defineConfig({
  testDir: "./tests/premier-admin",
  testMatch: ["**/*.spec.cjs"],
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // Pas de nouvel essai : la base n'est neuve qu'une fois par passage
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${portSite}`,
    locale: "fr-FR",
    // Pas de trace : elle garderait l'adresse du lien, jeton compris, dans les artefacts de la CI (question 9 du plan)
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node tests/premier-admin/serveur.mjs",
      url: `http://127.0.0.1:${portApi}/health`,
      reuseExistingServer: false,
      timeout: 300_000,
      env: { PREMIER_ADMIN_PORT_API: portApi, PREMIER_ADMIN_PORT_SITE: portSite },
    },
    {
      command: `npx vite --port ${portSite} --strictPort`,
      url: `http://localhost:${portSite}`,
      reuseExistingServer: false,
      timeout: 90_000,
      env: { VITE_PROXY_TARGET: `http://localhost:${portApi}`, VITE_API_URL: "/api" },
    },
  ],
});
