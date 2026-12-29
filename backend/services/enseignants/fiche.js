// Rôle : écrire sa propre fiche et rendre les coordonnées aux étudiants du cours.
import { TITRES_ENSEIGNANT } from "../../../shared/titresEnseignant.js";
import { FicheEnseignant, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { detecterType } from "../../utils/fichiers.js";
import { courrielContactSur } from "./courriel.js";
import { aRole, avecRoles } from "../habilitations/roles.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { donneesCoursEtudiant, nomsEnseignants } from "../cours/supports.js";
import { servicesDesCours } from "./servicesDuCours.js";

const champsTexte = {
    email_contact: 254, lien_linkedin: 300, lien_site: 300, presentation: 600, bureau: 120, horaires_reception: 200,
};
const refus = () => new ErreurMetier("Ce cours n'est pas accessible.", 403, "COURS_INTERDIT");
const ficheInvalide = (message) => new ErreurMetier(message, 400, "FICHE_ENSEIGNANT_INVALIDE");
const tailleMaxPhoto = 40 * 1024;

/** Vérifie le rôle enseignant avant de lire ou de modifier sa fiche. */
export const verifierEnseignant = (user) => {
    if (!user?.actif || !aRole(user, "enseignant")) {
        throw new ErreurMetier("Cette fiche est réservée aux enseignants.", 403, "ENSEIGNANTS_SEULEMENT");
    }
};

/** Verrouille le compte puis relit son état et ses rôles avant toute écriture. */
export const verrouillerEnseignant = async (idUser, transaction) => {
    const compte = await Users.findByPk(idUser, { attributes: ["id_user", "actif"], transaction, lock: transaction.LOCK.UPDATE });
    verifierEnseignant(await avecRoles(compte, { transaction }));
};

const lireLien = (valeur, champ, max) => {
    let url;
    try {
        url = new URL(valeur);
    } catch {
        throw ficheInvalide("Saisissez une adresse qui commence par https://.");
    }
    if (!/^https:\/\/[^/\\]/i.test(valeur) || url.protocol !== "https:" || url.username || url.password || url.href.length > max) {
        throw ficheInvalide("Saisissez une adresse qui commence par https://.");
    }
    if (champ === "lien_linkedin" && url.hostname !== "linkedin.com" && !url.hostname.endsWith(".linkedin.com")) {
        throw ficheInvalide("Saisissez une adresse LinkedIn.");
    }
    return url.href;
};

const texteValide = (valeur, champ, max) => {
    if (valeur === null) return null;
    if (typeof valeur !== "string") throw ficheInvalide("Chaque champ de la fiche doit contenir du texte.");
    const texte = valeur.trim();
    if (!texte) return null;
    if (Array.from(texte).length > max) throw ficheInvalide(`Un champ dépasse la limite de ${max} caractères.`);
    if (/<(?:\/?[a-z]|[!?])/iu.test(texte) || texte.includes("\0")) throw ficheInvalide("La fiche accepte uniquement du texte brut.");
    if (champ === "email_contact" && !courrielContactSur(texte)) throw ficheInvalide("Saisissez une adresse e-mail valide.");
    return champ.startsWith("lien_") ? lireLien(texte, champ, max) : texte;
};

/** Un titre de la liste, ou rien ; toute autre valeur est refusée, sans conversion. */
const titreValide = (valeur) => {
    if (valeur === null || valeur === "") return null;
    if (!TITRES_ENSEIGNANT.includes(valeur)) throw ficheInvalide(`Choisissez un titre parmi ${TITRES_ENSEIGNANT.join(", ")}, ou aucun.`);
    return valeur;
};

/** Métadonnée du CV destinée au compte enseignant. */
export const etatCv = (fiche) => fiche?.cv_cle ? { depose_le: fiche.cv_depose_le } : null;

const vuePrivee = (fiche) => ({
    titre: fiche?.titre ?? null,
    ...Object.fromEntries(Object.keys(champsTexte).map((champ) => [champ, fiche?.[champ] ?? null])),
    photo_visible: Boolean(fiche?.photo_visible),
    cv: etatCv(fiche),
});

export const lireMaFiche = async (user) => {
    verifierEnseignant(user);
    return vuePrivee(await FicheEnseignant.findByPk(user.id_user));
};

export const ecrireMaFiche = async (user, corps) => {
    verifierEnseignant(user);
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) throw ficheInvalide("Envoyez les champs de la fiche.");
    const champs = Object.fromEntries(Object.entries(champsTexte).filter(([champ]) => Object.hasOwn(corps, champ))
        .map(([champ, max]) => [champ, texteValide(corps[champ], champ, max)]));
    if (Object.hasOwn(corps, "titre")) champs.titre = titreValide(corps.titre);
    if (Object.hasOwn(corps, "photo_visible")) {
        if (typeof corps.photo_visible !== "boolean") throw ficheInvalide("Le choix d'afficher la photo doit être vrai ou faux.");
        champs.photo_visible = corps.photo_visible;
    }
    return enTransaction(async (transaction) => {
        // Même ordre de prise des verrous que l'anonymisation : le compte, puis sa fiche.
        await verrouillerEnseignant(user.id_user, transaction);
        const fiche = await FicheEnseignant.findByPk(user.id_user, { transaction });
        if (!Object.keys(champs).length) return vuePrivee(fiche);
        const ecrite = fiche ? await fiche.update(champs, { transaction }) : await FicheEnseignant.create({ ...champs, id_user: user.id_user }, { transaction });
        return vuePrivee(ecrite);
    });
};

