// Rôle : vérifier les lectures des séances de l'enseignant et leur budget de requêtes.
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import {
    Affectation, AnneeUniversitaire, Appartenir, AppelSeance, AuthSession, Cours, Creneau, EnseignementEnseignant, EnseignementGroupe, EnvoiEdt, Evenement, Groupe, Notification, Presence, Salle, SessionExamenGroupe, Users,
} from "../../models/index.js";
import { getAffectationById, getAffectationsByEnseignant } from "../../controllers/affectationController.js";
import { getEmploiDuTempsEnseignant } from "../../controllers/emploiDuTempsController.js";
import { evenementsDuCompte, instantLocal } from "../../services/calendrier/ics.js";
import { edtEnseignantMobile } from "../../services/planning/edtEnseignant.js";
import { modifierLienVisio } from "../../services/planning/lienVisio.js";
import { mesClasses } from "../../services/planning/mesClasses.js";
import { seancesDeLEnseignant, versionsPourEnseignant } from "../../services/planning/seancesDeLEnseignant.js";
import { fermerAppel, seanceDeLEnseignant } from "../../services/presences/appel.js";
import { preparerHorsLigne } from "../../services/presences/horsLigne.js";
import { rappelerAppels } from "../../services/presences/rappelAppel.js";
import { lancerPartie } from "../../services/quiz/lancement.js";
import { seanceEnCours } from "../../services/quiz/parties.js";
import { verifierSeance } from "../../services/studio/sessions.js";

const jour = "2027-03-09";
const dateTravail = "2027-04-06";
const ancien = { id_user: 11, role: "enseignant", actif: true, rolesComptes: [{ role: "enseignant" }], porteesRoles: [] };
const nouveau = { ...ancien, id_user: 12 };
const admin = { id_user: 13, role: "admin" };
const groupe = { id_groupe: 21, id_filiere: 31, nom_groupe: "TD 1" };
const cours = { id_cours: 41, id_filiere: 31, nom_cours: "Réseaux" };
const ligne = {
    id: 1, date: jour, debut: "09:00", fin: "10:00", id_creneau: 51, id_salle: null,
    id_user_enseignant: ancien.id_user, statut: "planifie",
};
const envoi = { id_envoi: 61, id_groupe: groupe.id_groupe, mois: "2027-03", envoye_le: new Date(jour), seances: [ligne] };
let envois;

const fabrique = (champs = {}) => {
    const seance = Affectation.build({
        id_affectation: 1, date_seance: dateTravail, id_cours: cours.id_cours, id_groupe: groupe.id_groupe,
        id_user_enseignant: nouveau.id_user, id_creneau: 52, id_salle: 71, statut: "planifie",
        lien_visio: "https://meet.google.com/abc-defg-hij",
        creneau: { id_creneau: 52, heure_debut: "14:00:00", heure_fin: "15:00:00" },
        salle: { id_salle: 71, nom_salle: "B1" }, cours, groupe,
        ...champs,
    }, { isNewRecord: false, include: [{ model: Creneau, as: "creneau" }, { model: Salle, as: "salle" }, { model: Cours, as: "cours" }, { model: Groupe, as: "groupe" }] });
    jest.spyOn(seance, "update").mockResolvedValue(seance);
    return seance;
};

const repond = (controleur, user, params, query = {}) => new Promise((resolve, reject) => {
    let code = 200;
    const res = {
        status(statut) { code = statut; return res; },
        json(corps) { resolve({ code, corps: JSON.parse(JSON.stringify(corps)) }); },
    };
    controleur({ user, params, query }, res, reject);
});

const lecturesSansPeriode = [
    ["affectations", getAffectationsByEnseignant, { id_enseignant: "11" }],
    ["emploi du temps", getEmploiDuTempsEnseignant, { id: "11" }],
];

test.each(lecturesSansPeriode)("%s sans dates : charge les séances et les envois de l'année en cours", async (_, lire, params) => {
    const debut = "2026-09-01", fin = "2027-08-31";
    const annee = jest.spyOn(AnneeUniversitaire, "findOne").mockResolvedValue({ date_debut: debut, date_fin: fin });
    expect((await repond(lire, ancien, params)).code).toBe(200);
    expect(annee).toHaveBeenCalledWith(expect.objectContaining({ where: { active: true } }));
    expect(Affectation.findAll.mock.calls[0][0].where.date_seance).toEqual({ [Op.gte]: debut, [Op.lte]: fin });
    expect(EnvoiEdt.findAll.mock.calls[0][0].where).toEqual({ mois: { [Op.gte]: "2026-09", [Op.lte]: "2027-08" } });
});

