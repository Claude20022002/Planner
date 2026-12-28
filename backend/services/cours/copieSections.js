// Rôle : copie des sections d'une classe vers d'autres groupes du même module (MOB-24) : créer ce qui manque, compléter ce qui est vide, ne rien remplacer.
import { Groupe, SectionCours } from "../../models/index.js";
import { champsInconnus } from "../../../shared/avisStage.js";
import { GROUPES_COPIE_MAX } from "../../../shared/cours/section.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { classeAutorisee } from "./droits.js";

/**
 * Les règles, validées avec le plan (questions 8 et 9 de l'avenant du 28 déc.) :
 *  - toutes les sections de la classe, avec titre, nature, objectif, état masqué et dates ; ni support, ni devoir ;
 *  - une section du même titre reçoit la nature et l'objectif qui lui manquent, et garde tout le reste ;
 *  - une section absente est créée à la fin.
 * Tout ou rien : le compte gère la classe de départ et chaque groupe visé, ou rien n'est écrit.
 */
const CHAMPS = ["groupes"];

const refus = (message) => new ErreurMetier(message, 400, "COPIE_INVALIDE");
const estIdentifiant = (valeur) => Number.isSafeInteger(valeur) && valeur > 0;

/** Groupes demandés, contrôlés avant toute lecture en base ; un champ, un type ou un nombre inattendu est refusé. */
export const lireGroupes = (corps, idGroupe) => {
    if (corps === null || typeof corps !== "object" || Array.isArray(corps)) throw refus("Choisissez les groupes où copier les sections");
    if (champsInconnus(corps, CHAMPS).length) throw refus("La demande contient un champ inconnu");
    const { groupes } = corps;
    if (!Array.isArray(groupes) || groupes.length === 0) throw refus("Choisissez au moins un groupe");
    if (groupes.length > GROUPES_COPIE_MAX) throw refus(`Choisissez ${GROUPES_COPIE_MAX} groupes au plus`);
    if (!groupes.every(estIdentifiant)) throw refus("Un des groupes choisis n'est pas valide");
    if (new Set(groupes).size !== groupes.length) throw refus("Un groupe est choisi deux fois");
    if (groupes.includes(Number(idGroupe))) throw refus("Choisissez d'autres groupes que celui de cette classe");
    return groupes;
};

const cleTitre = (titre) => String(titre ?? "").trim().toLocaleLowerCase("fr");

/**
 * Seule décision sur une section du même titre : les champs à y écrire (question 8), aucun si rien ne manque.
 * En attente du chef : une section masquée ou à venir au départ, face à une section que les étudiants voient déjà.
 */
export const champsACompleter = (depart, existante) => {
    const champs = {};
    if (!existante.nature && depart.nature) champs.nature = depart.nature;
    if (!existante.objectif && depart.objectif) champs.objectif = depart.objectif;
    return champs;
};

/**
 * Ce que la copie écrit dans un groupe : `creer`, les sections absentes, et `completer`, [{ id_section, champs }].
 * Deux sections du même titre se comparent dans l'ordre, la première à la première : copier deux fois ne double rien.
 */
export const preparerCopie = (source, cible) => {
    const libres = new Map();
    for (const section of cible) libres.set(cleTitre(section.titre), [...(libres.get(cleTitre(section.titre)) ?? []), section]);
    const creer = [];
    const completer = [];
    for (const depart of source) {
        const { titre, nature, objectif, visible, visible_du, visible_jusqu_au } = depart;
        const existante = libres.get(cleTitre(titre))?.shift();
        if (!existante) {
            creer.push({ titre, nature: nature || null, objectif: objectif || null, visible, visible_du, visible_jusqu_au });
            continue;
        }
        const champs = champsACompleter(depart, existante);
        if (Object.keys(champs).length) completer.push({ id_section: existante.id_section, champs });
    }
    return { creer, completer };
};

const ORDRE = [["ordre", "ASC"], ["id_section", "ASC"]];

/** Copie, puis rend { creees, completees, groupes: [{ id_groupe, nom_groupe, creees, completees }] }. */
export const copierSections = async (user, idCours, idGroupe, corps) => {
    const demandes = lireGroupes(corps, idGroupe);
    const { cours, groupe } = await classeAutorisee(user, idCours, idGroupe, { gerer: true });
    const cibles = [];
    for (const id of demandes) cibles.push((await classeAutorisee(user, cours.id_cours, id, { gerer: true })).groupe);

    const groupes = await SectionCours.sequelize.transaction(async (transaction) => {
        // Deux copies au même moment passent l'une après l'autre : la seconde voit les sections de la première
        await Groupe.findAll({ where: { id_groupe: cibles.map((g) => g.id_groupe) }, attributes: ["id_groupe"], order: [["id_groupe", "ASC"]], transaction, lock: transaction.LOCK.UPDATE });
        const lire = (id) => SectionCours.findAll({ where: { id_cours: cours.id_cours, id_groupe: id }, order: ORDRE, transaction, raw: true });
        const source = await lire(groupe.id_groupe);
        if (!source.length) throw refus("Cette classe n'a pas encore de section à copier");
        const bilan = [];
        for (const { id_groupe, nom_groupe } of cibles) {
            const existantes = await lire(id_groupe);
            const { creer, completer } = preparerCopie(source, existantes);
            const debut = Math.max(-1, ...existantes.map((s) => s.ordre)) + 1;
            await SectionCours.bulkCreate(creer.map((s, rang) => ({ ...s, id_cours: cours.id_cours, id_groupe, ordre: debut + rang, id_user_auteur: user.id_user })), { transaction });
            for (const { id_section, champs } of completer) await SectionCours.update(champs, { where: { id_section }, transaction });
            bilan.push({ id_groupe, nom_groupe, creees: creer.length, completees: completer.length });
        }
        return bilan;
    });
    const total = (champ) => groupes.reduce((somme, g) => somme + g[champ], 0);
    return { creees: total("creees"), completees: total("completees"), groupes };
};
