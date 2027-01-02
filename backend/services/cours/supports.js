/**
 * Supports d'une classe : liens et documents. Planner range et donne les droits ; les fichiers sont dans
 * StudyLib (chemin historique) ou dans la Bibliothèque interne (chemin natif, documentsCours.js), selon
 * l'installation. Un document historique déjà rangé chez nous s'ouvre par Planner (fichierSupport.js).
 */
import { Op } from "sequelize";
import { Affectation, Cours, EnvoiEdt, SectionCours, SupportCours, Users } from "../../models/index.js";
import { journaliser } from "../journalSecurite.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { chargerClasse, classeAutorisee, modereClasse } from "./droits.js";
import { ordreSuivant, sectionGeree, sectionGenerale, sectionsPubliees } from "./sections.js";
import { changementsOuverture, estOuvert } from "./ouverture.js";
import { enregistrerOuverture } from "./lecturesSupports.js";
import { classesQuestions } from "./questions/droits.js";
import { mesurerPoidsSupport, poidsNouveauSupport, signalerPoids } from "./poidsSupport.js";
import { lienFichierSupport } from "./fichierSupport.js";
import { chercherDocuments, lireDocument, publierDocument, supprimerDocument, transmettreDepot } from "./studylib.js";
import { chercherNatif, deposerNatif, epinglerNatif, lienNatif, publierNatif, retirerNatif, stockageNatif } from "./documentsCours.js";
import { formulaireDepot } from "./depotSupport.js";
import { visibiliteLien } from "./visibiliteSupport.js";
import { texteBrut } from "./texteBrut.js";
import { exigerBibliotheque } from "../etablissement/fonctionnalites.js";
import { anneeCourante, classesDeLAnnee } from "../annees/annees.js";
import { lignesPubliees } from "../calendrier/versionPubliee.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { servicesDesCours } from "../enseignants/servicesDuCours.js";
import { COMPTE_AVEC_TITRE, vueEnseignant } from "../enseignants/titres.js";
import { classesAvecDevoirs } from "../devoirs/listeFichier.js";

const TITRE_MAX = 200;
const DESCRIPTION_MAX = 300;
const titreOuDefaut = (titre, defaut) => String(titre ?? "").trim().slice(0, TITRE_MAX) || defaut;

/** Section visée par un ajout : celle donnée, ou « Général » de la classe. */
const sectionCible = async (user, { idSection, idCours, idGroupe }) => {
    if (idSection) return sectionGeree(user, idSection);
    const classe = await classeAutorisee(user, idCours, idGroupe, { gerer: true });
    return { ...classe, section: await sectionGenerale(user, classe.cours, classe.groupe) };
};

/** Cible d'un ajout, droit vérifié, sans rien créer : la section donnée, ou la classe (section nulle). */
export const cibleDuDepot = async (user, { idSection, idCours, idGroupe }) =>
    idSection ? sectionGeree(user, idSection) : { ...(await classeAutorisee(user, idCours, idGroupe, { gerer: true })), section: null };

const creerSupport = async (user, section, champs) =>
    SupportCours.create({ ...champs, id_section: section.id_section, ordre: await ordreSuivant(SupportCours, { id_section: section.id_section }), id_user_auteur: user.id_user });

/**
 * Dépôt d'un fichier : le formulaire part tel quel vers StudyLib avec le jeton de l'enseignant.
 * Le module du document doit être celui de la classe (le navigateur pourrait en désigner un autre) :
 * sinon le document est aussitôt retiré de StudyLib et le dépôt refusé.
 */
