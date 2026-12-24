/**
 * Grille du studio (EDT-09) : le verdict d'une séance saisie sur tous les créneaux de la semaine,
 * calculé par tranches de 50 ms au plus, en rendant la main entre deux tranches (guide
 * `break-up-long-tasks` de Modern Web Guidance : une tâche longue retarde la réponse au geste).
 * Le navigateur passe `ceder` (`scheduler.yield()`, sinon `setTimeout`) ; l'appelant met en tête
 * le créneau survolé. Un `signal` annulé (la personne a bougé) arrête le calcul à la tranche suivante.
 */
import { evaluer } from "./conflits.js";

const cederParDefaut = () => new Promise((fin) => setTimeout(fin, 0));
const horlogeParDefaut = () => globalThis.performance.now();

/**
 * @param {object} index jeu indexé (`indexerJeu`)
 * @param {object[]} poses la séance posée sur chaque créneau, dans l'ordre voulu
 * @param {object} [options] budgetMs (50), ceder, signal (AbortSignal), maintenant (horloge en ms),
 *   evaluerPose (par défaut `evaluer`)
 * @returns {Promise<{ resultats: object[], tranches: number[] } | null>} les verdicts dans l'ordre des
 *   poses et la durée de chaque tranche ; null si le calcul a été annulé
 */
export const evaluerGrille = async (
    index,
    poses,
    { budgetMs = 50, ceder = cederParDefaut, signal = null, maintenant = horlogeParDefaut, evaluerPose = evaluer } = {}
) => {
    const resultats = [];
    const tranches = [];
    let i = 0;
    while (i < poses.length) {
        if (signal?.aborted) return null;
        const debut = maintenant();
        let plusLongue = 0;
        // Une pose de plus seulement s'il reste deux fois la plus longue de la tranche : la marge couvre
        // une pose plus lente que les autres (ramasse-miettes, cache froid)
        do {
            const avant = maintenant();
            resultats.push(evaluerPose(index, poses[i]));
            i += 1;
            plusLongue = Math.max(plusLongue, maintenant() - avant);
        } while (i < poses.length && maintenant() - debut + 2 * plusLongue <= budgetMs);
        tranches.push(maintenant() - debut);
        if (i < poses.length) await ceder();
    }
    return signal?.aborted ? null : { resultats, tranches };
};
