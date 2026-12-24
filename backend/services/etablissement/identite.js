// Lit et met à jour l'identité, le logo et les réglages publics de chaque école.
import { detecterType, normaliserType, TYPES_IMAGES, verifierFichier } from "../../utils/fichiers.js";
import { contexteCourant } from "../../contexte/etablissement.js";
import { ConfigurationEtablissement } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { verifierCouleur } from "../../../shared/couleurs.js";
import { codePaysFeries } from "../../utils/feriesCalendrier.js";
import { horlogeDeLEcole } from "./horloge.js";

/**
 * Identité et marque de l'école (plan multi-établissements, D-21, lots ME-1 et ME-11) : nom, nom
 * court, couleurs, logo, expéditeur des courriels, modèle de l'EDT du mois. Tout ce que Planner
 * affiche du nom de l'école passe par ici (courriels, agenda, PDF, écrans), au lieu de « HESTIM »
 * écrit en dur. Lecture gardée en mémoire ; tout changement la renouvelle.
 */

// Valeurs d'une base qui n'aurait pas encore sa ligne (la migration 0055 la crée)
const DEFAUT = {
    nom: "Planner", nom_court: "Planner", couleur_principale: "#1D4ED8", couleur_accent: "#0E7490",
    modele_edt: "planner", mode_affichage_resultats: "credits", expediteur_nom: null, adresse_reponse: null,
    logo_type: null, logo_maj_le: null, pays_feries: null,
};

export const MODELES_EDT = ["planner", "hestim"];
export const TYPES_LOGO = TYPES_IMAGES;
export const TAILLE_LOGO_MAX = 512 * 1024;
const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cache = new WeakMap();

/** Identité de l'école (objet simple, sans le logo). */
export const identite = async () => {
    const ecole = contexteCourant();
    let lecture = cache.get(ecole);
    if (!lecture) {
        lecture = ConfigurationEtablissement.findByPk(1).then((ligne) => ligne ? ligne.get({ plain: true }) : { ...DEFAUT });
        cache.set(ecole, lecture);
    }
    try {
        return await lecture;
    } catch (erreur) {
        if (cache.get(ecole) === lecture) cache.delete(ecole);
        throw erreur;
    }
};

const produitDe = (nomCourt) => nomCourt === "Planner" ? "Planner" : `${nomCourt} Planner`;

/** Nom du produit tel que l'école le voit : « HESTIM Planner », « EMSI Planner ». */
export const nomProduit = async () => produitDe((await identite()).nom_court);

/** Ce que tout visiteur peut lire, avant même de se connecter (page de connexion, application). */
export const identitePublique = async () => {
    const i = await identite();
    return {
        nom: i.nom,
        nom_court: i.nom_court,
        produit: produitDe(i.nom_court),
        couleur_principale: i.couleur_principale,
        couleur_accent: i.couleur_accent,
        modele_edt: i.modele_edt,
        mode_affichage_resultats: i.mode_affichage_resultats ?? DEFAUT.mode_affichage_resultats,
        // La version change avec le logo : les navigateurs et l'application rechargent l'image
        logo: i.logo_type ? { version: new Date(i.logo_maj_le ?? 0).getTime() } : null,
        // L'heure de l'école, changements d'heure compris (M-10) : le site et l'application ne
        // demandent jamais le fuseau au navigateur ni au téléphone
        horloge: horlogeDeLEcole(),
    };
};

/** Pour le panneau de configuration (administration) : l'identité publique, l'expéditeur, l'adresse de réponse et le pays des fériés. */
export const identiteComplete = async () => {
    const { expediteur_nom: expediteurNom, adresse_reponse: adresseReponse, pays_feries: paysFeries } = await identite();
    return { ...(await identitePublique()), expediteur_nom: expediteurNom, adresse_reponse: adresseReponse, pays_feries: paysFeries ?? null };
};

/** Oublie la lecture gardée en mémoire (après une modification, et dans les tests). */
export const oublierIdentite = () => {
    cache.delete(contexteCourant());
};

const texte = (valeur, { min = 1, max, champ }) => {
    const propre = String(valeur ?? "").replace(/\s+/g, " ").trim();
    if (propre.length < min || propre.length > max) throw new ErreurMetier(`${champ} : entre ${min} et ${max} caractères`, 400);
    return propre;
};

