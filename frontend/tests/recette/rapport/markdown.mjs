/**
 * Rapport Markdown de la recette QUA-13 (plan, § 4.4) : `index.md` (synthèse) et un document par
 * profil, avec les mêmes liens relatifs vers les captures que le rapport HTML.
 *
 *   pagesMarkdown(rapport, dossier) → { "index.md": texte, "<profil>.md": texte }
 */
import { decrireEvenement } from "../collecte.mjs";
import { cellule as c, duree, poids, relatif, synthese } from "./commun.mjs";

const tableau = (entetes, lignes) => [`| ${entetes.join(" | ")} |`, `|${entetes.map(() => "---").join("|")}|`, ...lignes.map((l) => `| ${l.map(c).join(" | ")} |`)].join("\n");

const index = (rapport, s, fichierProfil) => {
  const { meta, verdict, demarrage, precedent } = rapport;
  const lignes = [
    `# Recette automatique · ${meta.perimetre}`,
    "",
    `**Verdict : ${verdict.couleur}** (code de sortie ${verdict.code})`,
    "",
    ...(verdict.raisons.length ? verdict.raisons.map((r) => `- ${r}`) : ["Aucune régression, aucune panne d’infrastructure."]),
    "",
  ];
  if (demarrage) lignes.push("## Échec du démarrage", "", `Phase : ${demarrage.phase} · ${demarrage.message}`, "", "```text", ...demarrage.journal, "```", "");
  lignes.push(
    tableau(["Révision", "Début", "Durée totale", "Base", "Solveur", "Fuseau", "Semaine de référence"], [[meta.sha, meta.debut, duree(meta.dureeMs), meta.base, meta.solveur, meta.fuseau, meta.semaine]]),
    "",
    "## Totaux",
    "",
    tableau(["Profil", "Réussies", "En échec", "Attendues", "Bloquées", "Document"], [[meta.profil, s.totaux["réussie"], s.totaux["en échec"], s.totaux.attendue, s.totaux["bloquée"], `[${fichierProfil}](${fichierProfil})`]]),
    "",
    "## Étapes en échec",
    "",
    s.echecs.length ? tableau(["Étape", "Action", "Motif", "Observé"], s.echecs.map((x) => [x.id, x.action, x.motif, x.observe])) : "Aucune.",
    "",
    "## Étapes attendues et ce qu’elles bloquent",
    "",
    s.attendues.length ? tableau(["Étape", "Action", "Fonction qui la rendra jouable", "Bloque"], s.attendues.map((x) => [x.id, x.action, x.fonction, x.bloqueAussi.join(", ") || "—"])) : "Aucune.",
    "",
    "## Essai précédent",
    "",
    precedent
      ? `${precedent.dossier} (révision ${precedent.sha ?? "?"}) : verdict ${precedent.verdict?.couleur ?? "?"}, code ${precedent.verdict?.code ?? "?"}. ${precedent.memesStatuts ? "Mêmes statuts, étape par étape." : `Différences : ${precedent.differences.join(" ; ")}`}`
      : "Aucun essai précédent dans ce dossier.",
    "",
    "## Préparations hors écran",
    "",
    tableau(["Étape", "Justification", "Méthode", "Dépendance", "Retrait"], rapport.preparations.map((p) => [p.etape, p.justification, p.methode, p.dependance, p.retrait])),
    "",
    "## Durées et poids",
    "",
    tableau(["Phase", "Durée"], Object.entries(meta.durees).map(([nom, ms]) => [nom, duree(ms)])),
    "",
    `Captures : ${meta.nbCaptures}, ${poids(meta.poidsCaptures)}.`,
    ""
  );
  return lignes.join("\n");
};

const profil = (rapport, dossier) => {
  const lignes = rapport.etapes.map((x) => {
    const capture = relatif(dossier, x.capture);
    const evenements = x.evenements.map((v) => `${decrireEvenement(v)}${v.permis ? " (attendu)" : ""}`).join(" ; ") || "—";
    return [x.id, x.action, x.attendu, x.observe, x.motif ? `${x.statut} (${x.motif})` : x.statut, duree(x.duree), evenements, `${capture ? `[capture](${capture})` : ""}${x.origineCapture ? ` ${x.origineCapture}` : ""}`];
  });
  return [`[← Synthèse](index.md)`, "", `# Profil ${rapport.meta.profil}`, "", tableau(["Étape", "Action", "Résultat attendu", "Résultat observé", "Statut", "Durée", "Console et réseau", "Capture"], lignes), ""].join("\n");
};

/** Les documents Markdown du rapport, par nom de fichier. */
export const pagesMarkdown = (rapport, dossier) => {
  const fichierProfil = `${rapport.meta.profilId}.md`;
  return { "index.md": index(rapport, synthese(rapport), fichierProfil), [fichierProfil]: profil(rapport, dossier) };
};
