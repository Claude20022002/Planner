import { Appartenir, Etudiant, PlacementExamen, Users } from "../../models/index.js";
import { avecDescendants } from "./groupes.js";

/**
 * Places des étudiants à une épreuve d'examen (EDT-06, plan
 * docs/conception/emploi-du-temps/edt-06-convocations.md, questions 2, 3 et 6, visées par le chef le 7 déc.) :
 *  - les étudiants sont rangés par nom, prénom, puis numéro d'étudiant ;
 *  - les salles se remplissent dans leur ordre d'enregistrement (identifiant de la salle), d'abord
 *    jusqu'à l'effectif prévu de la salle, puis jusqu'à ses places d'examen ;
 *  - à une nouvelle publication, chacun garde sa place ; un étudiant parti perd la sienne, un étudiant
 *    ajouté reçoit la première place libre ;
 *  - au-delà des places d'examen, rien n'est posé : l'appelant refuse la publication.
 */

const texte = (v) => String(v ?? "");
const comparerTextes = (a, b) => texte(a).localeCompare(texte(b), "fr", { sensitivity: "base", numeric: true });

/** Ordre des étudiants : nom, prénom, numéro d'étudiant ; l'identifiant départage deux homonymes sans numéro. */
export const comparerEtudiants = (a, b) =>
    comparerTextes(a.nom, b.nom) || comparerTextes(a.prenom, b.prenom) || comparerTextes(a.numero, b.numero) || a.id_user - b.id_user;

/** Première place libre d'une salle (1, 2, 3…), ou null si elle est pleine. */
const premiereLibre = (salle) => {
    for (let n = 1; n <= salle.places; n += 1) if (!salle.prises.has(n)) return n;
    return null;
};

/**
 * Calcule les places d'une épreuve. Fonction pure.
 * @param {object} p
 * @param {Array<{id_user:number, nom:string, prenom:string, numero?:string}>} p.etudiants étudiants convoqués, sans doublon
 * @param {Array<{id_salle:number, quota:number, places:number}>} p.salles salles de l'épreuve : effectif prévu et places d'examen
 * @param {Array<{id_user_etudiant:number, id_salle:number, place:number}>} [p.existants] places déjà données
 * @returns {{ gardes: object[], nouveaux: object[], retires: number[], manquants: number }}
 *   gardes : places inchangées ; nouveaux : places à poser ; retires : étudiants dont l'ancienne place
 *   s'efface (partis, ou dont la salle a quitté l'épreuve) ; manquants : étudiants sans place
 */
export const placer = ({ etudiants, salles, existants = [] }) => {
    const presents = new Set(etudiants.map((e) => e.id_user));
    const ordre = [...salles].sort((a, b) => a.id_salle - b.id_salle).map((s) => ({ ...s, prises: new Set() }));
    const parSalle = new Map(ordre.map((s) => [s.id_salle, s]));

    const gardes = [];
    for (const p of [...existants].sort((a, b) => a.place - b.place)) {
        const salle = parSalle.get(p.id_salle);
        if (!presents.has(p.id_user_etudiant) || !salle || p.place < 1 || p.place > salle.places || salle.prises.has(p.place)) continue;
        salle.prises.add(p.place);
        gardes.push({ id_user_etudiant: p.id_user_etudiant, id_salle: p.id_salle, place: p.place });
    }
    const places = new Set(gardes.map((p) => p.id_user_etudiant));
    const retires = [...new Set(existants.map((p) => p.id_user_etudiant))].filter((id) => !places.has(id));

    const attente = etudiants.filter((e) => !places.has(e.id_user)).sort(comparerEtudiants);
    const nouveaux = [];
    const remplir = (plafond) => {
        for (const salle of ordre) {
            const limite = Math.min(plafond(salle), salle.places);
            while (attente.length && salle.prises.size < limite) {
                const place = premiereLibre(salle);
                if (place === null) break;
                salle.prises.add(place);
                nouveaux.push({ id_user_etudiant: attente.shift().id_user, id_salle: salle.id_salle, place });
            }
        }
    };
    remplir((s) => s.quota ?? 0);
    remplir((s) => s.places);
    return { gardes, nouveaux, retires, manquants: attente.length };
};

/**
 * Étudiants convoqués à une épreuve : ceux de ses groupes et de leurs sous-groupes, sans doublon,
 * comptes étudiants actifs seulement (comme les étudiants attendus à l'appel, services/presences/appel.js).
 */
export const etudiantsConvoques = async (idGroupes, transaction) => {
    const groupes = await avecDescendants(idGroupes, transaction);
    if (!groupes.length) return [];
    const ids = [...new Set((await Appartenir.findAll({ where: { id_groupe: groupes }, attributes: ["id_user_etudiant"], transaction })).map((a) => a.id_user_etudiant))];
    if (!ids.length) return [];
    const comptes = await Users.findAll({ where: { id_user: ids, actif: true, role: "etudiant" }, attributes: ["id_user", "nom", "prenom"], transaction });
    const numeros = new Map((await Etudiant.findAll({ where: { id_user: comptes.map((u) => u.id_user) }, attributes: ["id_user", "numero_etudiant"], transaction })).map((e) => [e.id_user, e.numero_etudiant]));
    return comptes.map((u) => ({ id_user: u.id_user, nom: u.nom, prenom: u.prenom, numero: numeros.get(u.id_user) ?? null }));
};

/**
 * Pose les places d'une épreuve, dans la transaction de sa publication.
 * @param {object} p
 * @param {number} p.idSession l'épreuve
 * @param {number[]} p.idGroupes ses groupes
 * @param {Array<{id_salle:number, quota:number, places:number}>} p.salles ses salles
 * @returns {Promise<{ gardes: object[], nouveaux: object[], retires: number[], manquants: number }>}
 *   rien n'est écrit quand des places manquent
 */
export const poserPlacements = async ({ idSession, idGroupes, salles, transaction, maintenant = new Date() }) => {
    const etudiants = await etudiantsConvoques(idGroupes, transaction);
    const existants = await PlacementExamen.findAll({ where: { id_session: idSession }, transaction });
    const resultat = placer({ etudiants, salles, existants: existants.map((p) => p.get({ plain: true })) });
    if (resultat.manquants) return resultat;
    if (resultat.retires.length) await PlacementExamen.destroy({ where: { id_session: idSession, id_user_etudiant: resultat.retires }, transaction });
    if (resultat.nouveaux.length) {
        await PlacementExamen.bulkCreate(resultat.nouveaux.map((p) => ({ ...p, id_session: idSession, attribue_le: maintenant })), { transaction });
    }
    return resultat;
};
