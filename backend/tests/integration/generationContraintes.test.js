/** Vérifie les contraintes déclarées envoyées au solveur et leur bilan. */
import { jest } from "@jest/globals";
import { creerRecetteSolveur } from "./helpers/recetteSolveur.js";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    Affectation,
    AnneeUniversitaire,
    Campus,
    ContrainteDeclaree,
    Cours,
    CoursComposante,
    Creneau,
    Enseignement,
    EnseignementEnseignant,
    Filiere,
    Groupe,
    Periode,
    Salle,
    ValeurParametre,
    VersionParametres,
} from "../../models/index.js";
import { attendreGeneration } from "../../services/generation/timefold/generation.js";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

let client;
let ref;
const recette = creerRecetteSolveur((probleme) => {
    const creneaux = [...probleme.creneaux].sort((a, b) => a.jour - b.jour || a.rang - b.rang);
    return probleme.lecons.filter((l) => !l.epinglee).map((l, k) => ({ id: l.id, creneauId: creneaux[k].id, salleId: probleme.salles[0].id }));
});
const { moteur, problemes } = recette;

/** Les poids par défaut du solveur, lus dans PreferencesEmploiDuTemps.java. */
const poidsParDefaut = () => {
    const java = readFileSync(path.join(RACINE, "solver/src/main/java/ma/hestim/solver/contraintes/PreferencesEmploiDuTemps.java"), "utf8");
    const noms = new Map([...java.matchAll(/public static final String (\w+) = "([^"]+)";/g)].map((m) => [m[1], m[2]]));
    return Object.fromEntries([...java.matchAll(/poids\.put\((\w+), (\d+)\);/g)].map((m) => [noms.get(m[1]), Number(m[2])]));
};

const declarer = async (corps) => {
    const creee = await client.send("post", "/api/moteur/versions", corps);
    expect(creee.status).toBe(201);
    expect((await client.send("post", `/api/moteur/versions/${creee.body.id_version}/appliquer`)).status).toBe(200);
};

const generer = async (idFiliere = ref.filiere.id_filiere) => {
    const reponse = await client.send("post", "/api/generation-automatique/generer", { id_periode: ref.periode.id_periode, id_filieres: [idFiliere], duree_secondes: 10 });
    expect(reponse.status).toBe(202);
    const id = reponse.body.session.id_generation_session;
    await attendreGeneration(id);
    const url = `/api/generation-automatique/sessions/${id}`;
    return { session: (await client.get(url)).body, probleme: problemes.at(-1), lireExplications: () => client.get(`${url}/explications`) };
};

beforeAll(async () => {
    await resetDatabase();
    await recette.demarrer();
    const admin = await createUser("admin");
    const profs = [await createUser("enseignant"), await createUser("enseignant"), await createUser("enseignant")];
    client = await loginAs(admin);

    const campus = await Campus.findOne({ where: { actif: true } });
    const filiere = await Filiere.create({ code_filiere: "COL", nom_filiere: "Collège" });
    const groupe = (nom, type, parent) => Groupe.create({ nom_groupe: nom, niveau: "4e", annee: 4, effectif: 14, annee_scolaire: "2026-2027", type_groupe: type, id_groupe_parent: parent ?? null, id_filiere: filiere.id_filiere });
    const classe = await groupe("4e A", "promotion");
    const espagnol = await groupe("4e A espagnol", "td", classe.id_groupe);
    const allemand = await groupe("4e A allemand", "td", classe.id_groupe);
    await Salle.create({ nom_salle: "S-COL1", type_salle: "Salle de cours", capacite: 30, id_campus: campus.id_campus });
    if (moteur) await Salle.create({ nom_salle: "S-COL2", type_salle: "Salle de cours", capacite: 30, id_campus: campus.id_campus });
    for (const jour of ["lundi", "mardi"]) {
        for (const [r, debut, fin] of [[1, "09:00", "10:45"], [2, "11:00", "12:30"], [3, "13:30", "15:15"], [4, "15:30", "17:00"]]) {
            await Creneau.create({ jour_semaine: jour, heure_debut: debut, heure_fin: fin, duree_minutes: 90, rang: r });
        }
    }
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S2", date_debut: "2027-03-01", date_fin: "2027-05-22", nb_semaines: 12 });
    const matiere = async (code, nom, groupeId, prof, seances) => {
        const cours = await Cours.create({ code_cours: code, nom_cours: nom, niveau: "4e", volume_horaire: 24, type_cours: "CM", semestre: "S2", id_filiere: filiere.id_filiere });
        const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 24, niveau_groupe: "promotion", creneaux_par_seance: 1, seances_par_semaine: seances });
        const ens = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 24 });
        await ens.setGroupes([groupeId]);
        await EnseignementEnseignant.create({ id_enseignement: ens.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });
        return cours;
    };
    // Dans cet ordre, le faux solveur pose : français lundi 9 h et 11 h, espagnol lundi 13 h 30, allemand lundi 15 h 30
    const francais = await matiere("COL-FR", "Français", classe.id_groupe, profs[0], 2);
    const esp = await matiere("COL-ES", "Espagnol", espagnol.id_groupe, profs[1], 1);
    const all = await matiere("COL-AL", "Allemand", allemand.id_groupe, profs[2], 1);
    ref = { filiere, classe, periode, francais, esp, all, admin, prof: profs[0] };
});
afterAll(async () => {
    await recette.fermer();
    await closeDatabase();
});
beforeEach(async () => {
    resetRateLimiters();
    await ContrainteDeclaree.update({ retire_id: null }, { where: {} });
    await ContrainteDeclaree.destroy({ where: {} });
    await ValeurParametre.destroy({ where: {} });
    await VersionParametres.update({ annule_version: null }, { where: {} });
    await VersionParametres.destroy({ where: {} });
});

