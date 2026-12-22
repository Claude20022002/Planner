/**
 * Jeu de données d'une semaine (EDT-09) : ce que le verdict lit, indexé une fois pour des milliers
 * de verdicts. Module pur, sans accès à la base : le serveur construit le jeu (`studio/semaine.js`),
 * le navigateur et le serveur l'évaluent avec le même code.
 *
 * Forme du jeu (toutes les heures sont celles du jour, horaires du Ramadan déjà appliqués) :
 *   creneaux      [{ id_creneau, jour_semaine, heure_debut, heure_fin, regime }]
 *   horaires      { "<id_creneau>|<date>": { heure_debut, heure_fin } }   facultatif, variante d'un jour
 *   groupes       [{ id_groupe, id_groupe_parent, id_filiere }]
 *   enseignements [{ id_enseignement, groupes: [id_groupe], co_enseignants: [id_user] }]
 *   seances       [{ id_affectation, date_seance, statut, heure_debut, heure_fin, id_salle, id_groupe,
 *                    id_user_enseignant, id_enseignement }]
 *   occupations   [{ source, id, date, heure_debut, heure_fin, salles: [id], personnes: [id], groupes: [id] }]
 */

/** Statuts des séances qui occupent leur créneau (mêmes que `STATUTS_ACTIFS` du serveur). */
export const STATUTS_ACTIFS = ["planifie", "confirme", "reporte", "realise"];

export const minutes = (heure) => {
    const [h, m] = String(heure).split(":").map(Number);
    return h * 60 + (m || 0);
};
export const seChevauchent = (a, b) => minutes(a.heure_debut) < minutes(b.heure_fin) && minutes(b.heure_debut) < minutes(a.heure_fin);
export const duree = (plage) => minutes(plage.heure_fin) - minutes(plage.heure_debut);

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
/** Jour de la semaine d'une date « AAAA-MM-JJ » (« lundi »). */
export const jourDe = (date) => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay()];

const parCle = (liste, cle) => new Map((liste ?? []).map((x) => [x[cle], x]));
const grouperPar = (liste, cle) => {
    const index = new Map();
    for (const x of liste) {
        if (!index.has(x[cle])) index.set(x[cle], []);
        index.get(x[cle]).push(x);
    }
    return index;
};

/** Le groupe, ses ancêtres (du parent à la promotion) puis ses descendants, dans sa filière. */
const calculerLies = (groupe, parId, enfants) => {
    const lies = [groupe.id_groupe];
    const vus = new Set(lies);
    let courant = parId.get(groupe.id_groupe_parent);
    while (courant && !vus.has(courant.id_groupe) && courant.id_filiere === groupe.id_filiere) {
        lies.push(courant.id_groupe);
        vus.add(courant.id_groupe);
        courant = parId.get(courant.id_groupe_parent);
    }
    const aVisiter = [groupe.id_groupe];
    const visites = new Set(aVisiter);
    while (aVisiter.length) {
        for (const enfant of enfants.get(aVisiter.shift()) ?? []) {
            if (visites.has(enfant.id_groupe) || enfant.id_filiere !== groupe.id_filiere) continue;
            visites.add(enfant.id_groupe);
            aVisiter.push(enfant.id_groupe);
            if (!vus.has(enfant.id_groupe)) lies.push(enfant.id_groupe);
        }
    }
    return lies;
};

/**
 * Indexe un jeu de données. Rend des fonctions de lecture ; rien n'est recopié séance par séance.
 * @param {object} jeu le jeu de données de la semaine (forme ci-dessus)
 */
export const indexerJeu = (jeu) => {
    const groupes = jeu.groupes ?? [];
    const parIdGroupe = parCle(groupes, "id_groupe");
    const enfants = grouperPar(groupes.filter((g) => g.id_groupe_parent != null), "id_groupe_parent");
    const enseignements = parCle(jeu.enseignements, "id_enseignement");
    const creneaux = parCle(jeu.creneaux, "id_creneau");
    const actives = (jeu.seances ?? []).filter((s) => STATUTS_ACTIFS.includes(s.statut));
    const seancesParDate = grouperPar(actives, "date_seance");
    const occupationsParDate = grouperPar(jeu.occupations ?? [], "date");
    const memoLies = new Map();

    /** Groupes qu'une séance de ce groupe occupe aussi ; groupe inconnu : aucun (comme le serveur). */
    const groupesLies = (idGroupe) => {
        if (!memoLies.has(idGroupe)) {
            const groupe = parIdGroupe.get(idGroupe);
            memoLies.set(idGroupe, groupe ? calculerLies(groupe, parIdGroupe, enfants) : []);
        }
        return memoLies.get(idGroupe);
    };

    /** Enseignants qu'une séance occupe : le titulaire puis les co-enseignants de son enseignement. */
    const enseignantsDe = (s) => [...new Set([s.id_user_enseignant, ...(enseignements.get(s.id_enseignement)?.co_enseignants ?? [])])].filter(Boolean);

    /** Groupes qu'une séance réunit : le sien puis ceux de son enseignement (mutualisation). */
    const groupesDe = (s) => [...new Set([s.id_groupe, ...(enseignements.get(s.id_enseignement)?.groupes ?? [])])].filter(Boolean);

    /** Horaires d'un créneau à une date (variante du jour si le jeu en donne une). */
    const horaire = (idCreneau, date) => jeu.horaires?.[`${idCreneau}|${date}`] ?? creneaux.get(idCreneau) ?? null;

    return {
        jeu,
        groupesLies,
        enseignantsDe,
        groupesDe,
        horaire,
        seancesDuJour: (date) => seancesParDate.get(date) ?? [],
        occupationsDuJour: (date) => occupationsParDate.get(date) ?? [],
    };
};
