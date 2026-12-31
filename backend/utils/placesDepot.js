// Rôle : places des dépôts de fichiers en cours, une par compte et quelques-unes par école, prises avant la lecture du corps.
import { AsyncResource } from "node:async_hooks";
import { repondreErreur } from "./erreurs.js";

/**
 * Express garde le corps d'un dépôt en mémoire. Un groupe de places borne les corps gardés ensemble :
 *  - un compte n'a qu'un dépôt à la fois : le second est refusé (429), pour lui seul ;
 *  - une école ne prend jamais toutes les places du serveur ;
 *  - sans place libre, la demande attend `attenteMs`, corps non lu, puis reçoit 503.
 * La place est rendue après l'écriture du fichier, ou à la fermeture si la lecture n'a pas abouti.
 */

/** Le débit minimal est une moyenne : 5 Ko/s laisse passer une photo sur un réseau très lent, pas un envoi au goutte-à-goutte. */
export const DELAIS_DEPOT = {
    inactiviteMs: 30_000,
    totalMs: 600_000,
    debitMinimal: { octetsParSeconde: 5_000, graceMs: 60_000 },
    message: "L’envoi du fichier s’est interrompu. Réessayez quand la connexion est stable.",
    code: "DEPOT_TROP_LONG",
};

const ecoleDe = (req) => req.etablissement?.nom ?? "defaut";
/** Un numéro de compte n'est unique que dans son école. */
export const compteDe = (req) => `${ecoleDe(req)}:${req.user?.id_user ?? req.ip}`;

/** Refus d'un second dépôt du même compte. */
export const DEPOT_DEJA_EN_COURS = { message: "Un de vos dépôts est déjà en cours. Attendez qu’il se termine.", code: "DEPOT_DEJA_EN_COURS" };

export const placesDepot = ({ total, parEcole, attenteMs }) => {
    const comptes = new Set();
    const ecoles = new Map();
    let file = [];
    let prises = 0;

    const libre = (ecole) => prises < total && (ecoles.get(ecole) ?? 0) < parEcole;
    const occuper = (ecole) => {
        prises += 1;
        ecoles.set(ecole, (ecoles.get(ecole) ?? 0) + 1);
    };
    const rendre = (ecole) => {
        prises -= 1;
        const reste = ecoles.get(ecole) - 1;
        if (reste) ecoles.set(ecole, reste);
        else ecoles.delete(ecole);
        // Une école pleine ne retient pas les suivantes : la première demande servable passe.
        const suivante = file.find((demande) => libre(demande.ecole));
        suivante?.servir();
    };

    /** Maillon à poser après le contrôle des droits et avant la lecture du corps. */
    const prendre = (req, res, next) => {
        if (res.destroyed) return;
        const compte = compteDe(req);
        const ecole = ecoleDe(req);
        if (comptes.has(compte)) {
            res.set({ "Retry-After": "5", Connection: "close" });
            return repondreErreur(res, 429, DEPOT_DEJA_EN_COURS.message, { code: DEPOT_DEJA_EN_COURS.code });
        }
        comptes.add(compte);
        const debut = performance.now();
        const place = { attenteMs: 0, lue: false, tenue: false, finie: false };
        const finir = () => {
            if (place.finie) return;
            place.finie = true;
            clearTimeout(place.minuterie);
            file = file.filter((demande) => demande !== place);
            comptes.delete(compte);
            if (place.tenue) rendre(ecole);
        };
        // La suite reprend dans le contexte de sa propre requête, donc de sa propre école,
        // même quand c'est la fin d'un autre dépôt qui la réveille.
        const continuer = AsyncResource.bind(() => next());
        Object.assign(place, {
            ecole,
            finir,
            servir: () => {
                clearTimeout(place.minuterie);
                file = file.filter((demande) => demande !== place);
                place.tenue = true;
                place.attenteMs = performance.now() - debut;
                occuper(ecole);
                continuer();
            },
        });
        req.placeDepot = place;
        res.once("close", () => {
            if (!place.lue) finir();
        });
        if (libre(ecole)) return place.servir();
        file.push(place);
        place.minuterie = setTimeout(() => {
            finir();
            res.set({ "Retry-After": "5", Connection: "close" });
            repondreErreur(res, 503, "Beaucoup de fichiers arrivent en ce moment. Réessayez dans une minute.", { code: "DEPOTS_EN_COURS" });
        }, attenteMs);
    };

    /** Enveloppe la route qui écrit le fichier : la place et la mémoire sont rendues quand elle a fini. */
    const traiter = (route) => async (req, res, next) => {
        req.placeDepot.lue = true;
        try {
            return await route(req, res, next);
        } finally {
            req.body = undefined;
            req.placeDepot.finir();
        }
    };

    return { prendre, traiter, enCours: () => prises, enAttente: () => file.length };
};

/** Copies, énoncés, rendus de projet et remises de stage : 20 Mo au plus chacun, soit 120 Mo gardés ensemble. */
export const placesRendus = placesDepot({ total: 6, parEcole: 4, attenteMs: 20_000 });
