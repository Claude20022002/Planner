// Rôle : lire les annonces visibles, leurs pièces et leurs accusés de lecture.
import { fn, col, literal } from "sequelize";
import { Annonce, AnnonceDestinataire, AnnoncePieceJointe, Campus, Filiere, Groupe, Notification, Users } from "../../models/index.js";
import { COMPTE_AVEC_TITRE, titreDe } from "../enseignants/titres.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { droitsDe } from "./droits.js";

const unique = (valeurs) => [...new Set(valeurs.filter((v) => v !== null && v !== undefined))];

/** Lien utilisé dans les notifications et les accusés de lecture. */
export const lienAnnonce = (id) => `/annonces/${id}`;

/** Libellé lisible de la cible : « Tout l'établissement », « IIIA · 4A », « Groupe TD1 »… */
const libellesCibles = async (annonces) => {
    const ids = (portee) => unique(annonces.filter((a) => a.portee === portee || (portee === "filiere" && a.portee === "niveau")).map((a) => a.id_cible));
    const [campus, filieres, groupes] = await Promise.all([
        Campus.findAll({ where: { id_campus: ids("campus") }, attributes: ["id_campus", "nom"] }),
        Filiere.findAll({ where: { id_filiere: ids("filiere") }, attributes: ["id_filiere", "code_filiere"] }),
        Groupe.findAll({ where: { id_groupe: ids("groupe") }, attributes: ["id_groupe", "nom_groupe"] }),
    ]);
    const nomCampus = new Map(campus.map((c) => [c.id_campus, c.nom]));
    const codeFiliere = new Map(filieres.map((f) => [f.id_filiere, f.code_filiere]));
    const nomGroupe = new Map(groupes.map((g) => [g.id_groupe, g.nom_groupe]));
    return (a) => {
        if (a.portee === "etablissement") return "Tout l'établissement";
        if (a.portee === "campus") return `Campus ${nomCampus.get(a.id_cible) ?? ""}`.trim();
        if (a.portee === "filiere") return codeFiliere.get(a.id_cible) ?? "Filière";
        if (a.portee === "niveau") return `${codeFiliere.get(a.id_cible) ?? "Filière"} · ${a.niveau}`;
        return `Groupe ${nomGroupe.get(a.id_cible) ?? ""}`.trim();
    };
};

const ATTRIBUTS_AUTEUR = ["id_user", "prenom", "nom", "role"];
/** Auteur lu par un destinataire : avec son titre, s'il en a choisi un. */
const AUTEUR = { model: Users, as: "auteur", ...COMPTE_AVEC_TITRE, attributes: [...COMPTE_AVEC_TITRE.attributes, "role"] };
const vueAuteur = (auteur) => {
    if (!auteur) return null;
    const titre = titreDe(auteur);
    return { prenom: auteur.prenom, nom: auteur.nom, role: auteur.role, ...(titre && { titre }) };
};
const ATTRIBUTS_PIECE = ["nom", "type_mime", "taille"];
/** Métadonnées de la pièce jointe pour l’API. */
export const pieceVue = (p) => (p ? { nom: p.nom, type: p.type_mime, taille: p.taille } : null);

const chargerAnnoncesRecues = async (idUser, { limite = 50, filtreAnnonce } = {}) => {
    const annonceIncluse = { model: Annonce, as: "annonce", required: true, where: filtreAnnonce };
    const liens = await AnnonceDestinataire.findAll({
        where: { id_user: idUser },
        include: [{
            ...annonceIncluse,
            include: [
                AUTEUR,
                { model: AnnoncePieceJointe, as: "pieceJointe", attributes: ATTRIBUTS_PIECE },
            ],
        }],
        order: [[{ model: Annonce, as: "annonce" }, "createdAt", "DESC"]],
        limit: Math.min(Math.max(Number(limite) || 50, 1), 200),
    });
    const nonLues = await AnnonceDestinataire.count({
        where: { id_user: idUser, lu_le: null },
        ...(filtreAnnonce && { include: [annonceIncluse] }),
    });
    return { liens, nonLues };
};

