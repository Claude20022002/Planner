import crypto from "node:crypto";
import { jest } from "@jest/globals";
import { Affectation, AppelSeance, Cours, CoursComposante, Enseignement } from "../../models/index.js";
import { absencesDe } from "../../services/absences/etatAbsence.js";
import { closeDatabase } from "./helpers/testApp.js";
import { monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Type de séance sur chaque absence (plan absences avec heures et type, § 2) : la composante
 * de l'enseignement, sinon Cours.type_cours s'il vaut CM, TD, TP ou Projet, sinon null.
 */

jest.setTimeout(120000);

let d;

beforeAll(async () => {
    d = await monterDecor();
});

afterAll(async () => {
    d.retirer();
    await closeDatabase();
});

/** Crée l'appel fermé, puis relit l'absence : le champ vient de la requête, pas d'un objet fabriqué. */
const absenceDe = async (seance) => {
    await AppelSeance.create({
        id_affectation: seance.id_affectation,
        secret: crypto.randomBytes(32).toString("base64url"),
        ouvert_le: new Date(),
        ferme_le: new Date(),
        id_user_ouverture: d.prof.id_user,
    });
    const lignes = await absencesDe(d.etu.id_user, { du: d.joursAvant(40) });
    return lignes.find((a) => a.id_affectation === seance.id_affectation);
};

const seance = (date, extra) => Affectation.create({
    statut: "realise",
    id_cours: d.fixture.cours.id_cours,
    id_groupe: d.fixture.groupe.id_groupe,
    id_salle: d.fixture.salle.id_salle,
    id_creneau: d.fixture.creneau.id_creneau,
    id_user_admin: d.admin.id_user,
    id_user_enseignant: d.prof.id_user,
    date_seance: date,
    ...extra,
});

const autreCours = (type) => Cours.create({
    code_cours: `T${d.fixture.cours.id_cours}${crypto.randomBytes(3).toString("hex")}`,
    nom_cours: "Module d'essai",
    niveau: "3A",
    volume_horaire: 12,
    type_cours: type,
    semestre: "S1",
    id_filiere: d.fixture.filiere.id_filiere,
});

describe("type de séance d'une absence", () => {
    test("une séance de TD prend le type de sa composante", async () => {
        const composante = await CoursComposante.create({ id_cours: d.fixture.cours.id_cours, type: "TD", volume_heures: 12, niveau_groupe: "td" });
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 12 });
        const creee = await seance(d.joursAvant(8), { id_enseignement: enseignement.id_enseignement });
        expect(await absenceDe(creee)).toMatchObject({ type_seance: "TD" });
    });

    test("sans composante, le repli est type_cours s'il vaut CM, TD, TP ou Projet", async () => {
        const cours = await autreCours("TP");
        const creee = await seance(d.joursAvant(12), { id_cours: cours.id_cours, id_enseignement: null });
        expect(await absenceDe(creee)).toMatchObject({ type_seance: "TP" });
    });

    test("un type_cours libre, sans composante, donne null", async () => {
        const cours = await autreCours("Séminaire");
        const creee = await seance(d.joursAvant(13), { id_cours: cours.id_cours, id_enseignement: null });
        expect(await absenceDe(creee)).toMatchObject({ type_seance: null });
    });
});
