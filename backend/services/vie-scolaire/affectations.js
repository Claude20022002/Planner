import { Op } from "sequelize";
import { Appartenir, Etudiant, Groupe, Personne, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { seancesDesGroupes } from "../planning/monEmploiDuTemps.js";
import { nomComplet } from "../../../shared/vieScolaire.js";
import { exigerAdministration } from "./dossiers.js";

/**
 * La classe d'un élève, avec ou sans compte (VSC-02, migration 0065).
 *
 * C'est le second critère de la fiche du module : « un enfant sans compte apparaît dans l'emploi du
 * temps de sa classe ». L'emploi du temps appartient à la classe (VSC-01, Q-6) : placer la personne
 * dans `Appartenir` suffit, aucune ligne ne demande un compte.
 *
 * Une personne qui a un compte porte les deux colonnes (`id_personne` et `id_user_etudiant`) : les
 * lectures par compte — appel, quiz, notes — continuent de la voir comme avant.
 */

const identifiant = (valeur) => {
    const id = Number(valeur);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const cle = (valeur) => {
    const id = identifiant(valeur);
    if (!id) throw new ErreurMetier("Identifiant invalide");
    return id;
};

const personneOuErreur = async (id) => {
    const personne = await Personne.findByPk(cle(id));
    if (!personne) throw new ErreurMetier("Personne introuvable", 404);
    return personne;
};

const groupeOuErreur = async (id) => {
    const groupe = await Groupe.findByPk(cle(id));
    if (!groupe) throw new ErreurMetier("Classe introuvable", 404);
    return groupe;
};

/** Ce qui sort vers le site : la classe, sans ses identifiants techniques de génération. */
const serialiserClasse = (groupe) => ({
    id_groupe: groupe.id_groupe,
    nom_groupe: groupe.nom_groupe,
    niveau: groupe.niveau ?? null,
    annee_scolaire: groupe.annee_scolaire ?? null,
    type_groupe: groupe.type_groupe ?? null,
});

/** Les appartenances d'une personne : par la personne, et par son compte quand elle en a un. */
const appartenancesDe = async (personne) => {
    const portes = [{ id_personne: personne.id_personne }];
    if (personne.id_user) portes.push({ id_user_etudiant: personne.id_user });
    return Appartenir.findAll({
        where: { [Op.or]: portes },
        include: [{ model: Groupe, as: "groupe" }],
        order: [["id_appartenance", "ASC"]],
    });
};

/** Les classes d'une personne, avec ou sans compte. */
export const classesDeLaPersonne = async (user, idPersonne) => {
    exigerAdministration(user);
    const personne = await personneOuErreur(idPersonne);
    const lignes = await appartenancesDe(personne);
    return {
        id_personne: personne.id_personne,
        nom_complet: nomComplet(personne),
        a_un_compte: Boolean(personne.id_user),
        classes: lignes.filter((l) => l.groupe).map((l) => serialiserClasse(l.groupe)),
    };
};

/** Place une personne dans une classe ; refusée en doublon, et sans compte c'est normal. */
export const affecterAClasse = async (user, idPersonne, { id_groupe } = {}) => {
    exigerAdministration(user);
    const personne = await personneOuErreur(idPersonne);
    const groupe = await groupeOuErreur(id_groupe);

    const deja = await Appartenir.findOne({ where: { id_personne: personne.id_personne, id_groupe: groupe.id_groupe } });
    const dejaParCompte = personne.id_user
        ? await Appartenir.findOne({ where: { id_user_etudiant: personne.id_user, id_groupe: groupe.id_groupe } })
        : null;
    if (deja || dejaParCompte) {
        throw new ErreurMetier(`${nomComplet(personne)} est déjà dans ${groupe.nom_groupe}`, 409);
    }

    // La colonne du compte n'accepte qu'un élève existant dans `Etudiants` (clé étrangère d'origine,
    // ibfk_1) : un compte qui n'est pas encore une fiche d'élève reste donc sur la porte personne.
    const fiche = personne.id_user ? await Etudiant.findByPk(personne.id_user) : null;
    const ligne = await Appartenir.create({
        id_personne: personne.id_personne,
        id_user_etudiant: fiche ? personne.id_user : null,
        id_groupe: groupe.id_groupe,
    });

    return {
        id_appartenance: ligne.id_appartenance,
        id_personne: personne.id_personne,
        nom_complet: nomComplet(personne),
        a_un_compte: Boolean(personne.id_user),
        classe: serialiserClasse(groupe),
    };
};

/** Retire une personne d'une classe ; l'inscription et le dossier restent. */
export const retirerDeClasse = async (user, idPersonne, idGroupe) => {
    exigerAdministration(user);
    const personne = await personneOuErreur(idPersonne);
    const groupe = await groupeOuErreur(idGroupe);

    const portes = [{ id_personne: personne.id_personne, id_groupe: groupe.id_groupe }];
    if (personne.id_user) portes.push({ id_user_etudiant: personne.id_user, id_groupe: groupe.id_groupe });
    const supprimees = await Appartenir.destroy({ where: { [Op.or]: portes } });
    if (!supprimees) throw new ErreurMetier(`${nomComplet(personne)} n'est pas dans ${groupe.nom_groupe}`, 404);
    return { id_personne: personne.id_personne, id_groupe: groupe.id_groupe, retirees: supprimees };
};

/**
 * Les élèves d'une classe, comptes et personnes mêlés : c'est ici que l'enfant sans compte se voit,
 * avec son nom, à côté de ceux qui ont un compte.
 */
export const elevesDeLaClasse = async (user, idGroupe) => {
    exigerAdministration(user);
    const groupe = await groupeOuErreur(idGroupe);
    const lignes = await Appartenir.findAll({
        where: { id_groupe: groupe.id_groupe },
        attributes: ["id_appartenance", "id_user_etudiant", "id_personne"],
        order: [["id_appartenance", "ASC"]],
    });

    const idsComptes = [...new Set(lignes.map((l) => l.id_user_etudiant).filter(Boolean))];
    const idsPersonnes = [...new Set(lignes.map((l) => l.id_personne).filter(Boolean))];
    const [comptes, personnes] = await Promise.all([
        idsComptes.length ? Users.findAll({ where: { id_user: idsComptes }, attributes: ["id_user", "nom", "prenom", "actif"] }) : [],
        idsPersonnes.length ? Personne.findAll({ where: { id_personne: idsPersonnes }, attributes: ["id_personne", "nom", "prenom", "id_user"] }) : [],
    ]);
    const parCompte = new Map(comptes.map((c) => [c.id_user, c]));
    const parPersonne = new Map(personnes.map((p) => [p.id_personne, p]));

    const eleves = lignes
        .map((ligne) => {
            const personne = parPersonne.get(ligne.id_personne) ?? null;
            const compte = parCompte.get(ligne.id_user_etudiant) ?? null;
            const nom = personne?.nom ?? compte?.nom ?? null;
            const prenom = personne?.prenom ?? compte?.prenom ?? null;
            return {
                id_appartenance: ligne.id_appartenance,
                id_personne: personne?.id_personne ?? null,
                id_user: compte?.id_user ?? null,
                nom,
                prenom,
                nom_complet: nom && prenom ? nomComplet({ nom, prenom }) : nom ?? prenom ?? null,
                a_un_compte: Boolean(compte || personne?.id_user),
            };
        })
        .sort((a, b) => String(a.nom_complet ?? "").localeCompare(String(b.nom_complet ?? "")));

    return { classe: serialiserClasse(groupe), eleves };
};

/** L'emploi du temps de la classe d'une personne, sans compte à l'appui (critère de VSC-02). */
export const emploiDuTempsDeLaPersonne = async (user, idPersonne, { du, au, aujourdhui } = {}) => {
    exigerAdministration(user);
    const personne = await personneOuErreur(idPersonne);
    const lignes = await appartenancesDe(personne);
    const emploi = await seancesDesGroupes(
        lignes.map((l) => l.groupe),
        { du, au, aujourdhui: aujourdhui ?? new Date().toISOString().slice(0, 10) }
    );
    return {
        ...emploi,
        personne: { id_personne: personne.id_personne, nom_complet: nomComplet(personne), a_un_compte: Boolean(personne.id_user) },
    };
};