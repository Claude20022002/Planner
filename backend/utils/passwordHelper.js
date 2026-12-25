import crypto from "crypto";
import bcrypt from "bcryptjs";

/**
 * Mots de passe : empreinte bcrypt et politique de choix (NIST SP 800-63B, OWASP ASVS V2.1).
 * Pas de règle de composition (majuscule, chiffre, caractère spécial) : la longueur compte, une
 * phrase de passe convient. Refusés : trop courts, trop longs pour bcrypt, trop courants, liés
 * au compte (nom, prénom, email) ou divulgués dans une fuite connue (Have I Been Pwned).
 */

export const LONGUEUR_MIN = 12;
export const LONGUEUR_MAX = 64;
// bcrypt ignore tout ce qui dépasse 72 octets : deux mots de passe différents au-delà seraient égaux
const OCTETS_MAX = 72;

/**
 * Coût bcrypt : 12 par défaut (OWASP : 10 au moins). BCRYPT_COST permet de l'abaisser pour les
 * tests ; jamais sous 10 en production.
 */
export const coutBcrypt = () => {
    const cout = Number(process.env.BCRYPT_COST) || 12;
    return process.env.NODE_ENV === "production" ? Math.max(10, cout) : Math.max(4, cout);
};

export const hashPassword = (password, saltRounds = coutBcrypt()) => bcrypt.hash(password, saltRounds);

export const comparePassword = (password, hashedPassword) => bcrypt.compare(password, hashedPassword);

/** Empreinte calculée avec un coût inférieur au coût actuel : à recalculer (à la connexion). */
export const empreinteARenouveler = (hashedPassword) => {
    try {
        return bcrypt.getRounds(hashedPassword) < coutBcrypt();
    } catch {
        return false;
    }
};

// Mots de passe parmi les plus essayés (complétés par la vérification des fuites, et par le
// nom de l'établissement, des comptes et de l'année, contrôlés à part)
const COURANTS = new Set([
    "123456789012", "azertyuiop12", "motdepasse123", "motdepasse1234", "password1234", "password12345",
    "qwertyuiop12", "azertyuiopqs", "abcdefghijkl", "aaaaaaaaaaaa", "000000000000", "111111111111",
    "iloveyou1234", "bienvenue123", "bienvenue1234", "welcome12345", "changeme1234", "soleil123456",
    "marocmaroc12", "casablanca12", "casablanca123", "administrateur", "admin1234567", "etudiant1234",
    "enseignant12", "professeur12",
]);

const sansAccents = (texte) => String(texte ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Refus locaux dans l'ordre de validation. `user` est le compte, s'il est connu. */
const refusLocaux = (password, user) => {
    if (typeof password !== "string" || password.length < LONGUEUR_MIN) {
        return [{
            code: "MOT_DE_PASSE_TROP_COURT",
            message: `Le mot de passe doit contenir au moins ${LONGUEUR_MIN} caractères (une phrase de passe convient)`,
        }];
    }
    const refus = [];
    if (password.length > LONGUEUR_MAX || Buffer.byteLength(password, "utf8") > OCTETS_MAX) {
        refus.push({ code: "MOT_DE_PASSE_TROP_LONG", message: `Le mot de passe doit contenir au plus ${LONGUEUR_MAX} caractères` });
    }
    const normalise = sansAccents(password);
    if (COURANTS.has(normalise) || /^(.)\1+$/.test(password) || normalise.includes("hestim")) {
        refus.push({ code: "MOT_DE_PASSE_COURANT", message: "Ce mot de passe est trop courant : choisissez-en un moins prévisible" });
    }
    const personnels = [user?.nom, user?.prenom, user?.identifiant, String(user?.email ?? "").split("@")[0]].map(sansAccents).filter((m) => m.length >= 4);
    if (personnels.some((mot) => normalise.includes(mot))) {
        refus.push({ code: "MOT_DE_PASSE_PERSONNEL", message: "Le mot de passe ne doit contenir ni votre nom, ni votre prénom, ni votre identifiant" });
    }
    return refus;
};

/** Phrases des refus locaux, sans vérification réseau. */
export const reglesMotDePasse = (password, user = null) => refusLocaux(password, user).map(({ message }) => message);

/**
 * Le mot de passe figure-t-il dans une fuite connue ? Have I Been Pwned, par k-anonymat : seuls
 * les 5 premiers caractères de son empreinte SHA-1 sont envoyés. Service injoignable : null (on
 * n'empêche pas de changer de mot de passe pour autant). MOTS_DE_PASSE_FUITES=false désactive.
 */
export const estDivulgue = async (password, { fetchImpl = globalThis.fetch, delaiMs = 2500 } = {}) => {
    if (process.env.MOTS_DE_PASSE_FUITES === "false" || !fetchImpl) return null;
    const empreinte = crypto.createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
    const [prefixe, suffixe] = [empreinte.slice(0, 5), empreinte.slice(5)];
    try {
        const reponse = await fetchImpl(`https://api.pwnedpasswords.com/range/${prefixe}`, {
            headers: { "Add-Padding": "true", "User-Agent": "Planner" },
            signal: AbortSignal.timeout(delaiMs),
        });
        if (!reponse.ok) return null;
        return (await reponse.text()).split("\n").some((ligne) => {
            const [s, nombre] = ligne.trim().split(":");
            return s === suffixe && Number(nombre) > 0;
        });
    } catch {
        return null;
    }
};

/** Vérification complète : `code` identifie le premier refus et `errors` garde toutes les phrases. */
export const verifierMotDePasse = async (password, { user = null, fetchImpl } = {}) => {
    const refus = refusLocaux(password, user);
    if (!refus.length && (await estDivulgue(password, { fetchImpl }))) {
        refus.push({
            code: "MOT_DE_PASSE_DIVULGUE",
            message: "Ce mot de passe figure dans une fuite de données connue : choisissez-en un autre",
        });
    }
    if (!refus.length) return { valid: true, errors: [] };
    return { valid: false, errors: refus.map(({ message }) => message), code: refus[0].code };
};
