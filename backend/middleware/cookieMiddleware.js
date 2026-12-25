// Rôle : lire l'en-tête Cookie dans req.cookies (objet sans prototype, valeurs décodées si possible).

/** Décode une valeur de cookie ; une valeur mal encodée reste brute. */
const decoder = (valeur) => {
    try {
        return decodeURIComponent(valeur);
    } catch {
        return valeur;
    }
};

/** Remplit req.cookies depuis l'en-tête Cookie, puis passe la main. */
export const parseCookies = (req, _res, next) => {
    req.cookies = Object.create(null);
    const header = req.headers.cookie;
    if (!header) return next();
    for (const item of header.split(";")) {
        const [rawName, ...rawValue] = item.trim().split("=");
        if (!rawName) continue;
        req.cookies[rawName] = decoder(rawValue.join("="));
    }
    return next();
};
