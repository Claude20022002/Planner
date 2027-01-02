// Rôle : vérifier que Mes cours reprend les séances publiées de l'année scolaire.
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { mesCours } from "../../services/cours/supports.js";

const modeles = etablissementParDefaut().modeles;
const etudiant = { id_user: 41, role: "etudiant", rolesComptes: [{ role: "etudiant" }], porteesRoles: [] };
const groupe = { id_groupe: 3, id_filiere: 2, id_annee: 1, nom_groupe: "Groupe A" };
const cours = { id_cours: 10, code_cours: "ALG", nom_cours: "Algorithmique" };
const prof = { id_user: 7, nom: "Exemple", prenom: "Camille" };
const maintenant = new Date("2027-03-01T09:00:00Z");
const publiee = {
    id: 12, date: "2027-03-02", debut: "10:00", fin: "11:00", cours: cours.nom_cours, salle: "A1", id_user_enseignant: prof.id_user, statut: "planifie",
};
const envoi = (seances) => ({ id_groupe: groupe.id_groupe, envoye_le: maintenant, seances });

beforeEach(() => {
    jest.spyOn(modeles.AnneeUniversitaire, "findOne").mockResolvedValue({ id_annee: 1, date_debut: "2026-09-01", date_fin: "2027-06-30" });
    jest.spyOn(modeles.Appartenir, "findAll").mockResolvedValue([{ groupe }]);
    jest.spyOn(modeles.Groupe, "findAll").mockResolvedValue([groupe]);
    jest.spyOn(modeles.Groupe, "findByPk").mockResolvedValue(groupe);
    jest.spyOn(modeles.Cours, "findByPk").mockResolvedValue(cours);
    jest.spyOn(modeles.ConfigurationEtablissement, "findByPk").mockResolvedValue({ questions_classe_actives: false });
    jest.spyOn(modeles.SectionCours, "findAll").mockResolvedValue([]);
    jest.spyOn(modeles.EnvoiEdt, "findAll").mockResolvedValue([envoi([publiee])]);
    jest.spyOn(modeles.Affectation, "findAll").mockResolvedValue([{ id_affectation: 12, id_groupe: 3, id_cours: 10, cours, id_user_enseignant: 8 }]);
    jest.spyOn(modeles.Users, "findAll").mockImplementation(async ({ where }) => where.id_user.includes(prof.id_user) ? [prof] : []);
});
afterEach(() => jest.restoreAllMocks());

test("une séance publiée ajoute le cours sans support et rend l'enseignant et les horaires publiés", async () => {
    expect(await mesCours(etudiant, maintenant)).toEqual([{
        ...cours, id_groupe: 3, nom_groupe: "Groupe A", mes_classes: ["Groupe A"], enseignants: [prof],
        prochaine_seance: { id_affectation: 12, date: "2027-03-02", heure_debut: "10:00", heure_fin: "11:00", salle: "A1" },
    }]);
    expect(modeles.EnvoiEdt.findAll).toHaveBeenCalledWith({ where: { id_groupe: [3], mois: { [Op.between]: ["2026-09", "2027-06"] } } });
});

test("une séance d'un mois non publié ne suffit pas", async () => {
    modeles.EnvoiEdt.findAll.mockResolvedValue([]);
    expect(await mesCours(etudiant, maintenant)).toEqual([]);
    expect(modeles.Affectation.findAll).not.toHaveBeenCalled();
});

test("une séance et un support du même couple produisent une seule carte", async () => {
    modeles.SectionCours.findAll.mockResolvedValue([{ id_cours: 10, id_groupe: 3, supports: [{ id_support: 4 }] }]);
    jest.spyOn(modeles.SupportCours, "findAll").mockResolvedValue([{ id_support: 4, id_user_auteur: 7 }]);
    jest.spyOn(modeles.Periode, "findAll").mockResolvedValue([]);
    jest.spyOn(modeles.Enseignement, "findAll").mockResolvedValue([]);
    jest.spyOn(modeles.CoursComposante, "findAll").mockResolvedValue([]);
    const resultat = await mesCours(etudiant, maintenant);
    expect(resultat).toHaveLength(1);
    expect(resultat[0].enseignants).toEqual([prof]);
});

test("une annulation publiée et une séance hors de l'année ne remplissent pas la liste", async () => {
    modeles.EnvoiEdt.findAll.mockResolvedValue([envoi([{ ...publiee, statut: "annule" }])]);
    expect(await mesCours(etudiant, maintenant)).toEqual([]);
    modeles.EnvoiEdt.findAll.mockResolvedValue([envoi([{ ...publiee, date: "2027-07-01" }])]);
    expect(await mesCours(etudiant, maintenant)).toEqual([]);
});

test("un espace de cours sans séance publiée rend aussi le nom de l'enseignant affecté", async () => {
    modeles.EnvoiEdt.findAll.mockResolvedValue([]);
    modeles.SectionCours.findAll.mockResolvedValue([{ id_cours: 10, id_groupe: 3, supports: [{ id_support: 4 }] }]);
    jest.spyOn(modeles.SupportCours, "findAll").mockResolvedValue([{ id_support: 4, id_user_auteur: null }]);
    jest.spyOn(modeles.Periode, "findAll").mockResolvedValue([]);
    jest.spyOn(modeles.Enseignement, "findAll").mockResolvedValue([{ id_composante: 25, groupes: [groupe], services: [{ id_user: 7 }] }]);
    jest.spyOn(modeles.CoursComposante, "findAll").mockResolvedValue([{ id_composante: 25, id_cours: 10 }]);
    expect(await mesCours(etudiant, maintenant)).toEqual([expect.objectContaining({ enseignants: [prof], prochaine_seance: null })]);
});

