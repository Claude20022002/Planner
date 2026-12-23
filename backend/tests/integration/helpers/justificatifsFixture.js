import crypto from "node:crypto";
import { Affectation, AppelSeance, Appartenir, CoursComposante, Enseignement, EnseignementEnseignant, Presence } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { aujourdhui } from "../../../services/planning/affectationRules.js";
import { plusJours } from "../../../services/absences/regles.js";
import { configurerS3DeTest, installerFauxS3 } from "../../helpers/fauxS3.js";
import { createPlanningFixture, createUser, resetDatabase } from "./testApp.js";

/**
 * Décor des tests des justificatifs d'absence (VSC-03a) : une classe, deux étudiants, un enseignant, un
 * membre de la scolarité, des séances passées dont les dates se calculent depuis aujourd'hui (jamais
 * écrites en dur : les délais de 15 et 7 jours ne doivent pas vieillir). Comptes et fichiers fictifs.
 */

/** Petits fichiers dont le début porte la bonne signature. */
export const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");
export const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), Buffer.from("JFIF-essai")]);
export const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("essai")]);
export const EXECUTABLE = Buffer.from("MZ\x90\x00 programme renommé en pdf");

const joursAvant = (n) => plusJours(aujourdhui(), -n);

/** Monte la base, le faux stockage et l'interrupteur ; rend le décor et une fonction de démontage. */
export const monterDecor = async () => {
    await resetDatabase();
    const retirerS3 = configurerS3DeTest();
    const s3 = installerFauxS3();
    process.env.JUSTIFICATIFS_ACTIFS = "true";

    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    const fixture = { ...(await createPlanningFixture({ admin })), admin };
    const etu = await createUser("etudiant", { nom: "Alami", prenom: "Sara" });
    const autre = await createUser("etudiant", { nom: "Bennani", prenom: "Omar" });
    for (const e of [etu, autre]) await Appartenir.create({ id_user_etudiant: e.id_user, id_groupe: fixture.groupe.id_groupe });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "CM", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });

    const seance = (date, extra = {}) =>
        Affectation.create({ statut: "realise", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, id_salle: fixture.salle.id_salle, id_creneau: fixture.creneau.id_creneau, id_user_admin: admin.id_user, id_user_enseignant: prof.id_user, id_enseignement: enseignement.id_enseignement, date_seance: date, ...extra });
    const fermer = (s) => AppelSeance.create({ id_affectation: s.id_affectation, secret: crypto.randomBytes(32).toString("base64url"), ouvert_le: new Date(), ferme_le: new Date(), id_user_ouverture: prof.id_user });

    const s = {};
    // Absentes (appel fermé, aucune présence) : six récentes, une trop ancienne
    for (const [nom, jours] of [["a1", 2], ["a2", 3], ["a3", 4], ["a4", 5], ["a5", 6], ["a6", 9], ["ancienne", 30]]) {
        s[nom] = await seance(joursAvant(jours));
        await fermer(s[nom]);
    }
    // Pas des absences : présent, séance annulée, appel non fermé, séance à venir
    s.presente = await seance(joursAvant(10));
    await fermer(s.presente);
    await Presence.create({ id_affectation: s.presente.id_affectation, id_user: etu.id_user, source: "manuel", marque_le: new Date(), statut: "present" });
    s.annulee = await seance(joursAvant(11), { statut: "annule" });
    await fermer(s.annulee);
    s.sansAppel = await seance(joursAvant(1));
    s.futur = await seance(plusJours(aujourdhui(), 3), { statut: "planifie" });
    // La même séance, pour l'autre étudiant, est une absence aussi : ses lignes sont les siennes
    const scolarite = await createUser("enseignant");
    await remplacerRoles(admin, scolarite.id_user, { roles: ["scolarite"] });

    return { admin, prof, etu, autre, scolarite, s, fixture, s3, joursAvant, retirer: () => { retirerS3(); s3.retirer(); delete process.env.JUSTIFICATIFS_ACTIFS; } };
};

/** Dépôt d'un fichier brut, avec le jeton CSRF de la session. */
export const deposerFichier = (client, seances, contenu = PDF, type = "application/pdf") =>
    client.agent.post(`/api/justificatifs?seances=${seances}`).set("X-CSRF-Token", client.csrf).set("Content-Type", type).send(contenu);
