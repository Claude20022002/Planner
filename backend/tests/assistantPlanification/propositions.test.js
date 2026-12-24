/**
 * IAG-02, étape 2 (avenant, questions 3, 4, 5 et 12) : les propositions de séance de l'assistant, sur
 * un jeu fictif. Au plus trois, sans violation bloquante, classées (même salle, puis écart d'heure),
 * au format des cartes du lot du studio : `validerCartes` les accepte telles quelles.
 */
import { validerCartes } from "../../services/planning/studio/lots.js";
import { MAX_PROPOSITIONS, proposerDeplacement, proposerEnseignant, proposerSalle } from "../../services/assistantPlanification/propositions.js";
import { creneauxDeLaPeriode, lireDate, lireSemaine, momentDe } from "../../services/assistantPlanification/periode.js";
import { APRES_MIDI } from "../../services/moteur/contraintes/compilation.js";
import { JEUDI, MARDI, SEANCE, jeuFictif } from "./jeu-fictif.js";

const deplacer = (jeu, periode = "apres_midi", date = JEUDI) =>
    proposerDeplacement({ jeu, seance: SEANCE, date, periode, regime: "initiale", pour: "deplacer_seance:SEA-1" });

describe("la période", () => {
    test("un créneau qui commence à 12 h 30 est l'après-midi : la règle des contraintes, importée", () => {
        const jeu = jeuFictif();
        expect(APRES_MIDI).toBe(12 * 60 + 30);
        expect(creneauxDeLaPeriode(jeu, JEUDI, "matin", "initiale").map((c) => c.id_creneau)).toEqual([1, 2]);
        expect(creneauxDeLaPeriode(jeu, JEUDI, "apres_midi", "initiale").map((c) => c.id_creneau)).toEqual([3, 4, 5]);
        expect(creneauxDeLaPeriode(jeu, JEUDI, undefined, "initiale")).toHaveLength(5);
        expect(creneauxDeLaPeriode(jeu, JEUDI, "journee", "alternance").map((c) => c.id_creneau)).toEqual([9]);
    });

    test("les heures du Ramadan comptent : un créneau avancé avant 12 h 30 passe au matin", () => {
        const jeu = jeuFictif();
        jeu.horaires[`3|${JEUDI}`] = { heure_debut: "12:00", heure_fin: "13:30" };
        expect(momentDe(jeu, jeu.creneaux.find((c) => c.id_creneau === 3), JEUDI)).toBe("matin");
    });

    test("une date hors de l'année, absente ou impossible donne une question", () => {
        const annee = { debut: "2034-09-01", fin: "2035-07-31" };
        expect(lireDate(JEUDI, { annee })).toEqual({ date: JEUDI });
        expect(lireDate("2035-09-02", { annee })).toEqual({ question: "date_hors_annee" });
        expect(lireDate(undefined, { annee })).toEqual({ question: "date_absente" });
        expect(lireDate("2035-02-30", { annee })).toEqual({ question: "date_absente" });
    });

    test("la semaine affichée est un lundi et le dimanche qui suit, sinon rien", () => {
        expect(lireSemaine({ lundi: "2035-01-08", dimanche: "2035-01-14" })).toEqual({ lundi: "2035-01-08", dimanche: "2035-01-14" });
        expect(lireSemaine({ lundi: "2035-01-09", dimanche: "2035-01-15" })).toBeNull();
        expect(lireSemaine({ lundi: "2035-01-08", dimanche: "2035-01-13" })).toBeNull();
        expect(lireSemaine(undefined)).toBeNull();
    });
});

