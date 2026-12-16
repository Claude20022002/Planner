// Rôle : publie des annonces de démonstration (texte et pièce jointe) à un groupe, depuis un fichier gardé hors du dépôt ; lancé par le chef sur la base de démo.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { accorder } from "../../shared/accords.js";
import { contexteCourant } from "../contexte/etablissement.js";
import { requete } from "../models/acces.js";
import { Annonce, Groupe, Users } from "../models/index.js";
import { deposerPieceJointe, publierAnnonce } from "../services/annonces/annonces.js";
import { corpsDe, erreursAnnonces, typeDePiece } from "./annoncesFichier.js";

/**
 * Lancement : node demo/annoncesDemo.js <fichier.json>
 * Le fichier (format dans annoncesFichier.js) reste HORS du dépôt : il reprend des courriels réels de
 * l'école. Les pièces jointes sont cherchées à côté du fichier. Chaque annonce passe par le service du
 * site (publierAnnonce) au nom du premier administrateur : destinataires du groupe figés, alerte et
 * push à chacun, aucun courriel. Relancé, il ne double rien : une annonce est reconnue à son titre.
 */

/** Date du courriel d'origine sur l'annonce et sur ses alertes (le service date à l'instant de l'envoi) */
const dater = async (id, date) => {
    if (!date) return;
    const quand = new Date(`${date}:00`);
    await requete("UPDATE Annonces SET createdAt = ? WHERE id_annonce = ?", { replacements: [quand, id] });
    await requete("UPDATE Notifications SET createdAt = ?, date_envoi = ? WHERE lien = ?", { replacements: [quand, quand, `/annonces/${id}`] });
};

export const chargerAnnoncesDemo = async (donnees, dossier) => {
    const erreurs = erreursAnnonces(donnees);
    if (erreurs.length) throw new Error(`Fichier refusé :\n- ${erreurs.join("\n- ")}`);
    const groupe = await Groupe.findOne({ where: { nom_groupe: donnees.groupe }, order: [["id_groupe", "DESC"]] });
    if (!groupe) throw new Error(`Groupe « ${donnees.groupe} » introuvable.`);
    const admin = await Users.findOne({ where: { role: "admin" }, order: [["id_user", "ASC"]] });
    if (!admin) throw new Error("Il faut un administrateur dans la base.");

    const bilan = { publiees: 0, deja: 0, pieces: 0, destinataires: 0 };
    // Dans l'ordre du fichier : la dernière publiée est la plus récente, en tête de liste
    for (const a of donnees.annonces) {
        const existante = await Annonce.findOne({ where: { titre: a.titre, id_user_auteur: admin.id_user } });
        if (existante) {
            await dater(existante.id_annonce, a.date);
            bilan.deja += 1;
            continue;
        }
        const { id, destinataires } = await publierAnnonce(admin, { titre: a.titre, corps: corpsDe(a.corps), portee: "groupe", id_cible: groupe.id_groupe, public: "etudiants", envoyer_email: false });
        await dater(id, a.date);
        bilan.publiees += 1;
        bilan.destinataires = Math.max(bilan.destinataires, destinataires);
        if (a.piece_jointe) {
            const chemin = path.resolve(dossier, a.piece_jointe);
            await deposerPieceJointe(admin, id, { contenu: fs.readFileSync(chemin), type: typeDePiece(chemin), nom: path.basename(chemin) });
            bilan.pieces += 1;
        }
    }
    return bilan;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    const fichier = process.argv[2];
    if (!fichier) {
        console.error("Usage : node demo/annoncesDemo.js <fichier.json hors du dépôt>");
        process.exit(1);
    }
    try {
        // Connexion de l’établissement par défaut (models/index.js), comme le serveur
        await contexteCourant().sequelize.authenticate();
        const bilan = await chargerAnnoncesDemo(JSON.parse(fs.readFileSync(fichier, "utf8")), path.dirname(path.resolve(fichier)));
        console.log(`Annonces de démo : ${accorder(bilan.publiees, "publiée", "publiées")} (${accorder(bilan.destinataires, "destinataire", "destinataires")}), ${accorder(bilan.pieces, "pièce jointe", "pièces jointes")}, ${bilan.deja} déjà là.`);
        // Les envois push partent après l'écriture : les laisser finir avant de fermer la connexion
        if (bilan.publiees) await new Promise((fin) => setTimeout(fin, 3000));
    } finally {
        await contexteCourant().sequelize.close();
    }
}
