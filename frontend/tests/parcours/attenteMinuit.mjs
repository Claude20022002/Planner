/**
 * Attente de la preuve QUA-14 (globalSetup, seulement si PARCOURS_PREUVE_MINUIT=1).
 * Le serveur est déjà lancé et les données sont datées. On attend que le jour de l'école dépasse
 * le jour de la préparation. Repère déjà sur origin/main : seanceHier.date, dont le lendemain est
 * ce jour. Plafond 4 minutes : au-delà, ou si la préparation a elle-même franchi minuit, la preuve
 * n'a pas mordu. Un faux vert n'est pas un vert.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as attendre } from "node:timers/promises";

const ici = path.dirname(fileURLToPath(import.meta.url));
const PLAFOND_MS = 4 * 60 * 1000;

/** Lendemain civil d'une date AAAA-MM-JJ, à midi UTC. */
const lendemain = (date) => {
  const d = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/** Jour de l'école à cet instant, par l'horloge du serveur et shared/dates.js. */
const jourEcole = async () => {
  const port = process.env.PARCOURS_PORT_API || "5001";
  const reponse = await fetch(`http://127.0.0.1:${port}/api/etablissement`);
  if (!reponse.ok) throw new Error(`GET /api/etablissement : ${reponse.status}`);
  const { configurerHorloge, aujourdhui } = await import(pathToFileURL(path.resolve(ici, "../../../shared/dates.js")).href);
  const { horloge } = await reponse.json();
  if (!configurerHorloge(horloge)) throw new Error("Horloge de l'école illisible.");
  return aujourdhui();
};

export default async function attenteMinuit() {
  const donnees = JSON.parse(readFileSync(path.join(ici, ".donnees.json"), "utf8"));
  const preparation = lendemain(donnees.seanceHier.date);
  const auDepart = await jourEcole();
  if (auDepart > preparation) {
    throw new Error(`La preuve n'a pas mordu : la préparation a elle-même franchi minuit (jour ${auDepart}, préparation ${preparation}).`);
  }
  const limite = Date.now() + PLAFOND_MS;
  let jour = auDepart;
  while (jour <= preparation) {
    if (Date.now() > limite) {
      throw new Error(`La preuve n'a pas mordu : le jour de l'école est encore ${jour} après 4 minutes (préparation ${preparation}).`);
    }
    await attendre(1000);
    jour = await jourEcole();
  }
}
