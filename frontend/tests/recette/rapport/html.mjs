/**
 * Rapport HTML de la recette QUA-13 (plan, § 4.4) : `index.html` (synthèse) et une page par profil,
 * statiques, lisibles hors ligne : styles intégrés, images locales par liens relatifs, aucun appel
 * réseau à l'ouverture, toutes les valeurs échappées.
 *
 *   pagesHtml(rapport, dossier) → { "index.html": texte, "<profil>.html": texte }
 */
import { decrireEvenement } from "../collecte.mjs";
import { duree, echapper as e, poids, relatif, synthese } from "./commun.mjs";

const STYLE = `body{font-family:system-ui,sans-serif;margin:24px auto;max-width:1200px;padding:0 16px;color:#111827;line-height:1.45}
table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #D1D5DB;padding:6px 8px;text-align:left;vertical-align:top;font-size:14px}
th{background:#F3F4F6}.vert{color:#065F46}.rouge{color:#991B1B}.statut{font-weight:600;white-space:nowrap}
.reussie{color:#065F46}.echec{color:#991B1B}.attendue{color:#92400E}.bloquee{color:#6B7280}
.bandeau{padding:12px 16px;border-radius:6px;margin:12px 0;font-size:18px;font-weight:600}.bandeau.vert{background:#D1FAE5}.bandeau.rouge{background:#FEE2E2}
img{max-width:320px;border:1px solid #D1D5DB}pre{white-space:pre-wrap;font-size:12px;background:#F9FAFB;padding:8px}small{color:#4B5563}`;

const page = (titre, corps) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'">
<title>${e(titre)}</title><style>${STYLE}</style></head><body>
${corps}
</body></html>
`;

const CLASSES = { "réussie": "reussie", "en échec": "echec", attendue: "attendue", "bloquée": "bloquee" };
const ligne = (cellules) => `<tr>${cellules.map((c) => `<td>${c}</td>`).join("")}</tr>`;
const tableau = (entetes, lignes) => `<table><thead><tr>${entetes.map((h) => `<th>${e(h)}</th>`).join("")}</tr></thead><tbody>${lignes.join("\n")}</tbody></table>`;

const index = (rapport, s, fichierProfil) => {
  const { meta, verdict, demarrage, precedent } = rapport;
  const durees = Object.entries(meta.durees).map(([nom, ms]) => ligne([e(nom), e(duree(ms))]));
  const echecs = s.echecs.map((x) => ligne([e(x.id), e(x.action), e(x.motif), e(x.observe)]));
  const attendues = s.attendues.map((x) => ligne([e(x.id), e(x.action), e(x.fonction), e(x.bloqueAussi.join(", ") || "—")]));
  const preparations = rapport.preparations.map((p) => ligne([e(p.etape), e(p.justification), e(p.methode), e(p.dependance), e(p.retrait)]));
  return page(
    `Recette ${meta.perimetre}`,
    `<h1>Recette automatique · ${e(meta.perimetre)}</h1>
<div class="bandeau ${e(verdict.couleur)}">Verdict : ${verdict.couleur === "vert" ? "vert" : "rouge"} (code de sortie ${e(verdict.code)})</div>
${verdict.raisons.length ? `<ul>${verdict.raisons.map((r) => `<li>${e(r)}</li>`).join("")}</ul>` : "<p>Aucune régression, aucune panne d’infrastructure.</p>"}
${demarrage ? `<h2>Échec du démarrage</h2><p>Phase : ${e(demarrage.phase)} · ${e(demarrage.message)}</p><pre>${e(demarrage.journal.join("\n"))}</pre>` : ""}
${tableau(["Révision", "Début", "Durée totale", "Base", "Solveur", "Fuseau", "Semaine de référence"], [ligne([e(meta.sha), e(meta.debut), e(duree(meta.dureeMs)), e(meta.base), e(meta.solveur), e(meta.fuseau), e(meta.semaine)])])}
<h2>Totaux</h2>
${tableau(["Profil", "Réussies", "En échec", "Attendues", "Bloquées", "Page"], [ligne([e(meta.profil), s.totaux["réussie"], s.totaux["en échec"], s.totaux.attendue, s.totaux["bloquée"], `<a href="${e(fichierProfil)}">${e(fichierProfil)}</a>`])])}
<h2>Étapes en échec</h2>${echecs.length ? tableau(["Étape", "Action", "Motif", "Observé"], echecs) : "<p>Aucune.</p>"}
<h2>Étapes attendues et ce qu’elles bloquent</h2>${attendues.length ? tableau(["Étape", "Action", "Fonction qui la rendra jouable", "Bloque"], attendues) : "<p>Aucune.</p>"}
<h2>Essai précédent</h2>${precedent ? `<p>${e(precedent.dossier)} (révision ${e(precedent.sha ?? "?")}) : verdict ${e(precedent.verdict?.couleur ?? "?")}, code ${e(precedent.verdict?.code ?? "?")}. ${precedent.memesStatuts ? "Mêmes statuts, étape par étape." : `Différences : ${e(precedent.differences.join(" ; "))}`}</p>` : "<p>Aucun essai précédent dans ce dossier.</p>"}
<h2>Préparations hors écran</h2>${tableau(["Étape", "Justification", "Méthode", "Dépendance", "Retrait"], preparations)}
<h2>Durées et poids</h2>${tableau(["Phase", "Durée"], durees)}
<p>Captures : ${e(meta.nbCaptures)}, ${e(poids(meta.poidsCaptures))}.</p>`
  );
};

const profil = (rapport, dossier) => {
  const lignes = rapport.etapes.map((x) => {
    const capture = relatif(dossier, x.capture);
    const image = capture ? `<a href="${e(capture)}"><img src="${e(capture)}" alt="Capture de ${e(x.id)}" loading="lazy"></a>` : "";
    const evenements = x.evenements.length ? `<ul>${x.evenements.map((v) => `<li>${e(decrireEvenement(v))}${v.permis ? " (attendu)" : ""}</li>`).join("")}</ul>` : "—";
    return ligne([`<b>${e(x.id)}</b><br><small>${e(x.phase)}</small>`, e(x.action), e(x.attendu), e(x.observe), `<span class="statut ${CLASSES[x.statut] ?? ""}">${e(x.statut)}</span>${x.motif ? `<br><small>${e(x.motif)}</small>` : ""}`, e(duree(x.duree)), evenements, `${image}${x.origineCapture ? `<br><small>${e(x.origineCapture)}</small>` : ""}`]);
  });
  return page(
    `Recette · ${rapport.meta.profil}`,
    `<p><a href="index.html">← Synthèse</a></p><h1>Profil ${e(rapport.meta.profil)}</h1>
${tableau(["Étape", "Action", "Résultat attendu", "Résultat observé", "Statut", "Durée", "Console et réseau", "Capture"], lignes)}`
  );
};

/** Les pages HTML du rapport, par nom de fichier. */
export const pagesHtml = (rapport, dossier) => {
  const fichierProfil = `${rapport.meta.profilId}.html`;
  return { "index.html": index(rapport, synthese(rapport), fichierProfil), [fichierProfil]: profil(rapport, dossier) };
};