export const deposerFichier = async (req, cible) => {
    // Chemin natif : droit et longueur vérifiés, corps lu par depotSupport.js
    if (req.depotCours?.natif) return deposerNatif(req.user, req.depotCours, await formulaireDepot(req));
    const { section, cours } = await sectionCible(req.user, cible);
    const document = await transmettreDepot(req, { filiere: cours.filiere?.code_filiere, module: cours.code_cours });
    if (document.module?.code !== cours.code_cours) {
        await supprimerDocument(cible.jeton, document.id).catch(() => {});
        throw new ErreurMetier("Le document doit être déposé dans le module de la classe", 400);
    }
    return creerSupport(req.user, section, {
        type: "document",
        titre: titreOuDefaut(document.title, "Document"),
        id_document: document.id,
        type_mime: document.mime_type ?? null,
        taille: await poidsNouveauSupport(document, req.user.id_user, (signal) => lireDocument(cible.jeton, document.id, signal)),
        visible: req.depotCours?.visible ?? true,
    });
};

export const ajouterLien = async (user, cible, { titre, url, visible: demande } = {}) => {
    const { section: choisie, cours, groupe } = await cibleDuDepot(user, cible);
    const visible = visibiliteLien(demande);
    const section = choisie ?? await sectionGenerale(user, cours, groupe);
    let adresse;
    try {
        adresse = new URL(String(url ?? "").trim());
    } catch {
        throw new ErreurMetier("Adresse invalide", 400);
    }
    if (!["https:", "http:"].includes(adresse.protocol) || adresse.href.length > 2048) throw new ErreurMetier("Adresse invalide : http ou https seulement", 400);
    return creerSupport(user, section, { type: "lien", titre: titreOuDefaut(titre, adresse.hostname), url: adresse.href, visible });
};

/**
 * Documents de la Bibliothèque à épingler dans une classe (lot E-9) : la route lit la classe sans
 * la gérer (annexe R133 : enseignants, intervenants affectés, PED*, DIR, OBS*, étudiants de la
 * classe), puis la recherche part vers StudyLib, qui ne rend que les documents publiés. 2 à 80
 * caractères, comme StudyLib.
 */
export const chercherBibliotheque = async (user, { idCours, idGroupe, jeton }, q) => {
    await classeAutorisee(user, idCours, idGroupe);
    const texte = String(q ?? "").trim();
    if (texte.length < 2 || texte.length > 80) throw new ErreurMetier("Tapez de 2 à 80 caractères", 400);
    if (stockageNatif()) {
        await exigerBibliotheque();
        return chercherNatif(texte);
    }
    const documents = await chercherDocuments(jeton, texte);
    return documents.map((d) => ({ id: d.id, titre: d.title, type: d.type ?? null, type_mime: d.mime_type ?? null, module: d.module ?? null }));
};

/** Épingle un document publié de la Bibliothèque, sans copie (StudyLib vérifie que l'enseignant le voit). */
export const epinglerDocument = async (user, cible, { id_document, titre } = {}) => {
    if (stockageNatif()) {
        const resolue = await cibleDuDepot(user, cible);
        await exigerBibliotheque();
        return epinglerNatif(user, resolue, { id_document, titre: titre === undefined ? "" : titreOuDefaut(titre, "") });
    }
    const { section } = await sectionCible(user, cible);
    const document = await lireDocument(cible.jeton, String(id_document ?? ""));
    if (document.visibility !== "school") throw new ErreurMetier("Seul un document publié dans la Bibliothèque s'épingle", 400);
    return creerSupport(user, section, {
        type: "document",
        titre: titreOuDefaut(titre, document.title),
        id_document: document.id,
        type_mime: document.mime_type ?? null,
        taille: await poidsNouveauSupport(document, user.id_user),
        dans_bibliotheque: true,
    });
};

/**
 * Support que l'utilisateur peut modifier : sa classe, et son propre support (ou le responsable
 * pédagogique qui modère cette classe dans sa portée, annexe R143 à R145).
 */
