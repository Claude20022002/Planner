// Émet un document après autorisation de l'appelant et fige son contenu avant le sceau.
import { DocumentDelivre, Etudiant, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { identite } from "../etablissement/identite.js";
import { LIMITES_DOCUMENT, anneeScolaire, champsImprimes, rendre } from "../../../shared/documents.js";
import { sceller } from "./empreinte.js";
import { tirerCodeLibre } from "./numerotation.js";
import { enDate } from "./commun.js";
import { archiverSansBloquer } from "./archive.js";
import { MODELE_RELEVE_INSCRIPTION } from "./modelesDeDepart.js";

const CORPS_ACADEMIQUE = "Relevé de notes de {{prenom}} {{nom}}, numéro {{numero_etudiant}}, niveau {{niveau}}, établissement {{ecole}}.";

const dateEnFrancais = (date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(date);

function dansNJours(date, jours) {
    const fin = new Date(date);
    fin.setDate(fin.getDate() + jours);
    return enDate(fin);
}

function texteLibre(valeur, { max, champ }) {
    const propre = String(valeur ?? "").replace(/\s+/g, " ").trim();
    if (propre.length > max) throw new ErreurMetier(`${champ} : ${max} caractères au plus`, 400, "DOCUMENT_INVALIDE");
    return propre || null;
}

export function programmerArchive(document, transaction) {
    if (!document.cle_archive) transaction.afterCommit(() => archiverSansBloquer(document));
}

function construireContenu({ modele, personne, filiere, mention, releve, ecole, date, code }) {
    const annee = releve?.annee ?? anneeScolaire(date);
    const niveau = releve?.niveau ?? personne.etudiant?.niveau ?? null;
    const corps = releve && modele.corps_modele === MODELE_RELEVE_INSCRIPTION ? CORPS_ACADEMIQUE : modele.corps_modele;
    const titre = releve && modele.titre === "Relevé d'inscription" ? "Relevé de notes" : modele.titre;
    const texte = rendre(corps, {
        nom: personne.nom, prenom: personne.prenom, numero_etudiant: personne.etudiant?.numero_etudiant,
        niveau, filiere, mention, annee, semestre: releve?.semestre, date_delivrance: dateEnFrancais(date), ecole: ecole.nom, titre,
    });
    const champs = champsImprimes({ corps });
    const champsAcademiques = releve ? [...new Set([...champs.filter((cle) => cle !== "texte"), "annee", "semestre"])] : champs;
    return {
        type: modele.code_type,
        ecole: { nom: ecole.nom, nom_court: ecole.nom_court },
        personne: { nom: personne.nom, prenom: personne.prenom, numero_etudiant: personne.etudiant?.numero_etudiant ?? null, niveau },
        titre, filiere, mention, annee, texte, delivre_le: enDate(date), code, champs: champsAcademiques,
        ...(releve && { semestre: releve.semestre, releve_academique: releve }),
    };
}

export async function creerDocumentScelle(user, modele, donnees, { transaction, releve = null } = {}) {
    const dans = transaction ? { transaction } : {};
    const personne = await Users.findByPk(Number(donnees.id_user), { include: [{ model: Etudiant, as: "etudiant" }], ...dans });
    if (!personne) throw new ErreurMetier("Étudiant introuvable", 404);
    if (personne.role !== "etudiant") throw new ErreurMetier("Un document se délivre à un étudiant", 400, "DOCUMENT_INVALIDE");
    if (personne.anonymise_le) throw new ErreurMetier("Ce compte a été anonymisé : aucun document ne peut plus lui être délivré", 409, "COMPTE_ANONYMISE");

    const filiere = releve?.filiere ?? texteLibre(donnees.filiere, { max: LIMITES_DOCUMENT.filiereMax, champ: "La filière" });
    const mention = releve ? null : texteLibre(donnees.mention, { max: LIMITES_DOCUMENT.mentionMax, champ: "La mention" });
    const ecole = await identite();
    const date = new Date();
    return inscrireDocumentScelle(user, modele, personne, date, (code) => construireContenu({
        modele, personne, filiere, mention, releve, ecole, date, code,
    }), { transaction, expireLe: modele.validite_jours ? dansNJours(date, modele.validite_jours) : null });
}

/** Numérote et inscrit le contenu figé, puis programme son archive après validation. */
export async function inscrireDocumentScelle(user, modele, personne, date, contenuPour, { transaction, expireLe = null } = {}) {
    const dans = transaction ? { transaction } : {};
    const code = await tirerCodeLibre({
        existe: async (essai) => Boolean(await DocumentDelivre.findOne({ where: { code_verification: essai }, attributes: ["id_document"], ...dans })),
    });
    if (!code) throw new ErreurMetier("Aucun code de vérification n'a pu être attribué, réessayez", 503, "CODE_INDISPONIBLE");
    const contenu = contenuPour(code);
    try {
        const document = await DocumentDelivre.create({
            id_modele: modele.id_modele,
            id_user: personne.id_user,
            code_verification: code,
            contenu_fige: contenu,
            empreinte: sceller(contenu),
            delivre_le: date,
            delivre_par: user.id_user,
            statut: "delivre",
            expire_le: expireLe,
        }, { ...dans, logging: false });
        if (transaction) programmerArchive(document, transaction);
        else await archiverSansBloquer(document);
        return document;
    } catch (erreur) {
        if (erreur.name === "SequelizeUniqueConstraintError") {
            throw new ErreurMetier("Aucun code de vérification n'a pu être attribué, réessayez", 503, "CODE_INDISPONIBLE");
        }
        throw erreur;
    }
}
