// Client de Mon stage (STA-05) : fiche, échéances, dépôts, papier, fil. Réutilise l’envoi XHR de VSC-15b.
import { envoyerRenduXHR } from './rendusProjet';
import { ensureCsrfToken, request } from './api';

const BASE = import.meta.env.VITE_API_URL || '/api';
const chemin = (id) => `/conventions-stage/${encodeURIComponent(id)}`;
const REFRESH = new Set(['TOKEN_EXPIRED', 'TOKEN_MISSING', 'TOKEN_INVALID']);

const erreurDe = (reponse, data, defaut) => {
    const erreur = new Error(data?.message || defaut);
    erreur.status = reponse.status;
    erreur.code = data?.code;
    erreur.response = { data };
    return erreur;
};

async function lireJson(reponse) {
    const type = reponse.headers.get('content-type') || '';
    if (type.includes('application/json')) return reponse.json();
    return { message: reponse.status === 413 ? 'Fichier trop lourd pour être envoyé.' : `Erreur ${reponse.status}` };
}

async function telechargerFichier(id, type, dejaRenouvele = false) {
    const reponse = await fetch(`${BASE}${chemin(id)}/remises/${encodeURIComponent(type)}/fichier`, { credentials: 'include' });
    if (reponse.status === 401 && !dejaRenouvele) {
        const data = await reponse.clone().json().catch(() => ({}));
        if (REFRESH.has(data.code)) {
            await request('/auth/refresh', { method: 'POST' });
            return telechargerFichier(id, type, true);
        }
    }
    if (!reponse.ok) throw erreurDe(reponse, await lireJson(reponse), 'Téléchargement');
    return { blob: await reponse.blob(), etag: reponse.headers.get('ETag') };
}

async function envoyerFichier(id, type, fichier, mime, condition, signal, surProgression) {
    const url = `${BASE}${chemin(id)}/remises/${encodeURIComponent(type)}/fichier`;
    const entetes = { 'Content-Type': mime, 'X-Nom-Fichier': encodeURIComponent(fichier.name), ...condition };
    const envoyer = async () => envoyerRenduXHR(url, fichier, entetes, await ensureCsrfToken(), signal, surProgression);
    signal?.throwIfAborted();
    try {
        return await envoyer();
    } catch (erreur) {
        if (signal?.aborted || erreur.status !== 401 || !REFRESH.has(erreur.code)) throw erreur;
        await request('/auth/refresh', { method: 'POST', signal });
        return envoyer();
    }
}

export const monStageAPI = {
    lire: (id, signal) => request(`${chemin(id)}/mon-stage`, { signal }),
    fixerEcheance: (id, type, echeance_le) =>
        request(`${chemin(id)}/remises/${encodeURIComponent(type)}/echeance`, { method: 'PATCH', body: { echeance_le } }),
    attesterPapier: (id, type, remis_le) =>
        request(`${chemin(id)}/remises/${encodeURIComponent(type)}/papier`, { method: 'PUT', body: { remis_le } }),
    messages: (id, { page = 1, limite = 20 } = {}, signal) =>
        request(`${chemin(id)}/messages?${new URLSearchParams({ page, limite })}`, { signal }),
    envoyerMessage: (id, texte, cle_client) =>
        request(`${chemin(id)}/messages`, { method: 'POST', body: { texte, cle_client } }),
    envoyerFichier,
    telecharger: telechargerFichier,
};