/** Modifie l'identité (administration) ; seuls les champs fournis changent. Rend l'identité publique. */
export const modifierIdentite = async (donnees = {}) => {
    const champs = {};
    if ("nom" in donnees) champs.nom = texte(donnees.nom, { min: 2, max: 150, champ: "Nom de l'école" });
    if ("nom_court" in donnees) champs.nom_court = texte(donnees.nom_court, { min: 2, max: 30, champ: "Nom court" });
    for (const [champ, usage] of [["couleur_principale", "principale"], ["couleur_accent", "accent"]]) {
        if (!(champ in donnees)) continue;
        const verdict = verifierCouleur(donnees[champ], usage);
        if (!verdict.valide) throw new ErreurMetier(verdict.message, 400, "COULEUR_ILLISIBLE");
        champs[champ] = donnees[champ].toUpperCase();
    }
    if ("expediteur_nom" in donnees) champs.expediteur_nom = donnees.expediteur_nom ? texte(donnees.expediteur_nom, { max: 100, champ: "Nom de l'expéditeur" }) : null;
    if ("adresse_reponse" in donnees) {
        const adresse = String(donnees.adresse_reponse ?? "").trim();
        // 254 caractères au plus (RFC 5321), vérifiés avant l'expression
        if (adresse && (adresse.length > 254 || !COURRIEL.test(adresse))) throw new ErreurMetier("Adresse de réponse invalide", 400);
        champs.adresse_reponse = adresse || null;
    }
    if ("modele_edt" in donnees) {
        if (!MODELES_EDT.includes(donnees.modele_edt)) throw new ErreurMetier(`Modèle d'EDT : ${MODELES_EDT.join(" ou ")}`, 400);
        champs.modele_edt = donnees.modele_edt;
    }
    if ("mode_affichage_resultats" in donnees) {
        const mode = donnees.mode_affichage_resultats;
        if (mode !== "credits" && mode !== "coefficients") {
            throw new ErreurMetier("Choisissez Crédits ou Coefficients pour l’affichage des résultats.", 400, "MODE_AFFICHAGE_RESULTATS_INVALIDE");
        }
        champs.mode_affichage_resultats = mode;
    }
    if ("pays_feries" in donnees) {
        try {
            champs.pays_feries = codePaysFeries(donnees.pays_feries);
        } catch (erreur) {
            if (erreur instanceof RangeError) throw new ErreurMetier(erreur.message, 400, "PAYS_FERIES_INVALIDE");
            throw erreur;
        }
    }
    if (!Object.keys(champs).length) throw new ErreurMetier("Rien à modifier", 400);
    const [ligne] = await ConfigurationEtablissement.findOrCreate({ where: { id: 1 }, defaults: { id: 1, ...DEFAUT } });
    await ligne.update(champs);
    oublierIdentite();
    return identitePublique();
};

/**
 * Date du nouveau logo, au moins une seconde après la précédente : la colonne est à la seconde, et
 * la version du logo (que le site, les navigateurs et l'application gardent en cache) doit changer
 * même si deux logos sont envoyés dans la même seconde.
 */
const dateSuivante = (precedente) => {
    const maintenant = new Date();
    const plancher = precedente ? (Math.floor(new Date(precedente).getTime() / 1000) + 1) * 1000 : 0;
    return maintenant.getTime() >= plancher ? maintenant : new Date(plancher);
};

/**
 * Remplace le logo. PNG, JPEG ou WebP, 512 Ko au plus. Le SVG est refusé : il peut contenir du
 * script, et un logo s'affiche sur toutes les pages.
 */
export const enregistrerLogo = async (octets, typeDeclare = "application/octet-stream") => {
    const annonce = normaliserType(typeDeclare);
    const typeReel = annonce === "application/octet-stream" ? detecterType(octets, TYPES_LOGO) : annonce;
    const type = typeReel ?? TYPES_LOGO[0];
    verifierFichier({ contenu: octets, type }, { types: TYPES_LOGO, tailleMax: TAILLE_LOGO_MAX, libelleTypes: "PNG, JPEG ou WebP", tailleLisible: "512 Ko" });
    const [ligne] = await ConfigurationEtablissement.findOrCreate({ where: { id: 1 }, defaults: { id: 1, ...DEFAUT } });
    await ligne.update({ logo: octets, logo_type: type, logo_maj_le: dateSuivante(ligne.logo_maj_le) });
    oublierIdentite();
    return identitePublique();
};

/** Retire le logo de l'école (le site et l'application affichent alors celui de Planner). */
export const retirerLogo = async () => {
    await ConfigurationEtablissement.update({ logo: null, logo_type: null, logo_maj_le: new Date() }, { where: { id: 1 } });
    oublierIdentite();
    return identitePublique();
};

/** Le logo, ou null. */
export const lireLogo = async () => {
    const ligne = await ConfigurationEtablissement.scope("avecLogo").findByPk(1, { attributes: ["logo", "logo_type", "logo_maj_le"] });
    return ligne?.logo ? { contenu: ligne.logo, type: ligne.logo_type, maj: ligne.logo_maj_le } : null;
};
