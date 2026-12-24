// Rôle : vérifier les photos rendues aux étudiants dans la fiche d'un enseignant.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { lireEnseignantsDuCours } from "../../services/enseignants/fiche.js";

const modeles = etablissementParDefaut().modeles;
const groupe = { id_groupe: 3, id_filiere: 2, id_annee: 1 };
const etudiant = { id_user: 41, role: "etudiant" };

beforeEach(() => {
    jest.spyOn(modeles.AnneeUniversitaire, "findOne").mockResolvedValue({ id_annee: 1, date_debut: "2026-09-01", date_fin: "2027-06-30" });
    jest.spyOn(modeles.Appartenir, "findAll").mockResolvedValue([{ groupe }]);
    jest.spyOn(modeles.Groupe, "findAll").mockResolvedValue([groupe]);
    jest.spyOn(modeles.Groupe, "findByPk").mockResolvedValue(groupe);
    jest.spyOn(modeles.ConfigurationEtablissement, "findByPk").mockResolvedValue({ questions_classe_actives: false });
    jest.spyOn(modeles.SectionCours, "findAll").mockResolvedValue([]);
    jest.spyOn(modeles.EnvoiEdt, "findAll").mockResolvedValue([{ id_groupe: 3, seances: [
        { id: 12, date: "2027-03-02", id_user_enseignant: 7, statut: "planifie" },
    ] }]);
    jest.spyOn(modeles.Affectation, "findAll").mockResolvedValue([{ id_affectation: 12, id_cours: 10, id_groupe: 3 }]);
});

afterEach(() => jest.restoreAllMocks());

const jpeg = (taille) => {
    const octets = Buffer.alloc(taille);
    octets.set([0xff, 0xd8, 0xff]);
    return `data:image/jpeg;base64,${octets.toString("base64")}`;
};

test.each([
    ["39 Ko avec accord", jpeg(39 * 1024), true, true],
    ["40 Ko avec accord", jpeg(40 * 1024), true, true],
    ["un octet au-delà de 40 Ko", jpeg(40 * 1024 + 1), true, false],
    ["41 Ko avec accord", jpeg(41 * 1024), true, false],
    ["39 Ko sans accord", jpeg(39 * 1024), false, false],
    ["signature d'image invalide", "data:image/jpeg;base64,dGVzdA==", true, false],
])("photo de la fiche : %s", async (_cas, avatar, visible, attendue) => {
    const enseignants = jest.spyOn(modeles.Users, "findAll").mockResolvedValue([{
        id_user: 7, nom: "Exemple", prenom: "Camille", avatar_url: avatar, ficheEnseignant: { photo_visible: visible },
    }]);
    const [fiche] = await lireEnseignantsDuCours(etudiant, "10");
    expect(fiche.avatar_url).toBe(attendue ? avatar : undefined);
    expect(enseignants.mock.calls[0][0].attributes).toContain("avatar_url");
});
