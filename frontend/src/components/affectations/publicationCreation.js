/** Lit l'issue de publication d'une séance créée et construit l'adresse du mois. */

/** `echec` demande l'alerte ; `faite`, `sans_objet` et un champ absent ne la demandent pas. */
export const demandeAlerteEchec = (publication) => publication === 'echec';

/** `mois` = 7 premiers caractères de `date_seance` ; `groupe` seulement si la séance en a un. */
export const adresseMois = (dateSeance, idGroupe) => {
    const params = new URLSearchParams();
    params.set('mois', String(dateSeance ?? '').slice(0, 7));
    if (idGroupe !== null && idGroupe !== undefined && idGroupe !== '') {
        params.set('groupe', String(idGroupe));
    }
    return `/emploi-du-temps/mensuel?${params.toString()}`;
};
