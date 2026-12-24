/** Contrat des refus de la version C, avec les lectures de modèles simulées. */
import { jest } from "@jest/globals";
import { changePassword, resetPassword } from "../../controllers/authController.js";
import { AnneeUniversitaire, Appartenir, ParticipationJeu, PasswordResetToken, SessionJeu, SessionQuiz, Users } from "../../models/index.js";
import { demanderChangement } from "../../services/presences/changementTelephone.js";
import { scannerCode } from "../../services/presences/scanAppel.js";
import { vueEtudiant } from "../../services/jeux/sessionsEtudiant.js";
import { rejoindreDirect } from "../../services/studio/directJoueur.js";
import { planification } from "../../utils/erreursPlanning.js";
import { hashPassword } from "../../utils/passwordHelper.js";

const etudiant = { role: "etudiant", id_user: 7, rolesComptes: [{ role: "etudiant" }] };

const reponseDe = (traiter, req = {}) => new Promise((resolve, reject) => {
    const res = {
        status(statut) {
            return { json: (corps) => resolve({ statut, corps }) };
        },
    };
    traiter(req, res, reject);
});

const refusDe = (agir) => reponseDe(planification(agir));

afterEach(() => jest.restoreAllMocks());

test("appel : un QR sans code d'appel garde son 400 et sa phrase", async () => {
    expect(await refusDe(() => scannerCode(etudiant, "bonjour", new Date(), "installation-appel-de-test"))).toEqual({
        statut: 400,
        corps: { message: "Ce QR code n'est pas un appel Planner", code: "QR_APPEL_INVALIDE" },
    });
});

test("téléphone : une demande faite sans identifiant d'installation garde son 403 et sa phrase", async () => {
    expect(await refusDe(() => demanderChangement(etudiant, null))).toEqual({
        statut: 403,
        corps: { message: "Faites la demande depuis l'application Planner, sur votre nouveau téléphone", code: "APPLICATION_TELEPHONE_REQUISE" },
    });
});

test("jeu : une session manquante ou que l'étudiant n'a pas rejointe donne le même 404", async () => {
    jest.spyOn(SessionJeu, "findOne").mockResolvedValueOnce(null).mockResolvedValueOnce({ id_session_jeu: 21 });
    jest.spyOn(ParticipationJeu, "count").mockResolvedValue(0);
    const attendue = { statut: 404, corps: { message: "Session introuvable", code: "SESSION_JEU_INTROUVABLE" } };
    expect(await refusDe(() => vueEtudiant(etudiant, 20))).toEqual(attendue);
    expect(await refusDe(() => vueEtudiant(etudiant, 21))).toEqual(attendue);
});

test("quiz : le refus d'une autre classe garde son 403 et sa phrase", async () => {
    jest.spyOn(SessionQuiz, "findByPk").mockResolvedValue({ mode: "direct", id_groupe: 4 });
    jest.spyOn(Appartenir, "findAll").mockResolvedValue([]);
    jest.spyOn(AnneeUniversitaire, "findOne").mockResolvedValue(null);
    expect(await refusDe(() => rejoindreDirect(etudiant, 12))).toEqual({
        statut: 403,
        corps: { message: "Ce quiz est réservé à une autre classe", code: "QUIZ_AUTRE_CLASSE" },
    });
});

test("mot de passe : le premier refus garde son 400, sa phrase et la liste d'erreurs", async () => {
    const actuel = "Trompette-Violette";
    const password_hash = await hashPassword(actuel, 4);
    jest.spyOn(Users, "scope").mockReturnValue({ findByPk: async () => ({ password_hash }) });
    const message = "Le mot de passe doit contenir au plus 64 caractères";
    const courant = "Ce mot de passe est trop courant : choisissez-en un moins prévisible";
    expect(await reponseDe(changePassword, { user: etudiant, body: { current_password: actuel, password: "x".repeat(65) } })).toEqual({
        statut: 400,
        corps: { message, code: "MOT_DE_PASSE_TROP_LONG", error: message, errors: [message, courant] },
    });
});

test("mot de passe : un lien absent ou consommé pendant la demande donne le même 400", async () => {
    jest.spyOn(PasswordResetToken, "findOne")
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id_token: 12, expires_at: new Date(Date.now() + 60_000) });
    jest.spyOn(PasswordResetToken, "update").mockResolvedValue([0]);
    const fetchFuites = jest.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, text: async () => "" });
    const req = { body: { token: "lien-de-test", id_user: etudiant.id_user, password: "Trompette-Violette" } };
    const attendue = {
        statut: 400,
        corps: { message: "Token invalide", code: "LIEN_REINITIALISATION_INVALIDE", error: "Le lien de réinitialisation est invalide ou a déjà été utilisé" },
    };
    expect(await reponseDe(resetPassword, req)).toEqual(attendue);
    expect(fetchFuites).not.toHaveBeenCalled();
    expect(await reponseDe(resetPassword, req)).toEqual(attendue);
    expect(PasswordResetToken.update).toHaveBeenCalledTimes(1);
});
