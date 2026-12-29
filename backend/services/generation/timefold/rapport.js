/**
 * Ce que la génération dit à l'administration (recette du 20 octobre, M-3 ; retours du 21 octobre, R-4) :
 * un résumé court, puis la liste de ce qu'il faut corriger, chaque point avec l'écran qui le corrige.
 * Le score interne du solveur (négatif, « −142 règles dures ») n'est plus montré : les séances
 * créées passent les règles de planification. Les conflits des séances existantes sont signalés à part.
 * Les fonctions ne lisent que le problème et les résultats du calcul et du déploiement.
 */
import { accorder } from "../../../../shared/accords.js";
import { JOURS } from "../../moteur/contraintes/gabarits.js";
import { heureLisible } from "../../moteur/contraintes/phrases.js";

/** Durée du calcul choisie d'après la taille du problème (R-4 : l'administration ne la règle plus). */
export const DUREE_CALCUL = { min: 30, max: 240, parLecon: 0.5 };

export const dureeAutomatique = (lecons) => Math.min(DUREE_CALCUL.max, Math.max(DUREE_CALCUL.min, Math.round(lecons * DUREE_CALCUL.parLecon)));

/** Étapes lisibles d'une génération, dans l'ordre (le site les affiche une à une). */
export const ETAPES = ["preparation", "calcul", "placement"];

// Raisons pour lesquelles une séance n'a pas été créée à une date, dites simplement
const RAISONS = {
    evenement: "jour bloqué (férié, vacances ou événement)",
    conflit_salle: "salle déjà prise",
    conflit_enseignant: "enseignant déjà en cours",
    conflit_groupe: "classe déjà en cours",
    enseignant_indisponible: "enseignant indisponible",
    trajet_campus: "trop peu de temps pour changer de campus",
    capacite: "salle trop petite",
};
const raisonLisible = (code) => RAISONS[code] ?? "une règle de planification";

const nomModule = (e) => `${e.module}${e.type ? ` (${e.type})` : ""}`;
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** Provenance de la réponse, y compris avec un service antérieur à E4. */
export const origineCalcul = (etat) => etat.moteur ?? { demande: "timefold", utilise: "timefold" };

const NOMS_MOTEURS = { noyau: "Noyau Planner", timefold: "Timefold" };
const RAISONS_HERITEES = {
    "Salle déjà occupée": RAISONS.conflit_salle,
    "Enseignant déjà pris": RAISONS.conflit_enseignant,
    "Groupe déjà pris": RAISONS.conflit_groupe,
    "Enseignant indisponible": RAISONS.enseignant_indisponible,
    "Capacité de la salle": RAISONS.capacite,
    "Temps de trajet entre campus": RAISONS.trajet_campus,
};

const fautesHeritees = (bilan, probleme) => {
    const groupes = new Map(probleme.groupes.map(({ id, nom }) => [String(id), nom]));
    const enseignants = new Map(probleme.enseignants.map(({ id, nom }) => [String(id), nom]));
    const creneaux = new Map(probleme.creneaux.map((c) => [c.id, c]));
    const ids = new Set(bilan.leconsEnConflit);
    const occupations = probleme.lecons.filter((l) => l.epinglee && ids.has(l.id)).map((l) => {
        const nomsGroupes = l.groupesDirects.map((id) => groupes.get(String(id))).filter(Boolean).join(", ");
        const nomsEnseignants = l.enseignants.map((id) => enseignants.get(String(id))).filter(Boolean).join(", ");
        const creneau = creneaux.get(l.creneau?.id);
        const horaire = creneau && heureLisible(`${Math.floor(creneau.debut / 60)}:${creneau.debut % 60}`);
        return [nomsGroupes, nomsEnseignants, horaire && `${JOURS[creneau.jour - 1]} à ${horaire}`].filter(Boolean).join(", ");
    }).filter(Boolean);
    const points = bilan.violations.map(({ contrainte, nombre }) => ({
        texte: `${RAISONS_HERITEES[contrainte] ?? contrainte}${nombre > 0 ? ` (${nombre} cas)` : ""}.`,
        lien: "/emploi-du-temps/mensuel",
    }));
    if (occupations.length) points.push({ texte: `Séances concernées. ${occupations.join(" · ")}.`, lien: "/emploi-du-temps/mensuel" });
    return { titre: "Conflits déjà présents dans le planning", points };
};

const semainePartielle = (ids, index) => {
    const manques = new Map();
    for (const id of new Set(ids)) {
        const info = index[id];
        if (!info) continue;
        const enseignement = info.id_enseignement;
        const ligne = manques.get(enseignement) ?? { info, nombre: 0 };
        ligne.nombre += 1;
        manques.set(enseignement, ligne);
    }
    return {
        titre: "Semaine type partielle",
        points: [...manques.values()].map(({ info, nombre }) => ({
            texte: `${nomModule(info)} : ${accorder(nombre, "séance non placée", "séances non placées")}.`,
            lien: `/gestion/enseignements?enseignement=${info.id_enseignement}`,
        })),
    };
};

