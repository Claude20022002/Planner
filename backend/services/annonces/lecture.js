// Rôle : lire les annonces, leurs pièces et leurs accusés de lecture.
import { Annonce, AnnonceDestinataire, AnnoncePieceJointe, Campus, Filiere, Groupe, Notification, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";

const unique = (valeurs) => [...new Set(valeurs.filter((v) => v !== null && v !== undefined))];
export const lienAnnonce = (id) => `/annonces/${id}`;

/** Libellé lisible de la cible : « Tout l'établissement », « IIIA · 4A », « Groupe TD1 »… */
export const libellesCibles = async (annonces) => {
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

export const ATTRIBUTS_AUTEUR = ["id_user", "prenom", "nom", "role"];
export const ATTRIBUTS_PIECE = ["nom", "type_mime", "taille"];

const chargerAnnoncesRecues = async (idUser, { limite = 50, filtreAnnonce } = {}) => {
    const annonceIncluse = { model: Annonce, as: "annonce", required: true, where: filtreAnnonce };
    const liens = await AnnonceDestinataire.findAll({
        where: { id_user: idUser },
        include: [{
            ...annonceIncluse,
            include: [
                { model: Users, as: "auteur", attributes: ATTRIBUTS_AUTEUR },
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

// ── Lecture ──────────────────────────────────────────────────────────────

export const pieceVue = (p) => (p ? { nom: p.nom, type: p.type_mime, taille: p.taille } : null);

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
            cible: libelle(a),
            auteur: a.auteur ? { prenom: a.auteur.prenom, nom: a.auteur.nom, role: a.auteur.role } : null,
            date: a.createdAt,
            lu_le,
            piece_jointe: pieceVue(a.pieceJointe),
        })),
    };
};

/** L'annonce si l'utilisateur en est destinataire, auteur ou administrateur ; sinon 404. */
export const annonceVisible = async (user, id) => {
    const annonce = await Annonce.findByPk(id, { include: [{ model: Users, as: "auteur", attributes: ATTRIBUTS_AUTEUR }, { model: AnnoncePieceJointe, as: "pieceJointe", attributes: ATTRIBUTS_PIECE }] });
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
        cible: libelle(a),
        public: a.public,
        auteur: a.auteur ? { prenom: a.auteur.prenom, nom: a.auteur.nom, role: a.auteur.role } : null,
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
