import crypto from "node:crypto";
import { closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { MODE_STUDYLIB } from "./helpers/modesCours.js";
import { AnneeUniversitaire, Groupe, SectionCours, SupportCours } from "../../models/index.js";
import { cheminStockageCours } from "../../services/cours/documentsCours.js";

/**
 * Chemin historique avec le réglage par défaut (BIB-07a, plan § 6 et § 8) : un support StudyLib d'une
 * année archivée, dans une section masquée, garde sa référence et sa lecture par StudyLib. Le lot ne
 * reprend ni ne modifie aucun support historique.
 */

const mode = MODE_STUDYLIB;
let classe;

beforeAll(async () => {
    await resetDatabase();
    classe = await creerClasseCours();
    mode.installer();
});
afterAll(async () => {
    mode.retirer();
    await closeDatabase();
});

test("support d'une année archivée, section masquée : référence intacte, lien demandé à StudyLib", async () => {
    expect(cheminStockageCours()).toBe("studylib");
    const annee = await AnneeUniversitaire.create({ libelle: "2023-2024", date_debut: "2023-09-01", date_fin: "2024-07-31", active: false });
    const ancien = await Groupe.create({ niveau: "3A", effectif: 10, annee_scolaire: "2023-2024", id_annee: annee.id_annee, id_filiere: classe.fixture.filiere.id_filiere, nom_groupe: "TD1 2023", type_groupe: "td" });
    const section = await SectionCours.create({ id_cours: classe.fixture.cours.id_cours, id_groupe: ancien.id_groupe, titre: "Archives", ordre: 0, visible: false });
    const uuid = crypto.randomUUID();
    mode.etat.documents.set(uuid, { id: uuid, title: "Ancien cours", mime_type: "application/pdf", file_size: 10 });
    const support = await SupportCours.create({ id_section: section.id_section, type: "document", titre: "Ancien cours", id_document: uuid, type_mime: "application/pdf", taille: 10, ordre: 0 });

    mode.releverAppels();
    const res = await (await loginAs(classe.admin)).get(`/api/supports-cours/${support.id_support}/ouvrir`);
    expect(res.status).toBe(200);
    expect(mode.adresseAttendue(support, res.body.url)).toBe(true);
    expect(mode.releverAppels()).toBe(1);
    expect((await support.reload()).id_document).toBe(uuid);
});
