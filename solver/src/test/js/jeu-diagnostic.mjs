// Adapte le jeu fictif EDT-09 au problème hebdomadaire du solveur pour le banc R-A3.
import { ecoleFictive } from "../../../../bench/studio/jeu-fictif.mjs";

const GRAINE = 2035;
const SPECIALITE = "Postes spécialisés";
const STANDARD = "Postes standard";

const minutes = (heure) => Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3, 5));

export const problemeDiagnostic = (promotions, dureeSecondes, avecDistanciel = promotions === 8) => {
    const jeu = ecoleFictive(promotions, GRAINE);
    const groupes = new Map(jeu.groupes.map((groupe) => [groupe.id_groupe, groupe]));
    const enseignements = new Map(jeu.enseignements.map((e) => [e.id_enseignement, e]));
    const enfants = new Map(jeu.groupes.map(({ id_groupe }) => [id_groupe, []]));
    for (const { id_groupe: id, id_groupe_parent: parent } of jeu.groupes) {
        if (parent !== null) enfants.get(parent).push(id);
    }
    const feuillesDe = (id) => enfants.get(id).length ? enfants.get(id).flatMap(feuillesDe) : [id];
    const creneaux = jeu.creneaux.map((creneau, index) => ({
        id: creneau.id_creneau,
        jour: 1 + Math.floor(index / 5),
        rang: creneau.rang,
        debut: minutes(creneau.heure_debut),
        fin: minutes(creneau.heure_fin),
        regime: creneau.regime,
    }));
    const types = ["Amphi", "Cours", "Cours", "Labo", "Labo"];
    const salles = jeu.salles.map((id, index) => ({
        id,
        nom: `Salle ${id}`,
        type: types[index % types.length],
        capacite: [240, 72, 60, 32, 30][index % types.length],
        campusId: 1 + index % 2,
        equipements: id === 4 || id === 5 ? [SPECIALITE] : [STANDARD],
    }));

    const voeux = [];
    const lecons = jeu.seances.map((seance, index) => {
        const { id_groupe: groupe, id_cours: coursId, id_enseignement: idCM } = seance;
        const parent = groupes.get(groupe).id_groupe_parent;
        const type = parent === null ? "CM" : groupes.get(parent).id_groupe_parent === null ? "TD" : "TP";
        const cm = enseignements.get(idCM);
        const groupesDirects = cm ? cm.groupes.map((g) => g.id_groupe) : [groupe];
        const feuilles = groupesDirects.flatMap(feuillesDe);
        const promotion = coursId - 100;
        // Une séance spécialisée par tranche de quatre promotions a un vacataire indisponible toute la semaine.
        const specialisee = promotion % 4 === 0 && index % 21 === 9;
        const enseignants = specialisee ? [10_000 + promotion] : [seance.id_user_enseignant, ...(cm?.services.map((s) => s.id_user) ?? [])];
        if (specialisee) {
            for (const { id: creneauId } of creneaux) {
                voeux.push({ enseignantId: enseignants[0], creneauId, type: "INDISPONIBLE" });
            }
        }
        return {
            id: `S${String(seance.id_affectation).padStart(4, "0")}`,
            coursId,
            enseignementId: idCM ?? groupe,
            type, longueur: 1, regime: "initiale", enseignants: [...new Set(enseignants)],
            groupesDirects, feuilles,
            groupes: cm || parent === null ? groupesDirects : [groupe, parent, groupes.get(parent).id_groupe_parent].filter((id) => id !== null),
            effectif: feuilles.length * 30,
            typeSalleRequis: { CM: "Amphi", TD: "Cours", TP: "Labo" }[type],
            equipementsRequis: specialisee ? [SPECIALITE] : type === "TP" ? [STANDARD] : [],
            distanciel: avecDistanciel && type === "TD" && index % 43 === 0,
        };
    });

    const ressources = [
        ...[...new Set(lecons.flatMap((l) => l.enseignants))].map((id) => ({ id, nature: "ENSEIGNANT" })),
        ...[...new Set(lecons.flatMap((l) => l.feuilles))].map((id) => ({ id, nature: "GROUPE" })),
    ];
    // La semaine type reprend le volet salle des réservations et des examens du jeu daté.
    const contraintesDeclarees = jeu.occupations.slice(0, 6).flatMap(({ liste }, jour) => liste.map((occupation) => ({
        id: occupation.id,
        famille: "PLAGE",
        niveau: "DUR",
        creneaux: creneaux.filter((c) => c.jour === jour + 1 && c.debut === minutes(occupation.heure_debut)).map((c) => c.id),
        salles: occupation.salles.map((salle) => salle.id_salle),
    })));
    // Un blocage technique et une réservation de semaine se recouvrent sur les deux laboratoires spécialisés.
    for (const id of [20_001, 20_002]) {
        contraintesDeclarees.push({ id, famille: "PLAGE", niveau: "DUR", salles: [4, 5], creneaux: creneaux.map((c) => c.id) });
    }
    return { creneaux, salles, lecons, ressources, voeux, contraintesDeclarees, dureeSecondes };
};