describe("MOT-13b : ce que reçoit le solveur", () => {
    test("sans réglage de l'école : aucune contrainte, et exactement les poids d'avant MOT-13b", async () => {
        const { session, probleme } = await generer();
        expect(session.status).toBe("completed");
        expect(session.config.moteur).toBe("timefold");
        expect(session.config.calcul).toEqual({ demande: moteur ?? "timefold", utilise: moteur ?? "timefold" });
        expect(probleme.contraintesDeclarees).toEqual([]);
        expect(probleme.poidsDesRegles).toEqual(poidsParDefaut());
        expect(Object.keys(probleme.poidsDesRegles)).toHaveLength(9);
        expect(session.config.rapport.contraintes).toEqual([]);
    });

    test("les contraintes en vigueur, compilées ; une règle coupée part à 0 ; un poids changé est envoyé", async () => {
        await declarer({
            lignes: [
                { cle: "HOR.REGLE.TROUS", valeur: false },
                { cle: "HOR.REGLE.CHANGEMENT_SALLE", poids: 7 },
            ],
            contraintes: [
                { gabarit: "ensemble_ou_separe", nature: "impossible", cibles: [{ type: "groupe", id: ref.classe.id_groupe }], parametres: { matieres_a: [ref.esp.id_cours], matieres_b: [ref.all.id_cours], relation: "en_meme_temps" } },
                { gabarit: "plage_a_eviter", cibles: [{ type: "ecole", id: null }], parametres: { jours: ["lundi"], debut: "08:00", fin: "10:00" } },
            ],
        });
        const { session, probleme } = await generer();
        expect(session.status).toBe("completed");
        expect(probleme.poidsDesRegles).toEqual({ ...poidsParDefaut(), "Journées sans trous": 0, "Même salle pour deux cours qui se suivent": 7 });

        const lecons = Object.fromEntries(probleme.lecons.map((l) => [l.coursId, probleme.lecons.filter((x) => x.coursId === l.coursId).map((x) => x.id)]));
        const lundi9h = probleme.creneaux.find((c) => c.jour === 1 && c.rang === 1).id;
        const [ensemble, plage] = probleme.contraintesDeclarees;
        expect(ensemble).toMatchObject({ famille: "ENSEMBLE", niveau: "DUR", relation: "EN_MEME_TEMPS", paquets: [{ a: lecons[ref.esp.id_cours], b: lecons[ref.all.id_cours] }] });
        expect(ensemble).not.toHaveProperty("poids");
        expect(plage).toMatchObject({ famille: "PLAGE", niveau: "SOUPLE", poids: 30, salles: [], creneaux: [lundi9h] });
        expect(plage.lecons).toHaveLength(4);

        const [bilanEnsemble, bilanPlage] = session.config.rapport.contraintes;
        expect(bilanEnsemble).toMatchObject({ phrase: "Espagnol et Allemand en même temps pour le groupe 4e A.", nature: "impossible" });
        if (moteur) {
            expect(bilanEnsemble).toMatchObject({ etat: "respectee", fois: 0, exemples: [] });
            expect(bilanPlage).toMatchObject({ nature: "souhait", insistance: "normal" });
            const creneauxDe = async (cours) => (await Affectation.findAll({
                where: { id_cours: cours.id_cours, id_generation_session: session.id_generation_session },
            })).map((a) => `${a.date_seance}/${a.id_creneau}`).sort();
            const espagnol = await creneauxDe(ref.esp);
            expect(espagnol.length).toBeGreaterThan(0);
            expect(await creneauxDe(ref.all)).toEqual(espagnol);
        } else {
            // Le placement simulé est fixe, ce qui permet de vérifier les exemples précis du bilan.
            expect(bilanEnsemble).toMatchObject({ etat: "non_respectee", fois: 2, exemples: ["Espagnol (4e A espagnol), lundi 13 h 30", "Allemand (4e A allemand), lundi 15 h 30"] });
            expect(bilanPlage).toMatchObject({ nature: "souhait", insistance: "normal", etat: "non_respectee", fois: 1, exemples: ["Français (4e A), lundi 9 h"] });
        }
    });

    test("une contrainte qui ne vise aucune séance part vide, et le bilan la dit sans effet", async () => {
        await declarer({ contraintes: [{ gabarit: "repartition", cibles: [{ type: "matiere", id: ref.esp.id_cours }], parametres: { ecart_jours: 1 } }] });
        const { session, probleme } = await generer();
        expect(probleme.contraintesDeclarees).toEqual([expect.objectContaining({ famille: "REPARTITION", paquets: [] })]);
        expect(session.config.rapport.contraintes).toEqual([expect.objectContaining({ etat: "sans_effet", fois: 0 })]);
    });
});

