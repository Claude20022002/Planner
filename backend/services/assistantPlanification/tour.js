/**
 * Tour de l'assistant de planification (IAG-02, étape 2, questions 7, 10 et 11 de l'avenant) :
 *  - `apercu` : séances choisies (portée, gardes), annuaire, pseudonymisation ; rend le texte exact qui
 *    partirait et son empreinte. Aucun appel au fournisseur, aucun quota consommé.
 *  - `message` : quota, aperçu recalculé et comparé à l'empreinte (409 s'il a changé), envoi **hors de
 *    toute transaction** (rien n'est lu ni écrit pendant l'appel), usage et journal **après** la réponse,
 *    puis propositions sur le jeu complet de la semaine, en mémoire. Rien n'est écrit dans les séances.
 *  - `reporter_seance` (étape 4) : options comparées pour une demande de l'enseignant en attente, sinon des
 *    déplacements du lot (q. 1, réponse A) ; `etat` : ce que le panneau doit savoir, même assistant éteint.
 * Aucun état n'est gardé entre les deux appels : la table des repères vit le temps d'une requête.
 */
import { createHash } from "node:crypto";
import { Op } from "sequelize";
import { UsageIaQuiz } from "../../models/index.js";
import { anneeCourante } from "../annees/annees.js";
import { estConfigure } from "../ia/client.js";
import { contexteDe, journaliser } from "../journalSecurite.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { datesDeLaSemaine } from "../planning/studio/semaine.js";
import { lireAnnuaire } from "./annuaire.js";
import { jeuParLeCache } from "./cache.js";
import { lireSeancesChoisies } from "./contexteSeances.js";
import { envoyerAuFournisseur, preparerEnvoi } from "./envoi.js";
import { lireDate } from "./periode.js";
import { datesProches, optionsDuJour } from "./comparer.js";
import { carteDe, proposerDeplacement, proposerEnseignant, proposerSalle } from "./propositions.js";
import { resoudreReport } from "./resoudre.js";

export const NATURE = "assistant";
const INTENTIONS_DE_SEANCE = ["deplacer_seance", "changer_salle", "changer_enseignant"];

export const assistantActif = () => process.env.ASSISTANT_PLANIFICATION_ACTIF === "oui";
export const quotaParJour = () => Math.max(1, Number(process.env.IA_ASSISTANT_PAR_JOUR) || 20);
export const empreinteDe = (envoi) => createHash("sha256").update(JSON.stringify([envoi.systeme, envoi.utilisateur])).digest("hex");

/** Ce que le panneau doit savoir (q. 10 de l'avenant) : même éteint, sans appel au fournisseur ni quota consommé. */
export const etat = async (user) => ({ actif: assistantActif(), configure: estConfigure(), restant: Math.max(0, quotaParJour() - (await utilisees(user))) });

const utilisees = (user) => UsageIaQuiz.count({ where: { id_user: user.id_user, nature: NATURE, statut: { [Op.ne]: "erreur" },
    createdAt: { [Op.gte]: new Date(Date.now() - 24 * 3600 * 1000) } } });

/** Prépare l'envoi : tout ce qui se lit en base se lit ici, avant l'appel. */
const preparer = async ({ demande, seances: ids = [], semaine }, user) => {
    const jour = aujourdhui();
    const [seances, annee, annuaire] = await Promise.all([lireSeancesChoisies(ids, user, { aujourdhui: jour }), anneeCourante(), lireAnnuaire()]);
    if (!annee) throw new ErreurMetier("Aucune année scolaire en cours : l'assistant ne peut pas situer les dates", 422, "annee_absente");
    const bornes = { debut: annee.date_debut, fin: annee.date_fin };
    const preparation = preparerEnvoi({ demande, annuaire, aujourdhui: jour, annee: bornes, semaine, seances: ids });
    return { preparation, seances, annee: bornes };
};

const reperesDe = (table) => Object.fromEntries([...table].map(([jeton, { type, ids }]) =>
    [jeton, type === "séance" ? { type: "seance", id: ids[0] } : { type, ids: [...ids] }]));
const gardesDe = (seances) => seances.map((s, i) => s.garde && { seance: `SEA-${i + 1}`, garde: s.garde }).filter(Boolean);

