/** Mesure bornée du poids d'un document StudyLib, sans lire le corps du fichier. */
import { lienDocument } from "./studylib.js";

const TAILLE_MAX = 2_147_483_647;
const BUDGET_MS = 1_000;
const STATUTS_REPLI = [200, 403, 405, 501];

export const tailleValide = (valeur) => {
    const taille = typeof valeur === "string" && valeur && !/[^0-9]/.test(valeur) ? Number(valeur) : valeur;
    return Number.isInteger(taille) && taille > 0 && taille <= TAILLE_MAX ? taille : null;
};

const stockageHttp = (url, options) => fetch(url, options);
let clientStockage = stockageHttp;
export const definirClientStockageSupports = (fn) => { clientStockage = fn ?? stockageHttp; };

export const signalerPoids = (etape, categorie) => console.warn("COU-05 : poids du support", etape, categorie);

const dansBudget = async (mesurer) => {
    const controle = new AbortController();
    const minuteur = setTimeout(() => controle.abort(), BUDGET_MS);
    try {
        const taille = await mesurer(controle.signal);
        controle.signal.throwIfAborted();
        return taille;
    } catch {
        signalerPoids("mesure", controle.signal.aborted ? "delai" : "reseau");
        return null;
    } finally {
        clearTimeout(minuteur);
    }
};

const origineAutorisee = (url) => {
    try {
        const adresse = new URL(url);
        return adresse.protocol === "https:" && !adresse.username && !adresse.password
            && adresse.origin === new URL(process.env.S3_ADRESSE_PUBLIQUE).origin;
    } catch {
        return false;
    }
};

const entetesStockage = async (url, signal, method, plage) => {
    signal.throwIfAborted();
    const { status, headers, body } = await clientStockage(url, {
        method, signal, redirect: "manual", credentials: "omit",
        headers: { "Accept-Encoding": "identity", ...plage },
    });
    void body?.cancel().catch(() => {});
    signal.throwIfAborted();
    return { status, headers };
};

const identite = (headers) => [null, "identity"].includes(headers.get("content-encoding")?.toLowerCase() ?? null);

const mesurerLien = async (url, signal) => {
    if (!origineAutorisee(url)) {
        signalerPoids("stockage", "origine");
        return null;
    }

    const tete = await entetesStockage(url, signal, "HEAD");
    if (tete.status === 200 && identite(tete.headers) && !tete.headers.has("content-range")) {
        const taille = tailleValide(tete.headers.get("content-length"));
        if (taille !== null) return taille;
    }
    if (!STATUTS_REPLI.includes(tete.status)) {
        signalerPoids("head", "statut");
        return null;
    }

    const plage = await entetesStockage(url, signal, "GET", { Range: "bytes=0-0" });
    if (plage.status === 206 && identite(plage.headers)) {
        const longueur = plage.headers.get("content-length");
        const total = /^bytes 0-0\/([0-9]+)$/.exec(plage.headers.get("content-range") ?? "")?.[1];
        if (longueur === null || tailleValide(longueur) === 1) {
            const taille = tailleValide(total);
            if (taille !== null) return taille;
        }
    }
    signalerPoids("plage", plage.status === 206 ? "entetes" : "statut");
    return null;
};

export const mesurerPoidsSupport = (url) => dansBudget((signal) => mesurerLien(url, signal));

export const poidsNouveauSupport = async (document, idUser, relireFiche) => {
    const poids = tailleValide(document.file_size);
    if (poids !== null) return poids;

    return dansBudget(async (signal) => {
        if (relireFiche) {
            try {
                const fiche = await relireFiche(signal);
                const taille = tailleValide(fiche.file_size);
                if (taille !== null) return taille;
            } catch {
                signal.throwIfAborted();
                signalerPoids("fiche", "indisponible");
            }
        }
        signal.throwIfAborted();
        const url = await lienDocument(document.id, idUser, signal);
        return mesurerLien(url, signal);
    });
};
