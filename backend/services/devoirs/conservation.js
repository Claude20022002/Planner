/**
 * Ordre d'effacement des fichiers de devoirs (COU-02, lot c, Q18 et Q19).
 * Sans base ni MinIO : la purge et l'anonymisation lui passent leurs actions.
 * L'objet part avant la ligne. Si l'objet ne part pas, la ligne reste.
 */

/** Années civiles après la date limite avant de purger les fichiers. */
export const ANNEES_CONSERVATION = 2;

/** Vrai dès l'anniversaire calendaire des deux ans. Une date illisible ne purge rien. */
export const conservationEchue = (dateLimite, maintenant = new Date()) => {
    const limite = new Date(dateLimite);
    if (Number.isNaN(limite.getTime())) return false;
    const echeance = new Date(limite.getTime());
    echeance.setFullYear(echeance.getFullYear() + ANNEES_CONSERVATION);
    return maintenant.getTime() >= echeance.getTime();
};

/** Retire l'objet, puis la ligne. Lève si l'objet reste : la ligne n'est pas touchée. */
export const effacerUneLigne = async (ligne, { supprimerObjet, effacerLigne }) => {
    if (ligne.cle_objet) await supprimerObjet(ligne.cle_objet);
    await effacerLigne(ligne);
};

/**
 * Purge d'un lot. Une panne laisse la ligne et passe à la suivante.
 * @returns {Promise<number>} lignes retirées
 */
export const purgerLignes = async (lignes, actions) => {
    let retirees = 0;
    for (const ligne of lignes) {
        try {
            await effacerUneLigne(ligne, actions);
            retirees += 1;
        } catch {
            // La ligne reste : le passage suivant réessaie.
        }
    }
    return retirees;
};