test("sans dates ni année en cours, aucune séance ni aucun envoi n'est lu", async () => {
    jest.spyOn(AnneeUniversitaire, "findOne").mockResolvedValue(null);
    expect(await seancesDeLEnseignant({ idUser: ancien.id_user })).toEqual([]);
    expect(Affectation.findAll).not.toHaveBeenCalled();
    expect(EnvoiEdt.findAll).not.toHaveBeenCalled();
});

beforeEach(() => {
    envois = [envoi];
    jest.spyOn(Affectation, "findByPk").mockImplementation(async () => fabrique());
    jest.spyOn(Affectation, "findOne").mockImplementation(async () => fabrique());
    jest.spyOn(Affectation, "findAll").mockImplementation(async ({ where, attributes } = {}) => {
        if (attributes?.includes("id_cours")) return [fabrique()];
        if (where?.id_affectation?.includes(1)) return [fabrique()];
        const date = where?.date_seance;
        const principal = where?.[Op.or]?.[0]?.id_user_enseignant;
        const dateAdmise = !date || ((!date[Op.gte] || dateTravail >= date[Op.gte]) && (!date[Op.lte] || dateTravail <= date[Op.lte]));
        return dateAdmise && (principal == null || principal === nouveau.id_user) ? [fabrique()] : [];
    });
    jest.spyOn(Affectation, "findAndCountAll").mockImplementation(async () => ({ count: 1, rows: [fabrique()] }));
    jest.spyOn(EnvoiEdt, "findAll").mockImplementation(async ({ where, bind } = {}) => {
        const moisAdmis = (date, mois) => (!mois[Op.gte] || date >= mois[Op.gte]) && (!mois[Op.lte] || date <= mois[Op.lte]);
        if (bind?.ids) {
            const ids = new Set(JSON.parse(bind.ids));
            const moisDejaLus = where[Op.not]?.mois;
            return envois.filter((e) => (!moisDejaLus || !moisAdmis(e.mois, moisDejaLus)) && e.seances.some((l) => ids.has(l.id)));
        }
        const mois = where?.mois;
        if (Array.isArray(mois)) return envois.filter((e) => mois.includes(e.mois));
        if (!mois) return envois;
        return envois.filter((e) => moisAdmis(e.mois, mois));
    });
    jest.spyOn(EnseignementEnseignant, "findAll").mockResolvedValue([]);
    jest.spyOn(Users, "findAll").mockResolvedValue([{ ...ancien, prenom: "Camille", nom: "Essai" }]);
    jest.spyOn(Creneau, "findAll").mockResolvedValue([Creneau.build({ id_creneau: 51, heure_debut: "08:00", heure_fin: "09:00" })]);
    jest.spyOn(Evenement, "findAll").mockResolvedValue([]);
    jest.spyOn(Cours, "findAll").mockResolvedValue([cours]);
    jest.spyOn(Groupe, "findAll").mockResolvedValue([groupe]);
    jest.spyOn(Appartenir, "count").mockResolvedValue([]);
    jest.spyOn(SessionExamenGroupe, "findAll").mockResolvedValue([]);
    jest.spyOn(AppelSeance, "findAll").mockResolvedValue([]);
    jest.spyOn(Notification, "findAll").mockResolvedValue([]);
    jest.spyOn(Notification, "bulkCreate").mockResolvedValue([]);
});
afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
});

test("la ligne publiée prime même hors du mois de travail et garde ses horaires", async () => {
    const [seance] = await seancesDeLEnseignant({ idUser: ancien.id_user, du: jour, au: jour });
    expect(seance).toMatchObject({ source: "publie", date_seance: jour, id_salle: null, id_user_enseignant: ancien.id_user });
    expect(seance.getDataValue("source")).toBe("publie");
    expect(seance.creneau.heure_debut).toBe("09:00:00");
    expect(await seancesDeLEnseignant({ idUser: nouveau.id_user, du: dateTravail, au: dateTravail })).toEqual([]);

    envois.push({
        ...envoi, id_envoi: 62, mois: "2027-04", envoye_le: new Date(dateTravail),
        seances: [{ ...ligne, date: dateTravail, id_user_enseignant: nouveau.id_user }],
    });
    expect(await seancesDeLEnseignant({ idUser: ancien.id_user, du: jour, au: jour })).toEqual([]);
});

