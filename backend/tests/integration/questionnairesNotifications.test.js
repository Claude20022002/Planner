// QJE-14c : qui est prévenu d'un nouveau questionnaire, et le plafond de trois par jour et par étudiant.
import { Notification, Users } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { TITRE_NOTIFICATION } from "../../services/studio/notificationsQuestionnaire.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";
import { creerClasse, creerQuestionnaire, ouvrirAvis, reglerInterrupteur } from "./helpers/questionnaires.js";

let classe;
let id;
const recues = (client) => Notification.findAll({ where: { id_user: client.user.id_user, titre: TITRE_NOTIFICATION }, order: [["id_notification", "ASC"]] });

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    classe = await creerClasse(3);
    await createUser("etudiant");
    await reglerInterrupteur(true);
    ({ id } = await creerQuestionnaire(classe.p));
});
beforeEach(async () => {
    await resetRateLimiters();
    await Notification.destroy({ where: { titre: TITRE_NOTIFICATION } });
});
afterAll(async () => {
    await reglerInterrupteur(false);
    await closeDatabase();
});

test("la classe seulement, avec le lien de son espace ; case décochée : personne", async () => {
    expect((await ouvrirAvis(classe, id, { prevenir: false })).notification).toBeNull();
    expect(await Notification.count({ where: { titre: TITRE_NOTIFICATION } })).toBe(0);
    const session = await ouvrirAvis(classe, id, { prevenir: true });
    expect(session.notification).toEqual({ prevenus: 3, non_prevenus: 0 });
    expect(await Notification.count({ where: { titre: TITRE_NOTIFICATION } })).toBe(3);
    const [n] = await recues(classe.etudiants[0]);
    expect(n.lien).toBe(`/mes-cours/${classe.fixture.cours.id_cours}/${classe.fixture.groupe.id_groupe}`);
    expect(n.message).toBe("Algorithmique : Avis sur un atelier");
});

test("la quatrième du jour ne part pas et l'auteur l'apprend ; hier ne compte pas", async () => {
    const [e1, e2] = classe.etudiants;
    const deja = (client, date_envoi) => Notification.create({ id_user: client.user.id_user, titre: TITRE_NOTIFICATION, message: "Un autre", type_notification: "info", date_envoi });
    for (let i = 0; i < 3; i += 1) {
        await deja(e1, new Date());
        await deja(e2, new Date(Date.now() - 48 * 3600 * 1000));
    }
    const session = await ouvrirAvis(classe, id, { prevenir: true });
    expect(session.notification).toEqual({ prevenus: 2, non_prevenus: 1 });
    expect(await recues(e1)).toHaveLength(3);
    expect(await recues(e2)).toHaveLength(4);
});

test("un compte désactivé n'est ni prévenu ni compté", async () => {
    const { id_user } = classe.etudiants[2].user;
    await Users.update({ actif: false }, { where: { id_user } });
    try {
        expect((await ouvrirAvis(classe, id, { prevenir: true })).notification).toEqual({ prevenus: 2, non_prevenus: 0 });
    } finally {
        await Users.update({ actif: true }, { where: { id_user } });
    }
});
