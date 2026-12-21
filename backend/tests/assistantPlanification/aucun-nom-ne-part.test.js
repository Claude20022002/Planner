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

// Chaque forme de contournement a son test : le client simulé ne reçoit rien, l'événement ne dit pas le nom
const SECRETS = /Belkacemi|Duch|Omar|Yanis|Léa|Dupont|Martin|Amrani|Chlo|Rayan|ETU-|yanis\.|lduchatel/i;
const bloqueSansEnvoi = async (demande, raison) => {
    const preparation = await demander(demande);
    expect(preparation).toMatchObject({ bloque: true, raisons: [raison] });
    expect(envois).toHaveLength(0);
    expect(JSON.stringify(preparation.evenement)).not.toMatch(SECRETS);
    expect(preparation.evenement.evenement).toBe("assistant_envoi_bloque");
};

describe("un nom d'étudiant bloque l'envoi : rien ne part", () => {
    describe.each([
        ["prénom puis nom", ["Yanis Belkacemi ne peut pas venir mardi, déplace son TD", "Léa Duchâtel demande un autre créneau"]],
        ["nom puis prénom", ["belkacemi yanis est absent le 12 janvier", "Ferrandi Omar a un examen ce jour-là"]],
        ["nom seul avec une majuscule", ["Déplace le cours où va Belkacemi", "Duchâtel a cours en B12"]],
        ["sans accents", ["lea duchatel demande un autre créneau", "Le groupe de Duchatel change de salle"]],
        ["casse mêlée ou capitales", ["BELKACEMI Yanis est absent", "yAnIs bElKaCeMi est absent", "Le TD de BELKACEMI passe lundi"]],
        ["ponctuation collée", [
            "Absents : (Belkacemi), Ferrandi.", "«Belkacemi» change de groupe", "Belkacemi, puis le TD1", "Voir Yanis Belkacemi: absent",
        ]],
        ["texte d'une pièce collé", [
            "Pièce jointe :\nNom;Prénom;Groupe\nBELKACEMI;Yanis;TD1\nmerci de déplacer",
            "> De : scolarité\n> Objet : Duchâtel Léa, absence",
        ]],
        ["nom composé, trait d'union ou espace", [
            "Chloé Dupont-Martin est absente", "Chloé Dupont Martin est absente",
            "DUPONT-MARTIN Chloé change de TD", "Le TD de Dupont Martin passe lundi",
        ]],
        ["nom en deux mots, avec ou sans séparateur", ["Rayan El Amrani est absent", "Le TD de El-Amrani passe lundi", "Le TD de ElAmrani passe lundi"]],
        ["nom collé au prénom", ["YanisBelkacemi est absent", "BelkacemiYanis est absent", "chloedupontmartin est absente"]],
        ["nom collé à des chiffres", ["BELKACEMI1842 est absent", "Liste : 1842Belkacemi, TD1"]],
    ])("%s", (_forme, demandes) => {
        test.each(demandes)("« %s »", (demande) => bloqueSansEnvoi(demande, "nom_etudiant"));
    });
});

describe("un identifiant ou un numéro d'étudiant bloque l'envoi : rien ne part", () => {
    test.each([
        "Le compte yanis.belkacemi n'a pas accès au TD",
        "YANIS.BELKACEMI n'a pas accès au TD", // casse
        "Écris à yanis.belkacemi@ecole-fictive.test pour le TD", // dans une adresse, avant son retrait
        "lduchatel demande un autre créneau", // identifiant sans point
        "L'étudiant ETU-2034-1842 change de groupe",
        "numéro etu-2034-0007, absent mardi", // casse
        "Liste :\nETU-2034-0311;TD1", // texte d'une pièce
    ])("« %s »", (demande) => bloqueSansEnvoi(demande, "identifiant_etudiant"));
});

describe("restent acceptés (règle du chef du 21 déc. ; risque écrit dans la fiche)", () => {
    test.each([
        ["prénom seul", "Yanis a demandé un créneau"],
        ["nom en minuscules", "le mot belkacemi en minuscules"],
        ["nom de moins de trois lettres", "Ko est absente"],
        ["nom aussi porté par une enseignante", "Ferrandi est absente lundi"],
        ["moitié d'un nom composé", "Martin a demandé le TD2"],
    ])("%s", async (_cas, demande) => {
        expect((await demander(demande)).bloque).toBe(false);
        expect(envois).toHaveLength(1);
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

test("un courriel sans point dans le domaine est retiré aussi", async () => {
    const preparation = await demander("Réponds à scolarite@localhost pour le TD1");
    expect(preparation.retires.courriels).toBe(1);
    expect(toutCeQuiEstParti()).not.toMatch(/@|localhost/);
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