describe("un devoir avec fichier (MOB-24, lot D1)", () => {
    const avant = process.env.DEVOIRS_FICHIER_ACTIFS;
    afterEach(() => {
        if (avant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
        else process.env.DEVOIRS_FICHIER_ACTIFS = avant;
    });
    const poser = (devoirs) => {
        process.env.DEVOIRS_FICHIER_ACTIFS = "true";
        jest.spyOn(modeles.EnseignementGroupe, "findAll").mockResolvedValue([{ id_enseignement: 5 }]);
        jest.spyOn(modeles.Enseignement, "findAll").mockResolvedValue([{ composante: { id_cours: 10 }, groupes: [groupe] }]);
        jest.spyOn(modeles.Devoir, "findAll").mockResolvedValue(devoirs.map((d) => ({ id_cours: 10, id_user_enseignant: prof.id_user, ...d })));
    };

    test.each([["donné au groupe", 3], ["donné à tout le module", null]])("%s : le cours entre dans la liste sans séance ni support", async (_, id_groupe) => {
        poser([{ id_groupe }]);
        modeles.EnvoiEdt.findAll.mockResolvedValue([]);
        expect(await mesCours(etudiant, maintenant)).toEqual([{ ...cours, id_groupe: 3, nom_groupe: "Groupe A", mes_classes: ["Groupe A"], enseignants: [prof], prochaine_seance: null }]);
    });

    test("avec une séance publiée du même cours : une seule carte", async () => {
        poser([{ id_groupe: 3 }, { id_groupe: 3 }]);
        expect(await mesCours(etudiant, maintenant)).toHaveLength(1);
    });

    test("le devoir d'un autre groupe n'ajoute rien ; interrupteur éteint : aucune lecture", async () => {
        poser([{ id_groupe: 99 }]);
        modeles.EnvoiEdt.findAll.mockResolvedValue([]);
        expect(await mesCours(etudiant, maintenant)).toEqual([]);
        poser([{ id_groupe: 3 }]);
        modeles.Devoir.findAll.mockClear();
        process.env.DEVOIRS_FICHIER_ACTIFS = "false";
        expect(await mesCours(etudiant, maintenant)).toEqual([]);
        expect(modeles.Devoir.findAll).not.toHaveBeenCalled();
    });
});

test("le titre choisi accompagne le nom, lu dans la même requête ; le grade n'est jamais montré", async () => {
    const compte = { ...prof, actif: true, grade: "Professeur" };
    modeles.Users.findAll.mockResolvedValue([{ ...compte, ficheEnseignant: { titre: "Dr" } }]);
    expect((await mesCours(etudiant, maintenant))[0].enseignants).toEqual([{ ...prof, titre: "Dr" }]);
    expect(modeles.Users.findAll).toHaveBeenCalledTimes(1);
    modeles.Users.findAll.mockResolvedValue([{ ...compte, ficheEnseignant: null }]);
    expect((await mesCours(etudiant, maintenant))[0].enseignants).toEqual([prof]);
});

describe("les classes de l'étudiant (COU-16, avenant 1)", () => {
    const promo = { ...groupe, id_groupe: 1, nom_groupe: "Promotion" };
    const classeA = { ...groupe, id_groupe_parent: 1 };
    const classeB = { ...groupe, id_groupe: 4, nom_groupe: "Groupe B", id_groupe_parent: 1 };
    const lire = async (inscriptions) => {
        modeles.Appartenir.findAll.mockResolvedValue(inscriptions.map((g) => ({ groupe: g })));
        modeles.Groupe.findAll.mockResolvedValue([promo, classeA, classeB]);
        modeles.Groupe.findByPk.mockImplementation(async (id) => [promo, classeA, classeB].find((g) => g.id_groupe === id));
        modeles.EnvoiEdt.findAll.mockResolvedValue([envoi([publiee]), { ...envoi([{ ...publiee, id: 13 }]), id_groupe: 1 }]);
        modeles.Affectation.findAll.mockResolvedValue([
            { id_affectation: 12, id_groupe: 3, id_cours: 10, cours }, { id_affectation: 13, id_groupe: 1, id_cours: 10, cours },
        ]);
        return Object.fromEntries((await mesCours(etudiant, maintenant)).map((c) => [c.nom_groupe, c.mes_classes]));
    };

    test("la ligne de la promotion porte le nom de sa classe", async () => {
        expect(await lire([classeA])).toEqual({ "Groupe A": ["Groupe A"], Promotion: ["Groupe A"] });
    });

    test("inscrit aussi dans la promotion : sa classe seulement", async () => {
        expect(await lire([promo, classeA])).toEqual({ "Groupe A": ["Groupe A"], Promotion: ["Groupe A"] });
    });

    test("deux classes : la promotion porte les deux ; inscrit dans la seule promotion : son nom", async () => {
        expect((await lire([classeA, classeB])).Promotion).toEqual(["Groupe A", "Groupe B"]);
        expect((await lire([promo])).Promotion).toEqual(["Promotion"]);
    });
});
