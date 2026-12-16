// Rapproche les groupes du semestre, leurs étudiants et les composantes suivies.
import { Op } from "sequelize";
import { anneeDepuisNiveau } from "../../config/referentiel.js";
import { Appartenir, CoursComposante, Enseignement, EnseignementGroupe, Groupe } from "../../models/index.js";
import { ancetres, descendants } from "../planning/groupes.js";

const idsTries = (ids) => [...new Set(ids)].sort((a, b) => a - b);

export async function lireGroupesContexte(contexte, transaction) {
    const { id_annee, id_filiere, niveau } = contexte;

    const candidats = await Groupe.findAll({
        where: { id_filiere, niveau, [Op.or]: [{ id_annee }, { id_annee: null }] }, transaction,
    });
    const groupes = candidats.filter((groupe) => groupe.id_annee === id_annee);
    const parId = new Map(groupes.map((groupe) => [groupe.id_groupe, groupe]));
    const anomalies = candidats.filter((groupe) =>
        groupe.id_annee == null,
    ).map(({ id_groupe }) => ({ code: "groupe_sans_annee", id_groupe }));
    const anneeEtudes = anneeDepuisNiveau(niveau);
    for (const groupe of groupes) {
        const lignee = [groupe, ...ancetres(groupe, parId)];
        if (lignee.some((membre) => membre.id_groupe_parent && !parId.has(membre.id_groupe_parent))
            || lignee.at(-1).id_groupe_parent) {
            anomalies.push({ code: "groupe_orphelin", id_groupe: groupe.id_groupe });
        } else if (groupe.annee != null && groupe.annee !== anneeEtudes) {
            anomalies.push({ code: "groupe_niveau_incoherent", id_groupe: groupe.id_groupe });
        }
    }
    return { groupes, parId, anomalies };
}

async function coursParGroupe(contexte, groupes, transaction) {
    const liens = await EnseignementGroupe.findAll({ where: { id_groupe: groupes }, raw: true, transaction });
    const enseignements = await Enseignement.findAll({
        where: { id_enseignement: idsTries(liens.map((lien) => lien.id_enseignement)), id_periode: contexte.id_periode },
        raw: true, transaction,
    });
    const parEnseignement = new Map(enseignements.map((ligne) => [ligne.id_enseignement, ligne.id_composante]));
    const couples = liens.filter((lien) => parEnseignement.has(lien.id_enseignement)).map((lien) => ({
        id_groupe: lien.id_groupe,
        id_composante: lien.id_composante_origine ?? parEnseignement.get(lien.id_enseignement),
    }));
    const composantes = await CoursComposante.findAll({
        where: { id_composante: idsTries(couples.map((lien) => lien.id_composante)) }, raw: true, transaction,
    });
    const parComposante = new Map(composantes.map((ligne) => [ligne.id_composante, ligne.id_cours]));
    const resultat = new Map();
    for (const { id_groupe, id_composante } of couples) {
        const id_cours = parComposante.get(id_composante);
        if (id_cours == null) continue;
        if (!resultat.has(id_cours)) resultat.set(id_cours, new Set());
        resultat.get(id_cours).add(id_groupe);
    }
    return resultat;
}

async function rattachementsDuContexte(contexte, transaction) {
    const donnees = await lireGroupesContexte(contexte, transaction);
    const cours = await coursParGroupe(contexte, [...donnees.parId.keys()], transaction);
    return { ...donnees, cours };
}

function groupesCouverts(id, parId, groupes) {
    const groupe = parId.get(id);
    return [groupe, ...descendants(groupe, groupes)];
}

export async function listerGroupesMandatables(contexte, maquette, transaction) {
    const { groupes, parId, cours } = await rattachementsDuContexte(contexte, transaction);
    const epreuvesParGroupe = new Map();
    for (const module of maquette.modules) {
        const epreuves = module.epreuves.map(({ id_epreuve }) => id_epreuve);
        for (const id of cours.get(module.id_cours) ?? []) {
            for (const { id_groupe } of groupesCouverts(id, parId, groupes)) {
                if (!epreuvesParGroupe.has(id_groupe)) epreuvesParGroupe.set(id_groupe, new Set());
                const liste = epreuvesParGroupe.get(id_groupe);
                for (const epreuve of epreuves) liste.add(epreuve);
            }
        }
    }
    return idsTries(epreuvesParGroupe.keys()).map((id_groupe) => ({
        id_groupe, nom_groupe: parId.get(id_groupe).nom_groupe, id_epreuves: idsTries(epreuvesParGroupe.get(id_groupe)),
    }));
}

export function dedoublonnerEtudiants(appartenances, parId) {
    const etudiants = new Map();
    for (const { id_user_etudiant, id_groupe } of appartenances) {
        const groupe = parId.get(id_groupe);
        if (!groupe) continue;
        const lignee = [groupe, ...ancetres(groupe, parId)].map((courant) => courant.id_groupe);
        etudiants.set(id_user_etudiant, idsTries([...(etudiants.get(id_user_etudiant) ?? []), ...lignee]));
    }
    return etudiants;
}

export async function preparerEffectif(contexte, maquette, transaction) {
    const { groupes, parId, anomalies, cours } = await rattachementsDuContexte(contexte, transaction);
    const ids = [...parId.keys()];
    const modules = new Map(maquette.modules.map((module) => [module.id_cours, module.id_module]));
    for (const id_cours of cours.keys()) {
        if (!modules.has(id_cours)) anomalies.push({ code: "cours_sans_module", id_cours });
    }
    for (const [id_cours, id_module] of modules) {
        if (!cours.has(id_cours)) anomalies.push({ code: "module_sans_groupe", id_module });
    }
    const appartenances = await Appartenir.findAll({ where: { id_groupe: ids }, raw: true, transaction });
    const etudiants = dedoublonnerEtudiants(appartenances, parId);
    const racines = new Map(ids.map((id) => [id, ancetres(parId.get(id), parId).at(-1)?.id_groupe ?? id]));
    const effectif = [];
    for (const [id_etudiant, groupesEtudiant] of etudiants) {
        if (new Set(groupesEtudiant.map((id) => racines.get(id))).size > 1) {
            anomalies.push({ code: "rattachement_ambigu", id_etudiant });
            continue;
        }
        const parentsConnus = new Set(groupesEtudiant.flatMap((id) => ancetres(parId.get(id), parId).map((groupe) => groupe.id_groupe)));
        const groupesPrecis = groupesEtudiant.filter((id) => !parentsConnus.has(id));
        const inscriptions = [];
        for (const [id_cours, id_module] of modules) {
            const attribues = [...(cours.get(id_cours) ?? [])];
            const suivis = attribues.filter((id) => groupesEtudiant.includes(id));
            if (suivis.length) {
                const couverts = suivis.flatMap((id) => groupesCouverts(id, parId, groupes));
                const groupeEvaluation = groupesEtudiant.filter((id) => couverts.some((groupe) => groupe.id_groupe === id));
                inscriptions.push({ id_module, groupes: groupeEvaluation });
            } else if (attribues.some((id) => ancetres(parId.get(id), parId).some((groupe) => groupesPrecis.includes(groupe.id_groupe)))) {
                anomalies.push({ code: "module_sans_rattachement", id_etudiant, id_module });
            }
        }
        if (!inscriptions.length) anomalies.push({ code: "etudiant_sans_module", id_etudiant });
        else effectif.push({ id_etudiant, groupes: groupesEtudiant, modules: inscriptions });
    }
    return { effectif, anomalies };
}
