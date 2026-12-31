/**
 * Ce que le tuteur lit et peut écrire par son lien (STA-02), sans base ni compte.
 * Il lit une date, une demi-journée et « présent » ou « absent ». Il déclare la semaine en cours
 * jusqu'à aujourd'hui, et corrige ses propres déclarations : l'école a le dernier mot.
 */
import { ErreurMetier } from "../planning/enseignements.js";
import { semaineDe, tauxPresenceStage } from "../../../shared/presenceStage.js";

const enDate = (valeur) => String(valeur).slice(0, 10);

/** Liste fermée de champs : tout ajout à la table reste hors de la page du tuteur. */
export const presencePourTuteur = (presence) => ({
    date: enDate(presence.date),
    demi_journee: presence.demi_journee,
    statut: presence.statut === "present" ? "present" : "absent",
});

/** Le taux suit ce que la page montre ; celui de l'école compte une absence justifiée comme une présence. */
export const semainePourTuteur = (presences) => {
    const lignes = presences.map(presencePourTuteur);
    return { presences: lignes, taux: tauxPresenceStage({ presences: lignes }) };
};

/** La semaine en cours, du lundi au dimanche, pour un jour de l'école (AAAA-MM-JJ) ; lue à midi, elle ne dépend pas du fuseau. */
export const semaineEnCours = (jour) => semaineDe(new Date(`${jour}T12:00:00Z`));

/** Le tuteur déclare la semaine en cours ; plus ancien, c'est au référent ou à l'administration de corriger. */
export const refuserSemainePassee = (date, jour) => {
    if (date < semaineEnCours(jour).debut) throw new ErreurMetier("Ce lien sert à déclarer la semaine en cours", 400, "PRESENCE_HORS_SEMAINE");
};

/** Une demi-journée à venir ne se constate pas. */
export const refuserAVenir = (date, jour) => {
    if (date > jour) throw new ErreurMetier("Une demi-journée à venir ne se déclare pas", 400, "PRESENCE_A_VENIR");
};

/** Une demi-journée notée par le référent ou l'administration ne se remplace pas par le lien. */
export const refuserNoteeParEcole = (presence) => {
    if (presence.source !== "tuteur") throw new ErreurMetier("Cette demi-journée est déjà notée par l'école", 409, "PRESENCE_NOTEE_PAR_ECOLE");
};
