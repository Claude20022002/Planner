/**
 * Réglages communs au serveur et au parcours du premier administrateur (EXP-06) : la même base de
 * test jetable, l'adresse du site (base des liens d'invitation), la double authentification
 * obligatoire. La commande premier-admin, lancée par le parcours, lit ces mêmes variables.
 */
const portApi = process.env.PREMIER_ADMIN_PORT_API || "5002";
const portSite = process.env.PREMIER_ADMIN_PORT_SITE || "5175";

const environnementBase = () => ({
  NODE_ENV: "test",
  DB_NAME: process.env.PREMIER_ADMIN_DB || "hestim_b_premier_admin_test",
  DB_HOST: process.env.DB_HOST || "127.0.0.1",
  DB_PORT: process.env.DB_PORT || "3307",
  DB_USER: process.env.DB_USER || "root",
  DB_PASSWORD: process.env.DB_PASSWORD || "test_root",
  APP_TIMEZONE: "UTC",
  PORT: portApi,
  FRONTEND_URL: `http://localhost:${portSite}`,
  ALLOWED_ORIGINS: `http://localhost:${portSite}`,
  MFA_ADMINS_OBLIGATOIRE: "true",
  BCRYPT_COST: "4",
  MOTS_DE_PASSE_FUITES: "false",
  SMTP_USER: "",
  EMAIL_USER: "",
});

module.exports = { portApi, portSite, environnementBase };