const supportModifiable = async (user, idSupport) => {
    const support = await SupportCours.findByPk(Number(idSupport) || 0, { include: [{ model: SectionCours, as: "section" }] });
    if (!support) throw new ErreurMetier("Support introuvable", 404);
    const { cours, groupe } = await classeAutorisee(user, support.section.id_cours, support.section.id_groupe, { gerer: true });
    if (support.id_user_auteur !== user.id_user && !modereClasse(user, cours, groupe)) throw new ErreurMetier("Seul l'auteur de ce support peut le modifier", 403);
    return support;
};

export const modifierSupport = async (user, idSupport, { titre, description, visible, visible_du, visible_jusqu_au, id_section, ordre } = {}) => {
    const support = await supportModifiable(user, idSupport);
    const changements = changementsOuverture({ visible_du, visible_jusqu_au }, support);
    if (titre !== undefined) changements.titre = titreOuDefaut(titre, support.titre);
    if (description !== undefined) changements.description = texteBrut(description, { sujet: "Le descriptif", max: DESCRIPTION_MAX });
    // « false » en texte vaudrait vrai et publierait un brouillon
    if (visible !== undefined) changements.visible = visibiliteLien(visible);
    if (ordre !== undefined && Number.isInteger(Number(ordre))) changements.ordre = Number(ordre);
    if (id_section !== undefined && Number(id_section) !== support.id_section) {
        const { section } = await sectionGeree(user, id_section);
        // Un support ne change pas de classe
        if (section.id_cours !== support.section.id_cours || section.id_groupe !== support.section.id_groupe) throw new ErreurMetier("Section introuvable", 404);
        changements.id_section = section.id_section;
        changements.ordre = await ordreSuivant(SupportCours, { id_section: section.id_section });
    }
    return support.update(changements);
};

/** Retire un support ; un document de classe disparaît aussi de StudyLib, jamais un document de la Bibliothèque. */
export const retirerSupport = async (user, jeton, idSupport, contexte) => {
    const support = await supportModifiable(user, idSupport);
    if (support.type === "document" && stockageNatif()) await retirerNatif(support);
    else {
        if (support.type === "document" && !support.dans_bibliotheque) await supprimerDocument(jeton, support.id_document);
        await support.destroy();
    }
    await journaliser(contexte, { evenement: "support_retire", user, details: { id_support: support.id_support, titre: support.titre, id_cours: support.section.id_cours, id_groupe: support.section.id_groupe } });
};

/**
 * Publie un document de classe dans la Bibliothèque : le même document, pour toute l'école. Un brouillon
 * est refusé : ses étudiants liraient dans la Bibliothèque ce que la classe leur cache.
 */
export const publierSupport = async (user, jeton, idSupport, contexte) => {
    const support = await supportModifiable(user, idSupport);
    if (support.type !== "document" || support.dans_bibliotheque) throw new ErreurMetier("Ce support est déjà dans la Bibliothèque", 409);
    if (!support.visible) throw new ErreurMetier("Ce support est un brouillon : publiez-le d'abord pour la classe", 409, "SUPPORT_BROUILLON");
    if (stockageNatif()) {
        await exigerBibliotheque();
        await publierNatif(support);
    } else await publierDocument(jeton, support.id_document);
    await support.update({ dans_bibliotheque: true });
    await journaliser(contexte, { evenement: "support_publie_bibliotheque", user, details: { id_support: support.id_support, id_document: support.id_document } });
    return support;
};

