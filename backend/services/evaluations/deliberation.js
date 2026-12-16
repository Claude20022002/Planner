// Prépare les résultats du jury à partir du moteur pur et conserve la décision de chaque dossier.
import { HistoriqueEvaluation } from "../../models/index.js";
import { calculerSemestre } from "./calcul.js";
import { calculerSemestreUnites } from "./calculUnites.js";
import { modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { lireDossiers, tentativesEpreuve } from "./dossiers.js";
import { exigerMembre } from "./jury.js";
import { identitesComptes } from "./identites.js";
import { conflit, identifiant, invalide, liste, objet } from "./validation.js";

const DECISIONS = ["valide", "non_valide", "ajourne"];

export function calculerDossiers({ maquette, inscriptions, tentatives }, options) {
    const modules = new Map(maquette.modules.map((module) => [module.id_module, module]));
    const exclusions = new Set(maquette.regles.compensation?.exclusions ?? []);
    const regles = {
        ...maquette.regles,
        echelle: maquette.echelle,
        compensation: {
            active: false,
            ...maquette.regles.compensation,
            exclusions: maquette.modules.filter((module) => exclusions.has(module.id_cours)).map((module) => module.id_module),
        },
    };
    const dossiers = new Map();
    for (const inscription of inscriptions) {
        const { id_inscription, id_etudiant } = inscription.inscription;
        const module = modules.get(inscription.id_module);
        if (!dossiers.has(id_inscription)) dossiers.set(id_inscription, { id_inscription, id_etudiant, modules: [] });
        dossiers.get(id_inscription).modules.push({
            ...module, epreuves: module.epreuves.map((epreuve) => ({
                ...epreuve, ...tentativesEpreuve(inscription, epreuve, tentatives),
            })),
        });
    }
    return [...dossiers.values()].map(({ id_inscription, id_etudiant, modules: suivis }) => {
        if (maquette.mode_unites) {
            return { id_inscription, id_etudiant, ...calculerSemestreUnites(suivis, maquette.unites, regles, options) };
        }
        const resultat = calculerSemestre(suivis, regles, options);
        return {
            id_inscription, id_etudiant, ...resultat,
            lignes_modules: resultat.lignes_modules.map((ligne) => ({ ...ligne, libelle: modules.get(ligne.id_module).libelle })),
        };
    });
}

export function validerDecisions(valeurs, dossiers) {
    const decisions = new Map();
    for (const valeur of liste(valeurs)) {
        const ligne = objet(valeur);
        const id = identifiant(ligne.id_inscription);
        if (!DECISIONS.includes(ligne.decision) || decisions.has(id)) throw invalide("Indiquez une seule décision valide par dossier.");
        decisions.set(id, ligne.decision);
    }
    if (!dossiers.length || decisions.size !== dossiers.length || dossiers.some(({ id_inscription }) => !decisions.has(id_inscription))) {
        throw conflit("Une décision du jury est requise pour chaque dossier de la révision.");
    }
    return dossiers.map(({ id_inscription, etat }) => {
        const decision = decisions.get(id_inscription);
        if (etat === "incomplet" && decision !== "ajourne") {
            throw conflit("Un dossier incomplet doit être ajourné.");
        }
        return { id_inscription, decision };
    }).sort((a, b) => a.id_inscription - b.id_inscription);
}

export function deliberationCourante(contexte, transaction) {
    return HistoriqueEvaluation.findOne({
        where: { id_contexte: contexte.id_contexte, revision: contexte.revision, action: "jury_delibere" },
        order: [["id_historique", "DESC"]], transaction, logging: false,
    });
}

export function lireDeliberation(user, id) {
    return modifierContexte(user, "notes.jury.deliberer", id, async (contexte, transaction) => {
        await exigerMembre(contexte, user, "peut_deliberer", transaction);
        verifierEtat(contexte, "remis", "delibere");
        const calculs = calculerDossiers(await lireDossiers(contexte, transaction), { avecAlertes: true });
        const etudiants = await identitesComptes(calculs.map(({ id_etudiant }) => id_etudiant), transaction);
        const dossiers = calculs.map((dossier) => ({ ...dossier, ...etudiants.get(dossier.id_etudiant) }));
        const acte = await deliberationCourante(contexte, transaction);
        return {
            revision: contexte.revision, etat: contexte.etat, dossiers,
            nombre_incomplets: dossiers.filter((dossier) => dossier.etat === "incomplet").length,
            decisions: acte?.apres.decisions ?? [],
        };
    });
}

export function deliberer(user, id, corps) {
    const donnees = objet(corps);
    return modifierContexte(user, "notes.jury.deliberer", id, async (contexte, transaction) => {
        await exigerMembre(contexte, user, "peut_deliberer", transaction);
        verifierRevision(contexte, donnees.revision);
        verifierEtat(contexte, "remis", "delibere");
        const dossiers = await lireDossiers(contexte, transaction);
        const decisions = validerDecisions(donnees.decisions, calculerDossiers(dossiers));
        if (contexte.etat === "delibere") {
            const acte = await deliberationCourante(contexte, transaction);
            const anciennes = acte?.apres.decisions;
            const identiques = anciennes?.length === decisions.length && decisions.every((ligne, index) =>
                ligne.id_inscription === anciennes[index].id_inscription && ligne.decision === anciennes[index].decision);
            if (acte?.id_acteur === user.id_user && identiques) {
                return { revision: contexte.revision, etat: contexte.etat };
            }
            throw conflit("La révision a déjà été délibérée.");
        }
        await contexte.update({ etat: "delibere" }, { transaction });
        await tracer(contexte, user, "jury_delibere", transaction, { apres: { id_maquette: dossiers.maquette.id_maquette, decisions } });
        return { revision: contexte.revision, etat: contexte.etat };
    });
}
