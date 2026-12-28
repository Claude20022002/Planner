import crypto from "node:crypto";
import { Op } from "sequelize";
import { Cours, DelaiDevoir, Devoir, DevoirRendu, FichierDevoir, Groupe, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { inscritsDuModule, peutProposerDansModule } from "../jeux/jeux.js";
import { mesClasses, peutViserClasse } from "../planning/mesClasses.js";
import { butEtNotion } from "../activites/but.js";
import { aDroit } from "../habilitations/matrice.js";
import { DUREE_LIEN_SECONDES, deposerObjet, lienSigne, supprimerObjet } from "../bibliotheque/stockage.js";
import { devoirFichierOuErreur, estVise, etudiantsVises, exigerGestion, exigerVisible, peutGerer } from "./accesDevoir.js";
import { themeDuDevoir, vueTheme } from "./themes.js";
import { verifierFichierDevoir } from "./fichiers.js";
import { notifierDevoirCorrige, notifierNouveauDevoirFichier } from "./notificationsFichier.js";
import { limitesDe, refusDeCopie } from "./reglesDepot.js";
import { reglesALaCreation } from "./reglesDepotDevoir.js";
import { dateAVenir, depotRefuse, echeancesDe, enTeteDevoir, estEnRetard, lireRegle } from "./reglesRetard.js";

/**
 * Devoirs avec rendu de fichier (COU-02) : création, énoncé, copie et note.
 * Le fichier est dans MinIO (domaine `devoirs`).
 * « Nouveau devoir » à la création, « Devoir corrigé » à la première note (lot c).
 * Un étudiant hors de la classe, ou la copie d'un autre, répond 404.
 */

const MODES = ["fichier", "papier"];

const coursOuErreur = async (idCours) => {
    const id = Number(idCours);
    const cours = Number.isInteger(id) && id > 0 ? await Cours.findByPk(id) : null;
    if (!cours) throw new ErreurMetier("Module introuvable", 404);
    return cours;
};

const vueRendu = (r) =>
    r
        ? {
              note: r.note === null ? null : Number(r.note),
              commentaire: r.commentaire ?? null,
              en_retard: Boolean(r.en_retard),
              mode_rendu: r.mode_rendu ?? null,
              rendu_le: r.rendu_le,
          }
        : null;

const metaFichier = (f) => (f ? { nom: f.nom, type_mime: f.type_mime, taille: f.taille } : null);

const lienDe = async (fichier) => {
    const url = await lienSigne(fichier.cle_objet, { nom: fichier.nom, type_mime: fichier.type_mime });
    return { url, expire_dans: DUREE_LIEN_SECONDES, nom: fichier.nom, type_mime: fichier.type_mime, taille: fichier.taille };
};

/**
 * Range un fichier déjà vérifié (énoncé : idUser nul) et remplace l'objet précédent.
 * @param {number|null} idUser
 */
const ranger = async (devoir, idUser, verifie) => {
    const uid = crypto.randomUUID();
    const cle = await deposerObjet("devoirs", uid, verifie);
    try {
        const existant = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idUser } });
        const ancienne = existant?.cle_objet ?? null;
        const champs = { nom: verifie.nom, type_mime: verifie.type_mime, taille: verifie.taille, cle_objet: cle, empreinte: verifie.empreinte, contenu: null };
        const ligne = existant ? await existant.update(champs) : await FichierDevoir.create({ id_devoir: devoir.id_devoir, id_user: idUser, ...champs });
        if (ancienne) await supprimerObjet(ancienne).catch(() => {});
        return { ligne, remplace: Boolean(existant) };
    } catch (erreur) {
        await supprimerObjet(cle).catch(() => {});
        throw erreur;
    }
};

/** Délai accordé à cet étudiant, ou nul. */
const delaiDe = async (devoir, idUser) =>
    (await DelaiDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idUser }, attributes: ["jusqu_au"] }))?.jusqu_au ?? null;