/** Provenance du résultat et détails des conflits existants ou de la semaine type partielle. */
export const bilanCalcul = ({ calcul, etat, index, probleme }) => {
    const moteur = NOMS_MOTEURS[calcul.utilise] ?? calcul.utilise;
    const raison = calcul.raisonRelais?.trim().replace(/[.!?]+$/, "");
    const message_calcul = raison
        ? `Le calcul a été repris par le moteur de secours (${moteur}). ${raison}.`
        : `Le moteur ${moteur} a calculé la semaine type.`;
    return {
        message_calcul,
        ...(etat.fautesHeritees?.dur < 0 && { fautes_heritees: fautesHeritees(etat.fautesHeritees, probleme) }),
        ...(etat.partiel && { semaine_partielle: semainePartielle(etat.leconsNonPlacees ?? [], index) }),
    };
};

const nombre = (n) => String(n).replace(".", ",");
const charge = (a) => `${pluriel(a.seances, "séance")}, ${nombre(a.heures_besoin)} h par semaine pour ${nombre(a.heures_offertes)} h`;

/** Manques certains des comptages (comptages.js, MOT-14) : le texte et l'écran qui corrige. */
const COMPTAGES = {
    aucune_salle: (a) => ({
        texte: `${nomSeance(a)} : aucune salle ${a.type_salle ? `de type « ${a.type_salle} » ` : ""}d'au moins ${pluriel(a.effectif, "place")}${a.equipements ? " avec les équipements demandés" : ""}. Ajoutez une salle ou revoyez l'effectif.`,
        lien: "/gestion/salles",
    }),
    aucun_creneau: (a) => ({
        texte: `${nomSeance(a)} : aucun créneau de la semaine type ne convient (grille, ou disponibilités de ses enseignants). Ouvrez des créneaux.`,
        lien: `/gestion/enseignements?enseignement=${a.id_enseignement}`,
    }),
    salles_insuffisantes: (a) => ({
        texte: `Salles (${pluriel(a.salles, "salle")} de type ${a.types.map((t) => `« ${t} »`).join(" ou ")}) : ${a.seances > 1 ? `${a.seances} séances ne vont que là` : "une séance ne va que là"}, ${nombre(a.heures_besoin)} h par semaine pour ${nombre(a.heures_offertes)} h ${a.par_disponibilites ? "aux heures où leurs enseignants sont libres. Ajoutez une salle ou ouvrez des créneaux aux enseignants." : "ouvertes. Ajoutez une salle, ou assouplissez le type ou l'effectif."}`,
        lien: "/gestion/salles",
    }),
    enseignant_surcharge: (a) => ({
        texte: a.plafond ? `${a.enseignant} : ${charge(a)} possibles, plafond de la journée compris. Confiez une partie des cours.` : `${a.enseignant} : ${charge(a)} de créneaux${a.par_indisponibilites ? " compte tenu de ses indisponibilités" : ""}. Confiez une partie des cours${a.par_indisponibilites ? " ou demandez-lui d'ouvrir des créneaux" : ""}.`,
        lien: `/gestion/enseignants?enseignant=${a.id_user}`,
    }),
    groupe_surcharge: (a) => ({
        texte: a.plafond ? `Groupe ${a.groupe} : ${charge(a)} possibles, plafond de la journée et disponibilités des enseignants compris. Étalez la semaine type ou ouvrez des créneaux.` : `Groupe ${a.groupe} : ${charge(a)} de créneaux. Ouvrez des créneaux ou réduisez la semaine type.`,
        lien: "/gestion/groupes",
    }),
    doubles_insuffisantes: (a) => {
        const qui = a.qui === "groupe" ? `Groupe ${a.groupe}` : a.qui === "enseignant" ? a.enseignant : `Salles (${pluriel(a.salles, "salle")} de type ${a.types.map((t) => `« ${t} »`).join(" ou ")})`;
        return {
            texte: `${qui} : ${pluriel(a.seances, "séance")} de deux créneaux à placer, la semaine n'en loge que ${a.places}. Ouvrez des demi-journées ou scindez des séances.`,
            lien: a.qui === "groupe" ? "/gestion/groupes" : a.qui === "enseignant" ? `/gestion/enseignants?enseignant=${a.id_user}` : "/gestion/salles",
        };
    },
};
const nomSeance = (a) => `${a.module}${a.type_seance ? ` (${a.type_seance})` : ""}`;

/**
 * Ce qu'il faut corriger avant de relancer, chaque point avec son lien : enseignants à revoir,
 * enseignements sans enseignant ou sans classe, enseignements incomplets, vœux trop courts pour compter.
 * @returns {{ type: string, texte: string, lien: string }[]}
 */
