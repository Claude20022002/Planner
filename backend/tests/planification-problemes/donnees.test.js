// Rôle : problèmes tenus par les données de la période (EDT-09 P2) : sans enseignant, disponibilités manquantes, demandes de report.
import { demandesEnAttente, disponibilitesManquantes, enseignementsSansEnseignant } from "../../services/planification/problemes/donnees.js";

const service = (id_user, role, statut_service) => ({ id_user, role, statut_service });
const enseignements = [
    { id_enseignement: 500, groupes: [11], services: [service(1000, "principal", "accepte")] },
    { id_enseignement: 501, groupes: [12], services: [service(1002, "principal", "propose")] },
    { id_enseignement: 502, groupes: [20], services: [service(1003, "principal", "refuse")] },
    { id_enseignement: 503, groupes: [20], services: [service(1002, "co_enseignant", "accepte")] },
];

test("un enseignement sans principal accepté est sans enseignant : « propose » ou « aucun »", () => {
    expect(enseignementsSansEnseignant(enseignements).map((p) => [p.id, p.sous_groupes[0].id])).toEqual([
        ["sans_enseignant:enseignement:501", "propose"],
        ["sans_enseignant:enseignement:502", "aucun"],
        ["sans_enseignant:enseignement:503", "aucun"],
    ]);
});

test("un vacataire engagé sans aucune disponibilité est signalé avec ses enseignements ; un service refusé ne l'engage pas", () => {
    const [p, ...reste] = disponibilitesManquantes(enseignements, [1002, 1003], new Set());
    expect(reste).toEqual([]);
    expect(p).toMatchObject({ id: "disponibilite_manquante:enseignant:1002", groupes: [12, 20] });
    expect(p.sous_groupes).toEqual([{ cle: "enseignement", id: 501 }, { cle: "enseignement", id: 503 }]);
});

test("un vacataire qui a déclaré, ou un permanent, n'est pas signalé", () => {
    expect(disponibilitesManquantes(enseignements, [1002], new Set([1002]))).toEqual([]);
    expect(disponibilitesManquantes(enseignements, [], new Set())).toEqual([]);
});

test("seules les demandes en attente ou à confirmer sont des problèmes, sans leur motif", () => {
    const demandes = ["en_attente", "a_confirmer", "approuve", "refuse", "a_reprogrammer"].map((statut, i) => ({
        id_demande: i + 1, statut_demande: statut, id_affectation: 40 + i, id_user_enseignant: 1000, id_groupe: 11, motif: "texte libre",
    }));
    const liste = demandesEnAttente(demandes);
    expect(liste.map((p) => [p.id, p.sous_groupes[0].id])).toEqual([["demande_report:demande:1", "en_attente"], ["demande_report:demande:2", "a_confirmer"]]);
    expect(JSON.stringify(liste)).not.toContain("texte libre");
});
