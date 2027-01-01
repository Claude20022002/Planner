// Rôle : association, texte à trous et image dans une partie en direct (QJE-19, lot 2), sans base de données : envoi, refus, correction, résultats, et les six types déjà ouverts.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { vueEnseignant } from "../../services/studio/direct.js";
import { repondreDirect, vueJoueur } from "../../services/studio/directJoueur.js";
import { resultatsSession } from "../../services/studio/sessions.js";
import { avecTirage } from "../../../shared/quiz/studio/tirageDirect.js";
import { ordreDeDepart } from "../../../shared/quiz/studio/direct.js";
import { QUESTION, REPONDRE_JUSTE, SIX_TYPES, TROIS_TYPES, idDe } from "../helpers/questionsDirect.js";

const modeles = etablissementParDefaut().modeles;
const prof = { id_user: 7, role: "enseignant" };
const etudiant = { id_user: 41, role: "etudiant" };
const camarade = { id_user: 42, role: "etudiant" };

let session;
let lignes;

/** Une partie ouverte sur la première question, avec deux joueurs ; les tables sont des doublures. */
const ouvrir = (questions, { tirage = true, partiel = false } = {}) => {
    session = {
        id_session: 5, id_questionnaire: 3, id_user: 7, code: "ABCDEF", titre: "Réseaux", mode: "direct", statut: "ouverte",
        direct_etape: "question", direct_index: 0, direct_debut_ms: Date.now(), direct_version: 1, id_groupe: null, id_affectation: null,
        questions: questions.map((q) => (tirage ? avecTirage(q) : q)),
        reglages: { duree_question_s: 20, notation_partielle: partiel, seuil_reussite: 70 },
        reload: async () => session,
    };
    lignes = [];
    const joueurs = [etudiant, camarade].map(({ id_user }) => ({ id_session: 5, id_user, etudiant: { id_user, nom: `Nom${id_user}`, prenom: `Prenom${id_user}` } }));
    const de = (where) => lignes.filter((l) => (where.index_question === undefined || l.index_question === where.index_question) && (where.id_user === undefined || l.id_user === where.id_user));
    jest.spyOn(modeles.SessionQuiz, "findByPk").mockImplementation(async () => session);
    jest.spyOn(modeles.SessionQuiz, "findOne").mockImplementation(async () => session);
    jest.spyOn(modeles.SessionQuiz, "update").mockImplementation(async ({ direct_etape }) => {
        session.direct_etape = direct_etape;
        return [1];
    });
    jest.spyOn(modeles.MediaQuiz, "findByPk").mockResolvedValue(null);
    jest.spyOn(modeles.JoueurDirect, "findOne").mockImplementation(async ({ where }) => joueurs.find((j) => j.id_user === where.id_user) ?? null);
    jest.spyOn(modeles.JoueurDirect, "count").mockResolvedValue(joueurs.length);
    jest.spyOn(modeles.JoueurDirect, "findAll").mockResolvedValue(joueurs);
    jest.spyOn(modeles.ReponseDirect, "count").mockImplementation(async ({ where }) => de(where).length);
    jest.spyOn(modeles.ReponseDirect, "findOne").mockImplementation(async ({ where }) => de(where)[0] ?? null);
    jest.spyOn(modeles.ReponseDirect, "findAll").mockImplementation(async ({ where, group }) => {
        if (!group) return de(where);
        return joueurs.map(({ id_user }) => ({ id_user, points: de({ id_user }).reduce((s, l) => s + l.points, 0), justes: de({ id_user }).filter((l) => l.statut === "juste").length }));
    });
    // Comme la base : la réponse passe par du JSON
    jest.spyOn(modeles.ReponseDirect, "create").mockImplementation(async (ligne) => lignes.push(JSON.parse(JSON.stringify(ligne))));
};

const envoyer = (user, reponse, champs = {}) => repondreDirect(user, 5, JSON.parse(JSON.stringify({ index: 0, reponse, ...champs })));
const fermer = () => {
    session.direct_etape = "correction";
};

beforeEach(() => jest.restoreAllMocks());
afterAll(() => jest.restoreAllMocks());

describe.each([["avec tirage", true], ["partie lancée sans tirage", false]])("Répondre, %s", (_cas, tirage) => {
    test.each([...SIX_TYPES, ...TROIS_TYPES])("%s : la bonne réponse est acceptée, jugée juste et relue telle qu'envoyée", async (type) => {
        ouvrir([QUESTION[type]], { tirage });
        const { question } = await vueJoueur(etudiant, 5);
        const envoyee = REPONDRE_JUSTE[type](question);
        expect(await envoyer(etudiant, envoyee)).toEqual({ envoyee: true });
        expect(lignes).toHaveLength(1);
        expect(lignes[0]).toMatchObject({ id_user: 41, index_question: 0, statut: "juste", part: 1 });
        fermer();
        const vue = await vueJoueur(etudiant, 5);
        expect(vue.ma_reponse).toMatchObject({ statut: "juste", reponse: envoyee });
    });
});

