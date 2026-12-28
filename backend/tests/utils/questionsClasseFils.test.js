/** Règles d'écriture et de lecture du fil, sans MySQL. */
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { auteur, bancQuestions, cible, classe, enseignant, instant, reference } from "../helpers/questionsClasse.js";
import { publierQuestion, publierReponse, retirerQuestion, retirerReponse, signaler } from "../../services/cours/questions/ecriture.js";
import { encoderCurseur, lireCurseur, lireFil, listerFils, retrouverDemande } from "../../services/cours/questions/lecture.js";
import { expirationFil, texteBrut } from "../../services/cours/questions/regles.js";

let banc;
const saisie = { titre: "Une question", texte: "<b>texte brut</b>", reference_demande: reference, id_user_auteur: 999, role_auteur: "enseignant" };
const publier = (user = auteur, contenu = saisie) => banc.executer(() => publierQuestion(user, classe, contenu, instant));
const repondre = (user = enseignant) => banc.executer(() => publierReponse(user, cible, saisie));
const lire = (user = auteur, idGroupe = 2) => banc.executer(() => lireFil(user, { ...cible, idGroupe }));

beforeEach(() => {
    jest.useFakeTimers({ now: instant, doNotFake: ["nextTick", "setImmediate"] });
    banc = bancQuestions();
});
afterEach(() => jest.useRealTimers());

test("la question prend le compte de la session et le texte brut sans données d'âge", async () => {
    await expect(publier()).resolves.toEqual({ recu: { id_question: 41 }, cree: true });
    expect(banc.modeles.QuestionClasse.create).toHaveBeenCalledWith({
        id_user_auteur: 7, role_auteur: "etudiant", id_cours: 10, id_groupe: 2, id_annee: 9, id_filiere: 4,
        titre: saisie.titre, texte: saisie.texte, cree_le: instant, expire_le: "2027-11-30", reference_demande: reference,
    }, { transaction: banc.tx });
});

test("un enseignant affecté peut poser la question en son nom", async () => {
    await publier(enseignant);
    expect(banc.modeles.QuestionClasse.create).toHaveBeenCalledWith(expect.objectContaining({ role_auteur: "enseignant", id_user_auteur: 8 }), expect.anything());
});

test("un étudiant n'écrit jamais une réponse", async () => {
    banc.modeles.ReponseQuestionClasse.findOne.mockResolvedValue(null);
    await expect(repondre(auteur)).rejects.toMatchObject({ status: 403 });
    expect(banc.modeles.ReponseQuestionClasse.create).not.toHaveBeenCalled();
});

test("une réponse nouvelle est liée au fil verrouillé et à l'enseignant connecté", async () => {
    banc.modeles.ReponseQuestionClasse.findOne.mockResolvedValue(null);
    await expect(repondre()).resolves.toEqual({ recu: { id_question: 40, id_reponse: 51 }, cree: true });
    expect(banc.modeles.QuestionClasse.findOne).toHaveBeenCalledWith(expect.objectContaining({ lock: "UPDATE", transaction: banc.tx }));
    expect(banc.modeles.ReponseQuestionClasse.create).toHaveBeenCalledWith(expect.objectContaining({ id_user_auteur: 8, id_question: 40 }), { transaction: banc.tx });
});

test("la seconde réponse reçoit un conflit et une répétition de la première rend son reçu", async () => {
    await expect(repondre()).resolves.toEqual({ recu: { id_reponse: 50, id_question: 40 }, cree: false });
    banc.reponse.reference_demande = "ancienne";
    await expect(repondre()).rejects.toMatchObject({ status: 409, code: "QUESTION_DEJA_REPONDUE" });
    expect(banc.modeles.ReponseQuestionClasse.create).not.toHaveBeenCalled();
});

test("une question idempotente conserve son reçu après cinq publications", async () => {
    banc.fil.reference_demande = reference;
    banc.sequelize.query.mockResolvedValue([[{ compteur: 6, expire_ms: 1 }]]);
    await expect(publier()).resolves.toEqual({ recu: { id_question: 40 }, cree: false });
    expect(banc.modeles.QuestionClasse.create).not.toHaveBeenCalled();
    expect(banc.sequelize.query).toHaveBeenLastCalledWith(expect.stringContaining("compteur - 1"), expect.objectContaining({ transaction: banc.tx }));
});

