/**
 * Référentiel du jeu complet de la semaine (EDT-09 E2) : salles, groupes, enseignements, cours,
 * enseignants et leurs déclarations, plages, événements, marges et trajets, indexés une fois par
 * jeu. Rend les mêmes lectures que le serveur (`ligneesDe`, `disponibiliteEnseignant`,
 * `minutesTrajet`, charge de la semaine), sur des données déjà lues. Module pur.
 *
 * Champs du jeu lus ici (en plus de ceux de `jeu.js`) : salles, cours, enseignants
 * [{ id_user, statut, plafond }], declarations [{ id_user, id_creneau, date_debut, date_fin,
 * disponible, preference }], plages { date: [contrainte] }, evenements [{ …, date_debut, date_fin }],
 * marges { date: marge }, trajets { paires: { "a|b": minutes, a < b }, defaut }.
 */
import { duree } from "./jeu.js";

const parCle = (liste, cle) => new Map((liste ?? []).map((x) => [x[cle], x]));
const grouperPar = (liste, cle) => {
    const index = new Map();
    for (const x of liste ?? []) index.set(x[cle], [...(index.get(x[cle]) ?? []), x]);
    return index;
};

/** Ancêtres d'un groupe dans sa famille, du parent à la racine (comme `ancetres` du serveur). */
const ancetres = (groupe, parId) => {
    const resultat = [];
    const vus = new Set([groupe.id_groupe]);
    let courant = parId.get(groupe.id_groupe_parent);
    while (courant && !vus.has(courant.id_groupe)) {
        resultat.push(courant);
        vus.add(courant.id_groupe);
        courant = parId.get(courant.id_groupe_parent);
    }
    return resultat;
};

/** Descendants d'un groupe dans sa famille (comme `descendants` du serveur). */
const descendants = (groupe, famille) => {
    const resultat = [];
    const aVisiter = [groupe.id_groupe];
    const vus = new Set(aVisiter);
    while (aVisiter.length) {
        const parent = aVisiter.shift();
        for (const enfant of famille) {
            if (enfant.id_groupe_parent !== parent || vus.has(enfant.id_groupe)) continue;
            resultat.push(enfant);
            vus.add(enfant.id_groupe);
            aVisiter.push(enfant.id_groupe);
        }
    }
    return resultat;
};

const construire = (jeu) => {
    const groupes = parCle(jeu.groupes, "id_groupe");
    const familles = grouperPar(jeu.groupes, "id_filiere");
    const declarations = grouperPar(jeu.declarations, "id_user");
    const enseignants = parCle(jeu.enseignants, "id_user");
    const memoLignees = new Map();

    /** Chaque feuille sous le groupe, avec ses ancêtres (comme `ligneesDe` du serveur). */
    const lignees = (idGroupe) => {
        if (memoLignees.has(idGroupe)) return memoLignees.get(idGroupe);
        const groupe = groupes.get(idGroupe);
        let resultat = [];
        if (groupe) {
            const famille = familles.get(groupe.id_filiere) ?? [];
            const parId = parCle(famille, "id_groupe");
            const parents = new Set(famille.map((g) => g.id_groupe_parent).filter(Boolean));
            const feuilles = descendants(groupe, famille).filter((g) => !parents.has(g.id_groupe));
            resultat = (feuilles.length ? feuilles : [groupe]).map((f) => ({
                feuille: f.id_groupe,
                lignee: [f, ...ancetres(f, parId)].map((g) => g.id_groupe),
            }));
        }
        memoLignees.set(idGroupe, resultat);
        return resultat;
    };

    /**
     * Disponibilité d'un enseignant sur un créneau à une date (comme `disponibiliteEnseignant`) :
     * un permanent l'est partout sauf indisponibilité déclarée, un vacataire là où il s'est déclaré.
     */
    const disponibilite = (idUser, date, idCreneau) => {
        const fiche = enseignants.get(idUser);
        if (!fiche) return { disponible: false };
        const lues = (declarations.get(idUser) ?? []).filter((d) => d.id_creneau === idCreneau && d.date_debut <= date && d.date_fin >= date);
        const preference = lues.find((d) => d.preference !== "neutre")?.preference || "neutre";
        if (lues.some((d) => d.disponible === false)) return { disponible: false, preference };
        if (fiche.statut === "vacataire" && !lues.some((d) => d.disponible === true)) return { disponible: false, preference };
        return { disponible: true, preference };
    };

    /** Minutes déjà posées pour l'enseignant (titulaire) dans la semaine du jeu, la séance `soi` exclue. */
    const minutesSemaine = (idUser, soi) =>
        (jeu.seances ?? []).filter((s) => s.id_user_enseignant === idUser && s.id_affectation !== soi).reduce((t, s) => t + duree(s), 0);

    /** Minutes de trajet entre deux campus : 0 sur le même campus, sinon la paire lue ou la valeur par défaut. */
    const trajet = (depart, arrivee) => {
        if (Number(depart) === Number(arrivee)) return 0;
        const [a, b] = [Number(depart), Number(arrivee)].sort((x, y) => x - y);
        return jeu.trajets?.paires?.[`${a}|${b}`] ?? jeu.trajets?.defaut;
    };

    return {
        salles: parCle(jeu.salles, "id_salle"),
        creneaux: parCle(jeu.creneaux, "id_creneau"),
        groupes,
        enseignements: parCle(jeu.enseignements, "id_enseignement"),
        cours: parCle(jeu.cours, "id_cours"),
        enseignants,
        lignees,
        disponibilite,
        minutesSemaine,
        trajet,
        plagesDu: (date) => jeu.plages?.[date] ?? [],
        margeDu: (date) => jeu.marges?.[date] ?? { active: false },
        evenementsDu: (date) => (jeu.evenements ?? []).filter((e) => e.date_debut <= date && e.date_fin >= date),
    };
};

const memo = new WeakMap();

/** Référentiel d'un jeu indexé (`indexerJeu`), construit une fois par index. */
export const referentielDe = (index) => {
    if (!memo.has(index)) memo.set(index, construire(index.jeu));
    return memo.get(index);
};
