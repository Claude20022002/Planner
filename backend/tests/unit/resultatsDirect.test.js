// Rôle : participants, réussite et analyse d'un quiz en direct (QJE-19, lot 1a), sans base de données.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { listerSessions, resultatsSession } from "../../services/studio/sessions.js";

const modeles = etablissementParDefaut().modeles;
const prof = { id_user: 7, role: "enseignant" };

const QUESTIONS = [
    { id_question: 11, type: "choix_unique", enonce: "Port de SSH ?", points: 1, donnees: { options: [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }], bonne: "o2" } },
    { id_question: 12, type: "vrai_faux", enonce: "TCP garantit l'ordre.", points: 3, donnees: { reponse: true } },
    { id_question: 13, type: "reponse_courte", enonce: "Protocole de noms ?", points: 1, donnees: { acceptees: ["DNS"] } },
];

const direct = (champs = {}) => ({ id_session: 5, id_questionnaire: 3, code: "ABCDEF", titre: "Réseaux", mode: "direct", statut: "fermee", direct_etape: "termine", direct_index: 2, questions: QUESTIONS, reglages: { seuil_reussite: 70 }, essai: false, ...champs });
const joueurs = (n) => Array.from({ length: n }, (_, i) => ({ id_session: 5, id_user: 41 + i }));
const reponse = (id_user, index_question, part, valeur, champs = {}) => ({ id_session: 5, id_user, index_question, part, reponse: valeur, statut: part === 1 ? "juste" : part > 0 ? "partiel" : "faux", points: 0, ...champs });

/** Doublures des deux tables du direct : lignes brutes, ou regroupées comme la base le ferait. */
const poser = (sessions, lesJoueurs, lesReponses) => {
    jest.spyOn(modeles.SessionQuiz, "findOne").mockResolvedValue(sessions[0]);
    jest.spyOn(modeles.SessionQuiz, "findAll").mockResolvedValue(sessions);
    const copies = jest.spyOn(modeles.TentativeQuiz, "findAll").mockResolvedValue([]);
    const j = jest.spyOn(modeles.JoueurDirect, "findAll").mockImplementation(async ({ group }) => {
        if (!group) return lesJoueurs;
        return [...new Set(lesJoueurs.map((x) => x.id_session))].map((id) => ({ id_session: id, nombre: lesJoueurs.filter((x) => x.id_session === id).length }));
    });
    const r = jest.spyOn(modeles.ReponseDirect, "findAll").mockImplementation(async ({ group }) => {
        if (!group) return lesReponses;
        const sommes = new Map();
        for (const x of lesReponses) sommes.set(`${x.id_session}:${x.index_question}`, { id_session: x.id_session, index_question: x.index_question, parts: (sommes.get(`${x.id_session}:${x.index_question}`)?.parts ?? 0) + x.part });
        return [...sommes.values()];
    });
    return { copies, j, r };
};

afterEach(() => jest.restoreAllMocks());

/** L'historique et la page des résultats disent la même chose. */
const lireLesDeux = async () => {
    const [ligne] = await listerSessions(prof);
    const resultats = await resultatsSession(prof, 5);
    expect(resultats.session).toMatchObject({ participants: ligne.participants, moyenne: ligne.moyenne, copies_rendues: ligne.copies_rendues, copies_en_cours: ligne.copies_en_cours });
    return { ligne, resultats };
};

test("un direct terminé montre ses participants et sa réussite, pondérée par les points", async () => {
    // 41 : tout juste (100 %) ; 42 : la question à 3 points seulement (60 %)
    poser([direct()], joueurs(2), [reponse(41, 0, 1, "o2"), reponse(41, 1, 1, true), reponse(41, 2, 1, "dns"), reponse(42, 0, 0, "o1"), reponse(42, 1, 1, true), reponse(42, 2, 0, "ARP")]);
    const { ligne, resultats } = await lireLesDeux();
    expect(ligne).toMatchObject({ mode: "direct", participants: 2, copies_rendues: 2, copies_en_cours: 0, moyenne: 80 });
    expect(resultats.statistiques).toMatchObject({ copies: 2, moyenne: 80, min: 60, max: 100, taux_reussite: 50 });
});

test("la rapidité ne change pas la réussite", async () => {
    poser([direct({ direct_index: 0 })], joueurs(1), [reponse(41, 0, 1, "o2", { points: 500, delai_ms: 20000 })]);
    expect((await lireLesDeux()).ligne.moyenne).toBe(100);
});

test("une question sans réponse vaut zéro, une réponse en partie juste vaut sa part", async () => {
    poser([direct({ direct_index: 1, questions: QUESTIONS.map((q) => ({ ...q, points: 1 })) })], joueurs(2), [reponse(41, 0, 0.5, "o2"), reponse(41, 1, 1, true)]);
    const { ligne, resultats } = await lireLesDeux();
    // 41 : 75 % ; 42 a rejoint sans répondre : 0 %
    expect(ligne.moyenne).toBe(37.5);
    expect(resultats.questions.map((q) => [q.facilite, q.sans_reponse])).toEqual([[25, 1], [50, 1]]);
});