test("la sixième nouvelle question est refusée dans la transaction du compteur", async () => {
    banc.sequelize.query.mockResolvedValue([[{ compteur: 6, expire_ms: 1 }]]);
    await expect(publier()).rejects.toMatchObject({ status: 429, code: "PLAFOND_QUESTIONS" });
    expect(banc.sequelize.query).toHaveBeenCalledWith(expect.stringContaining("INSERT"), expect.objectContaining({
        replacements: [expect.stringMatching(/^questions-classe:/), instant.getTime() + 600000, instant.getTime(), instant.getTime(), instant.getTime() + 600000],
        transaction: banc.tx,
    }));
    expect(banc.modeles.QuestionClasse.create).not.toHaveBeenCalled();
});

test("le reçu d'une question ne revient qu'à son auteur et disparaît après masquage", async () => {
    banc.fil.reference_demande = reference;
    const recu = (user) => banc.executer(() => retrouverDemande(user, classe, reference));
    await expect(recu(auteur)).resolves.toEqual({ id_question: 40 });
    await expect(recu(enseignant)).rejects.toMatchObject({ status: 404 });
    banc.fil.visible = false;
    await expect(recu(auteur)).rejects.toMatchObject({ status: 404 });
    await expect(publier()).rejects.toMatchObject({ status: 404 });
    expect(banc.modeles.QuestionClasse.create).not.toHaveBeenCalled();
});

test("le reçu d'une réponse est refusé à un autre compte et après retrait", async () => {
    const recu = (user) => banc.executer(() => retrouverDemande(user, cible, reference));
    await expect(recu(enseignant)).resolves.toEqual({ id_question: 40, id_reponse: 50 });
    await expect(recu(auteur)).rejects.toMatchObject({ status: 404 });
    banc.modeles.ReponseQuestionClasse.findOne.mockResolvedValue(null);
    await expect(recu(enseignant)).rejects.toMatchObject({ status: 404 });
});

test("détail pseudonyme pour le pair, signal ciblé pour le seul auteur", async () => {
    const vue = await lire();
    expect(vue).toMatchObject({
        auteur: { role: "etudiant", est_moi: true, nom: null },
        etat: "votre_question_a_recu_une_reponse", reponse: { auteur: { nom: "Professeur Nom" } },
    });
    expect(vue).not.toHaveProperty("id_user_auteur");
    const prof = await lire(enseignant);
    expect(prof).toMatchObject({ auteur: { est_moi: false, nom: null }, etat: "avec_reponse" });
    expect(prof.reponse).not.toHaveProperty("id_user_auteur");
});

test("la réponse porte le titre choisi par l'enseignant, le pair reste pseudonyme", async () => {
    banc.modeles.Users.findAll.mockImplementation(({ where }) => where.id_user.map((id) => (
        { id_user: id, nom: "Nom", prenom: "Camille", actif: true, ficheEnseignant: { titre: "Dr" } })));
    expect(await lire()).toMatchObject({ auteur: { nom: null }, reponse: { auteur: { nom: "Dr Camille Nom" } } });
    expect(banc.modeles.Users.findAll).toHaveBeenCalledTimes(1);
});

test("une réponse masquée ne compte plus et ne peut être ciblée en écriture", async () => {
    banc.reponse.visible = false;
    await expect(lire()).resolves.toMatchObject({ reponse: null, etat: "sans_reponse" });
    await expect(lire(enseignant)).resolves.toMatchObject({ reponse: null, etat: "a_repondre" });
    await expect(repondre()).rejects.toMatchObject({ status: 404 });
    await expect(banc.executer(() => signaler(auteur, cible, { cible: "reponse", motif: "autre" }))).rejects.toMatchObject({ status: 404 });
});

test("le détail direct cherche l'identifiant dans son groupe et masque le fil entier", async () => {
    await expect(lire(enseignant, 1)).rejects.toMatchObject({ status: 404 });
    banc.fil.visible = false;
    await expect(lire()).rejects.toMatchObject({ status: 404 });
});

test("les vues listent par date et identifiant, 20 fils et une borne stricte sur le curseur", async () => {
    banc.modeles.QuestionClasse.findAll.mockResolvedValue(Array.from({ length: 21 }, (_, i) => ({ ...banc.fil, id_question: 50 - i })));
    const premiere = await banc.executer(() => listerFils(auteur, classe, { filtre: "sans_reponse" }));
    expect(premiere.fils).toHaveLength(20);
    expect(lireCurseur(premiere.curseur)).toEqual({ id: 31, date: instant });
    await banc.executer(() => listerFils(auteur, classe, { filtre: "avec_reponse", curseur: premiere.curseur }));
    expect(banc.modeles.QuestionClasse.findAll).toHaveBeenNthCalledWith(1, expect.objectContaining({
        where: expect.objectContaining({ "$reponse.id_reponse$": null, visible: true }),
        order: [["cree_le", "DESC"], ["id_question", "DESC"]], limit: 21,
    }));
    expect(banc.modeles.QuestionClasse.findAll).toHaveBeenNthCalledWith(2, expect.objectContaining({
        include: [expect.objectContaining({ required: true, where: { visible: true } })],
        where: expect.objectContaining({ [Op.or]: [{ cree_le: { [Op.lt]: instant } }, { cree_le: instant, id_question: { [Op.lt]: 31 } }] }),
    }));
});

