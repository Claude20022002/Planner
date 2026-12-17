// Rôle : démo complète, contenus des classes du groupe (devoirs, questions de classe, sondage, sections et supports) ; appelé par demoComplete.js, sur la base de démo seulement.
import crypto from "node:crypto";
import {
    Affectation, Cours, Devoir, DevoirRendu, DocumentBibliotheque, QuestionClasse, ReponseQuestionClasse, SectionCours, Sondage, SondageChoix,
    SondageParticipation, SupportCours, Users,
} from "../models/index.js";
import { enregistrerDocument } from "../services/bibliotheque/documents.js";
import { pdfTexte, renduDe, votants } from "./demoCompleteFichier.js";

/** Le cours du fichier, d'abord dans la filière du groupe, puis partout (la recherche ignore la casse) */
export const coursNomme = async (nom, groupe) =>
    (await Cours.findOne({ where: { nom_cours: nom, id_filiere: groupe.id_filiere } })) ?? (await Cours.findOne({ where: { nom_cours: nom } }));

/** L'enseignant de la dernière séance du cours pour ce groupe, sinon l'administrateur */
const enseignantDe = async (cours, groupe, admin) => {
    const seance = await Affectation.findOne({ where: { id_cours: cours.id_cours, id_groupe: groupe.id_groupe }, order: [["date_seance", "DESC"]] });
    return seance ? Users.findByPk(seance.id_user_enseignant) : admin;
};

const coursOuErreur = async (nom, groupe, bilan) => {
    const cours = await coursNomme(nom, groupe);
    if (!cours) bilan.avertissements.push(`cours introuvable : « ${nom} »`);
    return cours;
};

export const chargerDevoirs = async ({ devoirs = [] }, { groupe, etudiant, admin, bilan, alerter }) => {
    for (const v of devoirs) {
        const cours = await coursOuErreur(v.cours, groupe, bilan);
        if (!cours) continue;
        const enseignant = await enseignantDe(cours, groupe, admin);
        const [devoir, cree] = await Devoir.findOrCreate({
            where: { titre: v.titre, id_groupe: groupe.id_groupe },
            defaults: { id_cours: cours.id_cours, id_user_enseignant: enseignant.id_user, type: "fichier", consignes: v.consignes ?? null, date_limite: new Date(v.limite), questions: null },
        });
        if (cree) bilan.devoirs += 1;
        const rendu = renduDe(v);
        if (rendu) {
            const [ligne, nouveau] = await DevoirRendu.findOrCreate({
                where: { id_devoir: devoir.id_devoir, id_user: etudiant.id_user },
                defaults: { ...rendu, rendu_le: new Date(rendu.rendu_le), note_le: rendu.note_le ? new Date(rendu.note_le) : null },
            });
            if (!nouveau) await ligne.update({ note: rendu.note, commentaire: rendu.commentaire });
        }
        if (v.etat === "note") await alerter(`Devoir noté : ${v.titre}`, `Note : ${String(v.note).replace(".", ",")}/20. ${v.commentaire ?? ""}`.trim(), `/devoir/${devoir.id_devoir}`, "success");
        if (v.etat === "a_rendre") await alerter(`Devoir à rendre : ${v.titre}`, `À déposer avant le ${new Date(v.limite).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`, `/devoir/${devoir.id_devoir}`, "info");
    }
};

export const chargerQuestions = async ({ questions = [] }, { groupe, annee, camarades, admin, bilan }) => {
    const jours = (n) => new Date(Date.now() - n * 86_400_000);
    for (const [i, q] of questions.entries()) {
        const cours = await coursOuErreur(q.cours, groupe, bilan);
        if (!cours || !camarades.length) continue;
        const enseignant = await enseignantDe(cours, groupe, admin);
        const [question, cree] = await QuestionClasse.findOrCreate({
            where: { id_cours: cours.id_cours, id_groupe: groupe.id_groupe, titre: q.titre },
            defaults: {
                id_annee: annee.id_annee, id_filiere: groupe.id_filiere, id_user_auteur: camarades[(q.camarade ?? 0) % camarades.length],
                role_auteur: "etudiant", texte: q.texte, cree_le: jours(6 - i), expire_le: annee.date_fin, visible: true, reference_demande: crypto.randomUUID(),
            },
        });
        if (cree) bilan.questions += 1;
        for (const [j, r] of (q.reponses ?? []).entries()) {
            const auteur = r.auteur === "enseignant" ? enseignant.id_user : camarades[(r.camarade ?? 0) % camarades.length];
            await ReponseQuestionClasse.findOrCreate({
                where: { id_question: question.id_question, texte: r.texte },
                defaults: { id_user_auteur: auteur, cree_le: jours(5 - i - j / 10), visible: true, reference_demande: crypto.randomUUID() },
            });
        }
    }
};

