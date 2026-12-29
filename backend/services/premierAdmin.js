import { QueryTypes } from "sequelize";
import { contexteCourant } from "../contexte/etablissement.js";
import { AuthSession, JournalSecurite, MfaCodeSecours, MfaDefi, PasswordResetToken, Users } from "../models/index.js";
import { enTransaction, requete } from "../models/acces.js";
import { configurationCourriel } from "../utils/configurationCourriel.js";
import { collisionCleConnexion, compteParCle, creerLienInvitation, empreinteInutilisable, envoyerInvitation, verifierIdentifiant } from "./comptes.js";
import { journaliser } from "./journalSecurite.js";
import { cleAEnregistrer } from "../utils/cleConnexion.js";

/**
 * Premier administrateur d'une base neuve (EXP-06 ; plan docs/conception/plateforme/pla-premier-admin.md).
 * Appelé par la commande d'exploitation (outils/premier-admin.js), plus tard par PLA-05 dans le
 * contexte de l'école neuve. Le compte naît sans mot de passe connu ; la personne choisit le sien
 * par un lien à usage unique de 24 h, puis configure la double authentification à sa connexion.
 * Refus dès qu'un administrateur existe, même désactivé : ce n'est pas un moyen d'en ajouter.
 * Le lien n'est jamais journalisé : il n'est rendu qu'à l'appelant.
 */

export const DUREE_LIEN_MS = 24 * 3600 * 1000;
export const DELAI_REPRISE_MS = 7 * 24 * 3600 * 1000;
const ATTENTE_VERROU_S = 10;
const ORIGINE = { ip: null, user_agent: "commande premier-admin" };
const ADRESSE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Codes de sortie de la commande : 1 refus ordinaire, 2 un administrateur existe déjà. */
export const SORTIE = { REFUS: 1, ADMIN_EXISTE: 2 };

export class RefusPremierAdmin extends Error {
    constructor(message, code = SORTIE.REFUS) {
        super(message);
        this.name = "RefusPremierAdmin";
        this.code = code;
    }
}

/** En production : une adresse publique pour le lien, et la double authentification obligatoire. */
export const verifierInstallation = (env = process.env) => {
    if (env.NODE_ENV !== "production") return;
    if (!String(env.FRONTEND_URL ?? "").trim()) {
        throw new RefusPremierAdmin("FRONTEND_URL manque : le lien pointerait vers une adresse de développement. Réglez-la dans .env.docker, redémarrez le serveur, puis relancez");
    }
    if (env.MFA_ADMINS_OBLIGATOIRE === "false") {
        throw new RefusPremierAdmin("MFA_ADMINS_OBLIGATOIRE=false : le premier administrateur d'une école doit avoir la double authentification. Retirez cette ligne de .env.docker, redémarrez le serveur, puis relancez");
    }
};

/** Hors production, ce qui mérite d'être dit sans refuser. */
export const avertissements = (env = process.env) =>
    env.NODE_ENV !== "production" && env.MFA_ADMINS_OBLIGATOIRE === "false"
        ? ["Double authentification des administrateurs éteinte (MFA_ADMINS_OBLIGATOIRE=false) : en production, la commande refuserait"]
        : [];

// Le verrou appartient à une connexion : une transaction le garde, le travail passe par une autre
// (sa lecture part donc d'un instantané pris après le verrou). Nommé par base : deux écoles ne se
// bloquent pas entre elles (64 caractères au plus).
const sousVerrou = (travail) =>
    enTransaction(async (porteur) => {
        const nom = `${contexteCourant().sequelize.getDatabaseName()}:premier-admin`.slice(0, 64);
        const [{ obtenu }] = await requete("SELECT GET_LOCK(?, ?) AS obtenu", { replacements: [nom, ATTENTE_VERROU_S], type: QueryTypes.SELECT, transaction: porteur });
        if (Number(obtenu) !== 1) throw new RefusPremierAdmin("Une autre commande du premier administrateur est en cours : attendez qu'elle finisse, puis relancez");
        try {
            return await travail();
        } finally {
            await requete("SELECT RELEASE_LOCK(?)", { replacements: [nom], type: QueryTypes.SELECT, transaction: porteur });
        }
    });

const schemaPresent = async () => {
    try {
        await Users.count();
    } catch {
        throw new RefusPremierAdmin("La base n'a pas encore son schéma : démarrez le serveur une fois (il applique les migrations), puis relancez");
    }
};

const trouverCompte = async (cle) => {
    if (!cleAEnregistrer(cle)) throw new RefusPremierAdmin("Identifiant ou adresse du compte requis");
    return compteParCle(String(cle));
};

// Lien, échéance (lue sur le jeton), et envoi par courriel seulement si le SMTP est prêt : sans lui,
// sendEmail écrirait le corps, donc le lien, dans le journal du processus
const conclure = async (user, lien, { envoyer, env }) => {
    const jeton = await PasswordResetToken.findOne({ where: { id_user: user.id_user, used: false }, order: [["expires_at", "DESC"]] });
    const smtpPret = configurationCourriel(env).etat === "pret";
    const envoyee = envoyer && smtpPret ? await envoyerInvitation(user, lien, { duree: "24 heures" }) : null;
    return { user, lien, expire_le: jeton.expires_at, envoyee, smtp_pret: smtpPret };
};

/**
 * Crée le premier administrateur. Rend { user, lien, expire_le, envoyee, smtp_pret } ou lève
 * RefusPremierAdmin (rien n'est écrit).
 */
