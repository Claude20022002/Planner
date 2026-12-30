// Rôle : MOB-24, sur la vraie base : copie des sections d'une classe vers d'autres groupes, droits sur chaque groupe, tout ou rien, seconde copie sans doublon.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import sequelize from "../../config/db.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Enseignement, EnseignementEnseignant, Groupe, Periode, SectionCours, SupportCours } from "../../models/index.js";

let enseignant;
let collegue;
let etudiantVoisin;
let fixture;
let voisin;

const appel = async (compte, methode, chemin, corps) => (await loginAs(compte)).send(methode, chemin, corps);
const classe = (groupe) => `/api/classes/${fixture.cours.id_cours}/${groupe.id_groupe}`;
const copier = (corps, { compte = enseignant, depuis = fixture.groupe } = {}) => appel(compte, "post", `${classe(depuis)}/sections/copie`, corps);
const ecrire = (groupe, titre, plus = {}) => SectionCours.create({ id_cours: fixture.cours.id_cours, id_groupe: groupe.id_groupe, titre, ordre: 0, id_user_auteur: enseignant.id_user, ...plus });
const sections = (groupe) =>
    SectionCours.findAll({ where: { id_cours: fixture.cours.id_cours, id_groupe: groupe.id_groupe }, order: [["ordre", "ASC"], ["id_section", "ASC"]], raw: true });

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    collegue = await createUser("enseignant");
    etudiantVoisin = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant });
    const { niveau, annee_scolaire, id_filiere } = fixture.groupe;
    voisin = await Groupe.create({ nom_groupe: "Voisin 2099", niveau, annee_scolaire, id_filiere, effectif: 12 });
    await Appartenir.create({ id_user_etudiant: etudiantVoisin.id_user, id_groupe: voisin.id_groupe });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const service = async (compte, groupes) => {
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
        await enseignement.setGroupes(groupes.map((g) => g.id_groupe));
        await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: compte.id_user, role: "principal", statut_service: "accepte" });
    };
    // Le troisième groupe du module, fixture.autreGroupe, est celui du collègue seul
    await service(enseignant, [fixture.groupe, voisin]);
    await service(collegue, [fixture.autreGroupe]);
});

afterAll(closeDatabase);

beforeEach(async () => {
    resetRateLimiters();
    await SectionCours.destroy({ where: {} });
});

test("crée ce qui manque à la fin, complète le vide, garde le texte écrit ; ni support, ni doublon à la seconde copie", async () => {
    const depart = await ecrire(fixture.groupe, "Requêtes", { nature: "TP", objectif: "Écrire une jointure." });
    await SupportCours.create({ type: "lien", titre: "Sujet", url: "https://exemple.org/sujet", id_section: depart.id_section, ordre: 0, id_user_auteur: enseignant.id_user });
    await ecrire(fixture.groupe, "Modèle", { ordre: 1, nature: "CM", objectif: "Texte de départ." });
    await ecrire(fixture.groupe, "Examen", { ordre: 2, visible: false, visible_du: "2099-01-04", visible_jusqu_au: "2099-02-01" });
    await ecrire(voisin, "Annales", { ordre: 7 });
    await ecrire(voisin, " modèle", { ordre: 3, objectif: "Texte du voisin." });

    const reponse = await copier({ groupes: [voisin.id_groupe] });
    expect(reponse.status).toBe(200);
    expect(reponse.body).toEqual({ creees: 2, completees: 1, laissees: 0, groupes: [{ id_groupe: voisin.id_groupe, nom_groupe: "Voisin 2099", creees: 2, completees: 1, laissees: 0 }] });
    const apres = await sections(voisin);
    expect(apres.map((s) => [s.titre, s.ordre])).toEqual([[" modèle", 3], ["Annales", 7], ["Requêtes", 8], ["Examen", 9]]);
    expect(apres[0]).toMatchObject({ nature: "CM", objectif: "Texte du voisin." });
    expect(apres[2]).toMatchObject({ nature: "TP", objectif: "Écrire une jointure.", id_user_auteur: enseignant.id_user });
    expect(apres[3]).toMatchObject({ visible_du: "2099-01-04", visible_jusqu_au: "2099-02-01" });
    expect(Boolean(apres[3].visible)).toBe(false);
    expect(await SupportCours.count({ where: { id_section: apres.map((s) => s.id_section) } })).toBe(0);

    expect((await copier({ groupes: [voisin.id_groupe] })).body).toMatchObject({ creees: 0, completees: 0 });
    expect(await sections(voisin)).toEqual(apres);
});

test("masquée ou à venir ici, une section copiée reste cachée à l'étudiant de l'autre groupe", async () => {
    await ecrire(fixture.groupe, "Masquée", { objectif: "Caché.", visible: false });
    await ecrire(fixture.groupe, "À venir", { ordre: 1, objectif: "Plus tard.", visible_du: "2099-01-04" });
    await ecrire(fixture.groupe, "Ouverte", { ordre: 2, objectif: "Lisible." });
    expect((await copier({ groupes: [voisin.id_groupe] })).body.creees).toBe(3);
    const vue = await (await loginAs(etudiantVoisin)).get(`${classe(voisin)}/supports`);
    expect(vue.body.sections.map((s) => s.titre)).toEqual(["Ouverte"]);
});