describe("déplacer une séance", () => {
    test("jeudi après-midi : même salle d'abord, puis une autre salle ; la place qui dérange est écartée avec sa raison", () => {
        const { propositions, ecartees } = deplacer(jeuFictif());
        expect(propositions.map((p) => p.apres)).toEqual([
            { date_seance: JEUDI, id_creneau: 3 }, // 12 h 30, salle 101 libre
            { date_seance: JEUDI, id_creneau: 4, id_salle: 102 }, // 101 prise : 102, même campus, assez grande
        ]);
        expect(propositions.map((p) => p.rang)).toEqual([1, 2]);
        expect(ecartees).toEqual([{ pour: "deplacer_seance:SEA-1", raisons: [{ code: "conflit_groupe", nombre: 1 }] }]);
    });

    test("au plus trois, classées par écart d'heure quand la salle est la même", () => {
        const jeu = jeuFictif();
        jeu.seances = [SEANCE];
        const { propositions } = deplacer(jeu, "journee");
        expect(propositions).toHaveLength(MAX_PROPOSITIONS);
        expect(propositions.map((p) => p.apres.id_creneau)).toEqual([1, 2, 3]); // 8 h 30 comme l'origine, puis 10 h 30, 12 h 30
    });

    test("la même salle passe avant un plus petit écart d'heure", () => {
        const jeu = jeuFictif();
        const [, salle101a14h30] = jeu.seances;
        jeu.seances = [SEANCE, salle101a14h30, { ...salle101a14h30, id_affectation: 4302, id_creneau: 3, heure_debut: "12:30", heure_fin: "14:15" }];
        const { propositions } = deplacer(jeu);
        expect(propositions.map((p) => [p.apres.id_creneau, p.apres.id_salle ?? 101])).toEqual([[5, 101], [3, 102], [4, 102]]);
    });

    test("aucune place : aucune proposition, et les raisons comptées par code", () => {
        const jeu = jeuFictif();
        const indisponible = (id_creneau) => ({ id_user: 11, id_creneau, date_debut: JEUDI, date_fin: JEUDI, disponible: false, preference: null });
        jeu.declarations = [1, 2, 3, 4, 5].map(indisponible);
        const { propositions, ecartees } = deplacer(jeu, "journee");
        expect(propositions).toEqual([]);
        expect(ecartees[0].raisons).toContainEqual({ code: "enseignant_indisponible", nombre: 5 });
    });

    test("seule la salle bloque : une autre salle est cherchée ; sinon la place est écartée", () => {
        const jeu = jeuFictif();
        jeu.salles = jeu.salles.filter((s) => s.id_salle === 101);
        expect(deplacer(jeu).propositions.map((p) => p.apres.id_creneau)).toEqual([3]);
        expect(deplacer(jeu).ecartees[0].raisons).toEqual([{ code: "conflit_groupe", nombre: 1 }, { code: "conflit_salle", nombre: 1 }]);
    });

    test("la place d'origine n'est pas proposée", () => {
        const jeu = jeuFictif();
        const propositions = proposerDeplacement({ jeu, seance: SEANCE, date: MARDI, regime: "initiale", pour: "p" }).propositions;
        expect(propositions.some((p) => !p.apres.date_seance && !p.apres.id_creneau)).toBe(false);
        expect(propositions).toEqual([]);
    });

    test("une date passée est écartée par le verdict (date_passee)", () => {
        const jeu = jeuFictif();
        jeu.aujourdhui = "2035-01-12";
        const { propositions, ecartees } = deplacer(jeu);
        expect(propositions).toEqual([]);
        expect(ecartees[0].raisons).toContainEqual({ code: "date_passee", nombre: 3 });
    });
});

describe("changer de salle, changer d'enseignant", () => {
    test("salles libres et assez grandes seulement, même campus d'abord", () => {
        const { propositions, ecartees } = proposerSalle({ jeu: jeuFictif(), seance: SEANCE, pour: "s" });
        expect(propositions.map((p) => p.apres)).toEqual([{ id_salle: 102 }, { id_salle: 103 }]);
        expect(ecartees[0].raisons).toEqual([{ code: "capacite", nombre: 1 }]);
    });

    test("un enseignant de l'équipe : proposé ; un autre : proposé avec l'avertissement ; un indisponible : refusé avec sa raison", () => {
        const jeu = jeuFictif();
        const premiere = (idUser) => proposerEnseignant({ jeu, seance: SEANCE, idUser, pour: "e" }).propositions[0];
        expect(premiere(13)).toMatchObject({ verdict: "possible", apres: { id_user_enseignant: 13 } });
        expect(premiere(12).violations).toEqual([{ code: "hors_equipe", bloquant: false }]);
        jeu.declarations = [{ id_user: 13, id_creneau: 11, date_debut: MARDI, date_fin: MARDI, disponible: false, preference: null }];
        const refus = proposerEnseignant({ jeu, seance: SEANCE, idUser: 13, pour: "e" });
        expect(refus.propositions).toEqual([]);
        expect(refus.ecartees[0].raisons).toEqual([{ code: "enseignant_indisponible", nombre: 1 }]);
    });

    test("le même enseignant, ou un enseignant inconnu de l'école : aucune proposition", () => {
        expect(proposerEnseignant({ jeu: jeuFictif(), seance: SEANCE, idUser: 11, pour: "e" }).ecartees[0].raisons[0].code).toBe("deja_enseignant");
        expect(proposerEnseignant({ jeu: jeuFictif(), seance: SEANCE, idUser: 99, pour: "e" }).ecartees[0].raisons[0].code).toBe("introuvable");
    });
});

describe("le format des cartes du lot", () => {
    test("chaque proposition est acceptée telle quelle par validerCartes, une fois son identifiant de lot posé", () => {
        const jeu = jeuFictif();
        const cartes = [
            deplacer(jeu).propositions[1],
            proposerSalle({ jeu, seance: SEANCE, pour: "s" }).propositions[0],
            proposerEnseignant({ jeu, seance: SEANCE, idUser: 13, pour: "e" }).propositions[0],
        ];
        expect(cartes.map((c) => c.type)).toEqual(["deplacer", "changer_salle", "changer_enseignant"]);
        // Une carte par lot : le lot n'accepte qu'une carte par séance
        for (const carte of cartes) {
            const [lue] = validerCartes({ cartes: [{ ...carte, id: "c-1" }] });
            expect(lue).toEqual({ id: "c-1", seance: carte.seance, apres: carte.apres, forcer: false, justification: "" });
        }
    });

    test("la carte dit son origine, ne force jamais, et ses violations n'ont que code et caractère bloquant", () => {
        const [carte] = proposerEnseignant({ jeu: jeuFictif(), seance: SEANCE, idUser: 12, pour: "e" }).propositions;
        expect(carte).toMatchObject({ objet: "seance", origine: "assistant", forcer: false, seance: { id: 4217, avant: { maj: SEANCE.maj } } });
        expect(Object.keys(carte.violations[0])).toEqual(["code", "bloquant"]);
    });
});
