// Joue la recette des unités depuis le catalogue jusqu'à la lecture après correction.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    ContexteEvaluation, Cours, CoursComposante, Enseignement, EnseignementGroupe, EpreuvePublieeEvaluation,
    InscriptionEvaluation, MaquetteEvaluation, Periode, PublicationEvaluation, ResultatEvaluation,
} from "../../models/index.js";
import { API_EVALUATIONS, preparerSaisie, referentielEvaluation } from "./helpers/evaluations.js";
import { closeDatabase, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const catalogue = API_EVALUATIONS + "/types-epreuve";
const liste = API_EVALUATIONS + "/mes-epreuves";
const types = ["Écrit", "Oral", "Projet"].map((libelle, ordre) => ({ code: "type_" + ordre, libelle, ordre }));
let jeu, ref, detail;

async function ajouterCours(nom, code) {
    const cours = await Cours.create({
        id_filiere: ref.contexte.id_filiere, niveau: ref.contexte.niveau, code_cours: code,
        nom_cours: nom, semestre: "S3", volume_horaire: 12, type_cours: "CM",
    });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 12 });
    const enseignement = await Enseignement.create({
        id_composante: composante.id_composante, id_periode: ref.contexte.id_periode, heures_prevues: 12,
    });
    await EnseignementGroupe.bulkCreate([ref.td, ref.tdBis].map(({ id_groupe }) => ({
        id_enseignement: enseignement.id_enseignement, id_groupe,
    })));
    return cours;
}

async function formulerMaquette({ sessions, chemin }) {
    const [responsable, , , etudiant, , direction, , , horsPortee] = sessions;
    await etudiant.get(catalogue).expect(403);
    await responsable.send("post", catalogue, types[0]).expect(403);
    const initialiser = (propositions) => direction.send("post", catalogue + "/initialisation", { types: propositions }).expect(200);
    const { body } = await initialiser(types);
    expect((await initialiser([types[1]])).body).toEqual(body);
    await direction.send("post", catalogue, { code: "autre", libelle: "ecrit", ordre: 6 }).expect(409);
    await horsPortee.get(chemin + "/types-epreuve").expect(404);
    expect((await responsable.get(chemin + "/types-epreuve").expect(200)).body).toEqual(body);
    const expression = await ajouterCours("Expression", "FIC-EXP");
    const atelier = await ajouterCours("Atelier", "FIC-ATE");
    const [ecrit, oral, projet] = body.types;
    const module = (cours, ref_unite, coefficient, type, libelle, bareme, date_epreuve, rattrapage = {}) => ({
        ref_unite, id_cours: cours.id_cours, coefficient,
        epreuves: [{ id_type_epreuve: type.id_type_epreuve, libelle, bareme, coefficient: 1, date_epreuve, ...rattrapage }],
    });
    const demande = {
        revision: 1, mode_unites: true, echelle: 20,
        regles: { seuil_module: 10, seuil_unite: 10, compensation: { active: true, seuil: 10, plancher: 8, exclusions: [] } },
        unites: [
            { ref_unite: 1, libelle: "Méthodes", credits: 6, coefficient: 2 },
            { ref_unite: 2, libelle: "Pratique", credits: 4, coefficient: 1 },
        ],
        modules: [
            module(ref.cours, 1, 2, ecrit, "Synthèse", 20, "2031-10-09",
                { regle_rattrapage: { type: "plafond", plafond: 10 }, date_rattrapage: "2031-11-04" }),
            module(expression, 1, 1, oral, "Présentation", 20, "2031-10-13"),
            module(atelier, 2, 1, projet, "Prototype", 10, "2031-10-20"),
        ],
    };
    const { body: precedente } = await responsable.send("post", chemin + "/maquette", demande).expect(201);
    await direction.send("put", catalogue + "/" + ecrit.id_type_epreuve, { ...ecrit, libelle: "Écrit renommé", actif: false }).expect(200);
    expect((await responsable.get(chemin + "/types-epreuve").expect(200)).body.types).toHaveLength(2);
    await responsable.send("post", chemin + "/maquette", demande).expect(400);
    demande.modules[0].epreuves[0].id_epreuve = precedente.modules[0].epreuves[0].id_epreuve;
    return demande;
}