export const identifiantCours = (valeur) => {
    const id = Number(valeur);
    if (typeof valeur !== "string" || !/^\d+$/.test(valeur) || !Number.isSafeInteger(id) || id <= 0) throw refus();
    return id;
};

/** Sélectionne les enseignants de ce cours que l'étudiant peut consulter. */
export const enseignantsAccessibles = async (user, valeur, optionsFiche, attributs) => {
    const idCours = identifiantCours(valeur);
    const { annee, seances, sections, classesAvecQuestions } = await donneesCoursEtudiant(user, { idCours, questions: true });
    const groupes = [...new Set([...sections, ...classesAvecQuestions].map((s) => s.id_groupe))];
    if (!seances.length && !groupes.length) throw refus();
    const services = await servicesDesCours([idCours], groupes, annee);
    const ids = [...seances.map((s) => s.ligne.id_user_enseignant), ...sections.flatMap((s) => s.auteurs), ...services.map((s) => s.id_user)];
    const enseignants = await nomsEnseignants(ids, { include: [{
        model: FicheEnseignant, as: "ficheEnseignant", attributes: optionsFiche,
    }], attributes: attributs });
    if (!enseignants.length) throw refus();
    return enseignants;
};

const photoPublique = (avatar, visible) => {
    if (!visible || typeof avatar !== "string") return null;
    const virgule = avatar.indexOf(",");
    const type = /^data:(image\/(?:jpeg|png|webp));base64$/.exec(avatar.slice(0, virgule))?.[1];
    if (!type || avatar.length - virgule - 1 > 4 * Math.ceil(tailleMaxPhoto / 3)) return null;
    const base64 = avatar.slice(virgule + 1);
    const octets = Buffer.from(base64, "base64");
    if (octets.length > tailleMaxPhoto || octets.toString("base64") !== base64 || !detecterType(octets, [type])) return null;
    return avatar;
};

/** Renvoie les champs partagés des enseignants du cours, avec la photo autorisée et la présence d'un CV. */
export const lireEnseignantsDuCours = async (user, valeur) => {
    const enseignants = await enseignantsAccessibles(user, valeur,
        ["titre", ...Object.keys(champsTexte), "photo_visible", "cv_cle"], ["id_user", "nom", "prenom", "avatar_url"]);
    return enseignants.map(({ id_user, nom, prenom, avatar_url: avatar, ficheEnseignant: fiche }) => {
        const photo = photoPublique(avatar, fiche?.photo_visible);
        return {
            id_user, nom, prenom,
            ...(fiche?.titre && { titre: fiche.titre }),
            ...Object.fromEntries(Object.keys(champsTexte).filter((champ) => fiche?.[champ]).map((champ) => [champ, fiche[champ]])),
            ...(photo && { avatar_url: photo }),
            ...(fiche?.cv_cle && { cv: true }),
        };
    });
};
