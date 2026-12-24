// Rôle : contrôle du fichier d'annonces de démonstration et type de leurs pièces jointes, sans base, donc testé seul.

// Date d'envoi d'origine (heure de l'école) : l'ordre et la date affichés suivent les courriels
const DATE_HEURE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const TYPES = { ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };

/** Type d'une pièce jointe d'après son extension ; null si l'annonce ne l'accepte pas (Word, archive…) */
export const typeDePiece = (nom) => {
    const m = String(nom ?? "").toLowerCase().match(/\.[a-z0-9]+$/);
    return (m && TYPES[m[0]]) || null;
};

/** Corps d'une annonce : un texte, ou une liste de paragraphes séparés par une ligne vide */
export const corpsDe = (corps) => (Array.isArray(corps) ? corps.map((p) => String(p).trim()).filter(Boolean).join("\n\n") : String(corps ?? "").trim());

/**
 * Contrôle le fichier avant toute écriture : la liste des erreurs, vide s'il est bon.
 * Attendu : { groupe, annonces: [{ titre, corps: texte ou [paragraphes], piece_jointe?: chemin relatif au fichier, date?: "AAAA-MM-JJTHH:MM" }] }
 */
export const erreursAnnonces = (donnees) => {
    if (!donnees || typeof donnees !== "object") return ["le fichier n'est pas un objet JSON"];
    const erreurs = [];
    if (!donnees.groupe) erreurs.push("« groupe » manque (nom du groupe existant, par exemple la promotion)");
    if (!Array.isArray(donnees.annonces) || donnees.annonces.length === 0) erreurs.push("« annonces » est vide");
    (donnees.annonces ?? []).forEach((a, i) => {
        const ou = `annonce ${i + 1}`;
        if (!a?.titre || String(a.titre).length > 200) erreurs.push(`${ou} : « titre » de 200 caractères au plus`);
        if (!corpsDe(a?.corps)) erreurs.push(`${ou} : « corps » manque`);
        if (a?.piece_jointe && !typeDePiece(a.piece_jointe)) erreurs.push(`${ou} : pièce jointe PDF, PNG, JPEG ou WebP seulement`);
        if (a?.date && !DATE_HEURE.test(a.date)) erreurs.push(`${ou} : date « AAAA-MM-JJTHH:MM » attendue`);
    });
    return erreurs;
};