beforeAll(async () => {
    await resetDatabase();
    ref = await referentielEvaluation();
    jeu = await preparerSaisie(ref, { construireMaquette: formulerMaquette });
    detail = API_EVALUATIONS + "/mes-publications/" + jeu.id_contexte;
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

async function noter(revision, expression) {
    const { correcteur, mandats, responsable, chemin } = jeu;
    const valeurs = [8, null, expression, 0, 7, 2];
    for (const [index, mandat] of mandats.entries()) {
        const { body } = await correcteur.get(mandat + "/notes").expect(200);
        const cheminNotes = mandat + "/notes/" + body.inscriptions[0].id_inscription_module;
        const valeur = valeurs[index];
        const note = valeur === null ? { etat: "absent", motif_absence: "Motif fictif" } : { etat: "note", valeur };
        await correcteur.send("put", cheminNotes, { revision, tentative: 1, ...note }).expect(200);
        if (index === 0) await correcteur.send("put", cheminNotes, { revision, tentative: 2, etat: "note", valeur: 12 }).expect(200);
        await correcteur.send("post", mandat + "/remise", { revision }).expect(200);
    }
    await responsable.send("post", chemin + "/verrouiller", { revision }).expect(200);
}

async function deliberer(direction, revision) {
    const chemin = jeu.chemin + "/deliberation";
    const { body } = await direction.get(chemin).expect(200);
    const decisions = body.dossiers.map(({ id_inscription, etat }) => ({
        id_inscription, decision: etat === "incomplet" ? "ajourne" : "valide",
    }));
    await direction.send("post", chemin, { revision, decisions }).expect(200);
}

async function publierAutreSemestre(etudiant, direction) {
    const periode = await Periode.create({
        id_annee: ref.contexte.id_annee, code: "S2", date_debut: "2031-02-01", date_fin: "2031-06-30", nb_semaines: 16,
    });
    const contexte = await ContexteEvaluation.create({ ...ref.contexte, id_periode: periode.id_periode, semestre_cursus: "S4" });
    const { id_contexte } = contexte;
    const maquette = await MaquetteEvaluation.create({ id_contexte, echelle: 20, version: 1, regles: {}, mode_unites: true });
    const id_etudiant = etudiant.user.id_user;
    const { id_inscription } = await InscriptionEvaluation.create({ id_contexte, id_etudiant, groupes: [] });
    const date = new Date();
    const idJury = direction.user.id_user;
    const { id_publication } = await PublicationEvaluation.create({
        id_contexte, id_maquette: maquette.id_maquette, revision: 1,
        delibere_par: idJury, delibere_le: date, publie_par: idJury, publie_le: date,
    });
    const { id_resultat } = await ResultatEvaluation.create({
        id_contexte, id_publication, id_etudiant, id_inscription, lignes_modules: [], lignes_unites: [],
        echelle_publiee: 20, moyenne_semestre: 10, credits_acquis: 0, decision: "valide",
    });
    const ligne = {
        id_resultat, id_epreuve: 1, id_module: 1, id_unite: 1, libelle: "Épreuve du second semestre",
        libelle_unite: "Unité", libelle_matiere: "Matière", type: "Écrit", etat: "note", note: 10, bareme: 20,
    };
    await EpreuvePublieeEvaluation.bulkCreate([
        { ...ligne, tentative: 1, date: "2031-11-04" }, { ...ligne, tentative: 2, date: null },
    ]);
    await contexte.update({ etat: "publie", id_publication_active: id_publication });
    return contexte;
}

async function lirePendantRepublication(etudiant, publier) {
    const arrivee = Promise.withResolvers();
    const reprise = Promise.withResolvers();
    const modele = sequelize.models.EpreuvePublieeEvaluation;
    const lire = modele.findAll.bind(modele);
    const lectureNotes = jest.spyOn(modele, "findAll").mockImplementationOnce(async (options) => {
        arrivee.resolve();
        await reprise.promise;
        return lire(options);
    });
    const lecture = etudiant.get(detail).expect(200).then((reponse) => reponse);
    try {
        await Promise.race([arrivee.promise, lecture.then(() => { throw new Error("La lecture n'a pas chargé les épreuves."); })]);
        await publier();
    } finally {
        reprise.resolve();
        lectureNotes.mockRestore();
    }
    return lecture;
}

test("la publication fige les types et tentatives et remplace les vues ensemble après correction", async () => {
    const { sessions, chemin, responsable, scolarite, maquette } = jeu;
    const [, , , etudiant, autre, direction] = sessions;
    const publier = (revision) => direction.send("post", chemin + "/publication", { revision });
    await direction.send("post", chemin + "/jury", {
        revision: 1, id_user: direction.user.id_user, peut_deliberer: true, peut_publier: true,
    }).expect(201);
    await responsable.send("post", chemin + "/ouvrir", { revision: 1 }).expect(200);
    expect(maquette.modules[0].epreuves[0].libelle_type).toBe("Écrit");
    await noter(1, 13);
    await deliberer(direction, 1);
    for (const compte of [etudiant, autre]) {
        await compte.get(detail).expect(404);
        await compte.get(liste).expect(200, { epreuves: [], total: 0, page: 1, limite: 20 });
    }
    const ecriture = jest.spyOn(sequelize.models.EpreuvePublieeEvaluation, "bulkCreate");
    try {
        ecriture.mockRejectedValueOnce(new Error("Écriture fictive interrompue"));
        await publier(1).expect(500);
    } finally {
        ecriture.mockRestore();
    }
    expect(await EpreuvePublieeEvaluation.count()).toBe(0);
    await etudiant.get(detail).expect(404);
    const [premier, repetee] = await Promise.all([publier(1).expect(200), publier(1).expect(200)]);
    expect(repetee.body).toEqual(premier.body);
    const { body: initiale } = await etudiant.get(detail).expect("Cache-Control", "private, no-store").expect(200);
    expect(initiale).toMatchObject({ format: "unites", moyenne_semestre: "12.00", credits_acquis: "10.000000" });
    expect(initiale.unites.map(({ moyenne }) => moyenne)).toEqual(["11.00", "14.00"]);
    const { body: journal } = await etudiant.get(liste).expect("Cache-Control", "private, no-store").expect(200);
    expect(journal.epreuves.map(({ libelle }) => libelle)).toEqual(["Synthèse", "Prototype", "Présentation", "Synthèse"]);
    expect(journal.epreuves[0]).toMatchObject({ date: "2031-11-04", type: "Écrit", tentative: 2, note: "12.000000", note_retenue: "10.000000" });
    const { body: journalAutre } = await autre.get(liste).expect(200);
    expect(journalAutre.epreuves.at(-1)).toMatchObject({ etat: "absent", note: null });
    expect(journalAutre.epreuves.at(-1)).not.toHaveProperty("motif_absence");
    const { id_annee, id_periode } = ref.contexte;
    await etudiant.get(liste + "?annee=" + id_annee).expect(200, journal);
    await etudiant.get(`${liste}?annee=${id_annee}&periode=${id_periode}&page=2&limite=1`)
        .expect(200, { epreuves: [journal.epreuves[1]], total: 4, page: 2, limite: 1 });
    await etudiant.get(liste + "?periode=abc").expect(400);
    await direction.get(liste).expect(403);
    await scolarite.send("post", chemin + "/correction", { revision: 1, motif: "Correction fictive." }).expect(200);
    await noter(2, 7);
    await deliberer(direction, 2);
    await etudiant.get(detail).expect(200, initiale);
    await etudiant.get(liste).expect(200, journal);
    const lecture = await lirePendantRepublication(etudiant, () => publier(2).expect(200));
    const { body: corrigee } = await etudiant.get(detail).expect(200);
    expect(lecture.body).toEqual(initiale);
    expect(corrigee).toMatchObject({ moyenne_semestre: "10.67", credits_acquis: "4.000000" });
    expect(corrigee.unites[0].matieres.find(({ libelle }) => libelle === "Expression").epreuves[0].note).toBe("7.000000");
    expect((await etudiant.get(liste).expect(200)).body.epreuves[2].note).toBe("7.000000");

    const autreSemestre = await publierAutreSemestre(etudiant, direction);
    const { body: annee } = await etudiant.get(liste + "?annee=" + id_annee).expect(200);
    expect(annee.total).toBe(6);
    expect(annee.epreuves[0]).toMatchObject({ id_contexte: autreSemestre.id_contexte, date: "2031-11-04" });
    expect(annee.epreuves[1]).toMatchObject({ id_contexte: jeu.id_contexte, date: "2031-11-04" });
    expect(annee.epreuves.at(-1)).toMatchObject({ id_contexte: autreSemestre.id_contexte, date: null, tentative: 2 });
    const { body: semestre } = await etudiant.get(`${liste}?annee=${id_annee}&periode=${id_periode}`).expect(200);
    expect(semestre.total).toBe(4);
    expect(semestre.epreuves.map(({ id_contexte }) => id_contexte)).toEqual(Array(4).fill(jeu.id_contexte));
});