export const chargerSondage = async ({ sondage }, { groupe, camarades, admin, bilan }) => {
    if (!sondage) return;
    const cours = await coursOuErreur(sondage.cours, groupe, bilan);
    if (!cours) return;
    const enseignant = await enseignantDe(cours, groupe, admin);
    const [ligne, cree] = await Sondage.findOrCreate({
        where: { id_cours: cours.id_cours, id_groupe: groupe.id_groupe, question: sondage.question },
        defaults: { ferme_le: sondage.ferme_le ?? null, id_user_auteur: enseignant.id_user },
    });
    if (cree) bilan.sondages += 1;
    for (const [rang, c] of sondage.choix.entries()) {
        await SondageChoix.findOrCreate({ where: { id_sondage: ligne.id_sondage, rang: rang + 1 }, defaults: { libelle: c.libelle, reponses: Number(c.reponses) || 0, papier: 0 } });
    }
    // L'étudiant de la démo n'a pas voté : il peut répondre pendant la démo
    for (const id of votants(sondage.choix, camarades)) await SondageParticipation.findOrCreate({ where: { id_sondage: ligne.id_sondage, id_user: id } });
};

/** Le plan du cours, déposé comme document de classe (absent de la Bibliothèque), une seule fois */
const planDuCours = async (cours, lignes, enseignant) => {
    const titre = `Plan du cours : ${cours.nom_cours}`.slice(0, 200);
    const existant = await DocumentBibliotheque.findOne({ where: { titre, id_cours: cours.id_cours, portee: "classe" } });
    if (existant) return existant;
    const contenu = pdfTexte(titre, [...lignes, "", "Document de démonstration."]);
    return enregistrerDocument(enseignant, { contenu, type: "application/pdf", nom: "plan-du-cours.pdf" }, { id_cours: cours.id_cours, type: "cours", titre, portee: "classe" });
};

export const chargerSupports = async ({ supports = [] }, { groupe, admin, bilan }) => {
    for (const [ordre, s] of supports.entries()) {
        const cours = await coursOuErreur(s.cours, groupe, bilan);
        if (!cours) continue;
        const enseignant = await enseignantDe(cours, groupe, admin);
        const [section] = await SectionCours.findOrCreate({
            where: { id_cours: cours.id_cours, id_groupe: groupe.id_groupe, titre: s.section },
            defaults: { ordre, visible: true, id_user_auteur: enseignant.id_user },
        });
        const documents = [];
        if (s.plan?.length) documents.push(await planDuCours(cours, s.plan, enseignant));
        for (const titre of s.documents ?? []) {
            const document = await DocumentBibliotheque.findOne({ where: { titre, statut: "publie" } });
            if (document) documents.push(document);
            else bilan.avertissements.push(`support introuvable dans la Bibliothèque : « ${titre} »`);
        }
        let rang = 0;
        for (const d of documents) {
            const [, cree] = await SupportCours.findOrCreate({
                where: { id_section: section.id_section, id_document: d.uid },
                defaults: { type: "document", titre: d.titre, type_mime: d.type_mime, taille: d.taille, dans_bibliotheque: d.portee === "ecole", ordre: rang++, visible: true, id_user_auteur: enseignant.id_user },
            });
            if (cree) bilan.supports += 1;
        }
        for (const l of s.liens ?? []) {
            const [, cree] = await SupportCours.findOrCreate({
                where: { id_section: section.id_section, url: l.url, type: "lien" },
                defaults: { titre: l.titre, ordre: rang++, visible: true, id_user_auteur: enseignant.id_user },
            });
            if (cree) bilan.supports += 1;
        }
    }
};

/** Les camarades du groupe, sans l'étudiant de la démo, du plus ancien au plus récent */
export const idsCamarades = (liens, idEtudiant) => liens.map((l) => l.id_user_etudiant).filter((id) => id !== idEtudiant).sort((a, b) => a - b);