/** Adresse à ouvrir : le lien, ou un lien signé de 5 minutes (StudyLib, ou stockage de l'école en chemin natif). */
export const ouvrirSupport = async (user, idSupport, { suivre = false } = {}) => {
    const support = await SupportCours.findByPk(Number(idSupport) || 0, { include: [{ model: SectionCours, as: "section" }] });
    if (!support) throw new ErreurMetier("Support introuvable", 404);
    const { gere } = await classeAutorisee(user, support.section.id_cours, support.section.id_groupe);
    // Un support fermé ou pas encore ouvert est introuvable pour l'étudiant, même avec son adresse (lot EC-1)
    if (!gere && !(estOuvert(support) && estOuvert(support.section))) throw new ErreurMetier("Support introuvable", 404);
    let url = support.url;
    let taille = null;
    if (support.type === "document" && stockageNatif()) ({ url, taille } = await lienNatif(support));
    else if (support.type === "document") ({ url, taille } = await lienFichierSupport(support, user));
    if (support.type === "document" && support.taille === null) {
        // Document de Planner : le poids enregistré du fichier, sans mesure réseau
        taille ??= await mesurerPoidsSupport(url);
        if (taille !== null) {
            // Le résolveur garde l'établissement de la requête, y compris après la mesure réseau.
            await SupportCours.update({ taille }, {
                where: { id_support: support.id_support, type: "document", id_document: support.id_document, taille: null },
            }).catch(() => signalerPoids("base", "ecriture"));
        }
    }
    if (suivre && url) {
        await enregistrerOuverture(user, support).catch(() => {
            console.error("COU-05 : échec de l'enregistrement d'une ouverture");
        });
    }
    return url;
};

const cleClasse = (idCours, idGroupe) => `${idCours}:${idGroupe}`;

/** La publication donne l'enseignant et les horaires visibles, même après une modification en préparation. */
const seancesPubliees = async (groupes, annee, idCours) => {
    if (!annee || !groupes.length) return [];
    const envois = await EnvoiEdt.findAll({ where: {
        id_groupe: groupes, mois: { [Op.between]: [annee.date_debut.slice(0, 7), annee.date_fin.slice(0, 7)] },
    } });
    const lignes = lignesPubliees(envois);
    if (!lignes.size) return [];
    const affectations = await Affectation.findAll({
        where: { id_affectation: [...lignes.keys()], ...(idCours && { id_cours: idCours }) },
        attributes: ["id_affectation", "id_cours", "id_groupe"],
        include: [{ model: Cours, as: "cours", attributes: ["nom_cours"] }],
    });
    const parId = new Map(affectations.map((a) => [a.id_affectation, a]));
    return envois.flatMap((envoi) => (envoi.seances ?? []).flatMap(({ id }) => {
        const a = parId.get(id);
        const ligne = lignes.get(id);
        if (!a || !ligne || ligne.date < annee.date_debut || ligne.date > annee.date_fin ||
            ["annule", "a_reprogrammer"].includes(ligne.statut) || (ligne.cours && ligne.cours !== a.cours?.nom_cours)) return [];
        const groupe = groupes.includes(a.id_groupe) ? a.id_groupe : envoi.id_groupe;
        return [{ id_cours: a.id_cours, id_groupe: groupe, ligne }];
    }));
};

/** Classes et auteurs des supports actuellement visibles par l'étudiant. */
const espacesPublies = async (groupes, idCours) => {
    const sections = (await sectionsPubliees(groupes)).filter((s) => !idCours || s.id_cours === idCours);
    if (!sections.length) return [];
    const supports = await SupportCours.findAll({
        where: { id_support: sections.flatMap((s) => s.supports.map((support) => support.id_support)) },
        attributes: ["id_support", "id_user_auteur"], raw: true,
    });
    const auteurs = new Map(supports.map((support) => [support.id_support, support.id_user_auteur]));
    return sections.map((s) => ({ id_cours: s.id_cours, id_groupe: s.id_groupe, auteurs: s.supports.map((x) => auteurs.get(x.id_support)) }));
};

/** Couples visibles et sources d'enseignement, communs à la liste et à la fiche de contact. */
export const donneesCoursEtudiant = async (user, { idCours, questions = false, espaces = true } = {}) => {
    if (user?.role !== "etudiant") throw new ErreurMetier("Réservé aux étudiants", 403, "ETUDIANTS_SEULEMENT");
    const annee = await anneeCourante();
    const nomsClasses = await classesDeLAnnee(user.id_user, { annee: annee?.id_annee });
    const groupes = [...nomsClasses.keys()];
    const [seances, sections, classesAvecQuestions] = await Promise.all([
        seancesPubliees(groupes, annee, idCours), espaces ? espacesPublies(groupes, idCours) : [], questions ? classesQuestions(user) : [],
    ]);
    return { annee, groupes, nomsClasses, seances, sections, classesAvecQuestions: classesAvecQuestions.filter((s) => !idCours || s.id_cours === idCours) };
};

