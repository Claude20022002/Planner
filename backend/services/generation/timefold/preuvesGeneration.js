// Rôle : transformer les faits attestés en lignes paginables dans le rapport de génération.
import { CATALOGUE_MOTIFS } from "./explications.js";

const PLANNING = "/emploi-du-temps/mensuel";
const ENSEIGNEMENTS = "/gestion/enseignements";
const CONFIGURATION = "/gestion/configuration";
const TYPES_SALLE = new Set(["aucune_salle", "salles_insuffisantes", "capacite", "type_salle", "equipements", "salle_requise", "salle_indisponible"]);
const REGLAGES = new Set(["requiert_manquant", "borne_depassee", "exclusion_mutuelle", "place_insuffisante", "plage_interdite", "plafond_par_jour",
    "repartition", "ensemble_ou_separe"]);

/** Forme commune des explications. Les destinations sont des pages internes connues. */
export const ligneExplication = (code, { source, cibles = [], seances = [], faits = {}, partielle = false }) => {
    if (code !== "deja_planifie" && !Object.hasOwn(CATALOGUE_MOTIFS, code)) {
        faits = { ...faits, codeSource: code };
        code = "motif_non_etabli";
    }
    const motif = CATALOGUE_MOTIFS[code];
    const cours = cibles.find((c) => c.type === "enseignement");
    let lien = PLANNING;
    if (REGLAGES.has(code)) lien = CONFIGURATION;
    else if (TYPES_SALLE.has(code)) lien = "/gestion/salles";
    else if (cours) lien = `${ENSEIGNEMENTS}?enseignement=${Number(cours.id)}`;
    return { code, source, cibles, seances, faits, partielle, solution: code === "deja_planifie" ? null : { cle: motif.solution.cle, lien } };
};

const cible = (type, id, libelle) => ({ type, id, ...(libelle && { libelle }) });
const presentes = (cibles) => cibles.filter((c) => c.id != null);

/** Référence du groupe lue au moment de la sélection. */
export const groupeVise = (groupe) => cible("groupe", groupe.id_groupe, groupe.nom_groupe);

/** Ressources qui existent encore pour un enseignement écarté avant le calcul. */
export const decrireExclusion = (enseignement, principal, raison) => {
    const { id_enseignement, composante, groupes } = enseignement;
    const module = composante.cours.nom_cours;
    return {
        id_enseignement, module, type: composante.type, raison,
        cibles: presentes([cible("enseignement", id_enseignement, module), ...groupes.map(groupeVise), cible("enseignant", principal?.id_user)]),
    };
};

/** Préparation, avec les constats de volume séparés des refus du calcul. */
export const preuvesPreparation = ({ exclus, avertissements, selectionVide, index = {} }) => {
    const parEnseignement = new Map(Object.values(index).map((info) => [info.id_enseignement, info.groupes ?? []]));
    return {
        etatPreparation: selectionVide ? "selection_vide" : null,
        lignes: [
            ...exclus.map(({ cibles = [], raison, ...faits }) => ligneExplication(raison, {
                source: "preparation", cibles, faits,
            })),
            ...avertissements.map(({ type, ...faits }) => ligneExplication(type, {
                source: "preparation",
                cibles: presentes([
                    cible("enseignement", faits.id_enseignement, faits.module),
                    cible("enseignant", faits.id_user, faits.enseignant),
                    cible("groupe", faits.id_groupe, faits.groupe),
                    ...(parEnseignement.get(faits.id_enseignement) ?? []),
                    ...(faits.ids_salles ?? []).map((id) => cible("salle", id)),
                ]),
                faits,
            })),
        ],
    };
};

/** Refus avant calcul, qu'ils concernent les valeurs du profil ou les plages de l'école. */
export const preuvesRefus = (erreur) => (erreur.refus ?? []).map((refus) => {
    const { code, cible: ressource, libelleCible, ...faits } = refus;
    const cibles = ressource ? [cible(ressource.portee, ressource.id, libelleCible)] : [];
    if (faits.type === "groupe") cibles.push(cible("groupe", faits.id, libelleCible));
    if (faits.type === "salle") cibles.push({ type: "type_salle", libelle: libelleCible ?? faits.id });
    return ligneExplication(code ?? "place_insuffisante", { source: "preparation", cibles, faits });
});

