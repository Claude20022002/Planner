/**
 * Libellés de l'écran du studio (EDT-09 E2, réponse 4 du coordinateur) : les noms à afficher, à
 * part du jeu (qui n'en porte aucun). Seulement les entités de la semaine et celle de la vue ;
 * des noms seulement, jamais de coordonnée (ni adresse, ni téléphone, ni identifiant de connexion).
 * Vue de l'école (EDT-09 P1-0, décision du chef du 25 déc.) : toutes les salles, même vides ; les
 * groupes, enseignants (avec leur département) et cours dans la portée du compte seulement. C'est
 * une liste : elle ne contient rien hors de la portée, sans 404 (ADM-01, § 8.2).
 */
import { Op } from "sequelize";
import { Campus, Cours, Enseignant, Groupe, Salle, Users } from "../../../models/index.js";
import { conditionPortee } from "../../habilitations/portee.js";

// Seulement de vrais identifiants : `type === "groupe" && id` vaut false hors de cette vue
const ids = (liste) => [...new Set(liste.filter((x) => Number.isInteger(x) && x > 0))];
const parId = (lignes, cle, valeur) => Object.fromEntries(lignes.map((l) => [l[cle], valeur(l)]));
const coEnseignantsDe = (jeu) => new Map(jeu.enseignements.map((e) => [e.id_enseignement, e.co_enseignants ?? []]));

/** Identifiants nommés à l'écran : ceux des séances de la semaine et de leurs enseignements, plus l'entité de la vue. */
export const entitesANommer = (jeu, { type, id }) => {
    const coEnseignants = coEnseignantsDe(jeu);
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
 * Identifiants nommés dans la vue de l'école : toutes les salles du jeu ; les groupes de la portée qui ont une
 * séance ou un enseignement cette semaine, et leurs ancêtres de la portée (l'arbre des groupes) ; les enseignants
 * (titulaire et co-enseignants) et les cours des séances de ces groupes.
 * @param {object} jeu le jeu complet de la semaine
 * @param {Set<number>} dansPortee les groupes du jeu dans la portée du compte
 */
export const entitesDeLEcole = (jeu, dansPortee) => {
    const seances = jeu.seances.filter((s) => dansPortee.has(s.id_groupe));
    const coEnseignants = coEnseignantsDe(jeu);
    const parent = new Map(jeu.groupes.map((g) => [g.id_groupe, g.id_groupe_parent ?? null]));
    const groupes = new Set([...seances.map((s) => s.id_groupe), ...jeu.enseignements.flatMap((e) => e.groupes)].filter((g) => dansPortee.has(g)));
    for (const g of [...groupes]) {
        for (let p = parent.get(g); p != null && dansPortee.has(p) && !groupes.has(p); p = parent.get(p)) groupes.add(p);
    }
    return {
        groupes: ids([...groupes]),
        salles: ids((jeu.salles ?? []).map((s) => s.id_salle)),
        enseignants: ids(seances.flatMap((s) => [s.id_user_enseignant, ...(coEnseignants.get(s.id_enseignement) ?? [])])),
        cours: ids(seances.map((s) => s.id_cours)),
    };
};

/** Lit les noms des identifiants retenus ; avec `departements`, le département de chaque enseignant. */
const lireLibelles = async (a, { departements = false, transaction } = {}) => {
    const vide = async () => [];
    const [groupes, salles, enseignants, cours, fiches] = await Promise.all([
        a.groupes.length ? Groupe.findAll({ where: { id_groupe: a.groupes }, attributes: ["id_groupe", "nom_groupe", "type_groupe"], transaction }) : vide(),
        a.salles.length ? Salle.findAll({ where: { id_salle: a.salles }, attributes: ["id_salle", "nom_salle", "id_campus"], transaction }) : vide(),
        a.enseignants.length ? Users.findAll({ where: { id_user: a.enseignants }, attributes: ["id_user", "prenom", "nom"], transaction }) : vide(),
        a.cours.length ? Cours.findAll({ where: { id_cours: a.cours }, attributes: ["id_cours", "code_cours", "nom_cours"], transaction }) : vide(),
        departements && a.enseignants.length
            ? Enseignant.findAll({ where: { id_user: a.enseignants }, attributes: ["id_user", "departement"], transaction }) : vide(),
    ]);
    const idsCampus = ids(salles.map((s) => s.id_campus));
    const campus = idsCampus.length ? await Campus.findAll({ where: { id_campus: idsCampus }, attributes: ["id_campus", "nom"], transaction }) : [];
    const departement = new Map(fiches.map((f) => [f.id_user, f.departement ?? null]));
    return {
        groupes: parId(groupes, "id_groupe", (g) => ({ nom: g.nom_groupe, type: g.type_groupe ?? null })),
        salles: parId(salles, "id_salle", (s) => ({ nom: s.nom_salle, id_campus: s.id_campus ?? null })),
        enseignants: parId(enseignants, "id_user", (u) => (departements
            ? { prenom: u.prenom, nom: u.nom, departement: departement.get(u.id_user) ?? null }
            : { prenom: u.prenom, nom: u.nom })),
        cours: parId(cours, "id_cours", (c) => ({ code: c.code_cours ?? null, nom: c.nom_cours })),
        campus: parId(campus, "id_campus", (c) => ({ nom: c.nom })),
    };
};

/**
 * @param {object} jeu le jeu de la semaine
 * @param {object} vue { type: "groupe" | "enseignant" | "salle", id }
 * @returns {Promise<object>} groupes, salles, enseignants, cours et campus, indexés par identifiant
 */
export const libellesDeLaSemaine = async (jeu, vue, { transaction } = {}) => lireLibelles(entitesANommer(jeu, vue), { transaction });

/**
 * Libellés de la vue de l'école, dans la portée du compte pour le droit donné (`conditionPortee`).
 * @param {object} jeu le jeu complet de la semaine
 * @param {object} user le compte lecteur (rôles et portées)
 * @param {object} options droit (obligatoire), transaction
 */
export const libellesDeLEcole = async (jeu, user, { droit, transaction } = {}) => {
    const condition = await conditionPortee(user, { droit });
    const idsGroupes = ids(jeu.groupes.map((g) => g.id_groupe));
    const where = condition ? { [Op.and]: [{ id_groupe: idsGroupes }, condition] } : { id_groupe: idsGroupes };
    const retenus = idsGroupes.length ? await Groupe.findAll({ where, attributes: ["id_groupe"], transaction }) : [];
    const a = entitesDeLEcole(jeu, new Set(retenus.map((g) => g.id_groupe)));
    return lireLibelles(a, { departements: true, transaction });
};