test("un curseur mal formé ou un filtre inconnu est refusé", async () => {
    expect(() => lireCurseur("abc")).toThrow();
    expect(lireCurseur(encoderCurseur(instant, 23))).toEqual({ date: instant, id: 23 });
    await expect(banc.executer(() => listerFils(auteur, classe, { filtre: "tous" }))).rejects.toMatchObject({ status: 400 });
});

test("seuls les auteurs retirent leur contribution en transaction", async () => {
    await expect(banc.executer(() => retirerQuestion(enseignant, cible))).rejects.toMatchObject({ status: 403 });
    await expect(banc.executer(() => retirerReponse(auteur, cible))).rejects.toMatchObject({ status: 403 });
    await banc.executer(() => retirerQuestion(auteur, cible));
    await banc.executer(() => retirerReponse(enseignant, cible));
    expect(banc.fil.destroy).toHaveBeenCalledWith({ transaction: banc.tx });
    expect(banc.reponse.destroy).toHaveBeenCalledWith({ transaction: banc.tx });
});

test("un signalement dédupliqué confirme la réception sans exposer le signalant", async () => {
    const demander = () => banc.executer(() => signaler(auteur, cible, { cible: "reponse", motif: "autre" }));
    await expect(demander()).resolves.toEqual({ transmis: true });
    expect(banc.modeles.SignalementQuestionClasse.create).toHaveBeenCalledWith(expect.objectContaining({ id_reponse: 50, id_user_signalant: 7 }), { transaction: banc.tx });
    banc.signalement.id_user_signalant = 7;
    await expect(demander()).resolves.toEqual({ transmis: true });
    expect(banc.modeles.SignalementQuestionClasse.create).toHaveBeenCalledTimes(1);
});

test("un signalement de question garde une cible distincte et impose un motif fermé", async () => {
    await expect(banc.executer(() => signaler(auteur, cible, { cible: "question", motif: "détail personnel" }))).rejects.toMatchObject({ status: 400 });
    await banc.executer(() => signaler(auteur, cible, { cible: "question", motif: "contenu_personnel" }));
    expect(banc.modeles.SignalementQuestionClasse.create).toHaveBeenCalledWith(expect.objectContaining({ cible: "question", id_reponse: null }), { transaction: banc.tx });
});

test.each([[120, "titre"], [2000, "question"], [2000, "réponse"]])("le texte %s accepte la borne et refuse un caractère de plus", (max, champ) => {
    expect(texteBrut("é".repeat(max), max, champ)).toHaveLength(max);
    expect(() => texteBrut("é".repeat(max + 1), max, champ)).toThrow();
    expect(() => texteBrut("  ", max, champ)).toThrow();
    expect(() => texteBrut("a\u0000b", max, champ)).toThrow();
});

test("la conservation couvre 90 jours entiers après le dernier jour de l'année", () => {
    expect(expirationFil("2027-08-31")).toBe("2027-11-30");
});

test("lecture, publication et signalement ne déclenchent aucun signal externe ou Notification", async () => {
    const requeteSortante = jest.spyOn(globalThis, "fetch").mockResolvedValue({});
    try {
        await lire();
        await publier();
        await banc.executer(() => signaler(auteur, cible, { cible: "question", motif: "autre" }));
        expect(banc.modeles.Notification.create).not.toHaveBeenCalled();
        expect(banc.modeles.Notification.bulkCreate).not.toHaveBeenCalled();
        expect(requeteSortante).not.toHaveBeenCalled();
        expect(banc.sequelize.query.mock.calls.every(([sql]) => sql.includes("CompteursDebit"))).toBe(true);
    } finally {
        requeteSortante.mockRestore();
    }
});

test("un groupe réutilisé n'expose pas une question de l'année ou de la filière d'origine", async () => {
    banc.fil.id_annee = 8;
    await expect(lire()).rejects.toMatchObject({ status: 404 });
    banc.fil.id_annee = 9;
    banc.fil.id_filiere = 99;
    await expect(lire()).rejects.toMatchObject({ status: 404 });
});
