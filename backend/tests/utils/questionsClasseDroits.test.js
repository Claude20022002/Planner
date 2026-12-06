/** Contre-épreuves des droits COU-04, du référentiel et de la portée des groupes. */
import { Op } from "sequelize";
import { auteur, bancQuestions, classe, enseignant, groupe, instant } from "../helpers/questionsClasse.js";
import { classeQuestions, classesQuestions, groupesAModerer } from "../../services/cours/questions/droits.js";

let banc;
const proteger = (user = auteur, cible = classe, options = {}) =>
    banc.executer(() => classeQuestions(user, cible, { maintenant: instant, ...options }));

beforeEach(() => { banc = bancQuestions(); });

test("un étudiant d'un TP lit le TD et la promotion dans leurs espaces propres", async () => {
    await expect(proteger()).resolves.toMatchObject({ id_groupe: 2 });
    await expect(proteger(auteur, { ...classe, idGroupe: 1 })).resolves.toMatchObject({ id_groupe: 1 });
});

test("le groupe frère reçoit le même 404 qu'un groupe absent", async () => {
    const absence = { status: 404, message: "Ressource introuvable" };
    await expect(proteger(auteur, { ...classe, idGroupe: 3 })).rejects.toMatchObject(absence);
    await expect(proteger(auteur, { ...classe, idGroupe: 33 })).rejects.toMatchObject(absence);
});

test("le retrait de l'inscription coupe les droits dès la prochaine action", async () => {
    await proteger();
    banc.inscriptions.length = 0;
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
});

test("un couple absent du référentiel est fermé même si le compte est inscrit", async () => {
    await expect(proteger(auteur, { ...classe, idCours: 11 })).rejects.toMatchObject({ status: 404 });
});

test("un enseignant affecté au parent participe, puis la perte d'affectation coupe ses droits", async () => {
    await expect(proteger(enseignant)).resolves.toMatchObject({ compte: enseignant });
    banc.affectations[0].id_user_enseignant = 98;
    await expect(proteger(enseignant)).rejects.toMatchObject({ status: 404 });
});

test("l'affectation à un enfant ne donne pas le droit de lire les fils du parent", async () => {
    banc.affectations[0].id_groupe = 4;
    await expect(proteger(enseignant)).rejects.toMatchObject({ status: 404 });
});

test("l'administration ordinaire ne lit ni un fil ni la modération", async () => {
    const admin = { ...enseignant, role: "admin" };
    await expect(proteger(admin)).rejects.toMatchObject({ status: 404 });
    await expect(proteger(admin, classe, { moderation: true })).rejects.toMatchObject({ status: 404 });
    expect(banc.modeles.Users.findByPk).not.toHaveBeenCalled();
});

test("la filière donne seulement la modération des groupes dont le responsable a la charge", async () => {
    banc.affectations.length = 0;
    await expect(proteger(enseignant)).rejects.toMatchObject({ status: 404 });
    await expect(proteger(enseignant, classe, { moderation: true })).resolves.toMatchObject({ id_groupe: 2 });
    await expect(banc.executer(() => groupesAModerer(enseignant))).resolves.toContainEqual({ id_groupe: 2, id_filiere: 4 });
    banc.groupes[1].id_filiere = 99;
    await expect(proteger(enseignant, classe, { moderation: true })).rejects.toMatchObject({ status: 404 });
    await expect(banc.executer(() => groupesAModerer(enseignant))).resolves.not.toContainEqual({ id_groupe: 2, id_filiere: 4 });
});

test("un compte devenu inactif est refusé même avec sa session", async () => {
    banc.modeles.Users.findByPk.mockResolvedValue({ ...auteur, actif: false });
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
});

test("l'école est éteinte par défaut et sa fermeture est relue pendant l'écriture", async () => {
    banc.modeles.ConfigurationEtablissement.findByPk.mockResolvedValueOnce(null);
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
    await expect(proteger()).resolves.toMatchObject({ id_groupe: 2 });
    banc.modeles.ConfigurationEtablissement.findByPk.mockResolvedValue({ questions_classe_actives: false });
    await expect(proteger(auteur, classe, { transaction: banc.tx })).rejects.toMatchObject({ status: 404 });
    expect(banc.modeles.ConfigurationEtablissement.findByPk).toHaveBeenLastCalledWith(1, expect.objectContaining({ lock: "SHARE" }));
});