test("partie arrêtée : seules les questions posées comptent, la dernière si elle a une réponse", async () => {
    const lignes = [reponse(41, 0, 1, "o2")];
    poser([direct({ direct_index: 1 })], joueurs(1), lignes);
    const arretee = await lireLesDeux();
    expect(arretee.ligne.moyenne).toBe(100);
    expect(arretee.resultats.questions_posees).toBe(1);
    expect(arretee.resultats.session.nb_questions).toBe(3);

    jest.restoreAllMocks();
    poser([direct({ direct_index: 1 })], joueurs(1), [...lignes, reponse(41, 1, 0, false)]);
    const repondue = await lireLesDeux();
    expect(repondue.ligne.moyenne).toBe(25);
    expect(repondue.resultats.questions.map((q) => q.id_question)).toEqual([11, 12]);
});

test("pendant la partie : les participants, sans réussite ni bonne réponse", async () => {
    poser([direct({ statut: "ouverte", direct_etape: "question", direct_index: 1 })], joueurs(2), [reponse(41, 0, 1, "o2")]);
    const { ligne, resultats } = await lireLesDeux();
    expect(ligne).toMatchObject({ participants: 2, copies_rendues: 0, copies_en_cours: 2, moyenne: null, direct_etape: "question" });
    expect(resultats.questions).toEqual([]);
    expect(JSON.stringify(resultats)).not.toContain("bonne_reponse");
});

test("un direct abandonné puis fermé par le prof est terminé", async () => {
    poser([direct({ statut: "fermee", direct_etape: "correction", direct_index: 0 })], joueurs(1), [reponse(41, 0, 1, "o2")]);
    expect((await lireLesDeux()).ligne).toMatchObject({ copies_rendues: 1, moyenne: 100 });
});

test.each([["personne n'a rejoint", 0, 2], ["aucune question posée", 2, null]])("sans réussite à dire : %s", async (_cas, nombre, index) => {
    poser([direct({ direct_index: index })], joueurs(nombre), []);
    const { ligne } = await lireLesDeux();
    expect(ligne).toMatchObject({ participants: nombre, moyenne: null });
});

test("les réponses de la classe sont montrées sans nom ni identifiant", async () => {
    poser([direct()], joueurs(2), [reponse(41, 0, 1, "o2"), reponse(42, 0, 0, "o1"), reponse(41, 2, 1, "DNS"), reponse(42, 2, 1, "dns")]);
    const resultats = await resultatsSession(prof, 5);
    expect(resultats.copies).toEqual([]);
    expect(resultats.questions[0].detail).toMatchObject({ bonne_reponse: "o2", repartition: [{ id: "o1", nombre: 1 }, { id: "o2", nombre: 1 }], nuage: null });
    expect(resultats.questions[2].detail.nuage).toEqual([{ texte: "DNS", nombre: 2 }]);
    expect(JSON.stringify(resultats)).not.toMatch(/id_user|"nom"|"email"/);
});

test("champs lus par l'application : présents pour un direct", async () => {
    poser([direct()], joueurs(1), [reponse(41, 0, 1, "o2")]);
    const resultats = await resultatsSession(prof, 5);
    expect(Object.keys(resultats.statistiques)).toEqual(expect.arrayContaining(["copies", "moyenne", "mediane", "min", "max", "taux_reussite"]));
    for (const cle of ["id_question", "enonce", "reponses", "facilite", "sans_reponse", "a_corriger"]) expect(resultats.questions[0]).toHaveProperty(cle);
});

test("liste mêlée : une requête par table, et le quiz fait seul garde ses compteurs", async () => {
    const seul = { ...direct({ id_session: 6, mode: "rythme", statut: "ouverte" }) };
    const { copies, j, r } = poser([direct(), direct({ id_session: 8 }), seul], [...joueurs(2), { id_session: 8, id_user: 41 }], [reponse(41, 0, 1, "o2"), { ...reponse(41, 0, 1, "o2"), id_session: 8 }]);
    copies.mockResolvedValue([{ id_session: 6, statut: "rendue", pourcentage: 50 }, { id_session: 6, statut: "en_cours", pourcentage: null }]);
    const liste = await listerSessions(prof);
    expect(liste.map((s) => s.participants)).toEqual([2, 1, undefined]);
    expect(liste[2]).toMatchObject({ copies_rendues: 1, copies_en_cours: 1, moyenne: 50 });
    for (const lecture of [copies, j, r]) expect(lecture).toHaveBeenCalledTimes(1);
    expect(copies.mock.calls[0][0].where).toEqual({ id_session: [6] });
});
