/**
 * Libellés des problèmes du studio (EDT-09 P2, plan § 4.3), au patron de `studio/libelles.js` :
 * les noms des entités citées par les problèmes visibles, à part du calcul (qui n'en porte aucun).
 * Des noms seulement : jamais de coordonnée, ni de motif, ni de texte libre.
 */
import { Affectation, Cours, CoursComposante, Creneau, Enseignement, Groupe, Salle, Users } from "../../../models/index.js";

const ids = (liste) => [...new Set(liste.filter((x) => Number.isInteger(x) && x > 0))].sort((a, b) => a - b);
const parId = (lignes, cle, valeur) => Object.fromEntries(lignes.map((l) => [l[cle], valeur(l)]));
const deType = (p, type) => (p.ressource?.type === type ? [p.ressource.id] : []);
const sousGroupes = (p, cle) => p.sous_groupes.filter((sg) => sg.cle === cle).map((sg) => sg.id);

/** Identifiants nommés par les problèmes : ressources, groupes, sous-groupes et séances. */
export const entitesDesProblemes = (sections) => {
    const problemes = sections.flatMap((s) => s.problemes);
    return {
        salles: ids(problemes.flatMap((p) => deType(p, "salle"))),
        enseignants: ids(problemes.flatMap((p) => deType(p, "enseignant"))),
        groupes: ids(problemes.flatMap((p) => [...deType(p, "groupe"), ...(p.groupes ?? []), ...sousGroupes(p, "groupe")])),
        enseignements: ids(problemes.flatMap((p) => [...deType(p, "enseignement"), ...sousGroupes(p, "enseignement")])),
        seances: ids(problemes.flatMap((p) => [...p.seances, ...deType(p, "seance")])),
    };
};

const vide = async () => [];

/**
 * @param {object[]} sections celles de `rangerEnSections` (déjà filtrées par la portée)
 * @returns {Promise<object>} salles, enseignants, groupes, enseignements, cours, seances, indexés par identifiant
 */
export const libellesDesProblemes = async (sections) => {
    const a = entitesDesProblemes(sections);
    const [salles, enseignants, enseignements, seances] = await Promise.all([
        a.salles.length ? Salle.findAll({ where: { id_salle: a.salles }, attributes: ["id_salle", "nom_salle"] }) : vide(),
        a.enseignants.length ? Users.findAll({ where: { id_user: a.enseignants }, attributes: ["id_user", "prenom", "nom"] }) : vide(),
        a.enseignements.length
            ? Enseignement.findAll({
                where: { id_enseignement: a.enseignements },
                attributes: ["id_enseignement"],
                include: [{ model: CoursComposante, as: "composante", attributes: ["id_cours", "type"] }],
            })
            : vide(),
        a.seances.length
            ? Affectation.findAll({
                where: { id_affectation: a.seances },
                attributes: ["id_affectation", "date_seance", "id_groupe", "id_cours"],
                include: [{ model: Creneau, as: "creneau", attributes: ["heure_debut", "heure_fin"] }],
            })
            : vide(),
    ]);
    const idsCours = ids([...enseignements.map((e) => e.composante?.id_cours), ...seances.map((s) => s.id_cours)]);
    const idsGroupes = ids([...a.groupes, ...seances.map((s) => s.id_groupe)]);
    const [cours, groupes] = await Promise.all([
        idsCours.length ? Cours.findAll({ where: { id_cours: idsCours }, attributes: ["id_cours", "code_cours", "nom_cours"] }) : vide(),
        idsGroupes.length ? Groupe.findAll({ where: { id_groupe: idsGroupes }, attributes: ["id_groupe", "nom_groupe"] }) : vide(),
    ]);
    const heure = (h) => (h ? String(h).slice(0, 5) : null);
    return {
        salles: parId(salles, "id_salle", (s) => ({ nom: s.nom_salle })),
        enseignants: parId(enseignants, "id_user", (u) => ({ prenom: u.prenom, nom: u.nom })),
        groupes: parId(groupes, "id_groupe", (g) => ({ nom: g.nom_groupe })),
        cours: parId(cours, "id_cours", (c) => ({ code: c.code_cours ?? null, nom: c.nom_cours })),
        enseignements: parId(enseignements, "id_enseignement", (e) => ({ id_cours: e.composante?.id_cours ?? null, type: e.composante?.type ?? null })),
        seances: parId(seances, "id_affectation", (s) => ({
            date: String(s.date_seance).slice(0, 10), debut: heure(s.creneau?.heure_debut), fin: heure(s.creneau?.heure_fin),
            id_groupe: s.id_groupe, id_cours: s.id_cours ?? null,
        })),
    };
};