const refuserSiBloquee = async (preparation, user, req) => {
    if (!preparation.bloque) return;
    await journaliser(contexteDe(req), { ...preparation.evenement, user });
    throw Object.assign(new ErreurMetier("La demande cite un étudiant : rien n'est envoyé. Retirez son nom ou son identifiant.", 422, "envoi_bloque"),
        { details: { raisons: preparation.raisons } });
};

export const apercu = async (corps, user, req) => {
    const { preparation, seances } = await preparer(corps, user);
    await refuserSiBloquee(preparation, user, req);
    return { apercu: preparation.apercu, empreinte: empreinteDe(preparation.envoi), reperes: reperesDe(preparation.table), gardes: gardesDe(seances) };
};

/**
 * Jeux complets lus une fois par semaine pendant la requête (après l'appel au fournisseur), par le cache
 * du jeu (étape 3) : il ne relit que ce qui a changé depuis le tour précédent.
 */
const lecteurDeJeux = () => {
    const jeux = new Map();
    return (date) => {
        const [lundi] = datesDeLaSemaine(date);
        if (!jeux.has(lundi)) jeux.set(lundi, jeuParLeCache(lundi).then(({ jeu }) => jeu));
        return jeux.get(lundi);
    };
};

/** Le jeu de destination, complété de l'enseignement et du cours de la séance s'il ne les a pas. */
const avecLaSeance = (jeu, source, seance) => {
    const ajouter = (liste, cle, ligne) => (ligne && !liste.some((x) => x[cle] === ligne[cle]) ? [...liste, ligne] : liste);
    return {
        ...jeu,
        enseignements: ajouter(jeu.enseignements, "id_enseignement", source.enseignements.find((e) => e.id_enseignement === seance.id_enseignement)),
        cours: ajouter(jeu.cours, "id_cours", source.cours.find((c) => c.id_cours === seance.id_cours)),
    };
};

/** Une intention de séance : ses propositions, ou une question, ou la raison d'une garde. */
const traiterSeance = async (intention, { table, seances, annee, lireJeu }) => {
    const pour = `${intention.type}:${intention.seance}`;
    const rang = Number(intention.seance.slice(4)) - 1;
    const choisie = seances[rang];
    if (choisie.garde) return { ecartees: [{ pour, raisons: [{ code: choisie.garde, nombre: 1 }] }] };
    const source = await lireJeu(choisie.date_seance);
    const seance = source.seances.find((s) => s.id_affectation === choisie.id_affectation);
    if (!seance) return { ecartees: [{ pour, raisons: [{ code: "statut", nombre: 1 }] }] };
    if (intention.type === "changer_salle") return proposerSalle({ jeu: source, seance, pour });
    if (intention.type === "changer_enseignant") {
        const ids = intention.enseignant ? table.get(intention.enseignant).ids : [];
        if (ids.length !== 1) return { questions: [{ pour, code: ids.length ? "enseignant_ambigu" : "enseignant_absent" }] };
        return proposerEnseignant({ jeu: source, seance, idUser: ids[0], pour });
    }
    const date = lireDate(intention.date, { annee });
    if (date.question) return { questions: [{ pour, code: date.question }] };
    const jeu = avecLaSeance(await lireJeu(date.date), source, seance);
    const regime = jeu.groupes.find((g) => g.id_groupe === seance.id_groupe)?.regime ?? "initiale";
    return proposerDeplacement({ jeu, seance, date: date.date, periode: intention.periode, regime, pour });
};

const sansVoulu = ({ voulu, ...option }) => option;
const enCarte = (seance, pour) => (o) => ({ ...carteDe(seance, o.voulu, { ...o, pour }), rapport: "deplacement_sans_report",
    recommandee: o.recommandee, ...(o.raison && { raison: o.raison }), criteres: o.criteres });