test("cachée ici, elle ne complète pas la section du même titre que l'autre groupe voit déjà ; cachée là-bas aussi, si", async () => {
    await ecrire(fixture.groupe, "Masquée", { objectif: "Caché.", visible: false });
    await ecrire(fixture.groupe, "À venir", { ordre: 1, objectif: "Plus tard.", visible_du: "2099-01-04" });
    await ecrire(fixture.groupe, "Fermée", { ordre: 2, objectif: "Fini.", visible_jusqu_au: "2020-01-04" });
    await ecrire(fixture.groupe, "Brouillon", { ordre: 3, objectif: "En cours.", visible: false });
    for (const [ordre, titre] of ["Masquée", "À venir", "Fermée"].entries()) await ecrire(voisin, titre, { ordre });
    await ecrire(voisin, "Brouillon", { ordre: 3, visible: false });
    expect((await copier({ groupes: [voisin.id_groupe] })).body).toMatchObject({ creees: 0, completees: 1, laissees: 3 });
    expect((await sections(voisin)).map((s) => s.objectif)).toEqual([null, null, null, "En cours."]);
});

test("un objectif enregistré par un prof pendant la copie n'est pas remplacé", async () => {
    await ecrire(fixture.groupe, "Requêtes", { nature: "TP", objectif: "Texte copié." });
    const existante = await ecrire(voisin, "Requêtes");
    const enAttente = async () => (await sequelize.query("SELECT COUNT(*) AS n FROM information_schema.innodb_trx WHERE trx_state = 'LOCK WAIT'", { type: sequelize.QueryTypes.SELECT }))[0].n;
    const saisie = await sequelize.transaction();
    let copie;
    try {
        await existante.update({ objectif: "Texte du prof." }, { transaction: saisie });
        copie = copier({ groupes: [voisin.id_groupe] });
        // La saisie se valide seulement quand la copie attend cette section
        const limite = Date.now() + 15000;
        while (!(await enAttente()) && Date.now() < limite) await new Promise((suite) => setTimeout(suite, 100));
        expect(await enAttente()).toBe(1);
    } finally {
        await saisie.commit();
    }
    expect((await copie).body).toMatchObject({ creees: 0, completees: 1 });
    expect((await sections(voisin)).map((s) => [s.nature, s.objectif])).toEqual([["TP", "Texte du prof."]]);
});

test("un groupe que le compte ne gère pas : 404, et rien n'est écrit, même dans le groupe permis", async () => {
    await ecrire(fixture.groupe, "Requêtes");
    for (const intrus of [fixture.autreGroupe.id_groupe, 999999]) {
        expect((await copier({ groupes: [voisin.id_groupe, intrus] })).status).toBe(404);
    }
    expect(await sections(voisin)).toEqual([]);
    expect(await sections(fixture.autreGroupe)).toEqual([]);
});

test("la classe de départ se gère aussi : le collègue ne copie pas des sections qu'il ne gère pas, l'étudiant non plus", async () => {
    await ecrire(fixture.groupe, "Requêtes");
    expect((await copier({ groupes: [fixture.autreGroupe.id_groupe] }, { compte: collegue })).status).toBe(404);
    expect((await copier({ groupes: [fixture.groupe.id_groupe] }, { compte: etudiantVoisin, depuis: voisin })).status).toBe(403);
    expect(await sections(fixture.autreGroupe)).toEqual([]);
});

test("demande invalide, ou classe sans section : 400", async () => {
    const vide = await copier({ groupes: [voisin.id_groupe] });
    expect([vide.status, vide.body.code]).toEqual([400, "COPIE_INVALIDE"]);
    await ecrire(fixture.groupe, "Requêtes");
    const onze = Array.from({ length: 11 }, (_, i) => voisin.id_groupe + i);
    for (const corps of [{}, { groupes: [] }, { groupes: [String(voisin.id_groupe)] }, { groupes: onze }, { groupes: [fixture.groupe.id_groupe] }, { groupes: [voisin.id_groupe], visible: true }]) {
        expect((await copier(corps)).status).toBe(400);
    }
    expect(await sections(voisin)).toEqual([]);
});

test("deux copies au même moment ne doublent rien", async () => {
    await ecrire(fixture.groupe, "Requêtes");
    await ecrire(fixture.groupe, "Modèle", { ordre: 1 });
    const reponses = await Promise.all([copier({ groupes: [voisin.id_groupe] }), copier({ groupes: [voisin.id_groupe] })]);
    expect(reponses.map((r) => r.status)).toEqual([200, 200]);
    expect((await sections(voisin)).map((s) => s.titre)).toEqual(["Requêtes", "Modèle"]);
});
