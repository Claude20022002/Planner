import { Appartenir, Notification } from "../../models/index.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { planifierPush } from "../push.js";
import { dateLisible } from "./reports.js";
import { avecDescendants } from "./groupes.js";

/**
 * Avis des horaires saisonniers (EDT-02, plan § 4) : un avis par personne et par événement
 * (confirmation, dates changées, suppression, lot « à reprogrammer »), jamais un par séance (EP-7).
 * Les personnes : l'enseignant de chaque séance concernée et les étudiants de son groupe, sous-groupes
 * compris, comme notifierChangementSeance. Textes en français, comme toutes les notifications
 * (question 19 du chef). Un avis qui échoue ne défait jamais ce qui est enregistré. Le même avis à tous
 * s'écrit en lots (mesure du 6 déc. : 3 000 étudiants, 28 s un par un, ce qui bloquait la confirmation).
 * `bulkCreate` saute le crochet `Notification.afterCreate` qui planifie le push (D3) : chaque lot le
 * planifie donc lui-même, avec le même contenu (1,2 s à 3 000, contre 7 à 8 s avec `individualHooks`).
 */

const LIEN_ENSEIGNANT = "/mes-affectations";
const LIEN_ETUDIANT = "/emploi-du-temps/etudiant";
// Libellé de l'horaire de chaque type de période ; « hiver » et « été » viendront avec EDT-02b
const HORAIRES = { ramadan: "l'horaire de ramadan" };

// Avis écrits par requête : un lot reste sous la taille d'une requête MySQL
const TAILLE_LOT = 1000;

/** Le même avis à chaque personne de `ids`, en lots, et son push vers les appareils de chacune. */
const envoyerALaFois = async (ids, contenu) => {
    for (let i = 0; i < ids.length; i += TAILLE_LOT) {
        const lot = ids.slice(i, i + TAILLE_LOT);
        await Notification.bulkCreate(lot.map((id_user) => ({ id_user, ...contenu, type_notification: "warning", lue: false })));
        for (const id_user of lot) planifierPush(id_user, { titre: contenu.titre, message: contenu.message, lien: contenu.lien });
    }
};

const horaire = (evenement) => HORAIRES[evenement.type_evenement] ?? "l'horaire saisonnier";
const periode = (evenement) => `du ${dateLisible(evenement.date_debut)} au ${dateLisible(evenement.date_fin)}`;

/** Étudiants de chaque groupe, sous-groupes compris : id_groupe → [id_user]. */
const etudiantsParGroupe = async (idsGroupes) => {
    const parGroupe = new Map();
    for (const idGroupe of new Set(idsGroupes)) {
        const appartenances = await Appartenir.findAll({ where: { id_groupe: await avecDescendants([idGroupe]) }, attributes: ["id_user_etudiant"] });
        parGroupe.set(idGroupe, appartenances.map((a) => a.id_user_etudiant));
    }
    return parGroupe;
};

/** Enseignants et étudiants touchés par des séances { id_user_enseignant, id_groupe } (ids uniques). */
const personnesTouchees = async (seances) => {
    const parGroupe = await etudiantsParGroupe(seances.map((s) => s.id_groupe));
    return {
        enseignants: [...new Set(seances.map((s) => s.id_user_enseignant))],
        etudiants: [...new Set([...parGroupe.values()].flat())],
    };
};

/** Le même avis à chaque enseignant et à chaque étudiant touchés. Rend le nombre d'avis envoyés. */
const avisCommun = async (seances, { titre, message }) => {
    if (!seances.length) return 0;
    try {
        const { enseignants, etudiants } = await personnesTouchees(seances);
        await envoyerALaFois(enseignants, { titre, message, lien: LIEN_ENSEIGNANT });
        await envoyerALaFois(etudiants, { titre, message, lien: LIEN_ETUDIANT });
        return enseignants.length + etudiants.length;
    } catch (error) {
        console.error("Avis des horaires saisonniers impossible :", error.message);
        return 0;
    }
};

/** Confirmation : les heures de la période s'appliquent. */
export const avisConfirmation = (evenement, changees) =>
    avisCommun(changees, {
        titre: "Horaires de la période",
        message: `D${periode(evenement).slice(1)}, ${horaire(evenement)} s'applique : les heures de vos séances changent. Consultez votre emploi du temps.`,
    });

/** Dates changées (la période repasse « à confirmer ») ou suppression : retour aux heures normales. */
export const avisRetour = (evenement, changees, { supprimee }) =>
    avisCommun(changees, {
        titre: "Retour aux horaires normaux",
        message: supprimee
            ? `La période « ${evenement.titre} » est supprimée : ${periode(evenement)}, vos séances reprennent leurs heures normales. Consultez votre emploi du temps.`
            : `Les dates de la période « ${evenement.titre} » ont changé : en attendant leur confirmation, vos séances ${periode(evenement)} reprennent leurs heures normales.`,
    });

const MAX_LISTEES = 5;
const liste = (seances) => {
    const noms = seances.slice(0, MAX_LISTEES).map((s) => `« ${s.cours ?? "Séance"} » du ${dateLisible(s.date)}`);
    const reste = seances.length - noms.length;
    return reste > 0 ? `${noms.join(", ")} et ${reste} ${reste === 1 ? "autre séance" : "autres séances"}` : noms.join(", ");
};

/**
 * Lot « à reprogrammer » (questions 8 et 16) : un avis par personne pour tout le lot, qui liste ses
 * séances. `seances` : { id_user_enseignant, id_groupe, cours, date }. Rend le nombre d'avis envoyés.
 */
export const avisAReprogrammer = async (evenement, seances) => {
    if (!seances.length) return 0;
    try {
        const parPersonne = new Map();
        const ajouter = (idUser, role, seance) => {
            const cle = `${role}:${idUser}`;
            if (!parPersonne.has(cle)) parPersonne.set(cle, { idUser, role, seances: [] });
            parPersonne.get(cle).seances.push(seance);
        };
        const parGroupe = await etudiantsParGroupe(seances.map((s) => s.id_groupe));
        for (const s of seances) {
            ajouter(s.id_user_enseignant, "enseignant", s);
            for (const idEtudiant of parGroupe.get(s.id_groupe)) ajouter(idEtudiant, "etudiant", s);
        }
        for (const { idUser, role, seances: siennes } of parPersonne.values()) {
            const enseignant = role === "enseignant";
            await creerNotification({
                id_user: idUser,
                titre: "Séances à reprogrammer",
                message: enseignant
                    ? `L'administration a mis à reprogrammer ${liste(siennes)}, à cause de ${horaire(evenement)}. Elle fixera les nouvelles dates ; vous pourrez les confirmer.`
                    : `${liste(siennes)} : à reprogrammer à cause de ${horaire(evenement)}. Les nouvelles dates vous seront communiquées.`,
                type_notification: "warning",
                lien: enseignant ? "/demandes-report" : LIEN_ETUDIANT,
            });
        }
        return parPersonne.size;
    } catch (error) {
        console.error("Avis des séances à reprogrammer impossible :", error.message);
        return 0;
    }
};