test("la base garde les identifiants de la question", async () => {
    ouvrir([QUESTION.association]);
    const { question } = await vueJoueur(etudiant, 5);
    await envoyer(etudiant, { p1: idDe(question.droites, "80"), p2: idDe(question.droites, "443") });
    expect(lignes[0].reponse).toEqual({ p1: "p1", p2: "d1" });
});

describe("Application déjà installée", () => {
    test.each([["avec tirage", true], ["sans tirage", false]])("une remise en ordre se joue et se relit, %s", async (_cas, tirage) => {
        ouvrir([QUESTION.ordre], { tirage });
        // L'application part d'un ordre mélangé des éléments reçus, puis envoie la liste entière
        const { question } = await vueJoueur(etudiant, 5);
        const depart = ordreDeDepart(question.elements);
        expect(await envoyer(etudiant, depart)).toEqual({ envoyee: true });
        fermer();
        const vue = await vueJoueur(etudiant, 5);
        const textes = new Map(vue.question.elements.map((e) => [e.id, e.texte]));
        expect(vue.ma_reponse.reponse).toEqual(depart);
        expect(vue.bonne_reponse.map((id) => textes.get(id))).toEqual(["Physique", "Liaison", "Réseau", "Transport"]);
        // L'écran projeté affiche les éléments reçus et la bonne réponse, dans le même ordre
        const tableau = await vueEnseignant(prof, 5);
        expect(tableau.question.elements.map((e) => e.id)).toEqual(tableau.correction.bonne_reponse);
    });

    test.each([
        ["choix_unique", "o1"],
        ["choix_multiple", ["o3", "o1"]],
        ["vrai_faux", false],
        ["numerique", "12,5"],
        ["numerique", "douze"],
        ["numerique", 12.5],
        ["reponse_courte", " Résolution "],
    ])("%s : une réponse fausse est gardée telle quelle", async (type, reponse) => {
        ouvrir([QUESTION[type]]);
        await envoyer(etudiant, reponse);
        expect(lignes[0].reponse).toEqual(reponse);
        expect(lignes[0].statut).not.toBe("juste");
    });
});

describe("Refus : 400, et aucune ligne écrite", () => {
    const refuse = async (type, reponse, champs) => {
        ouvrir([QUESTION[type]]);
        await expect(envoyer(etudiant, reponse, champs)).rejects.toMatchObject({ status: 400 });
        expect(modeles.ReponseDirect.create).not.toHaveBeenCalled();
    };

    test.each([
        ["association", "clé inconnue", { p9: "r1" }],
        ["association", "repère inconnu", { p1: "r9" }],
        ["association", "repère en double", { p1: "r1", p2: "r1" }],
        ["association", "mauvais type", "r1"],
        ["association", "vide", {}],
        ["texte_trous", "clé inconnue", { 3: "DNS" }],
        ["texte_trous", "texte trop long", { 1: "a".repeat(301) }],
        ["texte_trous", "valeur hors de la liste", { 2: "DNS" }],
        ["texte_trous", "rien de rempli", { 1: " " }],
        ["zone_image", "x hors bornes", { x: 101, y: 5 }],
        ["zone_image", "x non numérique", { x: "5", y: 5 }],
        ["zone_image", "champ en trop", { x: 5, y: 5, z: 5 }],
        ["ordre", "élément manquant", ["r1"]],
        ["choix_unique", "option inconnue", "o9"],
        ["vrai_faux", "texte", "true"],
        ["reponse_courte", "réponse trop longue", "a".repeat(4001)],
        ["reponse_libre", "type hors du direct", "Relie des réseaux"],
    ])("%s : %s", (type, _cas, reponse) => refuse(type, reponse));

    test.each([["texte", "0"], ["décimal", 0.5], ["absent", undefined], ["nul", null], ["liste", [0]]])("numéro de question : %s", (_cas, index) => refuse("choix_unique", "o2", { index }));

    test("champ en trop dans l'envoi", () => refuse("choix_unique", "o2", { points: 1000 }));

    test("envoi vide, ou une liste à la place d'un objet", async () => {
        ouvrir([QUESTION.choix_unique]);
        for (const corps of [undefined, {}, [], ["o2"]]) await expect(repondreDirect(etudiant, 5, corps)).rejects.toMatchObject({ status: 400 });
        expect(modeles.SessionQuiz.findByPk).not.toHaveBeenCalled();
    });
});

test("dix trous de 300 caractères au plus tiennent dans un envoi", async () => {
    const numeros = Array.from({ length: 10 }, (_, i) => String(i + 1));
    ouvrir([{ ...QUESTION.texte_trous, donnees: { texte: numeros.map((n) => `{{${n}}}`).join(" "), trous: numeros.map((id) => ({ id, acceptees: ["DNS"] })), casse: false, accents: false } }]);
    expect(await envoyer(etudiant, Object.fromEntries(numeros.map((n) => [n, "é".repeat(300)])))).toEqual({ envoyee: true });
});

