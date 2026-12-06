/**
 * Outils communs aux rapports de la recette QUA-13 (HTML et Markdown) : échappement, durées,
 * synthèse (totaux, échecs, étapes attendues et ce qu'elles bloquent) et comparaison avec le verdict
 * de l'essai précédent (plan, § 4.4 : un nouvel essai laisse visible le verdict du précédent).
 */
import fs from "node:fs";
import path from "node:path";
import { STATUTS, totaux } from "../moteur.mjs";

/** Texte sûr dans du HTML (contenu et attributs). */
export const echapper = (texte) =>
  String(texte ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Texte sûr dans une cellule de tableau Markdown. */
export const cellule = (texte) => String(texte ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

/** Durée lisible : « 850 ms », « 12,4 s », « 3 min 05 s ». */
export const duree = (ms) => {
  if (ms === null || ms === undefined) return "—";
  if (ms < 1000) return `${ms} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
};

/** Poids lisible d'un nombre d'octets. */
export const poids = (octets) => (octets < 1024 * 1024 ? `${Math.round(octets / 1024)} Kio` : `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mio`);

/** Chemin relatif (à barres obliques) d'une capture depuis le dossier du rapport. */
export const relatif = (dossier, fichier) => (fichier ? path.relative(dossier, fichier).split(path.sep).join("/") : null);

/** Synthèse d'un rapport : totaux, étapes en échec, étapes attendues avec ce qu'elles bloquent. */
export const synthese = (rapport) => {
  const { etapes } = rapport;
  const bloqueesPar = (id) => etapes.filter((e) => e.statut === STATUTS.bloquee && e.motif === `dépendance : ${id}`).map((e) => e.id);
  return {
    totaux: totaux(etapes),
    echecs: etapes.filter((e) => e.statut === STATUTS.echec),
    bloquees: etapes.filter((e) => e.statut === STATUTS.bloquee),
    attendues: etapes.filter((e) => e.statut === STATUTS.attendue).map((e) => ({ ...e, bloqueAussi: [...(e.bloque ?? []), ...bloqueesPar(e.id)] })),
  };
};

/**
 * Cherche l'essai précédent dans le dossier racine des rapports (le plus récent, hors l'essai en
 * cours) et compare ses statuts à ceux de l'essai en cours, étape par étape.
 */
export const comparerPrecedent = (racine, dossierCourant, etapes) => {
  const candidats = fs.existsSync(racine)
    ? fs
        .readdirSync(racine, { withFileTypes: true })
        .filter((d) => d.isDirectory() && path.join(racine, d.name) !== dossierCourant && fs.existsSync(path.join(racine, d.name, "resultats.json")))
        .map((d) => d.name)
        .sort()
    : [];
  if (!candidats.length) return null;
  const nom = candidats.at(-1);
  try {
    const avant = JSON.parse(fs.readFileSync(path.join(racine, nom, "resultats.json"), "utf8"));
    const statutsAvant = new Map(avant.etapes.map((e) => [e.id, e.statut]));
    const differences = etapes.filter((e) => statutsAvant.get(e.id) !== e.statut).map((e) => `${e.id} : ${statutsAvant.get(e.id) ?? "absente"} → ${e.statut}`);
    for (const id of statutsAvant.keys()) if (!etapes.some((e) => e.id === id)) differences.push(`${id} : ${statutsAvant.get(id)} → absente`);
    return { dossier: nom, sha: avant.meta?.sha ?? null, verdict: avant.verdict, memesStatuts: differences.length === 0, differences };
  } catch {
    return { dossier: nom, sha: null, verdict: null, memesStatuts: false, differences: ["résultats précédents illisibles"] };
  }
};