test.each([false, null, undefined])("un TD sans éligibilité explicite (%s) reste fermé", async (valeur) => {
    banc.groupes[1].questions_classe_eligibles = valeur;
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
});

test("le résultat brut MySQL ouvre les groupes à 1 et ferme la portée d'un groupe à 0", async () => {
    banc.modeles.Groupe.findAll.mockResolvedValue(banc.groupes.map((g) => ({
        ...g, questions_classe_eligibles: g.id_groupe === 3 ? 0 : 1,
    })));

    const classes = await banc.executer(() => classesQuestions(auteur, instant));
    expect(classes.map((c) => c.id_groupe)).toEqual([4, 2]);
    await expect(proteger()).resolves.toMatchObject({ id_groupe: 2 });
    await expect(proteger(auteur, { ...classe, idGroupe: 1 })).rejects.toMatchObject({ status: 404 });
});

test("un seul descendant fermé ferme le parent et laisse le groupe frère ouvert à ses membres", async () => {
    banc.groupes[3].questions_classe_eligibles = false;
    await expect(proteger(auteur, { ...classe, idGroupe: 1 })).rejects.toMatchObject({ status: 404 });
    banc.inscriptions[0].id_groupe = 3;
    await expect(proteger(auteur, { ...classe, idGroupe: 3 })).resolves.toMatchObject({ id_groupe: 3 });
});

test("un groupe d'année passée ou inconnue ne devient pas éligible", async () => {
    banc.groupes[1].id_annee = 8;
    banc.groupes[3].id_annee = 8;
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
    banc.groupes[1].id_annee = null;
    await expect(proteger()).rejects.toMatchObject({ status: 404 });
});

test("la clôture ferme l'usage ordinaire même si l'année reste marquée active", async () => {
    const maintenant = new Date("2027-09-02T12:00:00Z");
    await expect(proteger(auteur, classe, { maintenant })).rejects.toMatchObject({ status: 404 });
    await expect(proteger(enseignant, classe, { maintenant, moderation: true })).resolves.toMatchObject({ id_groupe: 2 });
});

test("la découverte sans support partage le périmètre et exclut un groupe frère", async () => {
    banc.groupes.push(groupe(5));
    const classes = await banc.executer(() => classesQuestions(auteur, instant));
    expect(classes.map((c) => c.id_groupe)).toEqual([4, 2, 1]);
    expect(classes.every((c) => c.id_cours === 10 && c.questions_actives)).toBe(true);
    for (const classe of classes) {
        await expect(proteger(auteur, { idCours: classe.id_cours, idGroupe: classe.id_groupe })).resolves.toBeDefined();
    }
});

test("un service mutualisé vise la composante d'origine du groupe", async () => {
    banc.affectations.length = 0;
    banc.modeles.Enseignement.findAll.mockResolvedValue([{ id_composante: 90, groupes: [{ id_groupe: 2, EnseignementGroupe: { id_composante_origine: 91 } }] }]);
    banc.modeles.CoursComposante.findAll.mockImplementation(({ where }) =>
        where.id_composante.includes(91) && where.id_cours === 10 ? [{ id_composante: 91, id_cours: 10 }] : []);
    await expect(proteger()).resolves.toMatchObject({ id_groupe: 2 });
});

test("la recherche des services écarte les refus et isole l'année de la période", async () => {
    await proteger(enseignant);
    expect(banc.modeles.EnseignementEnseignant.findAll).toHaveBeenCalledWith(expect.objectContaining({
        where: { id_user: enseignant.id_user, statut_service: { [Op.ne]: "refuse" } },
    }));
    expect(banc.modeles.Periode.findAll).toHaveBeenCalledWith(expect.objectContaining({ where: { id_annee: 9 } }));
});
