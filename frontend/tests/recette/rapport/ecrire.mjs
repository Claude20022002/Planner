/**
 * Écriture du rapport de la recette QUA-13 dans le dossier de l'essai : `resultats.json` (relu par
 * l'essai suivant), `index.html`, `index.md` et une page par profil, à côté du dossier `captures/`.
 * Les captures déjà écrites par le moteur ne sont pas recopiées.
 *
 *   ecrireRapport(dossier, rapport) → chemin de index.html
 */
import fs from "node:fs";
import path from "node:path";
import { pagesHtml } from "./html.mjs";
import { pagesMarkdown } from "./markdown.mjs";

/** Nombre et poids des captures du dossier. */
export const mesurerCaptures = (dossierCaptures) => {
  if (!fs.existsSync(dossierCaptures)) return { nbCaptures: 0, poidsCaptures: 0 };
  const fichiers = fs.readdirSync(dossierCaptures).filter((f) => f.endsWith(".png"));
  return { nbCaptures: fichiers.length, poidsCaptures: fichiers.reduce((t, f) => t + fs.statSync(path.join(dossierCaptures, f)).size, 0) };
};

export const ecrireRapport = (dossier, rapport) => {
  fs.mkdirSync(dossier, { recursive: true });
  // Captures en chemins relatifs dans le JSON : le dossier peut être déplacé (artefact de la CI)
  const pourJson = { ...rapport, etapes: rapport.etapes.map((e) => ({ ...e, capture: e.capture ? path.relative(dossier, e.capture).split(path.sep).join("/") : null })) };
  fs.writeFileSync(path.join(dossier, "resultats.json"), JSON.stringify(pourJson, null, 2));
  for (const [nom, texte] of Object.entries({ ...pagesHtml(rapport, dossier), ...pagesMarkdown(rapport, dossier) })) {
    fs.writeFileSync(path.join(dossier, nom), texte, "utf8");
  }
  return path.join(dossier, "index.html");
};