test.each([[1, [jour]], [101, [jour]], [1, [jour, dateTravail]], [101, [jour, dateTravail]]])(
    "lot de %i sur les dates %j : sept lectures, même pour des groupes mutualisés",
    async (nombre, dates) => {
        const sousClasse = { ...groupe, id_groupe: 22, id_groupe_parent: groupe.id_groupe };
        const autreGroupe = { ...groupe, id_groupe: 23 };
        Groupe.findAll.mockResolvedValue([groupe, sousClasse, autreGroupe]);
        jest.spyOn(EnseignementGroupe, "findAll").mockResolvedValue([{ id_enseignement: 81, id_groupe: groupe.id_groupe }]);
        jest.spyOn(Salle, "findAll").mockResolvedValue([]);
        envois = dates.map((date, i) => ({
            ...envoi, id_envoi: envoi.id_envoi + i, id_groupe: sousClasse.id_groupe,
            mois: date.slice(0, 7), seances: [],
        }));
        Affectation.findAll.mockResolvedValue(Array.from({ length: nombre }, (_, i) => fabrique({
            id_affectation: i + 1, date_seance: dates[i % dates.length],
            id_groupe: autreGroupe.id_groupe, id_enseignement: i + 1 === nombre ? 82 : 81,
        })));

        const seances = await seancesDeLEnseignant({ idUser: nouveau.id_user, du: dates[0], au: dates.at(-1) });

        expect(seances.map((s) => s.id_affectation)).toEqual([nombre]);
        expect(seances[0].creneau.heure_debut).toBe("14:00:00");
        const lectures = [Affectation, EnvoiEdt, EnseignementEnseignant, EnseignementGroupe, Groupe, Creneau, Salle, Users, Evenement];
        expect(lectures.reduce((total, modele) => total + modele.findAll.mock.calls.length, 0)).toBe(7);
        expect(EnvoiEdt.findAll).toHaveBeenCalledTimes(2);
        expect(JSON.parse(EnvoiEdt.findAll.mock.calls[1][0].bind.ids)).toEqual(Array.from({ length: nombre }, (_, i) => i + 1));
    },
);

test("une ligne historique incomplète retombe sur le travail", async () => {
    envois = [{ ...envoi, seances: [{ id: ligne.id, date: jour }] }];
    const [seance] = await versionsPourEnseignant([fabrique()]);
    expect(seance.date_seance).toBe(dateTravail);
    expect(seance.getDataValue("source")).toBe("travail");
});

test("un mois publié sans ligne masque la séance même si seule une sous-classe est publiée", async () => {
    envois = [{ ...envoi, mois: "2027-04", id_groupe: 22, seances: [] }];
    Groupe.findAll.mockResolvedValue([groupe, { id_groupe: 22, id_groupe_parent: 21, id_filiere: 31 }]);
    expect(await versionsPourEnseignant([fabrique()])).toEqual([]);
    envois = [];
    const [seance] = await versionsPourEnseignant([fabrique()]);
    expect(seance.getDataValue("source")).toBe("travail");
});

test("liste web : l'enseignant voit la date publiée, l'administration la date de travail", async () => {
    const requete = { date_from: jour, date_to: dateTravail };
    expect((await repond(getAffectationsByEnseignant, ancien, { id_enseignant: "11" }, requete)).corps.data)
        .toEqual([expect.objectContaining({ date_seance: jour })]);
    expect((await repond(getAffectationsByEnseignant, admin, { id_enseignant: "12" })).corps.data)
        .toEqual([expect.objectContaining({ date_seance: dateTravail })]);
});

test("fiche directe : ancien principal autorisé, nouveau principal refusé", async () => {
    expect((await repond(getAffectationById, ancien, { id: "1" })).corps).toMatchObject({ date_seance: jour });
    expect((await repond(getAffectationById, nouveau, { id: "1" })).code).toBe(404);
});

test("emploi du temps par identifiant : la période filtre la ligne publiée", async () => {
    const { corps } = await repond(getEmploiDuTempsEnseignant, ancien, { id: "11" }, { date_debut: jour, date_fin: jour });
    expect(corps.affectations).toEqual([expect.objectContaining({ date_seance: jour })]);
});

test("mobile : publie la date et l'horaire, lit le lien visio courant", async () => {
    const { seances } = await edtEnseignantMobile(ancien, { du: jour, au: jour });
    expect(seances).toEqual([expect.objectContaining({
        date_seance: jour, creneau: { heure_debut: "09:00:00", heure_fin: "10:00:00" },
        peut_appeler: true, lien_visio: "https://meet.google.com/abc-defg-hij",
    })]);
});

