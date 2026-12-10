// Rôle : charge un emploi du temps de démonstration (séances d'un groupe, jours sans cours) depuis un fichier gardé hors du dépôt ; lancé par le chef sur la base de démo.
import crypto from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { Op } from "sequelize";
import { accorder } from "../../shared/accords.js";
import { contexteCourant } from "../contexte/etablissement.js";
import { enTransaction } from "../models/acces.js";
import { Affectation, Appartenir, Campus, Cours, Creneau, Enseignant, Evenement, Groupe, Salle, Users } from "../models/index.js";
import { creerNotification } from "../utils/notificationHelper.js";
import { hashPassword } from "../utils/passwordHelper.js";
import { champsEvenement, codeCours, dureeMinutes, erreursFichier, jourDe, messageReport, periode } from "./edtFichier.js";

/**
 * Lancement : node demo/edtDemo.js <fichier.json> [--remplacer]
 * Le fichier (format dans edtFichier.js) reste HORS du dépôt : il porte un emploi du temps réel.
 * Le groupe doit exister (seed.js). Cours, salles, créneaux et enseignants manquants sont créés ;
 * un enseignant créé ici n'a pas de mot de passe connu (il ne peut pas se connecter).
 * --remplacer retire d'abord les séances du groupe sur la période du fichier (base de démo seulement).
 * Relancé, il ne double rien : une séance est reconnue à sa date, son créneau et son groupe.
 */

const slug = (texte) => String(texte).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** « M. NOM » ou « Mme NOM » → civilité en prénom, nom en nom : l'application affiche « M. NOM » */
const decouperEnseignant = (texte) => {
    const m = String(texte).trim().match(/^(M\.|Mme)\s*(.+)$/);
    return m ? { prenom: m[1], nom: m[2].trim() } : { prenom: "", nom: String(texte).trim() };
};

const enseignantPour = async (texte, memo) => {
    if (memo.has(texte)) return memo.get(texte);
    const email = `edt-demo-${slug(texte)}@demo.invalid`;
    let user = await Users.findOne({ where: { email } });
    if (!user) {
        const { prenom, nom } = decouperEnseignant(texte);
        user = await Users.create({ nom, prenom: prenom || "-", email, identifiant: email, role: "enseignant", actif: true, password_hash: await hashPassword(crypto.randomBytes(24).toString("hex")) });
        await Enseignant.findOrCreate({ where: { id_user: user.id_user }, defaults: { id_user: user.id_user, specialite: "Démonstration", departement: "Démonstration" } });
    }
    memo.set(texte, user);
    return user;
};

