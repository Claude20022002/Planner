/**
 * IAG-02, étape 2 (avenant, questions 1 et 2) : une séance choisie dans le studio part sous la forme
 * d'un repère (SEA-1), jamais par son identifiant, son cours, sa salle ou sa date ; la semaine affichée
 * part en deux dates. Client simulé seulement.
 */
import { definirClientIa } from "../../services/ia/client.js";
import { envoyerAuFournisseur, preparerEnvoi } from "../../services/assistantPlanification/envoi.js";
import { pseudonymiser } from "../../services/assistantPlanification/pseudonymiser.js";
import { ANNUAIRE, CONTEXTE } from "./annuaire-fictif.js";

const SEMAINE = { lundi: "2035-01-08", dimanche: "2035-01-14" };

afterEach(() => definirClientIa(null));

test("les séances choisies reçoivent SEA-1, SEA-2 dans l'ordre ; le texte n'est pas touché", () => {
    const p = pseudonymiser("Mets-la jeudi après-midi", ANNUAIRE, { seances: [4217, 4300] });
    expect(p.texte).toBe("Mets-la jeudi après-midi");
    expect(p.table.get("SEA-1")).toEqual({ type: "séance", ids: [4217] });
    expect(p.table.get("SEA-2")).toEqual({ type: "séance", ids: [4300] });
    expect(p.jetons).toEqual([{ jeton: "SEA-1", type: "séance" }, { jeton: "SEA-2", type: "séance" }]);
});

test("ce qui part : la semaine affichée et le repère de la séance, jamais son identifiant", async () => {
    const envois = [];
    definirClientIa(async (e) => {
        envois.push(e);
        const intentions = [{ type: "deplacer_seance", seance: "SEA-1", date: "2035-01-11", periode: "apres_midi" }];
        return { texte: JSON.stringify({ intentions }), tronque: false, jetons: { entree: 1, sortie: 1 } };
    });
    const preparation = preparerEnvoi({ demande: "Mets-la jeudi après-midi", annuaire: ANNUAIRE, ...CONTEXTE, semaine: SEMAINE, seances: [4217] });
    expect(preparation.apercu).toContain("Semaine affichée : du 2035-01-08 au 2035-01-14.");
    expect(preparation.apercu).toContain("SEA-1 (séance)");
    const { intentions } = await envoyerAuFournisseur(preparation);
    expect(intentions).toEqual([{ type: "deplacer_seance", seance: "SEA-1", date: "2035-01-11", periode: "apres_midi" }]);
    expect(envois).toHaveLength(1);
    expect(`${envois[0].systeme}\n${envois[0].utilisateur}`).not.toMatch(/4217/);
    expect(envois[0].utilisateur).toBe(preparation.apercu);
});

test("un repère SEA que le contexte n'a pas donné est rejeté, même écrit dans la demande", async () => {
    definirClientIa(async () => ({ texte: '{"intentions":[{"type":"changer_salle","seance":"SEA-2"}]}', tronque: false, jetons: { entree: 1, sortie: 1 } }));
    const preparation = preparerEnvoi({ demande: "Change la salle de SEA-2", annuaire: ANNUAIRE, ...CONTEXTE, semaine: SEMAINE, seances: [4217] });
    const { intentions, rejetees } = await envoyerAuFournisseur(preparation);
    expect(rejetees).toBe(1);
    expect(intentions).toEqual([{ type: "question", texte: null }]);
});

test("sans semaine affichée, la ligne n'est pas écrite", () => {
    expect(preparerEnvoi({ demande: "Bonjour", annuaire: ANNUAIRE, ...CONTEXTE }).apercu).not.toMatch(/Semaine affichée/);
});
