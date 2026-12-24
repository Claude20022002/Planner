/**
 * Jeu complet de la semaine (EDT-09 E2, avenant du 23 déc.) : le jeu de D1 (`semaine.js`), qui
 * suffit aux conflits, complété de ce que lisent toutes les autres règles. Le navigateur l'évalue
 * avec `evaluerPose` (`shared/planning/verdict/contexte.js`), comme `validerAffectation` le fait
 * en base. Identifiants, heures et nombres seulement : aucun nom, aucune coordonnée, aucun texte libre.
 */
import { Cours, CoursComposante, Enseignement, Filiere, Groupe } from "../../../models/index.js";
import { INCLUDE_EQUIPE } from "../seancesEnCache.js";
import { datesDeLaSemaine, jeuDeLaSemaine } from "./semaine.js";
import { lirePersonnesDeLaSemaine } from "./semainePersonnes.js";
import { lireReglesDeLaSemaine } from "./semaineRegles.js";

const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);

/**
 * Partie pure : complète le jeu de D1 avec les lignes lues.
 * @param {object} jeu le jeu de `jeuDeLaSemaine`
 * @param {object} lu groupes (avec `filiere`), enseignements (avec `composante` et `services`), cours,
 *   regles (`lireReglesDeLaSemaine`), personnes (`lirePersonnesDeLaSemaine`)
 */
export const completerJeu = (jeu, { groupes, enseignements, cours, regles, personnes }) => {
    const groupeLu = new Map(groupes.map((g) => [g.id_groupe, g]));
    const enseignementLu = new Map(enseignements.map((e) => [e.id_enseignement, e]));
    return {
        ...jeu,
        groupes: jeu.groupes.map((g) => {
            const lu = groupeLu.get(g.id_groupe);
            return { ...g, effectif: lu?.effectif ?? 0, niveau: lu?.niveau ?? null, annee: lu?.annee ?? null, regime: lu?.filiere?.regime ?? "initiale" };
        }),
        enseignements: jeu.enseignements.map((e) => {
            const lu = enseignementLu.get(e.id_enseignement);
            const c = lu?.composante;
            const composante = c && {
                type: c.type,
                type_salle_requis: c.type_salle_requis ?? null,
                equipements_requis: c.equipements_requis ?? [],
                modalite: c.modalite,
            };
            return {
                ...e,
                composante: composante || null,
                equipe: (lu?.services ?? []).map((s) => s.id_user),
            };
        }),
        cours: cours.map((c) => ({ id_cours: c.id_cours, id_filiere: c.id_filiere })),
        ...regles,
        ...personnes,
    };
};

/** Lit la semaine d'une date et rend son jeu complet. */
export const jeuCompletDeLaSemaine = async (date, { transaction } = {}) => {
    const jeu = await jeuDeLaSemaine(date, { transaction });
    const dates = datesDeLaSemaine(date);
    const idsEnseignements = jeu.enseignements.map((e) => e.id_enseignement);
    const [groupes, enseignements, regles, personnes] = await Promise.all([
        Groupe.findAll({
            attributes: ["id_groupe", "effectif", "niveau", "annee"],
            include: [{ model: Filiere, as: "filiere", attributes: ["regime"] }],
            transaction,
        }),
        idsEnseignements.length
            ? Enseignement.findAll({
                  where: { id_enseignement: idsEnseignements },
                  attributes: ["id_enseignement"],
                  include: [
                      { model: CoursComposante, as: "composante", attributes: ["id_cours", "type", "type_salle_requis", "equipements_requis", "modalite"] },
                      INCLUDE_EQUIPE,
                  ],
                  transaction,
              })
            : [],
        lireReglesDeLaSemaine(dates, { transaction }),
        lirePersonnesDeLaSemaine(dates, { transaction }),
    ]);
    const lus = enseignements.map(plat);
    const idsCours = [...new Set([...jeu.seances.map((s) => s.id_cours), ...lus.map((e) => e.composante?.id_cours)].filter(Boolean))];
    const cours = idsCours.length ? await Cours.findAll({ where: { id_cours: idsCours }, attributes: ["id_cours", "id_filiere"], transaction }) : [];
    return completerJeu(jeu, { groupes: groupes.map(plat), enseignements: lus, cours: cours.map(plat), regles, personnes });
};
