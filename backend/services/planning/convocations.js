import { Etudiant, PlacementExamen, Users } from "../../models/index.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { minutes } from "./affectationRules.js";
import { comparerEtudiants } from "./placements.js";

/**
 * Convocations aux examens (EDT-06, plan docs/conception/emploi-du-temps/edt-06-convocations.md) : l'heure
 * de convocation, la notification de chaque étudiant placé, et les données des impressions (convocation de
 * l'étudiant, toutes les convocations d'une épreuve, listes d'émargement). Le serveur ne rend que des
 * données : les pages imprimées sont construites dans le navigateur, dans la langue choisie (question 11).
 */

const hhmm = (total) => `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

/** Heure de convocation : le début de l'épreuve moins le délai de l'école ; le début lui-même sans délai (question 4). */
export const heureDeConvocation = (heureDebut, delaiMinutes) => {
    const debut = minutes(heureDebut);
    return hhmm(Number.isInteger(delaiMinutes) && delaiMinutes > 0 ? Math.max(0, debut - delaiMinutes) : debut);
};

const DELAI = "EXA.EPREUVE.DELAI_CONVOCATION";

/**
 * Délai de convocation de l'école, en minutes, en vigueur à la date de l'épreuve ; null sans réglage.
 * Ligne du catalogue `EXA.EPREUVE.DELAI_CONVOCATION`, sans défaut, niveau de l'école (questions 4 et 15) :
 * l'école la règle par l'API des valeurs ; le panneau de configuration ne la montre pas.
 */
export const lireDelaiConvocation = async (date) => {
    const { lireALEcole } = await import("../moteur/valeurs/valeursDeLEcole.js");
    const { resultats } = await lireALEcole([DELAI], date ? { date: String(date).slice(0, 10) } : {});
    const valeur = resultats.get(DELAI)?.valeur;
    return Number.isInteger(valeur) && valeur > 0 ? valeur : null;
};

const horaire = (examen) => ({
    date: String(examen.date).slice(0, 10),
    heure_debut: String(examen.heure_debut).slice(0, 5),
    heure_fin: String(examen.heure_fin).slice(0, 5),
});

/**
 * Une notification par étudiant placé (questions 6 et 13) : « Examen planifié » à la première place reçue,
 * « Convocation modifiée » à chaque nouvelle publication pour qui avait déjà une place (la salle, la date
 * ou l'heure a pu changer). Une notification qui échoue n'empêche pas la publication.
 */
export const notifierConvocations = async (examen, placement, republication) => {
    const { date, heure_debut, heure_fin } = horaire(examen);
    const delai = await lireDelaiConvocation(date);
    const salles = new Map(examen.salles.map((s) => [s.id_salle, s.salle?.nom_salle]));
    const avaientUnePlace = new Set([...placement.gardes.map((p) => p.id_user_etudiant), ...placement.retires]);
    for (const p of [...placement.gardes, ...placement.nouveaux]) {
        const titre = republication && avaientUnePlace.has(p.id_user_etudiant) ? "Convocation modifiée" : "Examen planifié";
        const message = `« ${examen.titre} » le ${date} de ${heure_debut} à ${heure_fin} : salle ${salles.get(p.id_salle)}, place ${p.place}, convocation à ${heureDeConvocation(examen.heure_debut, delai)}.`;
        await creerNotification({ id_user: p.id_user_etudiant, titre, message, type_notification: "warning", lien: "/mes-examens" }).catch(() => {});
    }
};

/** Places avec le nom, le prénom et le numéro de chaque étudiant. */
const avecIdentites = async (placements) => {
    const ids = placements.map((p) => p.id_user_etudiant);
    if (!ids.length) return [];
    const comptes = new Map((await Users.findAll({ where: { id_user: ids }, attributes: ["id_user", "nom", "prenom"] })).map((u) => [u.id_user, u]));
    const numeros = new Map((await Etudiant.findAll({ where: { id_user: ids }, attributes: ["id_user", "numero_etudiant"] })).map((e) => [e.id_user, e.numero_etudiant]));
    return placements.map((p) => ({
        id_user: p.id_user_etudiant,
        nom: comptes.get(p.id_user_etudiant)?.nom ?? "",
        prenom: comptes.get(p.id_user_etudiant)?.prenom ?? "",
        numero: numeros.get(p.id_user_etudiant) ?? null,
        id_salle: p.id_salle,
        place: p.place,
        attribue_le: p.attribue_le,
    }));
};

const dernierPlacement = (lignes) => lignes.reduce((max, l) => (!max || new Date(l.attribue_le) > new Date(max) ? l.attribue_le : max), null);

/** En-tête commun des impressions : l'épreuve, son module, ses heures et l'heure de convocation. */
const entete = async (examen) => ({
    id_session: examen.id_session,
    titre: examen.titre,
    cours: examen.cours ? { code: examen.cours.code_cours, nom: examen.cours.nom_cours } : null,
    ...horaire(examen),
    heure_convocation: heureDeConvocation(examen.heure_debut, await lireDelaiConvocation(examen.date)),
});

/** Convocations d'un étudiant aux épreuves données : sa salle, sa place et son heure, par épreuve. */
export const convocationsDe = async (idUser, examens) => {
    const avecPlaces = examens.filter((e) => e.nature !== "controle");
    if (!avecPlaces.length) return new Map();
    const placements = await PlacementExamen.findAll({ where: { id_session: avecPlaces.map((e) => e.id_session), id_user_etudiant: idUser } });
    const [moi] = await avecIdentites(placements.slice(0, 1));
    const dates = [...new Set(avecPlaces.map((e) => String(e.date).slice(0, 10)))];
    const delais = new Map(await Promise.all(dates.map(async (d) => [d, await lireDelaiConvocation(d)])));
    const parId = new Map(avecPlaces.map((e) => [e.id_session, e]));
    return new Map(placements.map((p) => {
        const examen = parId.get(p.id_session);
        const salle = examen.salles.find((s) => s.id_salle === p.id_salle)?.salle;
        return [p.id_session, { salle: salle?.nom_salle ?? null, place: p.place, heure_convocation: heureDeConvocation(examen.heure_debut, delais.get(String(examen.date).slice(0, 10))), nom: moi?.nom, prenom: moi?.prenom, numero: moi?.numero ?? null }];
    }));
};

/** Toutes les convocations d'une épreuve (administration), rangées par nom. */
export const convocationsDeLEpreuve = async (examen) => {
    const lignes = await avecIdentites(await PlacementExamen.findAll({ where: { id_session: examen.id_session } }));
    const salles = new Map(examen.salles.map((s) => [s.id_salle, s.salle?.nom_salle ?? null]));
    return {
        examen: await entete(examen),
        dernier_placement: dernierPlacement(lignes),
        convocations: lignes.sort(comparerEtudiants).map(({ attribue_le: _a, ...l }) => ({ ...l, salle: salles.get(l.id_salle) })),
    };
};

/**
 * La liste « à afficher » (sans signature, collée à la porte) n'est proposée qu'au supérieur (profil
 * `universite`) : décision du chef du 7 déc. (question 9), à reposer avant toute école qui compte des mineurs.
 */
const varianteAffichage = async () => {
    const { lireALEcole } = await import("../moteur/valeurs/valeursDeLEcole.js");
    return (await lireALEcole([])).profil === "universite";
};

/** Listes d'émargement d'une épreuve, salle par salle (ou d'une seule salle), rangées par place. */
export const listesEmargement = async (examen, idSalle = null) => {
    const salles = examen.salles.filter((s) => idSalle === null || s.id_salle === idSalle);
    const lignes = await avecIdentites(await PlacementExamen.findAll({ where: { id_session: examen.id_session, id_salle: salles.map((s) => s.id_salle) } }));
    return {
        examen: await entete(examen),
        variante_affichage: await varianteAffichage(),
        dernier_placement: dernierPlacement(lignes),
        salles: salles.map((s) => ({
            id_salle: s.id_salle,
            salle: s.salle?.nom_salle ?? null,
            surveillants: examen.surveillances.filter((x) => x.id_salle === s.id_salle).map((x) => ({ nom: x.surveillant?.nom ?? "", prenom: x.surveillant?.prenom ?? "" })),
            etudiants: lignes.filter((l) => l.id_salle === s.id_salle).sort((a, b) => a.place - b.place).map(({ place, nom, prenom, numero }) => ({ place, nom, prenom, numero })),
        })),
    };
};