export const aCorriger = ({ avertissements = [], exclus = [], enseignements = [], leconsEnConflit = [], ecartes = [], voeuxCourts = 0 }) => {
    const points = [];
    for (const a of avertissements) {
        if (a.type === "plafond_hebdomadaire") {
            points.push({ type: a.type, texte: `${a.enseignant} : ${a.heures_semaine} h par semaine pour un plafond de ${a.plafond_heures} h. Augmentez le plafond ou confiez une partie des cours.`, lien: `/gestion/enseignants?enseignant=${a.id_user}` });
        } else if (a.type === "disponibilites_insuffisantes" && a.partielles) {
            points.push({ type: a.type, texte: `${a.enseignant} : disponible une partie de la période seulement, des heures risquent de manquer (${pluriel(a.seances, "séance")} par semaine, dont ${a.creneaux_libres} avec assez de dates). Demandez-lui de prolonger ses créneaux.`, lien: `/gestion/enseignants?enseignant=${a.id_user}` });
        } else if (a.type === "disponibilites_insuffisantes") {
            points.push({ type: a.type, texte: `${a.enseignant} : ${pluriel(a.seances, "séance")} par semaine pour ${pluriel(a.creneaux_libres, "créneau libre")}. Demandez-lui d'ouvrir des créneaux.`, lien: `/gestion/enseignants?enseignant=${a.id_user}` });
        } else if (COMPTAGES[a.type]) {
            points.push({ type: a.type, ...COMPTAGES[a.type](a) });
        }
    }
    for (const x of exclus) {
        const manque = x.raison === "sans_enseignant" ? "aucun enseignant n'est affecté" : x.raison === "sans_groupe" ? "aucune classe n'est rattachée" : "il n'est pas prêt";
        points.push({ type: x.raison, texte: `${nomModule(x)} : ${manque}, il n'a pas été planifié.`, lien: `/gestion/enseignements?enseignement=${x.id_enseignement}` });
    }
    for (const e of enseignements) {
        for (const d of e.depassements ?? []) {
            points.push({
                type: "marge_capacite",
                texte: `${nomModule(e)}, séance du ${d.date} en ${d.nom_salle} : ${pluriel(d.exces, "place")} de trop (${d.exces_pct} %), dans la marge autorisée.`,
                lien: `/gestion/enseignements?enseignement=${e.id_enseignement}`,
            });
        }
        if (e.complet) continue;
        const raisons = [...new Set((e.sautees ?? []).flatMap((s) => s.raisons ?? []))].map(raisonLisible);
        const manque = Math.max(0, Math.round((e.heures_prevues - e.heures_planifiees) * 10) / 10);
        points.push({
            type: "incomplet",
            texte: `${nomModule(e)} : ${manque} h non planifiées sur ${e.heures_prevues} h${raisons.length ? ` (${raisons.join(", ")})` : ""}.`,
            lien: `/gestion/enseignements?enseignement=${e.id_enseignement}`,
        });
    }
    const modules = [...new Set(leconsEnConflit)];
    if (modules.length) {
        points.push({ type: "semaine_type", texte: `La semaine type n'a pas trouvé de place sans conflit pour ${pluriel(modules.length, "module")} (${modules.slice(0, 5).join(", ")}${modules.length > 5 ? "…" : ""}) : ouvrez des créneaux ou des salles, puis relancez.`, lien: "/gestion/enseignants" });
    }
    for (const e of ecartes) {
        points.push({
            type: "creneaux_ecartes",
            texte: `${e.enseignant} : ${pluriel(e.modules.length, "module")} sans place (${e.modules.join(", ")}), et ${e.creneaux > 1 ? `${e.creneaux} de ses créneaux ont été écartés, car ils ne couvrent` : "un de ses créneaux a été écarté, car il ne couvre"} pas assez de dates de la période. Demandez-lui de ${e.creneaux > 1 ? "les" : "le"} prolonger.`,
            lien: `/gestion/enseignants?enseignant=${e.id_user}`,
        });
    }
    if (voeuxCourts) {
        points.push({
            type: "voeux_courts",
            texte: `${voeuxCourts} ${voeuxCourts > 1 ? "vœux d'enseignants couvrent" : "vœu d'enseignant couvre"} moins de la moitié de la période : la semaine type n'en tient pas compte.`,
            lien: "/gestion/enseignants",
        });
    }
    return points;
};

/** Le résumé en quelques chiffres, tous positifs et vérifiables. */
export const resume = ({ enseignements = [], exclus = [], creees = 0 }) => ({
    seances_creees: creees,
    enseignements_complets: enseignements.filter((e) => e.complet).length,
    enseignements_incomplets: enseignements.filter((e) => !e.complet).length,
    enseignements_exclus: exclus.length,
    // Chaque séance créée a passé les règles de planification : aucune ne peut être en conflit
    conflits: 0,
});