/** Créer un devoir fichier dans l'une de ses classes. Une notification par étudiant visé. */
export const creerDevoirFichier = async (user, donnees = {}) => {
    const { titre, consignes = null, id_cours: idCours, id_groupe: idGroupe = null, date_limite: dateLimite } = donnees;
    // ADM-01 (R87) : le droit nommé, pas l'image de compatibilité Users.role (le rôle 4 lit sans donner)
    if (!aDroit(user, "devoirs.ecrire")) throw new ErreurMetier("Réservé aux enseignants", 403, "droit_requis");
    const cours = await coursOuErreur(idCours);
    const classes = await mesClasses(user);
    if (!(await peutProposerDansModule(user, cours)) && !classes.some((c) => c.id_cours === cours.id_cours)) {
        throw new ErreurMetier("Vous ne pouvez donner un devoir que dans vos modules", 403);
    }
    const limite = dateAVenir(dateLimite, "date_limite doit être une date à venir (un an au plus)");
    const regle = lireRegle(donnees, limite);
    const reglesDepot = reglesALaCreation(donnees);
    if (typeof titre !== "string" || !titre.trim()) throw new ErreurMetier("Le titre est obligatoire", 400);
    const texteConsignes = typeof consignes === "string" ? consignes.trim() : "";
    if (texteConsignes.length > 5000) throw new ErreurMetier("Les consignes tiennent en 5 000 caractères au plus", 400);

    let groupe = null;
    const groupesDuModule = (await inscritsDuModule(cours.id_cours)).groupes;
    if (idGroupe !== null && idGroupe !== undefined && idGroupe !== "") {
        groupe = await Groupe.findByPk(Number(idGroupe));
        if (!groupe || !groupesDuModule.includes(groupe.id_groupe)) throw new ErreurMetier("Ce groupe ne suit pas ce module", 400);
        if (!(await peutViserClasse(user, cours, groupe.id_groupe, { classes }))) throw new ErreurMetier("Ce groupe n'est pas l'une de vos classes dans ce module", 403);
    } else if (!(await peutViserClasse(user, cours, null, { classes, groupesDuModule }))) {
        throw new ErreurMetier("D'autres enseignants ont des classes dans ce module : choisissez l'une de vos classes", 400);
    }

    const theme = await themeDuDevoir(user, donnees.id_section, { cours, groupe });

    const devoir = await Devoir.create({
        type: "fichier",
        titre: titre.trim().slice(0, 255),
        consignes: texteConsignes || null,
        quiz_id: null,
        questions: null,
        ...butEtNotion(donnees, "verifier"),
        id_cours: cours.id_cours,
        id_groupe: groupe?.id_groupe ?? null,
        id_section: theme?.id_section ?? null,
        id_user_enseignant: user.id_user,
        date_limite: limite,
        ...regle,
        ...reglesDepot,
    });
    const notifies = await notifierNouveauDevoirFichier(devoir, await etudiantsVises(devoir));
    return { devoir: { ...enTeteDevoir(devoir), theme: vueTheme(theme) }, notifies };
};

/** Détail visible par l'enseignant de la classe ou un étudiant visé. */
export const detailDevoirFichier = async (user, id) => {
    const devoir = await devoirFichierOuErreur(id);
    const role = await exigerVisible(user, devoir);
    const enonce = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: null } });
    if (role === "etudiant") {
        const copie = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: user.id_user } });
        const rendu = await DevoirRendu.findOne({ where: { id_devoir: devoir.id_devoir, id_user: user.id_user } });
        return { devoir: enTeteDevoir(devoir, await delaiDe(devoir, user.id_user)), enonce: metaFichier(enonce), copie: metaFichier(copie), rendu: vueRendu(rendu) };
    }
    const [fichiers, rendus, delais, ids] = await Promise.all([
        FichierDevoir.findAll({ where: { id_devoir: devoir.id_devoir, id_user: { [Op.ne]: null } } }),
        DevoirRendu.findAll({ where: { id_devoir: devoir.id_devoir } }),
        DelaiDevoir.findAll({ where: { id_devoir: devoir.id_devoir } }),
        etudiantsVises(devoir),
    ]);
    const parFichier = new Map(fichiers.map((f) => [f.id_user, f]));
    const parRendu = new Map(rendus.map((r) => [r.id_user, r]));
    const parDelai = new Map(delais.map((d) => [d.id_user, d.jusqu_au]));
    const etudiants = ids.length ? await Users.findAll({ where: { id_user: ids, actif: true }, attributes: ["id_user", "nom", "prenom"] }) : [];
    return {
        devoir: enTeteDevoir(devoir),
        enonce: metaFichier(enonce),
        copies: etudiants.map((e) => ({
            id_user: e.id_user,
            nom: e.nom,
            prenom: e.prenom,
            fichier: metaFichier(parFichier.get(e.id_user)),
            rendu: vueRendu(parRendu.get(e.id_user)),
            delai: parDelai.get(e.id_user) ?? null,
        })),
    };
};

/** Déposer ou remplacer l'énoncé (enseignant de la classe). */
export const deposerEnonce = async (user, id, fichier) => {
    const devoir = await exigerGestion(user, id);
    const { ligne, remplace } = await ranger(devoir, null, verifierFichierDevoir(fichier));
    return { ...metaFichier(ligne), remplace };
};

/** Lien signé de l'énoncé, poids inclus (N3). Étudiant hors classe : 404. */
export const lireEnonce = async (user, id) => {
    const devoir = await devoirFichierOuErreur(id);
    await exigerVisible(user, devoir);
    const enonce = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: null } });
    if (!enonce?.cle_objet) throw new ErreurMetier("Devoir introuvable", 404);
    return lienDe(enonce);
};

/**
 * Déposer ou remplacer sa copie. Après la date limite, la règle du devoir décide : marquée en retard, ou 409 DEPOT_FERME.
 * Une fois noté : 409. Type ou poids hors des règles de dépôt (COU-17) : refus avec les dates de cet étudiant, rien n'est rangé.
 */