export const nomsEnseignants = (ids, options = {}) => Users.findAll({
    where: { id_user: [...new Set(ids.filter(Boolean))], actif: true, role: "enseignant" },
    attributes: ["id_user", "nom", "prenom"], order: [["nom", "ASC"], ["prenom", "ASC"], ["id_user", "ASC"]],
    ...options,
});

/** « Mes cours » : séances publiées, supports, questions et devoirs avec fichier. */
export const mesCours = async (user, maintenant = new Date()) => {
    const { annee, groupes, nomsClasses, seances, sections, classesAvecQuestions } = await donneesCoursEtudiant(user, { questions: true });
    const devoirs = await classesAvecDevoirs(user, groupes);
    const classes = new Map();
    for (const s of [...seances, ...sections, ...classesAvecQuestions, ...devoirs]) {
        const cle = cleClasse(s.id_cours, s.id_groupe);
        const classe = classes.get(cle) ?? { idCours: s.id_cours, idGroupe: s.id_groupe, ids: new Set(), lignes: [] };
        if (s.ligne) {
            classe.ids.add(s.ligne.id_user_enseignant);
            classe.lignes.push(s.ligne);
        }
        for (const id of s.auteurs ?? []) classe.ids.add(id);
        classe.questions_actives ||= s.questions_actives;
        classes.set(cle, classe);
    }
    const ouverts = [...sections, ...classesAvecQuestions];
    const espaces = new Set(ouverts.map((s) => cleClasse(s.id_cours, s.id_groupe)));
    const services = await servicesDesCours([...new Set(ouverts.map((s) => s.id_cours))],
        [...new Set(ouverts.map((s) => s.id_groupe))], annee);
    for (const s of services) {
        const cle = cleClasse(s.id_cours, s.id_groupe);
        if (espaces.has(cle)) classes.get(cle).ids.add(s.id_user);
    }
    const noms = await nomsEnseignants([...classes.values()].flatMap(({ ids }) => [...ids]), COMPTE_AVEC_TITRE);
    const jour = maintenant.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE });
    const heure = maintenant.toLocaleTimeString("en-GB", { timeZone: FUSEAU_ECOLE, hour: "2-digit", minute: "2-digit" });
    const resultat = await Promise.all([...classes.values()].map(async (classe) => {
        const { cours, groupe } = await chargerClasse(classe.idCours, classe.idGroupe);
        const dateHeure = (l) => `${l.date} ${l.debut}`;
        const prochaine = classe.lignes.filter((l) => dateHeure(l) >= `${jour} ${heure}`)
            .sort((a, b) => dateHeure(a).localeCompare(dateHeure(b)) || a.id - b.id)[0];
        return {
            id_cours: cours.id_cours, code_cours: cours.code_cours, nom_cours: cours.nom_cours,
            id_groupe: groupe.id_groupe, nom_groupe: groupe.nom_groupe, mes_classes: nomsClasses.get(groupe.id_groupe) ?? [],
            ...(classe.questions_actives === true && { questions_actives: true }),
            enseignants: noms.filter((n) => classe.ids.has(n.id_user)).map(vueEnseignant),
            prochaine_seance: prochaine ? { id_affectation: prochaine.id, date: prochaine.date, heure_debut: prochaine.debut, heure_fin: prochaine.fin, salle: prochaine.salle ?? null } : null,
        };
    }));
    return resultat.sort((a, b) => a.nom_cours.localeCompare(b.nom_cours, "fr"));
};
