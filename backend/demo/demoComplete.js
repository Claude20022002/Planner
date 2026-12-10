// Rôle : démo complète de l'application pour un compte étudiant (plan mob-ab-c-demo-complete) : présences et absences, calendrier de l'année, examens, puis les contenus des classes ; lancé par le chef sur la base de démo seulement.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { Op } from "sequelize";
import { accorder } from "../../shared/accords.js";
import { contexteCourant } from "../contexte/etablissement.js";
import { requete } from "../models/acces.js";
import {
    AnneeUniversitaire, Appartenir, ConfigurationEtablissement, Etudiant, Evenement, Groupe, Notification, Periode, PlacementExamen, Presence, Salle,
    SessionExamen, SessionExamenGroupe, SessionExamenSalle, Users,
} from "../models/index.js";
import { creerNotification } from "../utils/notificationHelper.js";
import { chargerDevoirs, chargerQuestions, chargerSondage, chargerSupports, coursNomme, idsCamarades } from "./demoCompleteCours.js";
import { erreursDemo, presencesAFaire, refusDeLancer, semestreDe } from "./demoCompleteFichier.js";

/**
 * Lancement : node demo/demoComplete.js <fichier.json hors du dépôt>
 * Le fichier (format dans demoCompleteFichier.js) reste HORS du dépôt : il porte le calendrier réel de l'école.
 * Relancé, il ne double rien : chaque ligne est retrouvée avant d'être créée.
 * Refuse de tourner en production, ou sur une base dont le nom ne commence pas par « planner_mob ».
 */