describe("MOT-13b : un poids plus fin que l'école", () => {
    test("refusé à l'enregistrement : portee_non_tenue", async () => {
        const r = await client.send("post", "/api/moteur/versions", { lignes: [{ cle: "HOR.REGLE.TROUS", portee: "filiere", id_portee: ref.filiere.id_filiere, poids: 30 }] });
        expect(r.status).toBe(400);
        expect(r.body.violations.map((v) => v.code)).toEqual(["portee_non_tenue"]);
    });
});

describe("MOT-13 : une règle souple du solveur coupée ou remise plus finement que l'école (réponses 23 et 24)", () => {
    test.each([false, true])("valeur %s à la filière : refusée à l'enregistrement (portee_non_tenue)", async (valeur) => {
        const r = await client.send("post", "/api/moteur/versions", { lignes: [{ cle: "HOR.REGLE.TROUS", portee: "filiere", id_portee: ref.filiere.id_filiere, valeur }] });
        expect(r.status).toBe(400);
        expect(r.body.violations.map((v) => v.code)).toEqual(["portee_non_tenue"]);
    });
});

describe("EDT-03 : explications persistées dans la session", () => {
    test("une filière sans enseignement donne une sélection vide sans appel au solveur", async () => {
        const filiere = await Filiere.create({ code_filiere: "COL-VIDE", nom_filiere: "Filière vide" });
        const avant = problemes.length;
        const { session, lireExplications } = await generer(filiere.id_filiere);
        expect(session.status).toBe("failed");
        expect((await lireExplications()).body).toMatchObject({ etat_preparation: "selection_vide", data: [] });
        expect(problemes).toHaveLength(avant);
    });

    test("un enseignement déjà planifié est exclu de la génération et n'a pas de solution proposée", async () => {
        const composante = await CoursComposante.findOne({ where: { id_cours: ref.francais.id_cours } });
        const enseignement = await Enseignement.findOne({ where: { id_composante: composante.id_composante } });
        const creneau = await Creneau.findOne({ where: { jour_semaine: "mardi", rang: 4 } });
        const manuelle = await Affectation.create({
            date_seance: "2027-03-02", id_cours: ref.francais.id_cours, id_enseignement: enseignement.id_enseignement,
            id_creneau: creneau.id_creneau, id_groupe: ref.classe.id_groupe, id_user_enseignant: ref.prof.id_user,
            id_user_admin: ref.admin.id_user,
        });
        try {
            const { session, probleme, lireExplications } = await generer();
            expect(session.status).toBe("completed");
            expect(probleme.lecons.filter((l) => !l.epinglee).map((l) => l.coursId)).not.toContain(ref.francais.id_cours);
            const { body } = await lireExplications();
            expect(body.etat_preparation).toBeNull();
            expect(body.data).toContainEqual(expect.objectContaining({
                code: "deja_planifie", source: "preparation", solution: null,
                faits: expect.objectContaining({ id_enseignement: enseignement.id_enseignement }),
            }));
        } finally {
            await manuelle.destroy();
        }
    });

    if (!moteur) test("après un relais, la session garde la piste du résultat final Timefold", async () => {
        const appeler = globalThis.fetch;
        let leconId;
        const espion = jest.spyOn(globalThis, "fetch").mockImplementation(async (url, options) => {
            const reponse = await appeler(url, options);
            if (!url.startsWith(`${process.env.SOLVER_URL}/timetables/`) || options?.method || !reponse.ok) return reponse;
            const etat = await reponse.json();
            const [nonPlacee, ...lecons] = etat.lecons;
            leconId = nonPlacee.id;
            return Response.json({
                ...etat, lecons,
                moteur: { demande: "noyau", utilise: "timefold", raisonRelais: "Témoin fictif refusé" },
                diagnosticsPlacements: [{
                    leconId, code: "placement_a_verifier",
                    candidats: [{ creneauId: nonPlacee.creneauId, salleId: nonPlacee.salleId }],
                }],
            });
        });
        try {
            const { session, lireExplications } = await generer();
            expect(session.status).toBe("completed");
            expect(session.config.calcul).toEqual({ demande: "noyau", utilise: "timefold", raisonRelais: "Témoin fictif refusé" });
            const { body } = await lireExplications();
            expect(body.data.filter((l) => l.source === "semaine_type")).toMatchObject([
                { code: "placement_a_verifier", seances: [{ id: leconId }], faits: {
                    creneauId: expect.any(Number), salleId: expect.any(Number),
                } },
            ]);
        } finally {
            espion.mockRestore();
        }
    });
});