test("agenda ICS : retient la séance publiée de l'ancien principal", async () => {
    expect(await evenementsDuCompte(ancien, new Date(jour))).toEqual([expect.objectContaining({ uid: "seance-1" })]);
    expect(await evenementsDuCompte(nouveau, new Date(jour))).toEqual([]);
});

test("Mes classes : prend la prochaine séance publiée dans une classe issue du travail", async () => {
    const classes = await mesClasses(ancien, { jour, heure: "09:30" });
    expect(classes[0]).toMatchObject({ en_cours: true, prochaine_seance: { date: jour, heure_debut: "09:00" } });
});

test("appel : le principal publié garde son accès et le co-enseignant reste habilité par le service", async () => {
    expect(await seanceDeLEnseignant(ancien, 1)).toMatchObject({ date_seance: jour });
    await expect(seanceDeLEnseignant(nouveau, 1)).rejects.toMatchObject({ status: 403 });
    Affectation.findByPk.mockImplementation(async () => Object.assign(fabrique(), {
        enseignement: { services: [{ id_user: nouveau.id_user, role: "co_enseignant", statut_service: "accepte" }] },
    }));
    expect(await seanceDeLEnseignant(nouveau, 1)).toMatchObject({ date_seance: jour });
});

test("clôturer l'appel publié conserve l'annulation de travail", async () => {
    const transaction = { LOCK: { UPDATE: "UPDATE" } };
    const travail = fabrique({ statut: "annule" });
    Affectation.findByPk.mockResolvedValue(travail);
    jest.spyOn(etablissementParDefaut().sequelize, "transaction").mockImplementation(async (_options, fn) => fn(transaction));
    jest.spyOn(AppelSeance, "findByPk").mockResolvedValue({ update: jest.fn() });
    jest.spyOn(Affectation, "increment").mockResolvedValue([]);
    jest.spyOn(Presence, "count").mockResolvedValue(0);
    expect(await fermerAppel(ancien, 1)).toMatchObject({ presents: 0, statut: "planifie" });
    expect(travail.update).not.toHaveBeenCalled();
});

test("appel hors ligne : le nouveau principal ne peut pas préparer l'appel avant publication", async () => {
    const transaction = { LOCK: { UPDATE: "UPDATE" } };
    jest.spyOn(etablissementParDefaut().sequelize, "transaction").mockImplementation(async (_options, fn) => fn(transaction));
    jest.spyOn(Users, "findByPk").mockResolvedValue(nouveau);
    jest.spyOn(AuthSession, "findOne").mockResolvedValue({ expires_at: new Date("2028-01-01") });
    await expect(preparerHorsLigne({
        user: nouveau, id: 1, appareil: "ba492bd0-1581-45f5-9d7a-b3bb0ae00502", sessionId: "session-test",
    })).rejects.toMatchObject({ code: "DROIT_RETIRE" });
});

test("rappel d'appel : prévient le principal publié à l'heure publiée", async () => {
    expect(await rappelerAppels(instantLocal(jour, "09:57"), 5)).toBe(1);
    expect(Notification.bulkCreate).toHaveBeenCalledWith([expect.objectContaining({ id_user: ancien.id_user })], expect.anything());
});

test("quiz en direct : une séance présente seulement dans le travail ne peut pas le porter", async () => {
    await expect(lancerPartie(nouveau, {
        id_quiz: "ba492bd0-1581-45f5-9d7a-b3bb0ae00502", id_affectation: 1,
    })).rejects.toMatchObject({ status: 404 });
});

test("studio quiz : la séance publiée est éligible et une séance masquée répond 404", async () => {
    expect(await verifierSeance(ancien, 1)).toBe(1);
    envois = [{ ...envoi, mois: "2027-04", seances: [] }];
    await expect(verifierSeance(nouveau, 1)).rejects.toMatchObject({ status: 404 });
});

test("parties de quiz : détectent la séance à son créneau publié", async () => {
    jest.useFakeTimers({ now: instantLocal(jour, "09:30") });
    expect(await seanceEnCours(ancien.id_user)).toMatchObject({ id_affectation: 1, date_seance: jour });
});

test("visio : l'ancien principal peut encore modifier le lien, le nouveau ne peut pas", async () => {
    const lien = "https://meet.google.com/aaa-bbbb-ccc";
    expect(await modifierLienVisio(ancien, 1, lien)).toMatchObject({ lien_visio: lien });
    await expect(modifierLienVisio(nouveau, 1, lien)).rejects.toMatchObject({ status: 403 });
});
