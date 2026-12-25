// Vérifie la politique Fetch et les résultats des clients sortants avec un transport simulé.
import { Readable } from "node:stream";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../services/etablissement/fonctionnalites.js", () => ({ exigerClassQuiz: async () => {} }));
jest.unstable_mockModule("../../utils/jetons.js", () => ({ signerJetonService: () => "jeton-fictif" }));

const biblio = await import("../../services/cours/studylib.js");
const { appelerClassQuiz } = await import("../../services/quiz/clientClassQuiz.js");
const { genererJson } = await import("../../services/ia/client.js");
const medias = await import("../../services/studio/iaFournisseurs.js");
const solveur = await import("../../services/generation/timefold/solveurClient.js");

let transport;
beforeEach(() => {
    jest.replaceProperty(process, "env", {
        NODE_ENV: "test",
        STUDYLIB_API_URL: "https://bibliotheque.exemple.test/api",
        QUIZ_API_INTERNE: "https://quiz.exemple.test",
        QUIZ_WEBHOOK_SECRET: "fictif".repeat(8),
        SOLVER_URL: "http://127.0.0.1:8080",
        IA_URL: "https://ia.exemple.test",
        IA_CLE: "cle-fictive",
        IA_MODELE: "modele-fictif",
        ...Object.fromEntries(["IMAGE", "VOIX", "TRANSCRIPTION"].flatMap((nature) => [
            [`IA_${nature}_URL`, "https://medias.exemple.test"],
            [`IA_${nature}_CLE`, "cle-fictive"],
            [`IA_${nature}_MODELE`, "modele-fictif"],
        ])),
    });
    transport = jest.spyOn(globalThis, "fetch");
    jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

const signal = new AbortController().signal;
const doc = { id: 1 };
const json = (corps, statut = 200) => Response.json(corps, { status: statut });
const calcul = { id: "calcul-1", dureeSecondes: 60 };
const etat = { id: calcul.id, statut: "SOLVING_ACTIVE", secondes: 0, lecons: [] };
const arret = { id: calcul.id, statut: "ARRET_DEMANDE" };
const demande = { systeme: "Consigne", utilisateur: "Question" };
const urlDocument = "https://fichiers.exemple.test/document";
const cas = [
    ["recherche StudyLib", () => biblio.chercherDocuments("fictif", "botanique"), () => json({ data: [doc] }), [doc], 502],
    ["lecture StudyLib", () => biblio.lireDocument("fictif", 1), () => json({ data: doc }), doc, 502],
    ["lecture StudyLib avec signal", () => biblio.lireDocument("fictif", 1, signal), () => json({ data: doc }), doc, 502, { signal }],
    ["lien StudyLib", () => biblio.lienDocument(1, 2), () => json({ url: urlDocument }), urlDocument, 502],
    ["lien StudyLib avec signal", () => biblio.lienDocument(1, 2, signal), () => json({ url: urlDocument }), urlDocument, 502, { signal }],
    ["publication StudyLib", () => biblio.publierDocument("fictif", 1), () => json({ data: doc }), doc, 502],
    ["suppression StudyLib", () => biblio.supprimerDocument("fictif", 1), () => new Response(null, { status: 204 }), undefined, 502],
    ["lecture Quiz", () => appelerClassQuiz("/api/v1/hestim/exemple"), () => json(doc), doc, 502],
    ["écriture Quiz", () => appelerClassQuiz("/api/v1/hestim/exemple", doc), () => json(doc), doc, 502, { method: "POST" }],
    ["IA compatible OpenAI", () => genererJson(demande), () => json({ choices: [{ message: { content: "{}" } }] }), expect.objectContaining({ donnees: {} }), 502],
    ["IA Anthropic", () => {
        process.env.IA_FOURNISSEUR = "anthropic";
        return genererJson(demande);
    }, () => json({ content: [{ type: "text", text: "{}" }] }), expect.objectContaining({ donnees: {} }), 502],
    ["image du Studio", () => medias.genererImage({ prompt: "Un chat" }), () => json({ data: [{ b64_json: "YWJj" }] }), expect.objectContaining({ type: "image/png" }), 502],
    ["voix du Studio", () => medias.genererVoix({ texte: "Bonjour" }), () => new Response("abc"), expect.objectContaining({ type: "audio/mpeg" }), 502],
    ["transcription du Studio", () => medias.transcrire({ contenu: "abc", type: "audio/mpeg" }), () => json({ text: "bonjour" }), expect.objectContaining({ texte: "bonjour" }), 502],
    ["lancement du solveur", () => solveur.lancerCalcul({ lecons: [], creneaux: [], salles: [] }), () => json(calcul), calcul, 503],
    ["état du solveur", () => solveur.etatCalcul(calcul.id), () => json(etat), etat, 503],
    ["arrêt du solveur", () => solveur.arreterCalcul(calcul.id), () => json(arret), arret, 503],
];

test.each(cas)("%s impose la politique Fetch et conserve son résultat", async (_nom, appeler, reponse, resultat, statut, options = {}) => {
    transport.mockResolvedValueOnce(reponse());
    await expect(appeler()).resolves.toEqual(resultat);
    expect(transport).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
        redirect: "error", signal: expect.any(AbortSignal), ...options,
    }));
    transport.mockRejectedValueOnce(new TypeError("Transport indisponible"));
    await expect(appeler()).rejects.toMatchObject({ status: statut });
});

test("le dépôt StudyLib conserve son flux", async () => {
    const requete = Object.assign(Readable.from(["a"]), {
        headers: { "content-length": "1", "content-type": "multipart/form-data; boundary=fictif" },
    });
    transport.mockResolvedValueOnce(json({ data: doc }, 201));
    await expect(biblio.transmettreDepot(requete)).resolves.toEqual(doc);
    expect(transport).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
        redirect: "error", body: requete, duplex: "half",
    }));
});

test("la sonde du solveur impose la politique Fetch et garde son résultat booléen", async () => {
    transport.mockResolvedValueOnce(new Response(null));
    await expect(solveur.solveurJoignable()).resolves.toBe(true);
    expect(transport).toHaveBeenCalledWith(expect.stringMatching(/\/health$/), expect.objectContaining({
        redirect: "error", signal: expect.any(AbortSignal),
    }));
    transport.mockRejectedValueOnce(new TypeError("Transport indisponible"));
    await expect(solveur.solveurJoignable()).resolves.toBe(false);
});
