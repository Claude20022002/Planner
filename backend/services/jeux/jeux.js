import { Appartenir, Cours, CoursComposante, Enseignement, EnseignementEnseignant, EnseignementGroupe, Groupe, JeuModule, JeuProfil, JeuProgression, Users } from "../../models/index.js";
import { ancetres } from "../planning/groupes.js";
import { etatsDuJeu } from './etatsDefis.js';
import { groupesDeLAnnee } from "../annees/annees.js";
import { aRole } from "../habilitations/roles.js";
import { peutGererFiliere } from "../planning/droits.js";
import { butEtNotion } from "../activites/but.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { JEUX, defiDuJeu, jeuParCode, modesDuJeu, pointsMax } from "../../../shared/jeux/catalogue.js";
import { AVATARS, avatarDe, avatarValide } from "../../../shared/jeux/avatars.js";
import { COMMANDES_MAX, LONGUEUR_COMMANDE_MAX, NIVEAU_REPONSE, pointsPour, rejouerDefi } from "../../../shared/terminal/jeu.js";

/**
 * Jeux intégrés à Planner (terminal Linux…). Le catalogue est commun au web et au mobile
 * (shared/jeux/catalogue.js) ; la base garde les jeux proposés dans chaque module et les défis
 * réussis par chaque joueur. Les points sont calculés ici à partir du catalogue et du nombre
 * d'indices : le client ne peut pas les fixer.
 */

const jeuOuErreur = (code) => {
    const jeu = jeuParCode(code);
    if (!jeu) throw new ErreurMetier("Jeu inconnu", 404);
    return jeu;
};

/**
 * Qui joue et qui anime (ADM-01, § 4.2 : rôles lus en base à chaque requête, jamais le jeton). Le
 * rôle étudiant ne se cumule avec aucun autre (§ 4.1) : un compte admis par `jeux.jouer` est soit
 * un élève, soit un enseignant ou un intervenant. L'intervenant anime ses propres classes, comme
 * l'enseignant (annexe, légende du rôle 10).
 */
export const estEtudiant = (user) => aRole(user, "etudiant");
export const estAnimateur = (user) => aRole(user, "enseignant") || aRole(user, "intervenant");

/**
 * Identifiants des groupes de l'étudiant **de l'année en cours** et de leurs groupes parents
 * (TP → TD → promotion). Règle unique : services/annees/annees.js (lot ME-18).
 */
export const groupesDeLEtudiant = (idUser, options = {}) => groupesDeLAnnee(idUser, options);

const coursDesEnseignements = async (idsEnseignements) => {
    if (!idsEnseignements.length) return [];
    const enseignements = await Enseignement.findAll({
        where: { id_enseignement: [...new Set(idsEnseignements)] },
        attributes: ["id_enseignement"],
        include: [{ model: CoursComposante, as: "composante", attributes: ["id_cours"], required: true }],
    });
    return [...new Set(enseignements.map((e) => e.composante.id_cours))];
};

/**
 * Modules (cours) suivis par un étudiant ou animés par un enseignant ou un intervenant ; [] pour
 * un compte qui n'a ni l'un ni l'autre de ces rôles.
 * `groupes` : groupes de l'étudiant déjà lus par l'appelant (évite de les relire, 3 requêtes).
 */
export const modulesDuJoueur = async (user, { groupes: groupesLus } = {}) => {
    if (estEtudiant(user)) {
        const groupes = groupesLus ?? (await groupesDeLEtudiant(user.id_user));
        if (!groupes.length) return [];
        const liens = await EnseignementGroupe.findAll({ where: { id_groupe: groupes }, attributes: ["id_enseignement"] });
        return coursDesEnseignements(liens.map((l) => l.id_enseignement));
    }
    if (estAnimateur(user)) {
        const services = await EnseignementEnseignant.findAll({ where: { id_user: user.id_user }, attributes: ["id_enseignement", "statut_service"] });
        return coursDesEnseignements(services.filter((s) => s.statut_service !== "refuse").map((s) => s.id_enseignement));
    }
    return [];
};

/** Proposer un jeu dans un module : responsable de la filière, enseignant ou intervenant du module. */
export const peutProposerDansModule = async (user, cours) => {
    if (!estAnimateur(user)) return false;
    if (await peutGererFiliere(user, cours.id_filiere)) return true;
    return (await modulesDuJoueur(user)).includes(cours.id_cours);
};

