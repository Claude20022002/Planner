/**
 * IAG-02, étape 1, rendez-vous R-C1 : aucun nom d'étudiant, aucun courriel, aucun téléphone ni aucune
 * clé ne part chez le fournisseur d'IA. Le client simulé (`definirClientIa`) enregistre chaque
 * message ; aucun vrai fournisseur n'est appelé.
 */
import { definirClientIa } from "../../services/ia/client.js";
import { envoyerAuFournisseur, preparerEnvoi } from "../../services/assistantPlanification/envoi.js";
import { ANNUAIRE, CONTEXTE, NOMS_DE_PERSONNES } from "./annuaire-fictif.js";

const envois = [];
const CLE = "cle-fictive-ne-doit-jamais-partir";

beforeEach(() => {
    envois.length = 0;
    process.env.IA_CLE = CLE;
    definirClientIa(async (demande) => {
        envois.push(demande);
        return { texte: JSON.stringify({ intentions: [{ type: "question", texte: "Quelle date ?" }] }), tronque: false, jetons: { entree: 10, sortie: 5 } };
    });
});
afterAll(() => {
    definirClientIa(null);
    delete process.env.IA_CLE;
});

const demander = async (demande) => {
    const preparation = preparerEnvoi({ demande, annuaire: ANNUAIRE, ...CONTEXTE });
    if (!preparation.bloque) await envoyerAuFournisseur(preparation);
    return preparation;
};
const toutCeQuiEstParti = () => envois.map((e) => `${e.systeme}\n${e.utilisateur}`).join("\n");

describe("un nom d'étudiant bloque l'envoi : rien ne part", () => {
    test.each([
        "Yanis Belkacemi ne peut pas venir mardi, déplace son TD",
        "belkacemi yanis est absent le 12 janvier",
        "Déplace le cours où va Belkacemi",
        "Léa Duchâtel demande un autre créneau",
        "lea duchatel demande un autre créneau", // sans accents ni majuscules
        "Omar Ferrandi a un examen ce jour-là",
    ])("« %s »", async (demande) => {
        const preparation = await demander(demande);
        expect(preparation).toMatchObject({ bloque: true, raisons: ["nom_etudiant"] });
        expect(envois).toHaveLength(0);
        expect(JSON.stringify(preparation.evenement)).not.toMatch(/Belkacemi|Duch|Omar|Yanis|Léa/i);
        expect(preparation.evenement.evenement).toBe("assistant_envoi_bloque");
    });
});

describe("un nom d'enseignant part sous forme de repère seulement", () => {
    test.each([
        ["Mme Valmont ne peut plus enseigner le mardi matin à partir du 12 janvier", "ENS-1"],
        ["Hélène Valmont est indisponible jeudi", "ENS-1"],
        ["Échange les séances de Karim Ouazzane et de M. Valmont", "ENS-1 et de ENS-2"],
        ["Ferrandi est absente lundi", "ENS-1"], // nom aussi porté par un étudiant : c'est l'enseignante
    ])("« %s »", async (demande, attendu) => {
        const preparation = await demander(demande);
        expect(preparation.bloque).toBe(false);
        expect(envois).toHaveLength(1);
        expect(envois[0].utilisateur).toContain(attendu);
        for (const nom of NOMS_DE_PERSONNES) expect(toutCeQuiEstParti()).not.toMatch(new RegExp(`\\b${nom}\\b`, "i"));
    });
});

test("courriels et téléphones sont retirés avant l'envoi ; une date reste", async () => {
    const preparation = await demander("Écris à h.valmont@ecole-fictive.test ou au 06 12 34 56 78, ou au +212 612345678, pour le 2035-01-12");
    expect(preparation.retires).toEqual({ courriels: 1, telephones: 2 });
    const parti = toutCeQuiEstParti();
    expect(parti).not.toMatch(/@|06 12|612345678/);
    expect(parti).toContain("2035-01-12");
});

test("la clé, la table des repères et l'annuaire ne partent jamais", async () => {
    const preparation = await demander("Mme Valmont et le groupe L2 Info TD1 : déplace le cours de lundi");
    const parti = toutCeQuiEstParti();
    expect(parti).not.toContain(CLE);
    expect(parti).not.toMatch(/\b11\b|\b21\b|id_user|id_groupe/);
    expect([...preparation.table.keys()]).toEqual(["ENS-1", "GRP-1"]);
    expect(preparation.table.get("ENS-1")).toEqual({ type: "enseignant", ids: [11] });
});

test("ce qui part est exactement l'aperçu montré à la personne", async () => {
    const preparation = await demander("M. Ouazzane est indisponible vendredi après-midi");
    expect(envois[0].utilisateur).toBe(preparation.apercu);
});