/** Annonces reçues, de la plus récente à la plus ancienne, avec le nombre de non-lues. */
export const annoncesRecues = async (user, options = {}) => {
    const { liens, nonLues } = await chargerAnnoncesRecues(user.id_user, options);
    const libelle = await libellesCibles(liens.map((l) => l.annonce));
    return {
        non_lues: nonLues,
        annonces: liens.map(({ annonce: a, lu_le }) => ({
            id: a.id_annonce,
            titre: a.titre,
            corps: a.corps,
            signature: a.signature,
            cible: libelle(a),
            auteur: vueAuteur(a.auteur),
            date: a.createdAt,
            lu_le,
            piece_jointe: pieceVue(a.pieceJointe),
        })),
    };
};

/** Résout une annonce dans la base courante et vérifie son droit de lecture. */
export const annonceVisible = async (user, id) => {
    const annonce = await Annonce.findByPk(id, { include: [AUTEUR, { model: AnnoncePieceJointe, as: "pieceJointe", attributes: ATTRIBUTS_PIECE }] });
    if (!annonce) throw new ErreurMetier("Annonce introuvable", 404);
    const auteur = user.role === "admin" || annonce.id_user_auteur === user.id_user;
    const lien = auteur ? null : await AnnonceDestinataire.findOne({ where: { id_annonce: annonce.id_annonce, id_user: user.id_user } });
    if (!auteur && !lien) throw new ErreurMetier("Annonce introuvable", 404);
    return { annonce, auteur, lien };
};

export const detailAnnonce = async (user, id) => {
    const { annonce: a, auteur, lien } = await annonceVisible(user, id);
    const libelle = await libellesCibles([a]);
    return {
        id: a.id_annonce,
        titre: a.titre,
        corps: a.corps,
        signature: a.signature,
        cible: libelle(a),
        public: a.public,
        auteur: vueAuteur(a.auteur),
        date: a.createdAt,
        lu_le: lien?.lu_le ?? null,
        piece_jointe: pieceVue(a.pieceJointe),
        est_auteur: auteur,
    };
};

/** Accusé de lecture : la première lecture compte ; la notification de l'annonce passe en lue. */
export const marquerLue = async (user, id) => {
    const lien = await AnnonceDestinataire.findOne({ where: { id_annonce: id, id_user: user.id_user } });
    if (!lien) throw new ErreurMetier("Annonce introuvable", 404);
    if (!lien.lu_le) await lien.update({ lu_le: new Date() });
    await Notification.update({ lue: true }, { where: { id_user: user.id_user, lien: lienAnnonce(id), lue: false } });
    return { lu_le: lien.lu_le };
};

// ── Suivi par l'auteur ───────────────────────────────────────────────────

/** Annonces envoyées (toutes pour l'administration), avec le nombre de lus. */
export const annoncesEnvoyees = async (user) => {
    await droitsDe(user);
    const annonces = await Annonce.findAll({
        where: user.role === "admin" ? {} : { id_user_auteur: user.id_user },
        include: [{ model: Users, as: "auteur", attributes: ATTRIBUTS_AUTEUR }, { model: AnnoncePieceJointe, as: "pieceJointe", attributes: ATTRIBUTS_PIECE }],
        order: [["createdAt", "DESC"]],
        limit: 200,
    });
    if (!annonces.length) return [];
    const stats = await AnnonceDestinataire.findAll({
        where: { id_annonce: annonces.map((a) => a.id_annonce) },
        attributes: ["id_annonce", [fn("COUNT", col("id_user")), "total"], [fn("SUM", literal("lu_le IS NOT NULL")), "lus"]],
        group: ["id_annonce"],
        raw: true,
    });
    const parAnnonce = new Map(stats.map((s) => [s.id_annonce, { total: Number(s.total), lus: Number(s.lus) }]));
    const libelle = await libellesCibles(annonces);
    return annonces.map((a) => ({
        id: a.id_annonce,
        titre: a.titre,
        corps: a.corps,
        signature: a.signature,
        cible: libelle(a),
        public: a.public,
        envoyer_email: a.envoyer_email,
        auteur: a.auteur ? { prenom: a.auteur.prenom, nom: a.auteur.nom, role: a.auteur.role } : null,
        date: a.createdAt,
        relancee_le: a.relancee_le,
        piece_jointe: pieceVue(a.pieceJointe),
        destinataires: parAnnonce.get(a.id_annonce)?.total ?? 0,
        lus: parAnnonce.get(a.id_annonce)?.lus ?? 0,
    }));
};
