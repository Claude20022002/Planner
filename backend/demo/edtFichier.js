// Rôle : lecture et contrôle d'un fichier d'emploi du temps de démonstration (démo mobile du 9 déc.) ; sans base, donc testé seul.

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const STATUTS = ["planifie", "reporte", "a_reprogrammer", "annule"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Jour de la semaine d'une date « AAAA-MM-JJ », au sens du calendrier (sans fuseau) */
export const jourDe = (date) => {
    const [a, m, j] = date.split("-").map(Number);
    return JOURS[new Date(Date.UTC(a, m - 1, j)).getUTCDay()];
};

/** Durée en minutes entre deux heures « HH:MM » */
export const dureeMinutes = (debut, fin) => {
    const [hd, md] = debut.split(":").map(Number);
    const [hf, mf] = fin.split(":").map(Number);
    return hf * 60 + mf - (hd * 60 + md);
};

/** Code court et stable d'un cours, tiré de son nom : « Bases de données NoSQL » → « DEMO-BDDN » */
export const codeCours = (nom) => {
    const initiales = String(nom)
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .split(/[^A-Za-z0-9]+/)
        .filter((mot) => mot.length > 2 || /\d/.test(mot))
        .map((mot) => mot[0].toUpperCase())
        .join("");
    return `DEMO-${initiales.slice(0, 10) || "COURS"}`;
};

/**
 * Contrôle le fichier avant toute écriture : la liste des erreurs, vide s'il est bon.
 * Attendu : { groupe, campus, seances: [{ date, debut, fin, cours, type, enseignant, salle?, distanciel? }], evenements?: [{ titre, date, type? }] }
 */
export const erreursFichier = (donnees) => {
    const erreurs = [];
    if (!donnees || typeof donnees !== "object") return ["le fichier n'est pas un objet JSON"];
    if (!donnees.groupe) erreurs.push("« groupe » manque (nom du groupe existant, par exemple la promotion)");
    if (!Array.isArray(donnees.seances) || donnees.seances.length === 0) erreurs.push("« seances » est vide");
    (donnees.seances ?? []).forEach((s, i) => {
        const ou = `séance ${i + 1}`;
        if (!DATE.test(s?.date ?? "")) erreurs.push(`${ou} : date « AAAA-MM-JJ » attendue`);
        if (!HEURE.test(s?.debut ?? "") || !HEURE.test(s?.fin ?? "")) erreurs.push(`${ou} : heures « HH:MM » attendues`);
        else if (dureeMinutes(s.debut, s.fin) <= 0) erreurs.push(`${ou} : la fin doit suivre le début`);
        if (!s?.cours) erreurs.push(`${ou} : « cours » manque`);
        if (!s?.enseignant) erreurs.push(`${ou} : « enseignant » manque`);
        if (!s?.salle && !s?.distanciel) erreurs.push(`${ou} : une « salle », ou « distanciel » à true`);
        if (DATE.test(s?.date ?? "") && jourDe(s.date) === "dimanche") erreurs.push(`${ou} : un dimanche`);
        if (s?.statut && !STATUTS.includes(s.statut)) erreurs.push(`${ou} : statut parmi ${STATUTS.join(", ")}`);
    });
    (donnees.evenements ?? []).forEach((e, i) => {
        if (!e?.titre || !DATE.test(e?.date ?? "")) erreurs.push(`événement ${i + 1} : « titre » et « date » attendus`);
        if ((e?.debut && !HEURE.test(e.debut)) || (e?.fin && !HEURE.test(e.fin))) erreurs.push(`événement ${i + 1} : heures « HH:MM » attendues`);
    });
    return erreurs;
};

/**
 * Colonnes d'un événement du fichier : { titre, date, type?, debut?, fin?, description?, bloque? }.
 * Une invitation (bloque à false) ne retire pas les cours du jour ; la description suit la convention
 * lue par l'application (Lieu :, Programme :, Inscription :, Date limite :).
 */
export const champsEvenement = (e) => ({
    date_fin: e.date_fin ?? e.date,
    type_evenement: e.type || "autre",
    bloque_affectations: e.bloque !== false,
    description: Array.isArray(e.description) ? e.description.join("\n") : e.description ?? null,
    heure_debut: e.debut ? `${e.debut}:00` : null,
    heure_fin: e.fin ? `${e.fin}:00` : null,
});

/** Première et dernière date des séances, pour remplacer ce qui existait sur cette période */
export const periode = (seances) => {
    const dates = seances.map((s) => s.date).sort();
    return { du: dates[0], au: dates[dates.length - 1] };
};

/**
 * Une alerte par cours reporté ou annulé (deux créneaux du même cours le même jour n'en font qu'une),
 * sur le modèle du courriel de la planification : cours, jour, enseignant, motif.
 */
export const messageReport = (seances) => {
    const vus = new Map();
    for (const s of seances) {
        const cle = `${s.date}|${s.cours}`;
        if (!vus.has(cle)) vus.set(cle, s);
    }
    return [...vus.values()].map((s) => {
        const [, m, j] = s.date.split("-").map(Number);
        const annule = s.statut === "annule";
        const quand = `${jourDe(s.date)} ${j} ${MOIS[m - 1]}, ${s.debut.replace(":", " h ")}`;
        return {
            titre: `${annule ? "Séance annulée" : "Séance reportée"} : ${s.cours}`,
            message: `La séance du ${quand} avec ${s.enseignant} est ${annule ? "annulée" : "reportée à une date ultérieure"}${s.motif ? ` (${s.motif})` : ""}.`,
            // Toucher l'alerte ouvre la semaine de la séance (alertes/liens.js de l'application)
            lien: `/emploi-du-temps?date=${s.date}`,
        };
    });
};
