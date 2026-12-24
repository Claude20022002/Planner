// Définit les bornes des échanges HTTP avec le solveur et vérifie les messages du contrat.
const ENVOI_MAX = 8 * 1024 * 1024;
const REPONSE_MAX = 2 * 1024 * 1024;

// Cardinalités du contrat Java, dans ProblemeRecu.
const CARDINALITES = { lecons: 5000, creneaux: 500, salles: 2000, voeux: 200_000, contraintesDeclarees: 2000 };
const REQUIS = new Set(["lecons", "creneaux", "salles"]);
const STATUTS = new Set(["SOLVING_SCHEDULED", "SOLVING_ACTIVE", "NOT_SOLVING", "ECHEC"]);
const LISTES_ETAT = ["violations", "leconsEnConflit", "depassements", "diagnosticsPlacements", "preuvesCalcul", "preuvesHeritees"];

/** Refus du solveur que Planner peut transmettre au suivi de génération. */
export class SolveurIndisponible extends Error {
    constructor(message, code = "SOLVEUR_INDISPONIBLE") {
        super(message);
        this.status = 503;
        this.code = code;
    }
}

const erreurContrat = (code, message) => {
    console.error(`[solveur] ${code}`);
    return new SolveurIndisponible(message, code);
};

const problemeHorsBudget = () => erreurContrat("SOLVEUR_PROBLEME_HORS_BUDGET", "La génération dépasse la taille autorisée. Réduisez le nombre de filières sélectionnées.");
const problemeInvalide = () => erreurContrat("SOLVEUR_PROBLEME_INVALIDE", "Le problème de génération est incomplet ou invalide.");
const reponseHorsBudget = () => erreurContrat("SOLVEUR_REPONSE_HORS_BUDGET", "Le résultat du solveur dépasse la taille autorisée.");
/** Produit le refus commun aux réponses illisibles ou non conformes. */
export const reponseInvalide = () => erreurContrat("SOLVEUR_REPONSE_INVALIDE", "Le solveur a renvoyé une réponse invalide.");

/** Sérialise un problème qui respecte les cardinalités et le budget d'envoi. */
export const serialiserProbleme = (probleme) => {
    for (const [nom, limite] of Object.entries(CARDINALITES)) {
        const liste = probleme?.[nom];
        if (liste == null && !REQUIS.has(nom)) continue;
        if (!Array.isArray(liste)) throw problemeInvalide();
        if (liste.length > limite) throw problemeHorsBudget();
    }
    const json = JSON.stringify(probleme);
    if (Buffer.byteLength(json) > ENVOI_MAX) throw problemeHorsBudget();
    return json;
};

/** Ferme un corps de réponse sans attendre de le lire. */
export const annulerReponse = (reponse) => {
    reponse.body?.cancel().catch(() => {});
};

/** Décode un corps JSON en bornant les octets lus. */
export const lireReponseSolveur = async (reponse) => {
    const encodage = reponse.headers.get("content-encoding");
    const longueur = Number(reponse.headers.get("content-length"));
    if ((!encodage || encodage === "identity") && longueur > REPONSE_MAX) {
        annulerReponse(reponse);
        throw reponseHorsBudget();
    }
    if (!reponse.body) throw reponseInvalide();

    const lecteur = reponse.body.getReader();
    const contenu = Buffer.allocUnsafe(REPONSE_MAX);
    let taille = 0;
    try {
        for (;;) {
            const { done, value } = await lecteur.read();
            if (done) break;
            if (taille + value.byteLength > REPONSE_MAX) {
                void lecteur.cancel().catch(() => {});
                throw reponseHorsBudget();
            }
            contenu.set(value, taille);
            taille += value.byteLength;
        }
        return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(contenu.subarray(0, taille)));
    } catch (erreur) {
        if (erreur instanceof SolveurIndisponible) throw erreur;
        throw reponseInvalide();
    } finally {
        lecteur.releaseLock();
    }
};

/** Vérifie qu'un identifiant reçu respecte le format du solveur. */
export const identifiantValide = (id) => typeof id === "string" && /^[\w-]+$/.test(id);
// Une leçon pas encore placée a un créneau et une salle nuls, ou absents (le solveur omet les nuls).
const idNumerique = (id) => id == null || Number.isSafeInteger(id);
const placementValide = (placement) => typeof placement?.id === "string" && placement.id.length > 0
    && idNumerique(placement.creneauId) && idNumerique(placement.salleId);

/** Vérifie le calcul créé et la durée confirmée avant le suivi. */
export const lancementValide = (corps) => {
    const duree = corps?.dureeSecondes;
    return identifiantValide(corps?.id) && Number.isInteger(duree) && duree >= 5 && duree <= 600;
};

/** Vérifie les champs utilisés pour suivre le calcul et placer les leçons. */
export const verifierEtat = (corps, id) => {
    if (corps?.id !== String(id) || !STATUTS.has(corps.statut) || !Number.isSafeInteger(corps.secondes) || corps.secondes < 0) {
        throw reponseInvalide();
    }
    if (!Array.isArray(corps.lecons) || corps.lecons.length > CARDINALITES.lecons || !corps.lecons.every(placementValide)
        || LISTES_ETAT.some((nom) => corps[nom] != null && !Array.isArray(corps[nom]))) {
        throw reponseInvalide();
    }
    if ((corps.statut === "NOT_SOLVING" || corps.score != null) && (typeof corps.score !== "string" || !corps.score.trim())) {
        throw reponseInvalide();
    }
    return corps;
};

/** Vérifie que le solveur a accepté l'arrêt du calcul demandé. */
export const verifierArret = (corps, id) => {
    if (corps?.id !== String(id) || corps.statut !== "ARRET_DEMANDE") throw reponseInvalide();
    return corps;
};
