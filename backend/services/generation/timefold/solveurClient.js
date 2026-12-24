// Appelle le solveur interne avec SOLVER_URL et SOLVER_TOKEN.
import { annulerReponse, identifiantValide, lancementValide, lireReponseSolveur, reponseInvalide, serialiserProbleme, SolveurIndisponible, verifierArret, verifierEtat } from "./budgetSolveur.js";
export { SolveurIndisponible };

const base = () => (process.env.SOLVER_URL || "http://localhost:8080").replace(/\/$/, "");
const DELAI_MS = 15_000;

const appeler = async (chemin, options = {}) => {
    let reponse;
    try {
        reponse = await fetch(`${base()}${chemin}`, {
            ...options,
            redirect: "error",
            signal: AbortSignal.timeout(DELAI_MS),
            headers: { "Content-Type": "application/json", "X-Solver-Token": process.env.SOLVER_TOKEN || "", ...(options.headers || {}) },
        });
    } catch (error) {
        console.error(`[solveur] Transport indisponible : ${error.cause?.code || error.name}`);
        throw new SolveurIndisponible("Service de génération injoignable : vérifiez qu'il est démarré");
    }
    if (!reponse.ok) {
        annulerReponse(reponse);
        console.error(`[solveur] HTTP ${reponse.status}`);
        const message =
            reponse.status === 401 || reponse.status === 503
                ? "Service de génération mal configuré (jeton SOLVER_TOKEN)"
                : reponse.status === 429
                  ? "Service de génération occupé : réessayez dans quelques minutes"
                  : `Service de génération : erreur ${reponse.status}`;
        throw new SolveurIndisponible(message);
    }
    return lireReponseSolveur(reponse);
};

/** Lance un calcul ; renvoie { id, dureeSecondes }. */
export const lancerCalcul = async (probleme) => {
    const corps = await appeler("/timetables", { method: "POST", body: serialiserProbleme(probleme) });
    if (lancementValide(corps)) return corps;
    if (identifiantValide(corps?.id)) await arreterCalcul(corps.id).catch(() => {});
    throw reponseInvalide();
};

/** État du calcul : statut (SOLVING_ACTIVE, NOT_SOLVING, ECHEC…), score, leçons placées, violations. */
export const etatCalcul = async (id) => verifierEtat(await appeler(`/timetables/${encodeURIComponent(id)}`), id);
/** Demande l'arrêt du calcul en conservant sa meilleure solution. */
export const arreterCalcul = async (id) => verifierArret(await appeler(`/timetables/${encodeURIComponent(id)}`, { method: "DELETE" }), id);

/** Supervision (lot ME-21) : le service répond-il sur /health (public, sans jeton) ? Délai court. */
export const solveurJoignable = async () => {
    try {
        const reponse = await fetch(`${base()}/health`, { redirect: "error", signal: AbortSignal.timeout(3000) });
        annulerReponse(reponse);
        return reponse.ok;
    } catch {
        return false;
    }
};

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Attend la fin du calcul en interrogeant le service ; `surProgression` reçoit l'état courant.
 * Le service s'arrête de lui-même (durée maximale, ou plus de progrès) ; au-delà d'une marge,
 * on lui demande d'arrêter et on garde la meilleure solution connue.
 */
export const attendreSolution = async (id, { dureeSecondes = 60, intervalleMs = 2000, surProgression } = {}) => {
    const limite = Date.now() + (dureeSecondes + 30) * 1000;
    for (;;) {
        const etat = await etatCalcul(id);
        if (surProgression) await surProgression(etat);
        if (etat.statut === "ECHEC") throw new SolveurIndisponible("Le calcul a échoué.", "SOLVEUR_CALCUL_ECHOUE");
        if (etat.statut === "NOT_SOLVING" && etat.score) return etat;
        if (Date.now() > limite) {
            await arreterCalcul(id).catch(() => {});
            await attendre(intervalleMs);
            const dernierEtat = await etatCalcul(id);
            if (dernierEtat.statut !== "ECHEC" && dernierEtat.score) return dernierEtat;
            throw reponseInvalide();
        }
        await attendre(intervalleMs);
    }
};
