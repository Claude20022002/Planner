/**
 * IAG-02, étape 1, question 8 : les trois événements de l'assistant s'écrivent dans le journal de
 * sécurité, sans le texte d'une demande ni un nom. Un événement hors du plan reste refusé.
 * Le modèle du journal est simulé : aucune base.
 */
import { jest } from "@jest/globals";
import { ANNUAIRE, CONTEXTE, NOMS_DE_PERSONNES } from "./annuaire-fictif.js";

const create = jest.fn(async () => ({}));
const modeles = await import("../../models/index.js");
jest.unstable_mockModule("../../models/index.js", () => ({ ...modeles, JournalSecurite: { create } }));
const { EVENEMENTS, journaliser } = await import("../../services/journalSecurite.js");
const { definirClientIa } = await import("../../services/ia/client.js");
const { envoyerAuFournisseur, preparerEnvoi } = await import("../../services/assistantPlanification/envoi.js");

const PLANIFICATEUR = { id_user: 7 };
const DEMANDE_BLOQUEE = "Yanis Belkacemi ne peut pas venir mardi";
const DEMANDE = "Mme Valmont ne peut plus enseigner le mardi matin à partir du 2035-01-12";

beforeEach(() => create.mockClear());
afterAll(() => definirClientIa(null));

const ecrit = () => create.mock.calls.at(-1)?.[0];
const sansTexteNiNom = (ligne, demande) => {
    const texte = JSON.stringify(ligne);
    expect(texte).not.toContain(demande);
    for (const nom of NOMS_DE_PERSONNES) expect(texte).not.toMatch(new RegExp(`\\b${nom}\\b`, "i"));
};

test("les trois événements du plan sont dans la liste fermée, et pas un quatrième", () => {
    expect(EVENEMENTS.filter((e) => e.startsWith("assistant_"))).toEqual(["assistant_envoi_ia", "assistant_envoi_bloque", "assistant_carte_appliquee"]);
});

test("assistant_envoi_bloque : la raison et la longueur, jamais le texte", async () => {
    const { evenement } = preparerEnvoi({ demande: DEMANDE_BLOQUEE, annuaire: ANNUAIRE, ...CONTEXTE });
    await journaliser(null, { ...evenement, user: PLANIFICATEUR });
    expect(ecrit()).toMatchObject({
        evenement: "assistant_envoi_bloque",
        id_user: 7,
        details: { raisons: ["nom_etudiant"], longueur: DEMANDE_BLOQUEE.length },
    });
    sansTexteNiNom(ecrit(), DEMANDE_BLOQUEE);
});

test("assistant_envoi_ia : longueur, repères, intentions et jetons, jamais le texte", async () => {
    definirClientIa(async () => ({ texte: '{"intentions":[{"type":"question","texte":"Quel mardi ?"}]}', tronque: false, jetons: { entree: 40, sortie: 9 } }));
    const { evenement } = await envoyerAuFournisseur(preparerEnvoi({ demande: DEMANDE, annuaire: ANNUAIRE, ...CONTEXTE }));
    await journaliser(null, { ...evenement, user: PLANIFICATEUR });
    expect(ecrit()).toMatchObject({
        evenement: "assistant_envoi_ia",
        details: { reperes: ["ENS-1"], intentions: ["question"], rejetees: 0, jetons: { entree: 40, sortie: 9 } },
    });
    sansTexteNiNom(ecrit(), DEMANDE);
    expect(JSON.stringify(ecrit())).not.toContain("Quel mardi");
});

test("assistant_carte_appliquee : accepté par le journal (les cartes arrivent aux étapes suivantes)", async () => {
    await journaliser(null, { evenement: "assistant_carte_appliquee", user: PLANIFICATEUR, details: { carte: "c-1", objet: "disponibilite" } });
    expect(ecrit()).toMatchObject({ evenement: "assistant_carte_appliquee", details: { carte: "c-1" } });
});

test("un événement hors du plan n'est pas écrit", async () => {
    const erreurs = jest.spyOn(console, "error").mockImplementation(() => {});
    await journaliser(null, { evenement: "assistant_carte_ignoree", user: PLANIFICATEUR });
    expect(create).not.toHaveBeenCalled();
    erreurs.mockRestore();
});