const deuxChiffres = (n) => String(n).padStart(2, "0");
const heureLocale = (d) => `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())} ${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;

/** Rattache des étudiants fictifs du même niveau au groupe, jusqu'au nombre voulu de camarades */
const rattacherCamarades = async ({ camarades }, groupe, etudiant, bilan) => {
    const liens = await Appartenir.findAll({ where: { id_groupe: groupe.id_groupe }, attributes: ["id_user_etudiant"], raw: true });
    const deja = idsCamarades(liens, etudiant.id_user);
    const manquants = Math.max(0, (camarades?.nombre ?? 0) - deja.length);
    if (manquants) {
        const candidats = await Etudiant.findAll({
            where: { niveau: { [Op.like]: `${camarades.niveau ?? ""}%` }, id_user: { [Op.notIn]: [etudiant.id_user, ...deja] } },
            attributes: ["id_user"], order: [["id_user", "ASC"]], limit: manquants, raw: true,
        });
        for (const c of candidats) await Appartenir.findOrCreate({ where: { id_user_etudiant: c.id_user, id_groupe: groupe.id_groupe } });
        bilan.camarades += candidats.length;
        return [...deja, ...candidats.map((c) => c.id_user)].sort((a, b) => a - b);
    }
    return deja;
};

const chargerPresences = async (donnees, groupe, etudiant, bilan) => {
    const [seances] = await requete(
        `SELECT a.id_affectation, DATE_FORMAT(a.date_seance, '%Y-%m-%d') AS date, TIME_FORMAT(c.heure_debut, '%H:%i') AS debut,
                TIME_FORMAT(c.heure_fin, '%H:%i') AS fin, a.id_salle IS NULL AS distanciel
         FROM Affectations a JOIN Creneaux c ON c.id_creneau = a.id_creneau
         WHERE a.id_groupe = :groupe AND a.statut NOT IN ('annule', 'reporte', 'a_reprogrammer')`,
        { replacements: { groupe: groupe.id_groupe } }
    );
    const { presences, absentes, introuvables } = presencesAFaire(seances.map((s) => ({ ...s, distanciel: Boolean(s.distanciel) })), donnees.absences, heureLocale(new Date()));
    for (const p of presences) {
        const [, cree] = await Presence.findOrCreate({ where: { id_affectation: p.id_affectation, id_user: etudiant.id_user }, defaults: { source: p.source, marque_le: new Date(p.marque_le.replace(" ", "T")), statut: "present" } });
        if (cree) bilan.presences += 1;
    }
    // Une absence voulue le reste, même si un lancement plus ancien y avait mis une présence
    if (absentes.length) await Presence.destroy({ where: { id_affectation: absentes, id_user: etudiant.id_user } });
    bilan.absences = absentes.length;
    for (const cle of introuvables) bilan.avertissements.push(`absence sans séance terminée : ${cle}`);
};

const chargerCalendrier = async (donnees, groupe, annee, admin, bilan) => {
    for (const s of donnees.semestres ?? []) {
        const semaines = Math.ceil((Date.parse(s.au) - Date.parse(s.du)) / (7 * 86_400_000));
        await Periode.update({ libelle: s.libelle ?? s.code, date_debut: s.du, date_fin: s.au, nb_semaines: semaines }, { where: { id_annee: annee.id_annee, code: s.code } });
    }
    for (const e of donnees.calendrier ?? []) {
        const champs = { date_fin: e.au, type_evenement: e.type ?? "autre", bloque_affectations: e.bloque === true, description: e.description ?? null };
        const [evenement, cree] = await Evenement.findOrCreate({
            where: { titre: e.titre, date_debut: e.du, portee: "groupe", id_cible: groupe.id_groupe },
            defaults: { ...champs, id_user_createur: admin.id_user },
        });
        if (!cree) await evenement.update(champs);
        else bilan.periodes += 1;
    }
};

const chargerExamens = async (donnees, groupe, annee, admin, effectif, bilan, alerter) => {
    for (const x of donnees.examens ?? []) {
        const cours = await coursNomme(x.cours, groupe);
        if (!cours) {
            bilan.avertissements.push(`cours introuvable : « ${x.cours} »`);
            continue;
        }
        const code = semestreDe(x.date, donnees.semestres);
        const periode = code ? await Periode.findOne({ where: { id_annee: annee.id_annee, code } }) : null;
        const [session, cree] = await SessionExamen.findOrCreate({
            where: { titre: x.titre, date: x.date },
            defaults: { id_cours: cours.id_cours, id_periode: periode?.id_periode ?? null, heure_debut: `${x.debut}:00`, heure_fin: `${x.fin}:00`, statut: "publiee", nature: x.nature ?? "examen", id_createur: admin.id_user },
        });
        if (cree) bilan.examens += 1;
        await SessionExamenGroupe.findOrCreate({ where: { id_session: session.id_session, id_groupe: groupe.id_groupe } });
        const salle = x.salle ? await Salle.findOne({ where: { nom_salle: x.salle } }) : null;
        if (salle && x.place) {
            await SessionExamenSalle.findOrCreate({ where: { id_session: session.id_session, id_salle: salle.id_salle }, defaults: { effectif } });
            await PlacementExamen.findOrCreate({ where: { id_session: session.id_session, id_user_etudiant: donnees.idEtudiant }, defaults: { id_salle: salle.id_salle, place: x.place, attribue_le: new Date() } });
        }
        if (x.date >= heureLocale(new Date()).slice(0, 10)) await alerter(`Convocation : ${x.titre}`, `Le ${new Date(x.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}, de ${x.debut.replace(":", " h ")} à ${x.fin.replace(":", " h ")}${salle ? `, ${salle.nom_salle}, place ${x.place}` : ""}.`, "/etudes/examens", "info");
    }
};

export const chargerDemoComplete = async (donnees) => {
    const erreurs = erreursDemo(donnees);
    if (erreurs.length) throw new Error(`Fichier refusé :\n- ${erreurs.join("\n- ")}`);
    const etudiant = await Users.findOne({ where: { [Op.or]: [{ email: donnees.etudiant }, { identifiant: donnees.etudiant }], role: "etudiant" } });
    const groupe = await Groupe.findOne({ where: { nom_groupe: donnees.groupe }, order: [["id_groupe", "DESC"]] });
    const annee = await AnneeUniversitaire.findOne({ where: { active: true } });
    const admin = await Users.findOne({ where: { role: "admin" }, order: [["id_user", "ASC"]] });
    if (!etudiant || !groupe || !annee || !admin) throw new Error("Il faut l'étudiant de la démo, son groupe, une année active et un administrateur.");

    const bilan = { camarades: 0, presences: 0, absences: 0, periodes: 0, examens: 0, devoirs: 0, questions: 0, sondages: 0, supports: 0, alertes: 0, avertissements: [] };
    // Une alerte par titre : relancé, le script n'en double aucune
    const alerter = async (titre, message, lien, type) => {
        if (await Notification.findOne({ where: { id_user: etudiant.id_user, titre } })) return;
        await creerNotification({ id_user: etudiant.id_user, titre, message, lien, type_notification: type });
        bilan.alertes += 1;
    };
    await Appartenir.findOrCreate({ where: { id_user_etudiant: etudiant.id_user, id_groupe: groupe.id_groupe } });
    const camarades = await rattacherCamarades(donnees, groupe, etudiant, bilan);
    await ConfigurationEtablissement.update({ questions_classe_actives: true, sondages_actifs: true }, { where: { id: 1 } });
    await chargerPresences(donnees, groupe, etudiant, bilan);
    await chargerCalendrier(donnees, groupe, annee, admin, bilan);
    await chargerExamens({ ...donnees, idEtudiant: etudiant.id_user }, groupe, annee, admin, camarades.length + 1, bilan, alerter);
    const contexte = { groupe, etudiant, annee, admin, camarades, bilan, alerter };
    await chargerDevoirs(donnees, contexte);
    await chargerQuestions(donnees, contexte);
    await chargerSondage(donnees, contexte);
    await chargerSupports(donnees, contexte);
    return bilan;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    const fichier = process.argv[2];
    const refus = refusDeLancer();
    if (!fichier || refus) {
        console.error(refus ?? "Usage : node demo/demoComplete.js <fichier.json hors du dépôt>");
        process.exit(1);
    }
    try {
        await contexteCourant().sequelize.authenticate();
        const b = await chargerDemoComplete(JSON.parse(fs.readFileSync(fichier, "utf8")));
        console.log(`Démo complète : ${accorder(b.camarades, "camarade rattaché", "camarades rattachés")}, ${accorder(b.presences, "présence", "présences")}, ${accorder(b.absences, "absence", "absences")}, ${accorder(b.periodes, "période", "périodes")}, ${accorder(b.examens, "examen", "examens")}, ${accorder(b.devoirs, "devoir", "devoirs")}, ${accorder(b.questions, "question", "questions")}, ${accorder(b.sondages, "sondage", "sondages")}, ${accorder(b.supports, "support", "supports")}, ${accorder(b.alertes, "alerte", "alertes")}.`);
        for (const a of b.avertissements) console.warn(`Attention : ${a}`);
        // L'envoi push d'une alerte part après l'écriture : le laisser finir avant de fermer la connexion
        if (b.alertes) await new Promise((fin) => setTimeout(fin, 3000));
    } finally {
        await contexteCourant().sequelize.close();
    }
}
