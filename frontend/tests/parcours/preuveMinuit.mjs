/**
 * Preuve QUA-14, hors CI : choisit un fuseau dont le minuit local est proche, pose APP_TIMEZONE,
 * puis lance seulement les deux parcours d'appel. L'attente est dans attenteMinuit.mjs.
 * Rouge tant que appelApresCoup et serveur.mjs sont ceux d'origin/main ; vert après le correctif.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as attendre } from "node:timers/promises";

const ici = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(ici, "../..");
const MINUTE = 60_000;
const FENETRE_MIN = 2 * MINUTE;
const FENETRE_MAX = 3 * MINUTE;
const QUARTS = ["Asia/Kathmandu", "Australia/Eucla", "Pacific/Chatham"];

/** Parties de l'heure civile dans un fuseau IANA. */
const parties = (fuseau, instant) => {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: fuseau,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return Object.fromEntries(fmt.formatToParts(instant).filter((p) => p.type !== "literal").map((p) => [p.type, p.value]));
};

/** Millisecondes jusqu'au prochain minuit local. */
const msJusquaMinuit = (fuseau, instant = new Date()) => {
  const p = parties(fuseau, instant);
  const heure = Number(p.hour) % 24;
  const ecoulees = heure * 3600 + Number(p.minute) * 60 + Number(p.second);
  const reste = 24 * 3600 - ecoulees;
  return (reste === 0 ? 24 * 3600 : reste) * 1000;
};

/** Décalage sur UTC, en minutes, à cet instant. */
const decalageMinutes = (fuseau, instant = new Date()) => {
  const p = parties(fuseau, instant);
  const mural = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute), Number(p.second));
  return Math.round((mural - instant.getTime()) / 60000);
};

const dansLaFenetre = (fuseau) => {
  const ms = msJusquaMinuit(fuseau);
  return ms >= FENETRE_MIN && ms <= FENETRE_MAX;
};

/**
 * Le 409 d'origin/main compare une date UTC à la date de l'école. Il apparaît après le minuit
 * local seulement si le décalage est positif ou nul : un fuseau en retard sur UTC a déjà changé
 * de date UTC avant son minuit, et la préparation répondrait encore 200.
 */
const choisirFuseau = () => {
  const connus = new Set(Intl.supportedValuesOf("timeZone"));
  const nomme = QUARTS.find((z) => connus.has(z) && decalageMinutes(z) >= 0 && dansLaFenetre(z));
  if (nomme) return nomme;
  const quart = [...connus].find((z) => {
    const minutes = Math.abs(decalageMinutes(z)) % 60;
    return (minutes === 30 || minutes === 45) && decalageMinutes(z) >= 0 && dansLaFenetre(z);
  });
  if (quart) return quart;
  const suivant = [...connus]
    .map((z) => ({ z, ms: msJusquaMinuit(z), decalage: decalageMinutes(z) }))
    .filter((c) => c.decalage >= 0 && c.ms >= FENETRE_MIN)
    .sort((a, b) => a.ms - b.ms)[0];
  if (!suivant) throw new Error("Aucun fuseau connu, en avance ou à l'heure UTC, n'a son minuit dans plus de 2 minutes.");
  return suivant.z;
};

const fuseau = choisirFuseau();
let reste = msJusquaMinuit(fuseau);
if (reste > FENETRE_MAX) {
  const pause = reste - FENETRE_MAX;
  console.log(`Fuseau ${fuseau} : minuit dans ${Math.round(reste / 1000)} s, attente de ${Math.round(pause / 1000)} s.`);
  await attendre(pause);
  reste = msJusquaMinuit(fuseau);
}
console.log(`Fuseau ${fuseau}, décalage ${decalageMinutes(fuseau)} min, minuit dans ${Math.round(reste / 1000)} s.`);

const cli = path.join(frontend, "node_modules/@playwright/test/cli.js");
const enfant = spawn(process.execPath, [
  cli, "test", "--config=playwright.parcours.config.cjs",
  "tests/parcours/appelApresCoup.spec.cjs", "tests/parcours/appelHorsLigne.spec.cjs",
], {
  cwd: frontend,
  env: {
    ...process.env,
    APP_TIMEZONE: fuseau,
    PARCOURS_PREUVE_MINUIT: "1",
    // Ces deux parcours n'appellent pas le solveur. Le lancer mangerait la fenêtre de minuit.
    PARCOURS_SOLVEUR_URL: process.env.PARCOURS_SOLVEUR_URL || "http://127.0.0.1:9",
  },
  stdio: "inherit",
});
const code = await new Promise((resolve, reject) => {
  enfant.on("exit", (c) => resolve(c ?? 1));
  enfant.on("error", reject);
});
process.exit(code);
