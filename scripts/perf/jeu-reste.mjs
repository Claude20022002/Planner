/**
 * Rôle : notifications, offres, supports, bibliothèque et notes publiées du jeu fictif (EXP-08).
 */
import crypto from "node:crypto";
import { inserer, insererUn } from "./jeu-sql.mjs";

const uid = (n) => {
    const hex = n.toString(16).padStart(12, "0");
    return `00000000-0000-4000-8000-${hex}`;
};

export async function poserAutour(sequelize, ctx) {
    const { quand, jour, adminId, etudiantId, enseignants, filieres, cours, groupes, etudiantsParGroupe, anneeId, periodeId } = ctx;
    const notifications = [];
    const tous = [adminId, ...enseignants.map((e) => e.id_user), ...[...etudiantsParGroupe.values()].flat()];
    for (const idUser of tous) {
        const nombre = idUser === etudiantId ? 80 : 4;
        for (let i = 0; i < nombre; i += 1) {
            const nonLue = idUser === etudiantId ? i < 25 : i === 0;
            notifications.push([
                "Rappel fictif", "Message fictif de la mesure, sans donnée réelle.", "info", nonLue ? 0 : 1,
                null, `${jour} 07:${String(i % 60).padStart(2, "0")}:00`, idUser, quand, quand,
            ]);
        }
    }
    await inserer(sequelize, "Notifications", [
        "titre", "message", "type_notification", "lue", "lien", "date_envoi", "id_user", "createdAt", "updatedAt",
    ], notifications);

    const offres = [];
    for (let i = 0; i < 40; i += 1) {
        const filiere = filieres[i % filieres.length];
        offres.push([
            `Stage fictif ${i + 1}`, `Atelier fictif ${i + 1}`, "Ville fictive",
            "Offre fictive pour la mesure. Aucune entreprise réelle.", filiere.id_filiere, "3",
            "2027-04-01", "2027-06-30", 600, "EUR", null, null, "publiee",
            crypto.randomBytes(16).toString("hex"), `${jour} 09:00:00`, adminId, quand, quand,
        ]);
    }
    await inserer(sequelize, "OffresStage", [
        "titre", "entreprise", "ville", "description", "id_filiere", "niveau", "debut", "fin", "gratification", "devise",
        "lien_candidature", "contact_email", "statut", "jeton_partage", "publiee_le", "id_user_auteur", "createdAt", "updatedAt",
    ], offres);

    const sections = [];
    for (const groupe of groupes) {
        const modules = cours.filter((c) => c.id_filiere === groupe.id_filiere);
        for (const module of modules) {
            sections.push([module.id_cours, groupe.id_groupe, "Général", 0, 1, null, null, adminId, quand, quand]);
        }
    }
    await inserer(sequelize, "SectionsCours", [
        "id_cours", "id_groupe", "titre", "ordre", "visible", "visible_du", "visible_jusqu_au", "id_user_auteur", "createdAt", "updatedAt",
    ], sections);
    const [sectionsPosees] = await sequelize.query("SELECT id_section FROM SectionsCours ORDER BY id_section");
    const supports = sectionsPosees.map((section, i) => [
        section.id_section, "lien", `Support fictif ${i + 1}`, null, "https://exemple.invalid/support-fictif", null, null,
        0, i, 1, null, null, adminId, quand, quand,
    ]);
    await inserer(sequelize, "SupportsCours", [
        "id_section", "type", "titre", "id_document", "url", "type_mime", "taille", "dans_bibliotheque", "ordre", "visible",
        "visible_du", "visible_jusqu_au", "id_user_auteur", "createdAt", "updatedAt",
    ], supports);

    const documents = cours.slice(0, 48).flatMap((module, indexModule) => Array.from({ length: 5 }, (_, k) => {
        const n = indexModule * 5 + k + 1;
        const identifiant = uid(n);
        return [
            identifiant, module.id_cours, enseignants[n % enseignants.length].id_user, "cours", `Document fictif ${n}`,
            "Document fictif, aucun fichier réel.", 2026, "publie", "ecole", `fictif/perf/${identifiant}.pdf`,
            `fictif-${n}.pdf`, "application/pdf", 120000, crypto.createHash("sha256").update(`fictif-${n}`).digest("hex"),
            null, 0, 0, 0, null, null, null, quand, quand,
        ];
    }));
    await inserer(sequelize, "DocumentsBibliotheque", [
        "uid", "id_cours", "id_user_auteur", "type", "titre", "description", "annee_concernee", "statut", "portee", "cle_fichier",
        "nom_fichier", "type_mime", "taille", "empreinte_sha256", "origine", "telechargements", "nombre_notes", "note_moyenne",
        "id_user_moderateur", "modere_le", "motif_refus", "createdAt", "updatedAt",
    ], documents);

    await poserNotes(sequelize, { quand, jour, adminId, filieres, cours, etudiantsParGroupe, groupes, anneeId, periodeId });
    return { notifications: notifications.length, offres: offres.length, supports: supports.length, documents: documents.length };
}

