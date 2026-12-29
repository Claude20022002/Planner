/** Génération automatique en tâche de fond, avec suivi de la semaine type et du déploiement. */
import { Filiere, GenerationSession, Periode } from "../../../models/index.js";
import { ErreurMetier } from "../../planning/enseignements.js";
import { prendreVerrouPlanning } from "../../planning/structurePlanifiee.js";
import { dateDesContraintes, preparerContraintes } from "../../moteur/contraintes/avantGeneration.js";
import { bilanDesContraintes } from "../../moteur/contraintes/bilan.js";
import { exigerValeursCoherentes } from "../../moteur/valeurs/validation.js";
import { lirePoidsDuSolveur } from "../../moteur/valeurs/poidsDuSolveur.js";
import { construireProbleme, pourLeSolveur } from "./probleme.js";
import { arreterCalcul, attendreSolution, lancerCalcul, SolveurIndisponible } from "./solveurClient.js";
import { deployerSemaineType } from "./deploiement.js";
import { solutionEnCours } from "./suivi.js";
import { creneauxEcartes } from "./vacataires.js";
import { aCorriger, bilanCalcul, dureeAutomatique, origineCalcul, resume } from "./rapport.js";
import { accorder } from "../../../../shared/accords.js";
import { contexteCourant } from "../../../contexte/etablissement.js";
import { preuvesCalcul, preuvesPreparation, preuvesRefus } from "./preuvesGeneration.js";

/**
 * Le service `solver/` calcule la semaine type. Planner la déploie sur le semestre sous les
 * règles de la phase B. L'avancement et le rapport final vivent dans GenerationSession, que le
 * frontend interroge, avec l'étape en cours (config.etape : preparation, calcul, placement ; R-4).
 * Sans durée demandée, la durée du calcul suit la taille du problème (rapport.js).
 * Le solveur reçoit aussi les contraintes déclarées de l'école, compilées, et le poids qu'elle donne
 * aux règles du profil (MOT-13b) ; le rapport porte le bilan de chaque contrainte (rapport.contraintes).
 */

// Calculs en cours (pour l'arrêt anticipé, et pour que les tests attendent la fin)
const enCours = new Map();
const travailCourant = (id) => {
    const travail = enCours.get(Number(id));
    return travail?.ecole === contexteCourant().sequelize ? travail : null;
};

const majSession = (session, champs) => session.update(champs).catch(() => {});

/** Passe à une étape lisible (preparation, calcul, placement), avec l'avancement et le message. */
const etape = (session, cle, champs) => majSession(session, { ...champs, config: { ...(session.config || {}), etape: cle } });