export const creerPremierAdmin = async (donnees = {}, { envoyer = false, env = process.env } = {}) => {
    verifierInstallation(env);
    const email = cleAEnregistrer(donnees.email) ?? "";
    const prenom = String(donnees.prenom ?? "").trim();
    const nom = String(donnees.nom ?? "").trim();
    const saisi = cleAEnregistrer(donnees.identifiant);
    if (saisi === null) throw new RefusPremierAdmin("Identifiant invalide (--identifiant)");
    const identifiant = saisi || email;
    const telephone = String(donnees.telephone ?? "").trim() || null;
    if (!ADRESSE.test(email)) throw new RefusPremierAdmin("Adresse électronique absente ou mal formée (--email) : elle sert à récupérer le compte");
    if (!prenom || !nom) throw new RefusPremierAdmin("Prénom et nom requis (--prenom, --nom)");
    const format = verifierIdentifiant(identifiant);
    if (format) throw new RefusPremierAdmin(format);
    await schemaPresent();

    const { user, lien } = await sousVerrou(() =>
        enTransaction(async (transaction) => {
            if ((await Users.count({ where: { role: "admin" }, transaction })) > 0) {
                throw new RefusPremierAdmin("Un administrateur existe déjà : la commande ne sert qu'au premier. Les autres comptes se créent depuis la page Utilisateurs", SORTIE.ADMIN_EXISTE);
            }
            if ((await Users.findOne({ where: { identifiant }, transaction })) || (await Users.findOne({ where: { email }, transaction }))) {
                throw new RefusPremierAdmin("Un compte utilise déjà cet identifiant ou cette adresse");
            }
            const collision = await collisionCleConnexion({ identifiant, email });
            if (collision) throw new RefusPremierAdmin(collision.error);
            const compte = await Users.create(
                { nom, prenom, identifiant, email, telephone, role: "admin", actif: true, password_hash: await empreinteInutilisable(), must_change_password: true },
                { transaction }
            );
            const lienInvitation = await creerLienInvitation(compte, transaction, { dureeMs: DUREE_LIEN_MS });
            await journaliser(ORIGINE, { evenement: "compte_cree", user: compte, details: { role: "admin", origine: "commande", premier_admin: true } }, { transaction });
            return { user: compte, lien: lienInvitation };
        })
    );
    return conclure(user, lien, { envoyer, env });
};

/** Nouveau lien de 24 h pour un administrateur qui n'a pas encore choisi son mot de passe. */
export const renouvelerLien = async (cle, { envoyer = false, env = process.env } = {}) => {
    verifierInstallation(env);
    await schemaPresent();
    const user = await trouverCompte(cle);
    if (!user || user.role !== "admin") throw new RefusPremierAdmin("Aucun administrateur avec cet identifiant ou cette adresse");
    if (!user.must_change_password) {
        throw new RefusPremierAdmin("Ce compte a déjà choisi son mot de passe : la personne passe par « mot de passe oublié », ou voyez --reprendre");
    }
    const lien = await enTransaction(async (transaction) => {
        const nouveau = await creerLienInvitation(user, transaction, { dureeMs: DUREE_LIEN_MS });
        await journaliser(ORIGINE, { evenement: "invitation_renouvelee", user }, { transaction });
        return nouveau;
    });
    return conclure(user, lien, { envoyer, env });
};

const enObjet = (details) => (typeof details === "string" ? JSON.parse(details) : details) ?? {};

/**
 * Lien utilisé par un autre (interception) : le compte revient à son état de naissance (mot de
 * passe inutilisable, double authentification retirée, sessions fermées) et reçoit un nouveau
 * lien. Seulement pour le seul administrateur, créé par la commande depuis moins de 7 jours.
 */
export const reprendre = async (cle, { envoyer = false, env = process.env, maintenant = new Date() } = {}) => {
    verifierInstallation(env);
    await schemaPresent();
    const user = await trouverCompte(cle);
    if (!user || user.role !== "admin") throw new RefusPremierAdmin("Aucun administrateur avec cet identifiant ou cette adresse");
    const naissance = await JournalSecurite.findOne({ where: { id_user: user.id_user, evenement: "compte_cree" }, order: [["createdAt", "ASC"]] });
    const parLaCommande = naissance && enObjet(naissance.details).origine === "commande";
    if (!parLaCommande || maintenant - new Date(naissance.createdAt) > DELAI_REPRISE_MS) {
        throw new RefusPremierAdmin("Reprise refusée : elle ne vaut que pour un administrateur créé par la commande depuis moins de 7 jours");
    }

    const lien = await sousVerrou(() =>
        enTransaction(async (transaction) => {
            // Compté dans la transaction, juste avant l'écriture : un second administrateur apparu entre-temps bloque la reprise
            if ((await Users.count({ where: { role: "admin" }, transaction })) !== 1) {
                throw new RefusPremierAdmin("Un autre administrateur existe : c'est à lui de réinitialiser ce compte depuis la page Utilisateurs");
            }
            const empreinte = await empreinteInutilisable();
            await Users.update(
                { password_hash: empreinte, must_change_password: true, mfa_secret: null, mfa_active: false, mfa_dernier_pas: null },
                { where: { id_user: user.id_user }, transaction }
            );
            await MfaCodeSecours.destroy({ where: { id_user: user.id_user }, transaction });
            await MfaDefi.destroy({ where: { id_user: user.id_user }, transaction });
            await AuthSession.update({ revoked_at: new Date(), revoked_reason: "premier_admin_repris" }, { where: { id_user: user.id_user, revoked_at: null }, transaction });
            const nouveau = await creerLienInvitation(user, transaction, { dureeMs: DUREE_LIEN_MS });
            await journaliser(ORIGINE, { evenement: "premier_admin_repris", user }, { transaction });
            return nouveau;
        })
    );
    return conclure(user, lien, { envoyer, env });
};