async function poserNotes(sequelize, ctx) {
    const { quand, jour, adminId, filieres, cours, etudiantsParGroupe, groupes, anneeId, periodeId } = ctx;
    for (const filiere of filieres) {
        const idContexte = await insererUn(
            sequelize,
            `INSERT INTO ContextesEvaluation (id_annee, id_periode, id_filiere, niveau, semestre_cursus, etat, revision, id_publication_active, createdAt, updatedAt)
             VALUES (?, ?, ?, '3', 'S1', 'publie', 1, NULL, ?, ?)`,
            [anneeId, periodeId, filiere.id_filiere, quand, quand]
        );
        const idMaquette = await insererUn(
            sequelize,
            `INSERT INTO MaquettesEvaluation (id_contexte, version, echelle, regles, validee_par, validee_le, createdAt, updatedAt)
             VALUES (?, 1, 20, '{}', ?, ?, ?, ?)`,
            [idContexte, adminId, quand, quand, quand]
        );
        const modules = cours.filter((c) => c.id_filiere === filiere.id_filiere).slice(0, 6);
        const lignesModules = [];
        for (const [ordre, module] of modules.entries()) {
            const idModule = await insererUn(
                sequelize,
                `INSERT INTO ModulesEvaluation (id_contexte, id_maquette, id_cours, libelle, coefficient, credits, ordre, createdAt, updatedAt)
                 VALUES (?, ?, ?, ?, 1, 5, ?, ?, ?)`,
                [idContexte, idMaquette, module.id_cours, module.nom_cours, ordre + 1, quand, quand]
            );
            lignesModules.push({ id_module: idModule, libelle: module.nom_cours, moyenne: 14, credits_acquis: 5, etat: "valide" });
        }
        const idPublication = await insererUn(
            sequelize,
            `INSERT INTO PublicationsEvaluation (id_contexte, id_maquette, revision, delibere_par, delibere_le, publie_par, publie_le, createdAt, updatedAt)
             VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?)`,
            [idContexte, idMaquette, adminId, quand, adminId, quand, quand, quand]
        );
        await sequelize.query("UPDATE ContextesEvaluation SET id_publication_active = ? WHERE id_contexte = ?", { replacements: [idPublication, idContexte] });

        const eleves = groupes.filter((g) => g.id_filiere === filiere.id_filiere).flatMap((g) => (etudiantsParGroupe.get(g.id_groupe) ?? []).map((id) => ({ id, groupe: g.id_groupe })));
        const inscriptions = eleves.map((eleve) => [idContexte, eleve.id, JSON.stringify([eleve.groupe]), quand, quand]);
        await inserer(sequelize, "InscriptionsEvaluation", ["id_contexte", "id_etudiant", "groupes", "createdAt", "updatedAt"], inscriptions);
        const [inscrits] = await sequelize.query(
            "SELECT id_inscription, id_etudiant FROM InscriptionsEvaluation WHERE id_contexte = ? ORDER BY id_inscription",
            { replacements: [idContexte] }
        );
        const resultats = inscrits.map((inscrit) => [
            idContexte, idPublication, inscrit.id_inscription, inscrit.id_etudiant, JSON.stringify(lignesModules), 14.5, 30, "admis", quand, quand,
        ]);
        await inserer(sequelize, "ResultatsEvaluation", [
            "id_contexte", "id_publication", "id_inscription", "id_etudiant", "lignes_modules", "moyenne_semestre", "credits_acquis", "decision", "createdAt", "updatedAt",
        ], resultats);
    }
}
