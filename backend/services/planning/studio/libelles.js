/**
 * Libellés de l'écran du studio (EDT-09 E2, réponse 4 du coordinateur) : les noms à afficher, à
 * part du jeu (qui n'en porte aucun). Seulement les entités de la semaine et celle de la vue ;
 * des noms seulement, jamais de coordonnée (ni adresse, ni téléphone, ni identifiant de connexion).
 */
import { Campus, Cours, Groupe, Salle, Users } from "../../../models/index.js";

// Seulement de vrais identifiants : `type === "groupe" && id` vaut false hors de cette vue
const ids = (liste) => [...new Set(liste.filter((x) => Number.isInteger(x) && x > 0))];
const parId = (lignes, cle, valeur) => Object.fromEntries(lignes.map((l) => [l[cle], valeur(l)]));

/** Identifiants nommés à l'écran : ceux des séances de la semaine et de leurs enseignements, plus l'entité de la vue. */
export const entitesANommer = (jeu, { type, id }) => {
    const coEnseignants = new Map(jeu.enseignements.map((e) => [e.id_enseignement, e.co_enseignants ?? []]));
    return {
        groupes: ids([...jeu.seances.map((s) => s.id_groupe), ...jeu.enseignements.flatMap((e) => e.groupes), type === "groupe" && id]),
        salles: ids([...jeu.seances.map((s) => s.id_salle), type === "salle" && id]),
        enseignants: ids([
            ...jeu.seances.flatMap((s) => [s.id_user_enseignant, ...(coEnseignants.get(s.id_enseignement) ?? [])]),
            type === "enseignant" && id,
        ]),
        cours: ids(jeu.seances.map((s) => s.id_cours)),
    };
};

/**
 * @param {object} jeu le jeu de la semaine
 * @param {object} vue { type: "groupe" | "enseignant" | "salle", id }
 * @returns {Promise<object>} groupes, salles, enseignants, cours et campus, indexés par identifiant
 */
export const libellesDeLaSemaine = async (jeu, vue, { transaction } = {}) => {
    const a = entitesANommer(jeu, vue);
    const vide = async () => [];
    const [groupes, salles, enseignants, cours] = await Promise.all([
        a.groupes.length ? Groupe.findAll({ where: { id_groupe: a.groupes }, attributes: ["id_groupe", "nom_groupe", "type_groupe"], transaction }) : vide(),
        a.salles.length ? Salle.findAll({ where: { id_salle: a.salles }, attributes: ["id_salle", "nom_salle", "id_campus"], transaction }) : vide(),
        a.enseignants.length ? Users.findAll({ where: { id_user: a.enseignants }, attributes: ["id_user", "prenom", "nom"], transaction }) : vide(),
        a.cours.length ? Cours.findAll({ where: { id_cours: a.cours }, attributes: ["id_cours", "code_cours", "nom_cours"], transaction }) : vide(),
    ]);
    const idsCampus = ids(salles.map((s) => s.id_campus));
    const campus = idsCampus.length ? await Campus.findAll({ where: { id_campus: idsCampus }, attributes: ["id_campus", "nom"], transaction }) : [];
    return {
        groupes: parId(groupes, "id_groupe", (g) => ({ nom: g.nom_groupe, type: g.type_groupe ?? null })),
        salles: parId(salles, "id_salle", (s) => ({ nom: s.nom_salle, id_campus: s.id_campus ?? null })),
        enseignants: parId(enseignants, "id_user", (u) => ({ prenom: u.prenom, nom: u.nom })),
        cours: parId(cours, "id_cours", (c) => ({ code: c.code_cours ?? null, nom: c.nom_cours })),
        campus: parId(campus, "id_campus", (c) => ({ nom: c.nom })),
    };
};