/** `reporter_seance` : un report sur la demande en attente, ou des déplacements du lot ; jamais de dérangement. */
const traiterReport = async (intention, { seances, annee, lireJeu }) => {
    const pour = `${intention.type}:${intention.seance}`;
    const choisie = seances[Number(intention.seance.slice(4)) - 1];
    const r = resoudreReport(intention, choisie, { aujourdhui: aujourdhui(), annee });
    if (r.garde) return { ecartees: [{ pour, raisons: [{ code: r.garde, nombre: 1 }] }] };
    if (r.question) return { questions: [{ pour, code: r.question }] };
    const source = await lireJeu(choisie.date_seance);
    const seance = source.seances.find((s) => s.id_affectation === choisie.id_affectation);
    if (!seance) return { ecartees: [{ pour, raisons: [{ code: "statut", nombre: 1 }] }] };
    const regime = source.groupes.find((g) => g.id_groupe === seance.id_groupe)?.regime ?? "initiale";
    const jeuDu = async (date) => [date, avecLaSeance(await lireJeu(date), source, seance)];
    const jour = optionsDuJour({ jeu: (await jeuDu(r.date))[1], seance, date: r.date, regime });
    const jeux = jour.options.length ? null : new Map(await Promise.all(r.fenetre.map(jeuDu)));
    const proches = jeux ? datesProches({ jeuDe: (d) => jeux.get(d), seance, date: r.date, fenetre: r.fenetre, regime }) : [];
    if (r.mode === "deplacement") {
        return { propositions: (jour.options.length ? jour.options : proches).map(enCarte(seance, pour)),
            ecartees: jour.ecartees.length ? [{ pour, raisons: jour.ecartees }] : [] };
    }
    return { reports: [{ pour, seance: seance.id_affectation, demande: r.demande.id, date_demandee: r.date,
        options: jour.options.map(sansVoulu), ecartees: jour.ecartees, dates_proches: proches.map(sansVoulu) }] };
};

const repondre = async (intentions, contexte) => {
    const reponse = { intentions, propositions: [], reports: [], ecartees: [], questions: [], non_pris_en_charge: [] };
    for (const intention of intentions) {
        if (intention.type === "question") reponse.questions.push({ code: "question_du_modele", texte: intention.texte });
        else if (intention.type !== "reporter_seance" && !INTENTIONS_DE_SEANCE.includes(intention.type)) {
            reponse.non_pris_en_charge.push({ type: intention.type });
        } else {
            const r = await (intention.type === "reporter_seance" ? traiterReport : traiterSeance)(intention, contexte);
            for (const cle of ["propositions", "reports", "ecartees", "questions"]) reponse[cle].push(...(r[cle] ?? []));
        }
    }
    return reponse;
};

export const message = async ({ empreinte, ...corps }, user, req) => {
    if (!estConfigure()) throw new ErreurMetier("Aucun fournisseur d'IA n'est configuré sur ce serveur", 503, "ia_non_configuree");
    if ((await utilisees(user)) >= quotaParJour()) {
        throw new ErreurMetier(`Limite de ${quotaParJour()} demandes à l'assistant par 24 heures atteinte : réessayez plus tard`, 429, "quota_atteint");
    }
    const { preparation, seances, annee } = await preparer(corps, user);
    await refuserSiBloquee(preparation, user, req);
    if (empreinteDe(preparation.envoi) !== empreinte) {
        throw new ErreurMetier("Ce qui partirait a changé depuis l'aperçu : relisez-le avant d'envoyer", 409, "apercu_change");
    }
    const debut = Date.now();
    let resultat;
    try {
        resultat = await envoyerAuFournisseur(preparation);
    } catch (erreur) {
        const echec = { statut: "erreur", erreur: String(erreur.message).slice(0, 500), duree_ms: Date.now() - debut };
        await UsageIaQuiz.create({ id_user: user.id_user, nature: NATURE, ...echec });
        throw erreur;
    }
    const { jetons, modele } = resultat.usage;
    await UsageIaQuiz.create({ id_user: user.id_user, nature: NATURE, statut: "pret", modele, jetons_entree: jetons?.entree ?? 0,
        jetons_sortie: jetons?.sortie ?? 0, duree_ms: Date.now() - debut });
    await journaliser(contexteDe(req), { ...resultat.evenement, user });
    const reponse = await repondre(resultat.intentions, { table: preparation.table, seances, annee, lireJeu: lecteurDeJeux() });
    return { ...reponse, reperes: reperesDe(preparation.table) };
};