const resumeProgression = (jeu, lignes) => {
    const reussis = lignes.filter((l) => l.code_jeu === jeu.code && defiDuJeu(jeu, l.id_defi));
    return { reussis: reussis.length, avec_solution: reussis.filter((l) => l.avec_solution).length, total: jeu.defis.length, points: reussis.reduce((t, l) => t + l.points, 0), pointsMax: pointsMax(jeu) };
};

/** Personnage du joueur (choisi, sinon tiré de son numéro) */
const profilDuJoueur = async (idUser) => ({ avatar: avatarDe(idUser, (await JeuProfil.findByPk(idUser))?.avatar) });

/** Choisir son personnage parmi ceux de shared/jeux/avatars.js */
export const choisirAvatar = async (user, avatar) => {
    if (!avatarValide(avatar)) throw new ErreurMetier(`avatar doit être l'un de : ${AVATARS.join(", ")}`, 400);
    await JeuProfil.upsert({ id_user: user.id_user, avatar });
    return { avatar };
};

/**
 * Accueil des jeux d'un utilisateur : son personnage, le catalogue avec sa progression, et ses
 * modules qui proposent un jeu (avec les codes des jeux proposés).
 */
export const accueilJeux = async (user) => {
    const [lignes, idsModules, profil] = await Promise.all([
        JeuProgression.findAll({ where: { id_user: user.id_user }, attributes: ["code_jeu", "id_defi", "points", "avec_solution"] }),
        modulesDuJoueur(user),
        profilDuJoueur(user.id_user),
    ]);
    const propositions = idsModules.length
        ? await JeuModule.findAll({ where: { id_cours: idsModules }, include: [{ model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours"] }], order: [["id_cours", "ASC"]] })
        : [];
    const modules = new Map();
    // L'animateur voit tous ses modules, pour y proposer un jeu ; l'étudiant, ceux qui en ont un
    if (estAnimateur(user) && idsModules.length) {
        const cours = await Cours.findAll({ where: { id_cours: idsModules }, attributes: ["id_cours", "code_cours", "nom_cours"], order: [["code_cours", "ASC"]] });
        for (const c of cours) modules.set(c.id_cours, { id_cours: c.id_cours, code: c.code_cours, nom: c.nom_cours, jeux: [] });
    }
    for (const p of propositions) {
        if (!jeuParCode(p.code_jeu)) continue;
        if (!modules.has(p.id_cours)) modules.set(p.id_cours, { id_cours: p.id_cours, code: p.cours.code_cours, nom: p.cours.nom_cours, jeux: [] });
        const module = modules.get(p.id_cours);
        module.jeux.push(p.code_jeu);
        // But et notion choisis par l'enseignant pour ce jeu dans ce module
        (module.details ??= []).push({ code: p.code_jeu, but: p.but ?? "entrainer", notion: p.notion ?? null });
    }
    for (const module of modules.values()) module.details ??= [];
    // L'étudiant ne voit que les jeux choisis par ses enseignants ; l'animateur, tout le catalogue
    const proposes = new Set(propositions.map((p) => p.code_jeu));
    const catalogue = estEtudiant(user) ? JEUX.filter((jeu) => proposes.has(jeu.code)) : JEUX;
    return {
        profil,
        jeux: catalogue.map((jeu) => ({ code: jeu.code, type: jeu.type, modes: modesDuJeu(jeu), discipline: jeu.discipline, titre: jeu.titre, resume: jeu.resume, source: jeu.source, curriculum: jeu.curriculum, progression: resumeProgression(jeu, lignes) })),
        modules: [...modules.values()],
    };
};

/** Défis réussis par l'utilisateur dans un jeu. */
/** Un étudiant ne joue qu'aux jeux proposés dans l'un de ses modules. */
export const jeuAccessible = async (user, jeu) => {
    if (!estEtudiant(user)) return;
    const modules = await modulesDuJoueur(user);
    const propose = modules.length ? await JeuModule.count({ where: { code_jeu: jeu.code, id_cours: modules } }) : 0;
    if (!propose) throw new ErreurMetier("Ce jeu n'est pas proposé dans vos modules", 403);
};

export const progressionDuJeu = async (user, code) => {
    const jeu = jeuOuErreur(code);
    await jeuAccessible(user, jeu);
    const lignes = await JeuProgression.findAll({ where: { id_user: user.id_user, code_jeu: jeu.code }, order: [["reussi_le", "ASC"], ["id_jeu_progression", "ASC"]] });
    return {
        ...resumeProgression(jeu, lignes),
        defis: lignes.filter((l) => defiDuJeu(jeu, l.id_defi)).map((l) => ({ id: l.id_defi, indices: l.indices, points: l.points, avec_solution: Boolean(l.avec_solution), reussi_le: l.reussi_le })),
        etats: await etatsDuJeu(user, jeu, lignes),
    };
};

/** Commandes tapées pendant la partie : tableau de chaînes, borné en nombre et en longueur. */
const commandesOuErreur = (commandes) => {
    const valides =
        Array.isArray(commandes) &&
        commandes.length > 0 &&
        commandes.length <= COMMANDES_MAX &&
        commandes.every((c) => typeof c === "string" && c.length <= LONGUEUR_COMMANDE_MAX);
    if (!valides) throw new ErreurMetier(`commandes doit être une liste de 1 à ${COMMANDES_MAX} lignes`, 400);
    return commandes;
};

/**
 * Enregistre la réussite d'un défi. Le serveur rejoue les commandes de la partie depuis l'état
 * initial du défi : sans objectif atteint, rien n'est enregistré. La première réussite compte
 * (rejouer ne rapporte rien de plus) ; les points dépendent des indices utilisés (0 à 3,
 * 4 = réponse affichée), que seul le joueur connaît (les indices sont dans le code client).
 * @returns {{ cree: boolean, points: number, progression }}
 */
export const enregistrerReussite = async (user, code, idDefi, indices, commandes) => {
    const jeu = jeuOuErreur(code);
    await jeuAccessible(user, jeu);
    if (jeu.type !== "terminal") throw new ErreurMetier("Utilisez la route des essais de simulation", 400);
    const defi = defiDuJeu(jeu, String(idDefi ?? ""));
    if (!defi) throw new ErreurMetier("Défi inconnu", 404);
    const n = Number(indices ?? 0);
    if (!Number.isInteger(n) || n < 0 || n > NIVEAU_REPONSE) throw new ErreurMetier(`indices doit être un entier de 0 à ${NIVEAU_REPONSE}`, 400);
    // Même nom de joueur que l'écran de jeu (invite et dossier personnel du terminal simulé)
    if (!rejouerDefi(defi.id, commandesOuErreur(commandes), { joueur: user.prenom || "etudiant" })) {
        throw new ErreurMetier("Objectif du défi non atteint", 422);
    }

    return sauvegarderReussite(user, jeu, defi, n);
};

/** N'enregistre que la première réussite ; le terminal et les simulations utilisent les points calculés par le serveur. */
export const sauvegarderReussite = async (user, jeu, defi, indices = 0, { transaction, avec_solution = false } = {}) => {
    const [ligne, cree] = await JeuProgression.findOrCreate({
        where: { id_user: user.id_user, code_jeu: jeu.code, id_defi: defi.id },
        defaults: { indices, points: avec_solution ? 0 : pointsPour(defi.xp, indices), avec_solution, reussi_le: new Date() },
        transaction,
    });
    const lignes = await JeuProgression.findAll({ where: { id_user: user.id_user, code_jeu: jeu.code }, attributes: ["code_jeu", "id_defi", "points", "avec_solution"], transaction });
    return { cree, points: ligne.points, avec_solution: Boolean(ligne.avec_solution), progression: resumeProgression(jeu, lignes) };
};

const coursOuErreur = async (idCours) => {
    const id = Number(idCours);
    const cours = Number.isInteger(id) && id > 0 ? await Cours.findByPk(id, { attributes: ["id_cours", "code_cours", "nom_cours", "id_filiere"] }) : null;
    if (!cours) throw new ErreurMetier("Module introuvable", 404);
    return cours;
};

/**
 * Un module que l'animateur peut ouvrir. Hors de ses classes, la réponse est 404 avec le message
 * d'un module inexistant : le module d'un autre enseignant ne doit pas se distinguer d'un
 * identifiant qui n'existe pas (règle « 404 hors de ses classes », docs/plan/README.md, § 5).
 * Un élève, lui, n'ouvre aucun module : 403, la route lui est ouverte pour les autres usages
 * (annexe R217, « inchangé »).
 */
export const coursDeSesClasses = async (user, idCours) => {
    if (!estAnimateur(user)) throw new ErreurMetier("Réservé aux enseignants et aux intervenants", 403);
    const cours = await coursOuErreur(idCours);
    if (!(await peutProposerDansModule(user, cours))) throw new ErreurMetier("Module introuvable", 404);
    return cours;
};

/**
 * Modules où un jeu est proposé, pour y proposer le jeu (vue des animateurs). Un élève n'y voit que
 * les modules qu'il suit (moindre privilège : l'annexe R216 lui ouvre la route, pas les autres
 * filières).
 */
export const modulesDuJeu = async (user, code) => {
    const jeu = jeuOuErreur(code);
    const propositions = await JeuModule.findAll({ where: { code_jeu: jeu.code }, include: [{ model: Cours, as: "cours", attributes: ["id_cours", "code_cours", "nom_cours"] }] });
    const vues = estEtudiant(user) ? new Set(await modulesDuJoueur(user)) : null;
    return propositions
        .filter((p) => !vues || vues.has(p.id_cours))
        .map((p) => ({ id_cours: p.id_cours, code: p.cours?.code_cours, nom: p.cours?.nom_cours }));
};

/** Proposer (ou modifier) un jeu dans un module, avec son but et la notion visée. */
export const proposerDansModule = async (user, code, idCours, donnees = {}) => {
    const jeu = jeuOuErreur(code);
    const cours = await coursDeSesClasses(user, idCours);
    const choix = butEtNotion(donnees, "entrainer");
    const [proposition, cree] = await JeuModule.findOrCreate({ where: { code_jeu: jeu.code, id_cours: cours.id_cours }, defaults: { id_user_auteur: user.id_user, ...choix } });
    if (!cree && (donnees.but !== undefined || donnees.notion !== undefined)) await proposition.update(choix);
    return { cree, module: { id_cours: cours.id_cours, code: cours.code_cours, nom: cours.nom_cours }, but: proposition.but, notion: proposition.notion };
};

export const retirerDuModule = async (user, code, idCours) => {
    const jeu = jeuOuErreur(code);
    const cours = await coursDeSesClasses(user, idCours);
    return JeuModule.destroy({ where: { code_jeu: jeu.code, id_cours: cours.id_cours } });
};

/**
 * Groupes d'un module (ceux de ses enseignements) et leurs sous-groupes, et les étudiants qui y
 * sont inscrits (les étudiants le sont dans les groupes les plus fins).
 * @returns {{ groupes: number[], etudiants: number[] }}
 */
export const inscritsDuModule = async (idCours) => {
    const enseignements = await Enseignement.findAll({
        attributes: ["id_enseignement"],
        include: [
            { model: CoursComposante, as: "composante", attributes: [], where: { id_cours: idCours }, required: true },
            { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
        ],
    });
    const vises = new Set(enseignements.flatMap((e) => e.groupes.map((g) => g.id_groupe)));
    if (!vises.size) return { groupes: [], etudiants: [] };
    const tous = await Groupe.findAll({ attributes: ["id_groupe", "id_groupe_parent", "id_filiere"] });
    const parId = new Map(tous.map((g) => [g.id_groupe, g]));
    const groupes = tous.filter((g) => vises.has(g.id_groupe) || ancetres(g, parId).some((a) => vises.has(a.id_groupe))).map((g) => g.id_groupe);
    const inscrits = await Appartenir.findAll({ where: { id_groupe: groupes }, attributes: ["id_user_etudiant"] });
    return { groupes, etudiants: [...new Set(inscrits.map((a) => a.id_user_etudiant))] };
};

/**
 * Suivi d'un module par son enseignant : progression des étudiants qui suivent ce module
 * (nom, prénom, personnage et points seulement), du plus avancé au moins avancé.
 */
export const suiviDuModule = async (user, code, idCours) => {
    const jeu = jeuOuErreur(code);
    const cours = await coursDeSesClasses(user, idCours);

    const { etudiants: ids } = await inscritsDuModule(cours.id_cours);
    if (!ids.length) return { module: { id_cours: cours.id_cours, code: cours.code_cours, nom: cours.nom_cours }, etudiants: [] };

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
        module: { id_cours: cours.id_cours, code: cours.code_cours, nom: cours.nom_cours },
        etudiants: etudiants
            .map((e) => ({ id_user: e.id_user, nom: e.nom, prenom: e.prenom, avatar: avatarDe(e.id_user, avatars.get(e.id_user)), ...parEtudiant(e.id_user) }))
            .sort((a, b) => b.points - a.points || a.nom.localeCompare(b.nom)),
    };
};