export const chargerEdtDemo = async (donnees, { remplacer = false } = {}) => {
    const erreurs = erreursFichier(donnees);
    if (erreurs.length) throw new Error(`Fichier refusé :\n- ${erreurs.join("\n- ")}`);
    const groupe = await Groupe.findOne({ where: { nom_groupe: donnees.groupe }, order: [["id_groupe", "DESC"]] });
    if (!groupe) throw new Error(`Groupe « ${donnees.groupe} » introuvable : lancer d'abord seed.js, ou corriger son nom.`);
    const admin = await Users.findOne({ where: { role: "admin" }, order: [["id_user", "ASC"]] });
    const campus = donnees.campus ? await Campus.findOne({ where: { code: donnees.campus } }) : await Campus.findOne();
    if (!admin || !campus) throw new Error("Il faut un administrateur et un campus dans la base.");

    return enTransaction(async () => {
        const bilan = { retirees: 0, seances: 0, cours: 0, evenements: 0 };
        if (remplacer) {
            const { du, au } = periode(donnees.seances);
            // La promotion et ses groupes de TD : sinon les séances générées avant s'ajouteraient aux nouvelles
            const sousGroupes = await Groupe.findAll({ where: { id_groupe_parent: groupe.id_groupe }, attributes: ["id_groupe"] });
            const groupes = [groupe.id_groupe, ...sousGroupes.map((g) => g.id_groupe)];
            bilan.retirees = await Affectation.destroy({ where: { id_groupe: { [Op.in]: groupes }, date_seance: { [Op.between]: [du, au] } } });
        }
        const enseignants = new Map();
        const reports = [];
        for (const s of donnees.seances) {
            const [cours, coursCree] = await Cours.findOrCreate({
                where: { nom_cours: s.cours, id_filiere: groupe.id_filiere },
                defaults: { code_cours: codeCours(s.cours), nom_cours: s.cours, niveau: groupe.niveau, volume_horaire: 21, type_cours: s.type || "CM", semestre: donnees.semestre || "S1", id_filiere: groupe.id_filiere },
            });
            if (coursCree) bilan.cours += 1;
            const [creneau] = await Creneau.findOrCreate({
                where: { jour_semaine: jourDe(s.date), heure_debut: `${s.debut}:00`, heure_fin: `${s.fin}:00`, regime: "initiale", variante: "normale" },
                defaults: { duree_minutes: dureeMinutes(s.debut, s.fin) },
            });
            const salle = s.salle
                ? (await Salle.findOrCreate({ where: { nom_salle: s.salle }, defaults: { nom_salle: s.salle, type_salle: "Salle de cours", capacite: 40, id_campus: campus.id_campus, etage: Number.isInteger(s.etage) ? s.etage : null, batiment: s.batiment ?? null } }))[0]
                : null;
            const enseignant = await enseignantPour(s.enseignant, enseignants);
            const [, cree] = await Affectation.findOrCreate({
                where: { date_seance: s.date, id_creneau: creneau.id_creneau, id_groupe: groupe.id_groupe },
                defaults: { id_cours: cours.id_cours, id_user_enseignant: enseignant.id_user, id_salle: salle?.id_salle ?? null, id_user_admin: admin.id_user, statut: s.statut || "planifie", commentaire: s.motif ?? s.commentaire ?? (s.distanciel ? "En distanciel" : null) },
            });
            if (cree) bilan.seances += 1;
            if (cree && s.notifier) reports.push(s);
        }
        for (const e of donnees.evenements ?? []) {
            const champs = champsEvenement(e);
            const [evenement, cree] = await Evenement.findOrCreate({
                where: { titre: e.titre, date_debut: e.date, portee: "groupe", id_cible: groupe.id_groupe },
                defaults: { ...champs, id_user_createur: admin.id_user },
            });
            // Relancé, le fichier fait foi : horaires et description mis à jour
            if (!cree) await evenement.update(champs);
            if (cree) bilan.evenements += 1;
        }
        if (donnees.etudiant) {
            const etudiant = await Users.findOne({ where: { [Op.or]: [{ email: donnees.etudiant }, { identifiant: donnees.etudiant }] } });
            if (etudiant) await Appartenir.findOrCreate({ where: { id_user_etudiant: etudiant.id_user, id_groupe: groupe.id_groupe } });
            // Une séance reportée prévient l'étudiant, comme le courriel de la planification, mais dans l'application
            for (const message of etudiant ? messageReport(reports) : []) {
                await creerNotification({ id_user: etudiant.id_user, ...message, type_notification: "warning" });
                bilan.alertes = (bilan.alertes ?? 0) + 1;
            }
        }
        return bilan;
    });
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    const fichier = process.argv[2];
    if (!fichier) {
        console.error("Usage : node demo/edtDemo.js <fichier.json hors du dépôt> [--remplacer]");
        process.exit(1);
    }
    try {
        // Connexion de l’établissement par défaut (models/index.js), comme le serveur
        await contexteCourant().sequelize.authenticate();
        const bilan = await chargerEdtDemo(JSON.parse(fs.readFileSync(fichier, "utf8")), { remplacer: process.argv.includes("--remplacer") });
        console.log(`Emploi du temps de démo : ${accorder(bilan.seances, "séance ajoutée", "séances ajoutées")}, ${accorder(bilan.cours, "cours créé", "cours créés")}, ${accorder(bilan.evenements, "événement ajouté", "événements ajoutés")}, ${accorder(bilan.retirees, "ancienne séance retirée", "anciennes séances retirées")}, ${accorder(bilan.alertes ?? 0, "alerte envoyée", "alertes envoyées")}.`);
        // L'envoi push d'une alerte part après l'écriture : le laisser finir avant de fermer la connexion
        if (bilan.alertes) await new Promise((fin) => setTimeout(fin, 3000));
    } finally {
        await contexteCourant().sequelize.close();
    }
}
