// Rôle : vérifier le filtre cours, auteur, groupe et destinataire des annonces du Flux.
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { annoncesDuCours } from "../../services/annonces/annoncesDuCours.js";

const modele = etablissementParDefaut().modeles;
const etudiant = { role: "etudiant", id_user: 8 };
const groupes = [{ id_groupe: 2, id_filiere: 5, id_annee: 1 }, { id_groupe: 3, id_filiere: 6, id_annee: 1 }];
const prof = { id_user: 11, prenom: "Camille", nom: "Exemple", role: "enseignant" };
const annoncer = (id_annonce, id_cible, id_user_auteur, portee = "groupe") => ({
    id_annonce, portee, id_cible, id_user_auteur, public: "etudiants", titre: "Salle de cours", corps: "Apportez votre cahier.", auteur: prof,
});

beforeEach(() => {
    jest.spyOn(modele.AnneeUniversitaire, "findOne").mockResolvedValue({ id_annee: 1, date_debut: "2026-09-01", date_fin: "2027-06-30" });
    jest.spyOn(modele.Appartenir, "findAll").mockResolvedValue(groupes.map((groupe) => ({ groupe })));
    jest.spyOn(modele.Groupe, "findAll").mockResolvedValue(groupes);
    jest.spyOn(modele.EnvoiEdt, "findAll").mockResolvedValue([]);
    jest.spyOn(modele.SectionCours, "findAll").mockResolvedValue([]);
    jest.spyOn(modele.Periode, "findAll").mockResolvedValue([]);
    jest.spyOn(modele.CoursComposante, "findAll").mockResolvedValue([{ id_composante: 24, id_cours: 18 }]);
    jest.spyOn(modele.Enseignement, "findAll").mockResolvedValue([{ id_composante: 24, groupes: [groupes[0]], services: [{ id_user: prof.id_user }] }]);
    jest.spyOn(modele.Users, "findAll").mockResolvedValue([prof]);
    jest.spyOn(modele.Campus, "findAll").mockResolvedValue([]);
    jest.spyOn(modele.Filiere, "findAll").mockResolvedValue([]);
    jest.spyOn(modele.AnnonceDestinataire, "count").mockResolvedValue(1);
});
afterEach(() => jest.restoreAllMocks());

test("le Flux sélectionne les annonces reçues de l'enseignant du cours, pour le groupe qu'il enseigne", async () => {
    const annonces = [annoncer(1, 2, 11), annoncer(2, 2, 12), annoncer(3, 3, 11), annoncer(4, 2, 11, "filiere")];
    const recus = jest.spyOn(modele.AnnonceDestinataire, "findAll").mockImplementation(async (requete) => {
        const filtre = requete.include[0].where;
        return annonces.filter((a) => a.portee === filtre.portee && filtre[Op.or].some((couple) =>
            a.id_cible === couple.id_cible && couple.id_user_auteur.includes(a.id_user_auteur)))
            .map((annonce) => ({ annonce, lu_le: null }));
    });
    const resultat = await annoncesDuCours(etudiant, "18");
    expect(recus.mock.calls[0][0].where).toEqual({ id_user: etudiant.id_user });
    expect(resultat).toEqual({ non_lues: 1, annonces: [expect.objectContaining({ id: 1, titre: "Salle de cours", lu_le: null })] });
});

test("un groupe hors des inscriptions de l'étudiant reçoit un refus", async () => {
    await expect(annoncesDuCours(etudiant, "18", { groupe: "4" })).rejects.toMatchObject({ status: 403 });
});

test("l'auteur d'une annonce garde son titre, sauf si son compte est désactivé", async () => {
    const lire = async (auteur) => {
        jest.spyOn(modele.AnnonceDestinataire, "findAll").mockResolvedValue([{ annonce: { ...annoncer(1, 2, 11), auteur }, lu_le: null }]);
        return (await annoncesDuCours(etudiant, "18")).annonces[0].auteur;
    };
    const nom = { prenom: "Camille", nom: "Exemple", role: "enseignant" };
    expect(await lire({ ...prof, actif: true, ficheEnseignant: { titre: "Pr" } })).toEqual({ ...nom, titre: "Pr" });
    expect(await lire({ ...prof, actif: false, ficheEnseignant: { titre: "Pr" } })).toEqual(nom);
});
