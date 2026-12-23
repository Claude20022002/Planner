/** Dates d'école, texte brut et identifiants acceptés par COU-04. */
import { FUSEAU_ECOLE } from "../../../config/fuseau.js";
import { ErreurMetier } from "../../planning/enseignements.js";

export const introuvable = () => new ErreurMetier("Ressource introuvable", 404);
export const interdit = () => new ErreurMetier("Cette action est réservée à un autre rôle", 403);
export const invalide = (champ) => new ErreurMetier(`Valeur invalide : ${champ}`, 400);
export const conflit = (message, code) => new ErreurMetier(message, 409, code);

export const jourEcole = (instant) => instant.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE });
export const delaiSignalements = 30 * 86400000;

// L'année inclut le dernier jour scolaire. L'échéance est le premier jour après 90 jours entiers.
export const expirationFil = (fin) => {
    const date = new Date(`${fin}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 91);
    return date.toISOString().slice(0, 10);
};

export const identifiant = (valeur) => {
    if (!/^\d+$/.test(String(valeur)) || Number(valeur) < 1 || Number(valeur) > 2147483647) throw introuvable();
    return Number(valeur);
};

export const referenceDemande = (valeur) => {
    if (typeof valeur !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valeur)) {
        throw invalide("référence de demande");
    }
    return valeur.toLowerCase();
};

export const texteBrut = (valeur, max, champ) => {
    if (typeof valeur !== "string" || /\p{Cc}/u.test(valeur.replace(/[\t\n\r]/g, ""))) throw invalide(champ);
    const texte = valeur.trim();
    if (!texte || Array.from(texte).length > max) throw invalide(champ);
    return texte;
};
