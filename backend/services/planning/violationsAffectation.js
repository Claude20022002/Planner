// Rôle : constater les chevauchements et conserver leurs preuves à la date validée.
import { occupationsDuJour } from "./occupations.js";

const hhmm = (heure) => String(heure).slice(0, 5);
export const libelleSeance = (a) => `${a.cours?.nom_cours ?? "une séance"} (${hhmm(a.creneau.heure_debut)}-${hhmm(a.creneau.heure_fin)})`;

const cibleSalle = (salle) => ({ type: "salle", id: salle.id_salle, libelle: salle.nom_salle });
const ciblesGroupe = (ids) => ids.map((id) => ({ type: "groupe", id }));

/** Référence attestée par une occupation de séance, même avant insertion de l'affectation. */
export const preuveOccupation = (a) => ({
    source: "seance", id: a.id_affectation, leconId: a.id_lecon, creneauId: a.id_creneau,
    debut: a.creneau.heure_debut, fin: a.creneau.heure_fin,
});

/** Expose les mêmes codes et références de forçage, avec la ressource effectivement occupée. */
export const verifierChevauchements = async ({
    autres, salle, creneau, idsEnseignants, groupesOccupes, nomEnseignant, date, transaction, lu, signaler, seChevauchent,
}) => {
    for (const autre of autres) {
        const a = autre.seance;
        if (!seChevauchent(creneau, a.creneau)) continue;
        const reference = { id_affectation: a.id_affectation };
        const occupation = preuveOccupation(a);
        if (salle && a.id_salle === salle.id_salle) {
            signaler("conflit_salle", `${salle.nom_salle} est déjà occupée : ${libelleSeance(a)}`, {
                ...reference, type_conflit: "salle", preuve: { cibles: [cibleSalle(salle)], occupation },
            });
        }
        for (const idUser of autre.enseignants.filter((id) => idsEnseignants.includes(id))) {
            signaler("conflit_enseignant", `${nomEnseignant(idUser)} a déjà cours : ${libelleSeance(a)}`, {
                ...reference, type_conflit: "enseignant", id_user: idUser, preuve: { occupation },
            });
        }
        const groupes = autre.groupes.filter((id) => groupesOccupes.has(id));
        if (groupes.length) {
            signaler("conflit_groupe", `Le groupe (ou un groupe qui le contient ou qu'il contient) a déjà cours : ${libelleSeance(a)}`, {
                ...reference, type_conflit: "groupe", preuve: { cibles: ciblesGroupe(groupes), occupation },
            });
        }
    }
    const horsCours = await lu(`horsCours|${date}`, () => occupationsDuJour(date, { transaction, sources: ["reservation", "examen"] }));
    for (const o of horsCours.filter((x) => seChevauchent(creneau, x))) {
        const reference = { source: o.source, id_occupation: o.id };
        const occupation = { source: o.source, id: o.id, debut: o.heure_debut, fin: o.heure_fin };
        if (salle && o.salles.some((x) => x.id_salle === salle.id_salle)) {
            signaler("conflit_salle", `${salle.nom_salle} est réservée : ${o.libelle}`,
                { ...reference, preuve: { cibles: [cibleSalle(salle)], occupation } });
        }
        for (const idUser of o.personnes.filter((id) => idsEnseignants.includes(id))) {
            signaler("conflit_enseignant", `${nomEnseignant(idUser)} est pris : ${o.libelle}`,
                { ...reference, id_user: idUser, preuve: { occupation } });
        }
        const groupes = o.groupes.filter((id) => groupesOccupes.has(id));
        if (groupes.length) signaler("conflit_groupe", `Le groupe est pris : ${o.libelle}`,
            { ...reference, preuve: { cibles: ciblesGroupe(groupes), occupation } });
    }
};
