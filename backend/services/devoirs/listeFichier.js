import { Cours, Devoir, DevoirRendu, Groupe } from "../../models/index.js";
import { groupesDeLEtudiant, modulesDuJoueur } from "../jeux/jeux.js";

/**
 * Liste des devoirs fichier (COU-02, lot a) : GET /api/devoirs/fichiers.
 * Enseignant : ceux qu'il a donnés, 50 au plus, comme devoirsDe.
 * Étudiant : ceux de ses classes, avec l'état de son rendu seulement
 * (rendu ou non, en retard, note). Jamais la copie ni la note d'un camarade.
 */

const INCLUDE = [
    { model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours"] },
    { model: Groupe, as: "groupe", attributes: ["id_groupe", "nom_groupe"] },
];

const enTete = (d) => ({
    id: d.id_devoir,
    titre: d.titre,
    type: "fichier",
    consignes: d.consignes ?? null,
    date_limite: d.date_limite,
    id_cours: d.id_cours,
    id_groupe: d.id_groupe,
    ouvert: new Date(d.date_limite) > new Date(),
    module: d.cours ? { id_cours: d.cours.id_cours, code: d.cours.code_cours, nom: d.cours.nom_cours } : null,
    groupe: d.groupe ? { id_groupe: d.groupe.id_groupe, nom: d.groupe.nom_groupe } : null,
});

/** État du rendu de l'étudiant connecté. Absent : rien n'est déposé. */
const etatRendu = (r) =>
    r
        ? { rendu: true, en_retard: Boolean(r.en_retard), note: r.note === null ? null : Number(r.note) }
        : { rendu: false, en_retard: false, note: null };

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
            donne_le: d.createdAt,
            rendus: copies.length,
            retards: copies.filter((r) => r.en_retard).length,
            moyenne: notes.length ? Math.round((100 * notes.reduce((a, b) => a + b, 0)) / notes.length) / 100 : null,
        };
    });
};

const listeEtudiant = async (user) => {
    const groupes = await groupesDeLEtudiant(user.id_user);
    const modules = await modulesDuJoueur(user, { groupes });
    if (!modules.length) return [];
    const candidats = await Devoir.findAll({
        where: { id_cours: modules, type: "fichier" },
        include: INCLUDE,
        order: [["date_limite", "ASC"]],
    });
    // Un devoir de groupe n'est visible que si ce groupe est l'un des siens (ancêtres compris).
    const mesGroupes = new Set(groupes);
    const visibles = candidats.filter((d) => !d.id_groupe || mesGroupes.has(d.id_groupe));
    const mesRendus = visibles.length
        ? await DevoirRendu.findAll({
              where: { id_devoir: visibles.map((d) => d.id_devoir), id_user: user.id_user },
              attributes: ["id_devoir", "note", "en_retard"],
          })
        : [];
    return visibles.map((d) => ({ ...enTete(d), ...etatRendu(mesRendus.find((r) => r.id_devoir === d.id_devoir)) }));
};

/** Devoirs fichier visibles par l'utilisateur. L'administration n'en a pas. */
export const listerDevoirsFichier = async (user) => {
    if (user.role === "enseignant") return listeEnseignant(user);
    if (user.role === "etudiant") return listeEtudiant(user);
    return [];
};