const executer = async (session, { id_periode, id_filieres, dureeSecondes, user }, liberer) => {
    const debut = Date.now();
    const explications = { etatPreparation: null, lignes: [] };
    try {
        await etape(session, "preparation", { progress: 5, last_message: "Préparation : enseignements, salles et disponibilités" });
        const { probleme, index, exclus, exclusionsDetaillees, avertissements, creneauxFermes, voeuxCourts, periode, selectionVide } = await construireProbleme({
            id_periode, id_filieres, dureeSecondes: dureeSecondes ?? 60,
        });
        Object.assign(explications, preuvesPreparation({ exclus: exclusionsDetaillees ?? exclus, avertissements, selectionVide, index }));
        const aPlacer = probleme.lecons.filter((l) => !l.epinglee).length;
        if (!aPlacer) {
            throw new ErreurMetier(exclus.length ? "Aucun enseignement à placer : tous sont déjà planifiés ou sans enseignant" : "Aucun enseignement sur cette période", 400);
        }
        // Combinaison de valeurs invalide (MOT-03) : aucun calcul ne la tiendrait
        await exigerValeursCoherentes({ probleme, periode });
        // Plages interdites (MOT-13), puis contraintes compilées et poids du profil (MOT-13b)
        const { contraintes, compilees, libelles } = await preparerContraintes({ probleme, periode });
        probleme.contraintesDeclarees = compilees;
        probleme.poidsDesRegles = await lirePoidsDuSolveur({ date: dateDesContraintes(periode) });

        if (!dureeSecondes) probleme.dureeSecondes = dureeAutomatique(aPlacer);
        await etape(session, "calcul", { progress: 10, last_message: `Calcul de la semaine type : ${accorder(aPlacer, "séance à placer", "séances à placer")}, ${probleme.dureeSecondes} s au plus` });
        const { id, dureeSecondes: duree } = await lancerCalcul(pourLeSolveur(probleme));
        enCours.get(session.id_generation_session).calcul = id;
        const etat = await attendreSolution(id, {
            dureeSecondes: duree,
            // Avec la meilleure solution courante et la durée maximale, lues par l'écran d'attente (EDT-11)
            surProgression: (e) =>
                majSession(session, {
                    progress: Math.min(70, 10 + Math.round((60 * (e.secondes || 0)) / duree)),
                    last_message: "Calcul de la semaine type",
                    config: { ...(session.config || {}), suivi: { ...solutionEnCours(e, { aPlacer, epinglees: probleme.lecons.length - aPlacer }), secondes: e.secondes ?? 0, duree_max_s: duree } },
                }),
        });

        await etape(session, "placement", { progress: 75, last_message: "Placement des séances sur les semaines du semestre" });
        const filieres = id_filieres.length ? await Filiere.findAll({ where: { id_filiere: id_filieres }, attributes: ["code_filiere"] }) : [];
        const libelle = `Génération automatique ${periode.code} ${periode.annee?.libelle ?? ""}${filieres.length ? ` · ${filieres.map((f) => f.code_filiere).join(", ")}` : ""}`.trim();
        const deploiement = await deployerSemaineType({
            periode,
            placements: etat.lecons,
            index,
            user,
            session,
            libelle,
            // En mémoire seulement : les séances insérées dans la transaction verrouillent la ligne de
            // la session (clé étrangère) ; l'écrire maintenant attendrait la fin de cette transaction
            surAvancement: (part) => {
                enCours.get(session.id_generation_session).progression = { progress: 75 + Math.round(23 * part), last_message: `Placement des séances sur les semaines du semestre (${Math.round(100 * part)} %)` };
            },
        });

        const nonPlaces = deploiement.enseignements.filter((e) => !e.complet);
        const leconsEnConflit = (etat.leconsEnConflit ?? []).filter((l) => index[l]).map((l) => index[l].module);
        const ecartes = creneauxEcartes({ fermes: creneauxFermes, probleme, index, leconsEnConflit: etat.leconsEnConflit, enseignements: deploiement.enseignements });
        const calcul = origineCalcul(etat);
        const rapport = {
            // Ce que lit l'administration (M-3) : des chiffres positifs, puis quoi corriger et où
            resume: resume({ enseignements: deploiement.enseignements, exclus, creees: deploiement.creees }),
            a_corriger: aCorriger({ avertissements, exclus, enseignements: deploiement.enseignements, leconsEnConflit, ecartes, voeuxCourts }),
            ...bilanCalcul({ calcul, etat, index, probleme }),
            // Ancien champ, lu par l'écran actuel en attendant le résumé : les conflits à l'arrivée (toujours 0),
            // et non plus le score interne du solveur, qui affichait « −142 »
            regles_dures_enfreintes: 0,
            // Ancien champ lu par l'écran actuel (détail des contraintes du solveur), gardé tant qu'il le lit
            violations: etat.violations ?? [],
            duree_calcul_s: duree,
            lecons_en_conflit: leconsEnConflit,
            exclus,
            avertissements,
            enseignements: deploiement.enseignements,
            seances_creees: deploiement.creees,
            id_snapshot: deploiement.snapshot.id_snapshot,
            // Pour le diagnostic seulement : le score interne du solveur, à ne pas afficher tel quel
            details_solveur: { score: etat.score, regles_dures: etat.dur ?? null, regles_moyennes: etat.moyen ?? null, violations: etat.violations ?? [] },
            // Bilan de chaque contrainte déclarée : respectée, non respectée N fois (et où), ou sans effet
            contraintes: bilanDesContraintes({ compilees, contraintes, placements: etat.lecons, probleme, libelles }),
        };
        await session.update({
            status: "completed",
            progress: 100,
            last_message: `${accorder(deploiement.creees, "séance créée", "séances créées")}, ${accorder(nonPlaces.length, "enseignement incomplet", "enseignements incomplets")}`,
            score_total: etat.dur ?? null,
            score_detail: { score: etat.score, violations: rapport.violations },
            nb_assignees: deploiement.creees,
            nb_non_placees: nonPlaces.length + exclus.length,
            nb_conflits: 0,
            duration_ms: Date.now() - debut,
            config: {
                ...(session.config || {}), calcul, rapport,
                explications: { ...explications, lignes: [...explications.lignes, ...preuvesCalcul({ etat, probleme, index }), ...deploiement.preuves] },
            },
        });
    } catch (error) {
        // Un refus du contrôle de place garde tous ses manques dans le rapport, pour l'écran
        const refus = error.refus?.map((ligne) => {
            const ancien = { ...ligne };
            delete ancien.reglages;
            delete ancien.libelleCible;
            delete ancien.plages;
            return ancien;
        });
        const rapportRefus = refus ? { [error.code === "VALEURS_INVALIDES" ? "refus_valeurs" : "refus_place"]: refus } : {};
        const config = {
            ...(session.config || {}), ...rapportRefus,
            ...(error instanceof SolveurIndisponible && { code_erreur: error.code }),
            explications: { ...explications, lignes: [...explications.lignes, ...preuvesRefus(error)] },
        };
        await session.update({ status: "failed", progress: 100, last_message: error.message.slice(0, 250), duration_ms: Date.now() - debut, config }).catch(() => {});
    } finally {
        enCours.delete(session.id_generation_session);
        await liberer().catch(() => {});
    }
};

