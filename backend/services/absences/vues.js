import { Affectation, Cours, JustificatifSeance } from "../../models/index.js";

/**
 * Ce qu'une réponse dit d'un dépôt (VSC-03a). Aucune clé d'objet, aucune empreinte, aucun nom de
 * fichier ne sort : le fichier se lit par sa route, jamais par une adresse. Le motif de refus
 * n'est rendu qu'à l'étudiant du dépôt et à la scolarité (les routes qui appellent cette vue).
 */

/** À passer dans l'include d'une lecture de dépôt : ses rattachements, avec la séance et son cours. */
export const inclureLignes = () => [
    {
        model: JustificatifSeance,
        as: "lignes",
        include: [{ model: Affectation, as: "seance", attributes: ["id_affectation", "date_seance"], include: [{ model: Cours, as: "cours", attributes: ["nom_cours"] }] }],
    },
];

const ligneVue = (l) => ({ id_affectation: l.id_affectation, date: String(l.seance?.date_seance ?? "").slice(0, 10), cours: l.seance?.cours?.nom_cours ?? "Séance", accepte: l.accepte });

/** Un dépôt et ses absences, triées par date. */
export const presenterDepot = (depot) => ({
    id: depot.id_justificatif,
    statut: depot.statut,
    depose_le: depot.createdAt,
    decide_le: depot.decide_le ?? null,
    motif_refus: depot.motif_refus ?? null,
    type_mime: depot.type_mime,
    taille: depot.taille,
    fichier_present: Boolean(depot.cle_objet),
    seances: (depot.lignes ?? []).map(ligneVue).sort((a, b) => a.date.localeCompare(b.date) || a.id_affectation - b.id_affectation),
});

/** Un dépôt de la file de la scolarité : le même, avec l'étudiant. */
export const presenterDepotFile = (depot) => ({
    ...presenterDepot(depot),
    etudiant: { id_user: depot.id_user, nom: depot.etudiant?.nom ?? null, prenom: depot.etudiant?.prenom ?? null },
});

/** Pluriel d'un compte : « 1 absence justifiée », « 3 absences justifiées ». */
export const accorder = (n, un, plusieurs) => `${n} ${n === 1 ? un : plusieurs}`;