const preuveCalcul = (preuve, source, lecons, libelles, index) => {
    const { code, lecons: ids, faits, partielle, contrainte } = preuve;
    const cibles = [];
    for (const id of ids) {
        const lecon = lecons.get(id);
        if (lecon?.enseignementId != null) cibles.push(cible("enseignement", lecon.enseignementId, index[id]?.module));
        for (const groupe of lecon?.groupesDirects ?? []) cibles.push(libelles("groupe", groupe));
    }
    if (faits.ressource) cibles.push(libelles(faits.ressource.type, faits.ressource.id));
    if (faits.salleId != null) cibles.push(libelles("salle", faits.salleId));
    if (faits.enseignantId != null) cibles.push(libelles("enseignant", faits.enseignantId));
    return ligneExplication(code, {
        source, cibles: [...new Map(cibles.map((c) => [`${c.type}:${c.id}`, c])).values()],
        seances: ids.map((id) => ({ id })), faits: { ...faits, contrainte }, partielle,
    });
};

const preuvesDiagnostic = (diagnostic, base, lecons, libelles, index) => {
    if (diagnostic.code === "placement_a_verifier") {
        const [{ creneauId, salleId }] = diagnostic.candidats;
        return [ligneExplication(diagnostic.code, { ...base, faits: { ...base.faits, creneauId, salleId } })];
    }
    if (diagnostic.code === "refuse") {
        const motifs = new Map();
        for (const { creneauId, salleId, preuves } of diagnostic.candidats) {
            for (const preuve of preuves) {
                const cle = JSON.stringify(preuve);
                if (!motifs.has(cle)) motifs.set(cle, { preuve, portee: [] });
                const { portee } = motifs.get(cle);
                if (portee.at(-1)?.creneauId !== creneauId || portee.at(-1)?.salleId !== salleId) portee.push({ creneauId, salleId });
            }
        }
        return [...motifs.values()].map(({ preuve, portee }) => preuveCalcul({
            ...preuve, faits: { ...base.faits, ...preuve.faits, portee },
        }, base.source, lecons, libelles, index));
    }
    return [ligneExplication("motif_non_etabli", { ...base, faits: { ...base.faits, diagnostic: diagnostic.diagnostic ?? diagnostic.code } })];
};

/** Preuves du résultat final et leçons dont le placement est incomplet. */
export const preuvesCalcul = ({ etat, probleme, index }) => {
    if (etat.statut !== "NOT_SOLVING" || !etat.score) return [];
    const lecons = new Map(probleme.lecons.map((l) => [l.id, l]));
    const placements = new Map(etat.lecons.map((l) => [l.id, l]));
    const diagnostics = new Map((etat.diagnosticsPlacements ?? []).map((d) => [d.leconId, d]));
    const noms = new Map();
    for (const [type, liste] of [["groupe", probleme.groupes], ["enseignant", probleme.enseignants], ["salle", probleme.salles]]) {
        for (const { id, nom } of liste ?? []) noms.set(`${type}:${id}`, nom);
    }
    const libelles = (type, id) => cible(type, id, noms.get(`${type}:${id}`));
    const heritees = etat.preuvesHeritees ?? [];
    const preuves = etat.preuvesCalcul ?? [];
    const dejaVues = new Map();
    for (const preuve of heritees) {
        const cle = JSON.stringify(preuve);
        dejaVues.set(cle, (dejaVues.get(cle) ?? 0) + 1);
    }
    const nouvelles = preuves.filter((preuve) => {
        const cle = JSON.stringify(preuve);
        const occurrences = dejaVues.get(cle) ?? 0;
        if (occurrences) dejaVues.set(cle, occurrences - 1);
        return !occurrences;
    });
    const lignes = [
        ...heritees.map((p) => preuveCalcul(p, "heritee", lecons, libelles, index)),
        ...nouvelles.map((p) => preuveCalcul(p, "calcul", lecons, libelles, index)),
    ];
    for (const lecon of lecons.values()) {
        if (lecon.epinglee) continue;
        const placement = placements.get(lecon.id);
        if (placement?.creneauId != null && (placement.salleId != null || lecon.distanciel)) continue;
        const salleRequise = placement?.creneauId != null;
        const base = {
            source: "semaine_type",
            cibles: [
                cible("enseignement", lecon.enseignementId, index[lecon.id]?.module),
                ...lecon.groupesDirects.map((id) => libelles("groupe", id)),
            ],
            seances: [{ id: lecon.id, ...(salleRequise && { creneauId: placement.creneauId }) }],
            faits: { etatPlacement: salleRequise ? "salle_requise" : "creneau_absent" },
        };
        const restant = etat.diagnosticPlacementsRestants;
        const diagnostic = diagnostics.get(lecon.id) ?? (restant && { code: "motif_non_etabli", diagnostic: restant });
        if (diagnostic) lignes.push(...preuvesDiagnostic(diagnostic, base, lecons, libelles, index));
        else lignes.push(ligneExplication(salleRequise ? "salle_requise" : "motif_non_etabli", base));
    }
    return lignes;
};