/** Démarre une génération ; renvoie la session tout de suite (suivi par GET /sessions/:id). */
export const lancerGeneration = async ({ id_periode, id_filieres = [], dureeSecondes = null, user }) => {
    if (enCours.size) throw new ErreurMetier("Une génération est déjà en cours : attendez qu'elle se termine", 409);
    const periode = await Periode.findByPk(id_periode);
    if (!periode) throw new ErreurMetier("Période introuvable", 404);
    // EDT-01 : la structure ne change pas entre sa lecture et le déploiement des séances
    const liberer = await prendreVerrouPlanning();
    let session;
    try {
        session = await GenerationSession.create({
            label: `Génération automatique ${periode.code}`,
            date_debut: periode.date_debut,
            date_fin: periode.date_fin,
            status: "running",
            progress: 1,
            last_message: "Génération démarrée",
            config: { moteur: "timefold", id_periode, id_filieres, dureeSecondes },
            id_user_admin: user.id_user,
        });
    } catch (erreur) {
        await liberer();
        throw erreur;
    }
    const travail = { calcul: null, ecole: contexteCourant().sequelize };
    enCours.set(session.id_generation_session, travail);
    travail.promesse = executer(session, { id_periode, id_filieres, dureeSecondes, user }, liberer);
    return session;
};

/** Arrêt anticipé : le solveur garde sa meilleure solution, qui est ensuite déployée. */
export const arreterGeneration = async (idSession) => {
    const travail = travailCourant(idSession);
    if (!travail?.calcul) throw new ErreurMetier("Aucun calcul en cours pour cette génération", 400);
    await arreterCalcul(travail.calcul);
};

/** Avancement tenu en mémoire pendant le déploiement (voir `executer`), ou null. */
export const progressionEnMemoire = (idSession) => travailCourant(idSession)?.progression ?? null;

/** Supervision (lot ME-21) : nombre de générations en cours dans ce processus. */
export const generationsEnCours = () => enCours.size;

/** Pour les tests : attend la fin d'une génération lancée dans ce processus. */
export const attendreGeneration = async (idSession) => travailCourant(idSession)?.promesse;
