// STA-05 : clôture, lecture seule du fil et purge rejouable 90 jours plus tard.
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { FichierRemiseStage, MessageStage, RemiseStage } from "../../models/index.js";
import { dateClotureRemises, datePurgeRemises, purgerRemisesStage } from "../../services/stages/conservation.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

const PDF = Buffer.from("%PDF-1.4\nRapport fictif de stage\n");
let admin, referent, etudiant;

const jour = (decalage) => new Date(Date.now() + decalage * 864e5).toISOString().slice(0, 10);

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    referent = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    await createPlanningFixture({ admin, enseignant: referent, etudiant });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const creerSignee = async (date_debut, date_fin) => {
    const creee = (await (await loginAs(etudiant)).send("post", "/api/conventions-stage", {
        entreprise: "Atelier Fictif", ville: "Rabat", poste: "Développeur",
        missions: "Maintenance d'une plateforme de planning, du back-office à l'API et à ses tests.",
        date_debut, date_fin,
        tuteur: { nom: "Nadia Alaoui" },
    })).body;
    await (await loginAs(etudiant)).send("post", `/api/conventions-stage/${creee.id}/depot`);
    const signee = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${creee.id}/signature`)).body;
    await (await loginAs(admin)).send("post", `/api/conventions-stage/${signee.id}/referent`, { referent_id_user: referent.id_user });
    return signee;
};

test("une convention déjà close refuse le dépôt et passe le fil en lecture seule", async () => {
    const convention = await creerSignee(jour(-50), jour(-40));
    const fiche = await (await loginAs(etudiant)).get(`/api/conventions-stage/${convention.id}/mon-stage`);
    expect(fiche.body.capacites.deposer).toBe(false);
    const session = await loginAs(etudiant);
    const depot = await session.agent.put(`/api/conventions-stage/${convention.id}/remises/rapport/fichier`)
        .set("If-None-Match", "*").set("X-CSRF-Token", session.csrf)
        .set("X-Nom-Fichier", "Rapport.pdf").set("Content-Type", "application/pdf").send(PDF);
    expect(depot.status).toBe(409);
    expect((await session.send("post", `/api/conventions-stage/${convention.id}/messages`, {
        texte: "Trop tard.", cle_client: "msg-clos-01",
    })).status).toBe(409);
    const fil = await session.get(`/api/conventions-stage/${convention.id}/messages`);
    expect(fil.body.lecture_seule).toBe(true);
});

test("la purge efface reçus, octets et fil, garde les échéances, et se rejoue", async () => {
    const fin = jour(-130);
    const convention = await creerSignee(jour(-140), fin);
    await RemiseStage.create({
        id_convention: convention.id, type: "rapport", echeance_le: fin, canal: "numerique", version: 1,
        confirme_le: new Date(), id_deposant: etudiant.id_user, nom_fichier: "Rapport.pdf",
        type_mime: "application/pdf", taille_octets: PDF.length, empreinte_sha256: "a".repeat(64),
    });
    const remise = await RemiseStage.findOne({ where: { id_convention: convention.id, type: "rapport" } });
    await FichierRemiseStage.create({ id_remise: remise.id_remise, contenu: PDF });
    await MessageStage.create({
        id_convention: convention.id, id_auteur: etudiant.id_user, role_auteur: "etudiant",
        cle_client: "msg-purge-01", texte: "Message fictif", envoye_le: new Date(),
    });
    const cloture = dateClotureRemises([fin, fin]);
    const purge = datePurgeRemises(cloture);
    expect(await purgerRemisesStage(aLHeureDeLEcole(purge, "23:59"))).toBe(0);
    const lendemain = new Date(`${purge}T00:00:00Z`);
    lendemain.setUTCDate(lendemain.getUTCDate() + 1);
    const jourPurge = lendemain.toISOString().slice(0, 10);
    expect(await purgerRemisesStage(aLHeureDeLEcole(jourPurge, "00:00"))).toBeGreaterThan(0);
    const apres = await RemiseStage.findOne({ where: { id_convention: convention.id, type: "rapport" } });
    expect(apres.echeance_le).toBe(fin);
    expect(apres.confirme_le).toBeNull();
    expect(await FichierRemiseStage.findByPk(remise.id_remise)).toBeNull();
    expect(await MessageStage.count({ where: { id_convention: convention.id } })).toBe(0);
    expect(await purgerRemisesStage(aLHeureDeLEcole(jourPurge, "12:00"))).toBe(0);
});