describe("Question ouverte", () => {
    test.each([...SIX_TYPES, ...TROIS_TYPES])("%s : même question au tableau et sur le téléphone, sans correction ni détail", async (type) => {
        ouvrir([QUESTION[type]]);
        await envoyer(camarade, REPONDRE_JUSTE[type]((await vueJoueur(camarade, 5)).question));
        const telephone = await vueJoueur(etudiant, 5);
        const tableau = await vueEnseignant(prof, 5, { suivi: true });
        expect(tableau.question).toEqual(telephone.question);
        for (const vue of [telephone, tableau]) expect(JSON.stringify(vue)).not.toMatch(/bonne|tirage|acceptees|zones|par_element|"points":\[/);
        expect(Object.keys(tableau.suivi).sort()).toEqual(["nuage", "repartition"]);
    });

    test("le temps suit le type, et la durée réglée par l'enseignant", async () => {
        ouvrir([QUESTION.association]);
        expect((await vueJoueur(etudiant, 5)).duree_s).toBe(60);
        ouvrir([{ ...QUESTION.association, duree_s: 40 }]);
        expect((await vueEnseignant(prof, 5)).duree_s).toBe(40);
    });
});

describe("Correction et résultats", () => {
    test("association en partie juste : points partiels, réussite par ligne, bonne réponse dans les repères montrés", async () => {
        ouvrir([QUESTION.association], { partiel: true });
        const { question } = await vueJoueur(etudiant, 5);
        await envoyer(etudiant, REPONDRE_JUSTE.association(question));
        await envoyer(camarade, { p1: idDe(question.droites, "80"), p2: idDe(question.droites, "443") });
        expect(session.direct_etape).toBe("correction");
        expect(lignes[1].statut).toBe("partiel");
        const { correction } = await vueEnseignant(prof, 5);
        expect(correction).toMatchObject({ justes: 1, repartition: null, nuage: null, points: null });
        expect(correction.par_element).toEqual([{ id: "p1", justes: 2 }, { id: "p2", justes: 1 }, { id: "p3", justes: 1 }]);
        expect(correction.bonne_reponse).toEqual(REPONDRE_JUSTE.association(question));
    });

    test("texte à trous : les textes faux sont dans les résultats du prof, jamais au tableau ni sur un téléphone", async () => {
        ouvrir([QUESTION.texte_trous]);
        await envoyer(etudiant, { 1: "Passerelle", 2: "DHCP" });
        await envoyer(camarade, { 1: "passerelle" });
        const tableau = await vueEnseignant(prof, 5);
        expect(tableau.correction.par_element).toEqual([{ id: "1", justes: 0 }, { id: "2", justes: 1 }]);
        expect(JSON.stringify(tableau)).not.toMatch(/passerelle/i);
        // Un étudiant ne relit que ce qu'il a écrit
        ouvrir([QUESTION.texte_trous]);
        await envoyer(camarade, { 1: "Passerelle" });
        fermer();
        expect(JSON.stringify(await vueJoueur(etudiant, 5))).not.toMatch(/passerelle|par_element|erreurs/i);
    });

    test("résultats d'une partie terminée : les trois types, sans nom ni identifiant d'étudiant", async () => {
        ouvrir(TROIS_TYPES.map((type) => QUESTION[type]));
        const justes = session.questions.map((q) => q.type);
        for (let index = 0; index < justes.length; index += 1) {
            Object.assign(session, { direct_etape: "question", direct_index: index, direct_debut_ms: Date.now() });
            const { question } = await vueJoueur(etudiant, 5);
            await envoyer(etudiant, REPONDRE_JUSTE[justes[index]](question), { index });
            await envoyer(camarade, { association: { p1: idDe(question.droites ?? [{ texte: "443" }], "443") }, texte_trous: { 1: "Passerelle" }, zone_image: { x: 80.4, y: 90 } }[justes[index]], { index });
        }
        Object.assign(session, { direct_etape: "termine", statut: "fermee" });
        const resultats = await resultatsSession(prof, 5);
        const [association, trous, image] = resultats.questions.map((q) => q.detail);
        expect(association).toMatchObject({ par_element: [{ id: "p1", justes: 1 }, { id: "p2", justes: 1 }, { id: "p3", justes: 1 }], points: null, erreurs: null, bonne_reponse: { p1: "p1", p2: "p2", p3: "p3" } });
        expect(trous.erreurs).toEqual([{ id: "1", textes: [{ texte: "Passerelle", nombre: 1 }] }, { id: "2", textes: [] }]);
        expect(image).toMatchObject({ points: [{ x: 16, y: 20 }, { x: 80, y: 90 }], par_element: null, bonne_reponse: { zones: QUESTION.zone_image.donnees.zones } });
        expect(JSON.stringify(resultats)).not.toMatch(/id_user|Nom4|Prenom4/);
    });
});
