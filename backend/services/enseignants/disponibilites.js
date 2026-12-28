// Rôle : contrôler et écrire les déclarations de disponibilité : règles communes aux routes, et lot de plusieurs créneaux écrit en entier ou pas du tout (MOB-23).
import { PREFERENCES_CRENEAU } from "../../config/referentiel.js";
import { enTransaction } from "../../models/acces.js";
import { Creneau, Disponibilite, Users } from "../../models/index.js";
import { isValidDateISO, pick } from "../../utils/validationHelper.js";
import { A_CREER, CONTRAIRE, comparerDeclaration, DEJA } from "../../../shared/disponibilites.js";

export const CRENEAUX_MAX = 100;
const ID_MAX = 2147483647;
const OCTETS_TEXTE = 65535; // colonne TEXT

export const datesInvalides = "Choisissez une date de fin égale ou postérieure à la date de début.";

// Champs modifiables d'une déclaration ; l'enseignant concerné vient de la session pour un enseignant
const DISPONIBILITE_FIELDS = ["disponible", "raison_indisponibilite", "preference", "date_debut", "date_fin", "id_creneau", "id_user_enseignant"];

export const preparerDisponibilite = (user, corps) => {
    const data = pick(corps, DISPONIBILITE_FIELDS);
    // Un enseignant ne déclare que pour lui-même ; l'administration peut déclarer pour n'importe qui
    if (user.role !== "admin") data.id_user_enseignant = user.id_user;
    return data;
};

// Comparer les dates civiles au format AAAA-MM-JJ normalisé par le modèle.
export const datesDansLOrdre = ({ date_debut, date_fin }) =>
    isValidDateISO(date_debut) && isValidDateISO(date_fin) && date_debut <= date_fin;

const estIdentifiant = (valeur) => Number.isInteger(valeur) && valeur >= 1 && valeur <= ID_MAX;
// Le lot écrit sans passer par la normalisation du modèle : le 31 février est refusé ici.
const estJourReel = (valeur) => typeof valeur === "string" && isValidDateISO(valeur) && new Date(valeur).toISOString().slice(0, 10) === valeur;

/** Contrôle le corps du lot. Rend { refus } (une phrase) ou { idsCreneaux, commun }. */
const lireLot = (user, corps) => {
    const refuser = (refus) => ({ refus });
    if (!corps || typeof corps !== "object") return refuser("Envoyez les créneaux à déclarer.");
    const ids = corps.id_creneaux;
    if (!Array.isArray(ids) || !ids.length) return refuser("Choisissez au moins un créneau.");
    if (ids.length > CRENEAUX_MAX) return refuser(`Envoyez ${CRENEAUX_MAX} créneaux au plus.`);
    if (!ids.every(estIdentifiant)) return refuser("Un créneau est invalide.");
    if (new Set(ids).size !== ids.length) return refuser("Un créneau est choisi deux fois.");
    const { id_user_enseignant, disponible, preference, raison_indisponibilite, date_debut, date_fin } = preparerDisponibilite(user, corps);
    if (!estIdentifiant(id_user_enseignant)) return refuser("Choisissez un enseignant.");
    if (!estJourReel(date_debut) || !estJourReel(date_fin) || date_debut > date_fin) return refuser(datesInvalides);
    if (typeof disponible !== "boolean") return refuser("Dites si vous êtes disponible ou indisponible.");
    if (preference != null && !PREFERENCES_CRENEAU.includes(preference)) return refuser("Ce vœu n'existe pas.");
    if (raison_indisponibilite != null && (typeof raison_indisponibilite !== "string" || Buffer.byteLength(raison_indisponibilite) > OCTETS_TEXTE)) {
        return refuser("La raison est invalide.");
    }
    return {
        idsCreneaux: ids,
        commun: {
            id_user_enseignant, date_debut, date_fin, disponible,
            // Le vœu ne vaut que pour « disponible », la raison que pour « indisponible »
            preference: disponible ? preference ?? "neutre" : "neutre",
            raison_indisponibilite: disponible ? null : raison_indisponibilite?.trim() || null,
        },
    };
};

/**
 * Déclare plusieurs créneaux d'un coup, en entier ou pas du tout. Un créneau déjà déclaré, ou qui
 * dit le contraire, n'est ni recréé ni modifié : il est compté dans la réponse.
 * @returns {{ statut: number, corps: object }}
 */
export const declarerLot = async (user, corpsRecu) => {
    const { refus, idsCreneaux, commun } = lireLot(user, corpsRecu);
    if (refus) return { statut: 400, corps: { message: refus } };
    const idUser = commun.id_user_enseignant;
    return enTransaction(async (transaction) => {
        // Le compte d'abord : ce verrou tient même sans aucune déclaration, et deux envois se suivent.
        const compte = await Users.findByPk(idUser, { attributes: ["id_user"], transaction, lock: transaction.LOCK.UPDATE });
        if (!compte) return { statut: 400, corps: { message: "Cet enseignant n'existe pas." } };
        const connus = await Creneau.count({ where: { id_creneau: idsCreneaux }, transaction });
        if (connus !== idsCreneaux.length) return { statut: 400, corps: { message: "Un créneau n'existe plus. Rechargez la page." } };

        const existantes = await Disponibilite.findAll({ where: { id_user_enseignant: idUser, id_creneau: idsCreneaux }, transaction });
        const ranges = { [A_CREER]: [], [DEJA]: [], [CONTRAIRE]: [] };
        for (const id of idsCreneaux) {
            const { resultat } = comparerDeclaration(commun, existantes.filter((e) => e.id_creneau === id));
            ranges[resultat].push(id);
        }
        const aCreer = ranges[A_CREER].map((id_creneau) => ({ ...commun, id_creneau }));
        if (aCreer.length) await Disponibilite.bulkCreate(aCreer, { transaction, validate: true });
        return {
            statut: aCreer.length ? 201 : 200,
            corps: { creees: aCreer.length, deja: ranges[DEJA].length, contraires: ranges[CONTRAIRE] },
        };
    });
};
