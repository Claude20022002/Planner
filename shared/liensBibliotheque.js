// Contrat partagé des champs de liens enregistrés par une école.
export const PUBLICS_LIENS = ["tous", "etudiants", "enseignants"];
export const BORNES_LIENS = { titre: 200, adresse: 2048, description: 2000 };

/** Normalise une adresse HTTPS et refuse les identifiants, les contrôles et les URL ambiguës. */
export const normaliserAdresseLien = (valeur) => {
    if (typeof valeur !== "string" || valeur.length > BORNES_LIENS.adresse || /[\p{Cc}\\]/u.test(valeur)) return null;
    const texte = valeur.trim();
    const autorite = /^https:\/\/([^/?#]+)/i.exec(texte)?.[1];
    if (!autorite || autorite.includes("@") || /\s/.test(texte)) return null;
    try {
        const adresse = new URL(texte);
        return adresse.protocol === "https:" && adresse.hostname && !adresse.username && !adresse.password && adresse.href.length <= BORNES_LIENS.adresse
            ? adresse.href
            : null;
    } catch {
        return null;
    }
};