export const deposerCopie = async (user, id, fichier) => {
    const devoir = await devoirFichierOuErreur(id);
    if (!(await estVise(devoir, user))) throw new ErreurMetier("Devoir introuvable", 404);
    const rendu = await DevoirRendu.findOne({ where: { id_devoir: devoir.id_devoir, id_user: user.id_user } });
    if (rendu && rendu.note !== null) throw new ErreurMetier("La copie est déjà notée", 409);
    // L'heure d'arrivée fait foi, avant de ranger le fichier : un stockage lent ne met personne en retard
    const arrivee = new Date();
    const dates = echeancesDe(devoir, await delaiDe(devoir, user.id_user));
    if (depotRefuse(dates, arrivee)) throw new ErreurMetier("Le dépôt est fermé pour ce devoir", 409, "DEPOT_FERME");
    const verifie = verifierFichierDevoir(fichier);
    // Avant de ranger : un remplacement refusé garde la copie précédente
    const refus = refusDeCopie(verifie, limitesDe(devoir));
    if (refus) throw new ErreurMetier(refus.message, refus.status, refus.code, { date_limite: dates.limite, date_fermeture: dates.fermeture, heure_serveur: new Date() });
    const { ligne, remplace } = await ranger(devoir, user.id_user, verifie);
    const enRetard = estEnRetard(dates, arrivee);
    if (rendu) await rendu.update({ en_retard: enRetard, rendu_le: arrivee, mode_rendu: "fichier" });
    else {
        await DevoirRendu.create({
            id_devoir: devoir.id_devoir,
            id_user: user.id_user,
            reponses: null,
            note: null,
            en_retard: enRetard,
            rendu_le: arrivee,
            mode_rendu: "fichier",
        });
    }
    return { ...metaFichier(ligne), en_retard: enRetard, remplace };
};

/**
 * Lien signé d'une copie. L'étudiant ne lit que la sienne (404 sinon).
 * L'enseignant de la classe lit la copie d'un étudiant visé.
 * @param {number|string} [idCible] défaut : l'étudiant connecté
 */
export const lireCopie = async (user, id, idCible) => {
    const devoir = await devoirFichierOuErreur(id);
    const idUser = Number(idCible ?? user.id_user);
    if (!Number.isInteger(idUser) || idUser <= 0) throw new ErreurMetier("Devoir introuvable", 404);
    if (user.role === "etudiant") {
        if (!(await estVise(devoir, user)) || idUser !== user.id_user) throw new ErreurMetier("Devoir introuvable", 404);
    } else if (!(await peutGerer(user, devoir))) {
        throw new ErreurMetier(user.role === "enseignant" ? "Ce devoir n'est pas dans vos classes" : "Devoir introuvable", user.role === "enseignant" ? 403 : 404);
    } else if (!(await etudiantsVises(devoir)).includes(idUser)) {
        throw new ErreurMetier("Devoir introuvable", 404);
    }
    const copie = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idUser } });
    if (!copie?.cle_objet) throw new ErreurMetier("Devoir introuvable", 404);
    const rendu = await DevoirRendu.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idUser } });
    return { ...(await lienDe(copie)), en_retard: Boolean(rendu?.en_retard) };
};

/** Noter sur 20, avec ou sans fichier déposé (rendu papier, EP-18). Une notification à la première note. */
export const noterCopie = async (user, id, idUser, donnees = {}) => {
    const devoir = await exigerGestion(user, id);
    const idCible = Number(idUser);
    if (!Number.isInteger(idCible) || !(await etudiantsVises(devoir)).includes(idCible)) throw new ErreurMetier("Devoir introuvable", 404);
    const note = Number(donnees.note);
    if (!Number.isFinite(note) || note < 0 || note > 20) throw new ErreurMetier("La note est un nombre entre 0 et 20", 400);
    const noteRonde = Math.round(note * 100) / 100;
    const commentaire = typeof donnees.commentaire === "string" && donnees.commentaire.trim() ? donnees.commentaire.trim().slice(0, 2000) : null;
    const fichier = await FichierDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idCible } });
    const mode = fichier?.cle_objet ? "fichier" : "papier";
    if (!MODES.includes(mode)) throw new ErreurMetier("Mode de rendu inconnu", 400);
    const [rendu, cree] = await DevoirRendu.findOrCreate({
        where: { id_devoir: devoir.id_devoir, id_user: idCible },
        defaults: { reponses: null, note: noteRonde, commentaire, note_le: new Date(), en_retard: false, rendu_le: new Date(), mode_rendu: mode },
    });
    const premiereNote = cree || rendu.note === null;
    if (!cree) await rendu.update({ note: noteRonde, commentaire, note_le: new Date(), mode_rendu: mode });
    if (premiereNote) await notifierDevoirCorrige(devoir, idCible, noteRonde);
    return { id_user: idCible, note: noteRonde, commentaire, mode_rendu: mode, en_retard: Boolean(rendu.en_retard) };
};
