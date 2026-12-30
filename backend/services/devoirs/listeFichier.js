import { Cours, CoursComposante, DelaiDevoir, Devoir, DevoirRendu, Enseignement, Groupe, SectionCours, Users } from "../../models/index.js";
import { COMPTE_AVEC_TITRE, vueEnseignant } from "../enseignants/titres.js";
import { groupesDeLEtudiant, modulesDuJoueur } from "../jeux/jeux.js";
import { devoirsFichierActifs } from "./fichierActif.js";
import { enTeteDevoir } from "./reglesRetard.js";
import { ATTRIBUTS_THEME, themePourEtudiant, vueTheme } from "./themes.js";
import { estTraitee } from "./validerCopies.js";

/**
 * Liste des devoirs fichier (COU-02, lot a) : GET /api/devoirs/fichiers.
 * Enseignant : ceux qu'il a donnés, 50 au plus, comme devoirsDe.
 * Étudiant : ceux de ses classes, avec l'état de son rendu seulement
 * (rendu ou non, sa date, en retard, note, traité ou non), l'auteur et la date de publication (COU-16). Jamais la copie ni la note d'un camarade.
 */

const INCLUDE = [
    { model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours"] },
    { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe"] },
    { model: SectionCours, as: "section", attributes: ATTRIBUTS_THEME },
];
const AUTEUR = { model: Users, as: "enseignant", ...COMPTE_AVEC_TITRE };

const enTete = (d, jusquAu) => ({
    ...enTeteDevoir(d, jusquAu),
    donne_le: d.createdAt,
    module: d.cours ? { id_cours: d.cours.id_cours, code: d.cours.code_cours, nom: d.cours.nom_cours } : null,
    groupe: d.groupe ? { id_groupe: d.groupe.id_groupe, nom: d.groupe.nom_groupe } : null,
});

/** État du rendu de l'étudiant connecté. Absent : rien n'est déposé. */
const etatRendu = (r) =>
    r
        ? { rendu: true, rendu_le: r.rendu_le, en_retard: Boolean(r.en_retard), note: r.note === null ? null : Number(r.note), traite: estTraitee(r) }
        : { rendu: false, rendu_le: null, en_retard: false, note: null, traite: false };

const listeEnseignant = async (user) => {
    const devoirs = await Devoir.findAll({
        where: { id_user_enseignant: user.id_user, type: "fichier" },
        include: INCLUDE,
        order: [["date_limite", "DESC"]],
        limit: 50,
    });
    const rendus = devoirs.length
        ? await DevoirRendu.findAll({ where: { id_devoir: devoirs.map((d) => d.id_devoir) }, attributes: ["id_devoir", "note", "en_retard"] })
        : [];
    return devoirs.map((d) => {
        const copies = rendus.filter((r) => r.id_devoir === d.id_devoir);
        const notes = copies.filter((r) => r.note !== null).map((r) => Number(r.note));
        return {
            ...enTete(d),
            theme: vueTheme(d.section),
            rendus: copies.length,
            retards: copies.filter((r) => r.en_retard).length,
            moyenne: notes.length ? Math.round((100 * notes.reduce((a, b) => a + b, 0)) / notes.length) / 100 : null,
        };
    });
};

/** Devoirs que l'étudiant voit : ceux de ses modules, donnés à tous ou à l'un de ses groupes (ancêtres compris). */
const devoirsVisibles = async (user, groupes, options) => {
    const modules = await modulesDuJoueur(user, { groupes });
    if (!modules.length) return [];
    const candidats = await Devoir.findAll({ where: { id_cours: modules, type: "fichier" }, ...options });
    const mesGroupes = new Set(groupes);
    return candidats.filter((d) => !d.id_groupe || mesGroupes.has(d.id_groupe));
};

/** Groupes de l'étudiant qui suivent chaque module : [{ id_cours, id_groupe }]. */
const groupesDesModules = async (idsCours, groupes) => {
    const enseignements = await Enseignement.findAll({
        attributes: ["id_enseignement"],
        include: [
            { model: CoursComposante, as: "composante", where: { id_cours: idsCours }, attributes: ["id_cours"] },
            { model: Groupe, as: "groupes", where: { id_groupe: groupes }, attributes: ["id_groupe"], through: { attributes: [] } },
        ],
    });
    return enseignements.flatMap((e) => e.groupes.map((g) => ({ id_cours: e.composante.id_cours, id_groupe: g.id_groupe })));
};

/**
 * Classes où l'étudiant a un devoir, pour « Mes cours » : [{ id_cours, id_groupe, auteurs }].
 * Un devoir donné à tout le module prend les groupes de l'étudiant qui le suivent. Vide si les devoirs sont fermés.
 */
export const classesAvecDevoirs = async (user, groupes) => {
    if (!devoirsFichierActifs() || !groupes.length) return [];
    const devoirs = await devoirsVisibles(user, groupes, { attributes: ["id_cours", "id_groupe", "id_user_enseignant"] });
    const pourTous = [...new Set(devoirs.filter((d) => !d.id_groupe).map((d) => d.id_cours))];
    const suivis = pourTous.length ? await groupesDesModules(pourTous, groupes) : [];
    return devoirs.flatMap((d) => {
        const cibles = d.id_groupe ? [d.id_groupe] : suivis.filter((s) => s.id_cours === d.id_cours).map((s) => s.id_groupe);
        return cibles.map((id_groupe) => ({ id_cours: d.id_cours, id_groupe, auteurs: [d.id_user_enseignant] }));
    });
};

const listeEtudiant = async (user) => {
    const groupes = await groupesDeLEtudiant(user.id_user);
    const visibles = await devoirsVisibles(user, groupes, { include: [...INCLUDE, AUTEUR], order: [["date_limite", "ASC"]] });
    const mesRendus = visibles.length
        ? await DevoirRendu.findAll({
              where: { id_devoir: visibles.map((d) => d.id_devoir), id_user: user.id_user },
              attributes: ["id_devoir", "note", "note_le", "en_retard", "rendu_le"],
          })
        : [];
    const mesDelais = visibles.length ? await DelaiDevoir.findAll({ where: { id_devoir: visibles.map((d) => d.id_devoir), id_user: user.id_user } }) : [];
    const delaiDe = (d) => mesDelais.find((x) => x.id_devoir === d.id_devoir)?.jusqu_au ?? null;
    // Un délai accordé déplace la date limite : la liste reste rangée par échéance
    return visibles
        .map((d) => ({ ...enTete(d, delaiDe(d)), theme: themePourEtudiant(d.section), auteur: vueEnseignant(d.enseignant), ...etatRendu(mesRendus.find((r) => r.id_devoir === d.id_devoir)) }))
        .sort((a, b) => a.date_limite - b.date_limite);
};

/** Devoirs fichier visibles par l'utilisateur. L'administration n'en a pas. */
export const listerDevoirsFichier = async (user) => {
    if (user.role === "enseignant") return listeEnseignant(user);
    if (user.role === "etudiant") return listeEtudiant(user);
    return [];
};
