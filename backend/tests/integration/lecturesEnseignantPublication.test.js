// Rôle : vérifier le résultat et l'annulation d'une publication ponctuelle sur MySQL.
import { jest } from "@jest/globals";
import { EnvoiEdt } from "../../models/index.js";
import { seancesDeLEnseignant } from "../../services/planning/seancesDeLEnseignant.js";
import { publierSeance } from "../../services/calendrier/versionPubliee.js";
import { closeDatabase, createPlanningFixture, createUser, resetDatabase } from "./helpers/testApp.js";

let seance;
let classes;
let mois;

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    const { affectation, groupe, autreGroupe } = await createPlanningFixture({ admin, enseignant });
    seance = affectation;
    classes = [groupe.id_groupe, autreGroupe.id_groupe];
    mois = seance.date_seance.slice(0, 7);
    await autreGroupe.update({ id_groupe_parent: groupe.id_groupe });
    await EnvoiEdt.bulkCreate(classes.map((id_groupe) => ({ id_groupe, mois, seances: [], envoye_le: new Date() })));
});
afterAll(closeDatabase);

const versions = () => EnvoiEdt.findAll({ where: { id_groupe: classes, mois }, order: [["id_envoi", "ASC"]] });

test("un échec de la seconde écriture annule la première dans MySQL", async () => {
    const update = EnvoiEdt.prototype.update;
    const interceptor = jest.spyOn(EnvoiEdt.prototype, "update").mockImplementation(function (champs, options) {
        if (this.id_groupe === classes[1]) throw new Error("Écriture simulée en échec");
        return update.call(this, champs, options);
    });
    try {
        await expect(publierSeance(seance.id_affectation)).rejects.toThrow("Écriture simulée en échec");
        expect(interceptor).toHaveBeenCalledTimes(2);
        expect((await versions()).map((v) => v.seances)).toEqual([[], []]);
    } finally {
        interceptor.mockRestore();
    }
});

test("renvoie les deux identifiants des classes où la ligne est enregistrée", async () => {
    expect(await publierSeance(seance.id_affectation)).toEqual(classes);
    expect((await versions()).map((v) => v.seances[0].id)).toEqual([seance.id_affectation, seance.id_affectation]);
});

test("une séance reste lisible dans le mois publié après son déplacement et son remplacement", async () => {
    const autre = await createUser("enseignant");
    const jour = seance.date_seance;
    const idUser = seance.id_user_enseignant;
    await publierSeance(seance.id_affectation);
    const dateTravail = new Date(`${jour}T12:00:00Z`);
    dateTravail.setUTCMonth(dateTravail.getUTCMonth() + 1, 1);
    const nouveauJour = dateTravail.toISOString().slice(0, 10);
    await seance.update({ date_seance: nouveauJour, id_user_enseignant: autre.id_user });
    const publiees = await seancesDeLEnseignant({ idUser, du: jour, au: jour });
    expect(publiees).toEqual([expect.objectContaining({ id_affectation: seance.id_affectation, date_seance: jour, source: "publie" })]);
    expect(await seancesDeLEnseignant({ idUser: autre.id_user, du: nouveauJour, au: nouveauJour })).toEqual([]);
});
