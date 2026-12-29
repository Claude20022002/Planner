/**
 * Suivi d'un jeu dans un module : la progression des étudiants dont l'animateur a la charge (nom,
 * prénom, personnage et points seulement). Un prof voit ses classes et leurs sous-groupes, le
 * responsable de la filière tout le module, un enseignant du module sans classe une liste vide.
 */
import { Appartenir, JeuProfil, JeuProgression, Users } from "../../models/index.js";
import { avatarDe } from "../../../shared/jeux/avatars.js";
import { defiDuJeu } from "../../../shared/jeux/catalogue.js";
import { peutGererFiliere } from "../planning/droits.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { avecDescendants } from "../planning/groupes.js";
import { mesClasses } from "../planning/mesClasses.js";
import { coursOuErreur, estAnimateur, inscritsDuModule, jeuOuErreur, modulesDuJoueur, resumeProgression } from "./jeux.js";

/** Identifiants des étudiants que cette personne suit dans ce module. Hors de son module : 404. */
const etudiantsSuivis = async (user, cours) => {
    if (user.role === "enseignant" && (await peutGererFiliere(user, cours.id_filiere))) return (await inscritsDuModule(cours.id_cours)).etudiants;
    // Ses services et son emploi du temps, remplacements compris
    const siennes = (await mesClasses(user)).filter((c) => c.id_cours === cours.id_cours).map((c) => c.id_groupe);
    if (siennes.length) {
        const inscrits = await Appartenir.findAll({ where: { id_groupe: await avecDescendants(siennes) }, attributes: ["id_user_etudiant"] });
        return [...new Set(inscrits.map((i) => i.id_user_etudiant))];
    }
    if ((await modulesDuJoueur(user, { inclureIntervenant: true })).includes(cours.id_cours)) return [];
    throw new ErreurMetier("Module introuvable", 404);
};

/** Progression de ces étudiants, du plus avancé au moins avancé. */
export const suiviDuModule = async (user, code, idCours) => {
    if (!estAnimateur(user)) throw new ErreurMetier("Réservé aux enseignants et aux intervenants", 403);
    const cours = await coursOuErreur(idCours);
    const ids = await etudiantsSuivis(user, cours);
    const jeu = jeuOuErreur(code);
    const module = { id_cours: cours.id_cours, code: cours.code_cours, nom: cours.nom_cours };
    if (!ids.length) return { module, etudiants: [] };

    const [etudiants, lignes, profils] = await Promise.all([
        Users.findAll({ where: { id_user: ids, actif: true }, attributes: ["id_user", "nom", "prenom"] }),
        JeuProgression.findAll({ where: { id_user: ids, code_jeu: jeu.code }, attributes: ["id_user", "code_jeu", "id_defi", "points", "avec_solution"] }),
        JeuProfil.findAll({ where: { id_user: ids } }),
    ]);
    const avatars = new Map(profils.map((p) => [p.id_user, p.avatar]));
    const parEtudiant = (id) => ({
        ...resumeProgression(jeu, lignes.filter((l) => l.id_user === id)),
        defis: lignes.filter((l) => l.id_user === id && defiDuJeu(jeu, l.id_defi)).map((l) => ({
            id: l.id_defi, titre: defiDuJeu(jeu, l.id_defi).titre, points: l.points, avec_solution: Boolean(l.avec_solution),
        })),
    });
    return {
        module,
        etudiants: etudiants
            .map((e) => ({ id_user: e.id_user, nom: e.nom, prenom: e.prenom, avatar: avatarDe(e.id_user, avatars.get(e.id_user)), ...parEtudiant(e.id_user) }))
            .sort((a, b) => b.points - a.points || a.nom.localeCompare(b.nom)),
    };
};
