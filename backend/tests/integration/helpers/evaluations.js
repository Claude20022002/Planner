// Référentiel fictif du supérieur, avec semestre de cursus S3 en période annuelle S1.
import {
    AnneeUniversitaire, Appartenir, Cours, CoursComposante, Enseignement, EnseignementGroupe, Etudiant, Filiere, Groupe,
    Periode, PorteeRole, RoleCompte,
} from "../../../models/index.js";
import { createUser, loginAs } from "./testApp.js";

export const API_EVALUATIONS = "/api/evaluations";
let numero = 0;

export async function compteEvaluation(role, portee) {
    const email = `evaluation-${++numero}@exemple.test`;
    if (["enseignant", "etudiant"].includes(role)) return createUser(role, { email });
    const compte = await createUser("admin", { email });
    await PorteeRole.destroy({ where: { id_user: compte.id_user } });
    await RoleCompte.destroy({ where: { id_user: compte.id_user } });
    await RoleCompte.create({
        id_user: compte.id_user, role, ...(role === "observateur" && { fin_le: new Date("2099-01-01") }),
    });
    if (portee) await PorteeRole.create({ id_user: compte.id_user, role, ...portee });
    return compte;
}

/** L'année des tests d'intégration ; le parcours du site en passe une autre, pour ne pas prendre celle du parcours du calendrier. */
const ANNEE_PAR_DEFAUT = { libelle: "2030-2031", debut: "2030-09-01", fin: "2031-08-31", finS1: "2031-01-31" };

export async function referentielEvaluation(suffixe = "", anneeFictive = ANNEE_PAR_DEFAUT, prefixe = "FIC") {
    const filiere = await Filiere.create({ code_filiere: `${prefixe}${suffixe}`, nom_filiere: "Filière fictive" });
    const { libelle, debut, fin, finS1 } = anneeFictive;
    const [annee] = await AnneeUniversitaire.findOrCreate({
        where: { libelle }, defaults: { date_debut: debut, date_fin: fin },
    });
    const id_annee = annee.id_annee;
    const [periode] = await Periode.findOrCreate({
        where: { id_annee, code: "S1" }, defaults: { date_debut: debut, date_fin: finS1, nb_semaines: 16 },
    });
    const id_filiere = filiere.id_filiere;
    const niveau = "2A";
    const id_periode = periode.id_periode;
    const base = { id_annee, id_filiere, niveau, annee_scolaire: libelle, annee: 2 };
    const promo = await Groupe.create({ ...base, nom_groupe: "Promotion fictive", type_groupe: "promotion" });
    const td = await Groupe.create({ ...base, nom_groupe: "TD fictif", id_groupe_parent: promo.id_groupe });
    const tdBis = await Groupe.create({ ...base, nom_groupe: "Autre TD fictif", id_groupe_parent: promo.id_groupe });
    const cours = await Cours.create({
        id_filiere, niveau, code_cours: `FIC-CM${suffixe}`, nom_cours: "Algèbre fictive", semestre: "S3",
        volume_horaire: 12, type_cours: "CM",
    });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 12 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode, heures_prevues: 12 });
    await EnseignementGroupe.bulkCreate([td, tdBis].map((groupe) => ({
        id_enseignement: enseignement.id_enseignement, id_groupe: groupe.id_groupe,
    })));
    return { promo, td, tdBis, cours, enseignement, contexte: { id_annee, id_periode, id_filiere, niveau, semestre_cursus: "S3" } };
}

export async function preparerSaisie({ contexte, cours, promo, td, tdBis }, { attribuerMandats = true, construireMaquette } = {}) {
    const portee = { type: "filiere_niveau", id_filiere: contexte.id_filiere, niveau: contexte.niveau };
    // L'un après l'autre : createUser relit son compteur après un await, deux étudiants créés
    // en parallèle recevraient le même numero_etudiant (unique)
    const demandes = [
        ["resp_pedagogique", portee], ["scolarite"], ["intervenant"], ["etudiant"], ["etudiant"],
        ["direction"], ["admin_systeme"], ["observateur", { type: "ecole" }],
        ["resp_pedagogique", { ...portee, niveau: "1A" }],
    ];
    const comptes = [];
    for (const [role, porteeCompte] of demandes) comptes.push(await compteEvaluation(role, porteeCompte));
    const [ped, sco, professeur, etudiante, autre, direction, sys, observateur, horsPortee] = comptes;
    await Etudiant.update({ niveau: contexte.niveau }, { where: { id_user: [etudiante.id_user, autre.id_user] } });
    await Appartenir.bulkCreate([
        { id_user_etudiant: etudiante.id_user, id_groupe: promo.id_groupe },
        { id_user_etudiant: etudiante.id_user, id_groupe: td.id_groupe },
        { id_user_etudiant: autre.id_user, id_groupe: tdBis.id_groupe },
    ]);
    const sessions = await Promise.all([ped, sco, professeur, etudiante, autre, direction, sys, observateur, horsPortee].map((compte) => loginAs(compte)));
    const [responsable, scolarite, correcteur] = sessions;
    const cree = await responsable.send("post", `${API_EVALUATIONS}/contextes`, contexte).expect(201);
    const chemin = `${API_EVALUATIONS}/contextes/${cree.body.id_contexte}`;
    const corps = construireMaquette ? await construireMaquette({ sessions, chemin }) : {
        revision: 1, echelle: 20, regles: { seuil_module: 10 },
        modules: [{ id_cours: cours.id_cours, coefficient: 1, credits: 3, epreuves: [{ libelle: "Épreuve fictive", bareme: 20, coefficient: 1 }] }],
    };
    const { body: maquette } = await responsable.send("post", `${chemin}/maquette`, corps).expect(201);
    await scolarite.send("post", `${chemin}/effectif`, { revision: 1 }).expect(200);
    const id_epreuve = maquette.modules[0].epreuves[0].id_epreuve;
    const autoriser = async (groupe, idEpreuve) => {
        const { body } = await responsable.send("post", `${chemin}/mandats`, {
            revision: 1, id_user: professeur.id_user, id_groupe: groupe.id_groupe, id_epreuve: idEpreuve, termine_le: "2099-01-01T00:00:00Z",
        }).expect(201);
        return `${chemin}/mandats/${body.id_mandat}`;
    };
    const mandats = [];
    if (attribuerMandats) {
        for (const module of maquette.modules) {
            for (const epreuve of module.epreuves) {
                mandats.push(await autoriser(td, epreuve.id_epreuve), await autoriser(tdBis, epreuve.id_epreuve));
            }
        }
    }
    return {
        chemin, mandats, sessions, responsable, scolarite, correcteur, etudiante, autre,
        id_contexte: cree.body.id_contexte, id_epreuve, maquette,
    };
}
