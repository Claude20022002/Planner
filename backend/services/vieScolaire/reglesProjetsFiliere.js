// Validation des champs et des liens au référentiel avant une écriture VSC-15.
import { AnneeUniversitaire, Cours, Enseignant, Groupe, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { aRole, inclureHabilitations } from "../habilitations/roles.js";

export const invalide = (message) => new ErreurMetier(message, 400);
export const projetAbsent = () => new ErreurMetier("Projet ou fichier introuvable", 404);
export const gestionInterdite = () => new ErreurMetier("Vous ne pouvez pas gérer les projets de cette filière.", 403);

const objet = (valeur) => valeur && typeof valeur === "object" && !Array.isArray(valeur);
export const estIdentifiant = (valeur) => Number.isInteger(valeur) && valeur > 0 && valeur <= 2147483647;

const identifiant = (valeur, libelle) => {
    if (!estIdentifiant(valeur)) throw invalide(`${libelle} : identifiant invalide.`);
    return valeur;
};

const texte = (valeur, libelle, { requis = false, long = false } = {}) => {
    if (typeof valeur !== "string" || !valeur.isWellFormed()) throw invalide(`${libelle} : texte attendu.`);
    const propre = valeur.trim();
    if (requis && !propre) throw invalide(`${libelle} obligatoire.`);
    if (long ? Buffer.byteLength(propre) > 65535 : [...propre].length > 255) throw invalide(`${libelle} trop long.`);
    return propre;
};

const facultatif = (valeur, lire) => valeur === null ? null : lire(valeur);
export const dateValide = (valeur) => {
    if (typeof valeur !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(valeur)) return false;
    const date = new Date(`${valeur}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur;
};

const lireJalons = (liste) => {
    if (!Array.isArray(liste)) throw invalide("Les jalons doivent être une liste.");
    return liste.map((jalon) => {
        if (!objet(jalon) || !dateValide(jalon.date_jalon)) throw invalide("Chaque jalon doit avoir une date civile valide.");
        return {
            ...(jalon.id_jalon != null && { id_jalon: identifiant(jalon.id_jalon, "Jalon") }),
            titre: texte(jalon.titre, "Titre du jalon", { requis: true }),
            description: facultatif(jalon.description ?? null, (v) => texte(v, "Consigne du jalon", { long: true })),
            date_jalon: jalon.date_jalon,
        };
    });
};

const lireGroupes = (liste) => {
    if (!Array.isArray(liste)) throw invalide("Les groupes doivent être une liste.");
    return [...new Set(liste.map((id) => identifiant(id, "Groupe")))];
};

const lireGarder = (valeur) => {
    if (typeof valeur !== "boolean") throw invalide("Le choix de garder doit être un booléen.");
    return valeur;
};

const champsModifiables = {
    titre: (v) => texte(v, "Titre", { requis: true }),
    description: (v) => texte(v, "Description", { long: true }),
    id_cours: (v) => facultatif(v, (id) => identifiant(id, "Cours")),
    nom_projet_annuel: (v) => facultatif(v, (nom) => texte(nom, "Nom du projet annuel", { requis: true })),
    id_encadrant_principal: (v) => facultatif(v, (id) => identifiant(id, "Encadrant principal")),
    garder: lireGarder,
};

export const lireProjet = (corps, creation) => {
    if (!objet(corps)) throw invalide("Un projet doit être un objet JSON.");
    const champs = Object.fromEntries(Object.entries(champsModifiables)
        .filter(([nom]) => Object.hasOwn(corps, nom)).map(([nom, lire]) => [nom, lire(corps[nom])]));
    if (creation) {
        champs.id_filiere = identifiant(corps.id_filiere, "Filière");
        champs.id_annee = identifiant(corps.id_annee, "Année");
        if (!champs.titre) throw invalide("Titre obligatoire.");
        champs.description ??= "";
    } else if (Object.hasOwn(corps, "id_filiere") || Object.hasOwn(corps, "id_annee")) {
        throw invalide("La filière et l’année sont définies à la création.");
    }
    if (Object.hasOwn(corps, "etat")) {
        if (corps.etat !== (creation ? "brouillon" : "publie")) throw invalide(creation ? "Créez d’abord le brouillon." : "Utilisez l’état « publie » pour publier le projet.");
        champs.etat = corps.etat;
    }
    return {
        champs,
        groupes: corps.groupes === undefined ? undefined : lireGroupes(corps.groupes),
        jalons: corps.jalons === undefined ? undefined : lireJalons(corps.jalons),
    };
};

export const verifierLiens = async (projet, groupes, jalons, transaction) => {
    const { id_annee, id_filiere, id_cours, nom_projet_annuel, etat } = projet;
    if (Boolean(id_cours) === Boolean(nom_projet_annuel)) throw invalide("Choisissez un cours ou un nom de projet annuel.");
    if (etat === "publie" && (!groupes.length || !jalons.length)) throw invalide("Un projet publié doit avoir au moins un groupe et un jalon.");
    const lecture = { transaction, lock: transaction.LOCK.SHARE };
    const annee = await AnneeUniversitaire.findByPk(id_annee, lecture);
    if (!annee) throw invalide("Année inconnue.");
    if (id_cours && !(await Cours.findOne({ where: { id_cours, id_filiere }, attributes: ["id_cours"], ...lecture }))) {
        throw invalide("Choisissez un cours de la filière.");
    }
    if (groupes.length) {
        const trouves = await Groupe.findAll({ where: { id_groupe: groupes, id_filiere, id_annee }, attributes: ["id_groupe"], ...lecture });
        if (trouves.length !== groupes.length) throw invalide("Choisissez des groupes de la filière et de l’année du projet.");
    }
    if (jalons.some(({ date_jalon }) => date_jalon < annee.date_debut || date_jalon > annee.date_fin)) {
        throw invalide("Placez les jalons dans les dates de l’année du projet.");
    }
};

export const verifierEncadrant = async (id, transaction) => {
    if (id == null) return;
    const [enseignant, user] = await Promise.all([
        Enseignant.findByPk(id, { attributes: ["id_user"], transaction }),
        Users.findByPk(id, { attributes: ["id_user", "actif", "anonymise_le"], include: inclureHabilitations(), transaction }),
    ]);
    if (!enseignant || !user?.actif || user.anonymise_le || !aRole(user, "enseignant")) throw invalide("Choisissez un enseignant actif pour encadrer le projet.");
};
