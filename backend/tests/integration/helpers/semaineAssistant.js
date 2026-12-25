/**
 * Semaine fictive de l'assistant (IAG-02 étape 3) : chaque partie du jeu complet y a au moins une
 * ligne (deux séances, Ramadan, réservation, examen, enseignement à deux groupes et co-enseignant,
 * événement bloquant, trajet, disponibilité, plage déclarée). Données fictives seulement.
 */
import {
    AnneeUniversitaire, Affectation, Campus, CoursComposante, Creneau, ContrainteDeclaree, Disponibilite, Enseignement,
    EnseignementEnseignant, Evenement, Periode, Reservation, ReservationParticipant, Salle, SessionExamen,
    SessionExamenGroupe, SessionExamenSalle, Surveillance, TrajetCampus, VersionParametres,
} from "../../../models/index.js";
import { datesDeLaSemaine } from "../../../services/planning/studio/semaine.js";
import { createPlanningFixture, createUser } from "./testApp.js";

export const decale = (date, jours) => new Date(Date.parse(`${date}T12:00:00Z`) + jours * 86400000).toISOString().slice(0, 10);

/** Une semaine où chaque partie du jeu a au moins une ligne ; rend ce que les scénarios modifient. */
export const remplirLaSemaine = async () => {
    const admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    const coEnseignant = await createUser("enseignant");
    const fixture = await createPlanningFixture({ admin, enseignant });
    const dates = datesDeLaSemaine(fixture.affectation.date_seance);
    const [lundi] = dates;
    const [nord, sud] = await Promise.all(["N", "S"].map((code) => Campus.findOne({ where: { code } })));
    const salleSud = await Salle.create({ nom_salle: "S-201", type_salle: "Salle de cours", capacite: 30, id_campus: sud.id_campus });
    await TrajetCampus.create({ id_campus_a: nord.id_campus, id_campus_b: sud.id_campus, minutes: 25 });

    // Enseignement à deux groupes, un principal et un co-enseignant
    const annee = await AnneeUniversitaire.create({ libelle: "Année fictive", date_debut: decale(lundi, -90), date_fin: decale(lundi, 200), active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: decale(lundi, -30), date_fin: decale(lundi, 60), nb_semaines: 13 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe, fixture.autreGroupe.id_groupe]);
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: enseignement.id_enseignement, id_user: coEnseignant.id_user, role: "co_enseignant", statut_service: "accepte" },
    ]);
    await fixture.affectation.update({ id_enseignement: enseignement.id_enseignement });
    await Affectation.create({
        date_seance: dates[1], statut: "confirme", id_cours: fixture.cours.id_cours, id_groupe: fixture.autreGroupe.id_groupe,
        id_user_enseignant: coEnseignant.id_user, id_salle: salleSud.id_salle, id_creneau: fixture.creneau.id_creneau, id_user_admin: admin.id_user,
    });

    // Ramadan confirmé sur la semaine, avec la variante du créneau de la fixture
    await Creneau.create({
        jour_semaine: fixture.creneau.jour_semaine, heure_debut: "09:00:00", heure_fin: "10:15:00", duree_minutes: 75,
        regime: fixture.creneau.regime, rang: fixture.creneau.rang, variante: "ramadan",
    });
    const evenement = (champs) => Evenement.create({ date_debut: lundi, date_fin: dates[6], portee: "etablissement", date_confirmee: true, id_user_createur: admin.id_user, ...champs });
    await evenement({ titre: "Ramadan fictif", type_evenement: "ramadan", bloque_affectations: false });
    await evenement({ titre: "Journée fictive", type_evenement: "ferie", date_debut: dates[4], date_fin: dates[4], portee: "groupe", id_cible: fixture.groupe.id_groupe });

    // Réservation validée et examen publié
    const reservation = await Reservation.create({
        type: "reunion", titre: "Réunion fictive", id_salle: fixture.salle.id_salle, date: dates[2],
        heure_debut: "14:00:00", heure_fin: "15:00:00", statut: "validee", id_demandeur: admin.id_user,
    });
    await ReservationParticipant.bulkCreate([
        { id_reservation: reservation.id_reservation, id_user: enseignant.id_user },
        { id_reservation: reservation.id_reservation, id_groupe: fixture.groupe.id_groupe },
    ]);
    const examen = await SessionExamen.create({
        titre: "Examen fictif", id_cours: fixture.cours.id_cours, id_periode: periode.id_periode, date: dates[3],
        heure_debut: "08:30:00", heure_fin: "10:30:00", statut: "publiee", id_createur: admin.id_user,
    });
    await SessionExamenSalle.create({ id_session: examen.id_session, id_salle: salleSud.id_salle, effectif: 25 });
    await Surveillance.create({ id_session: examen.id_session, id_salle: salleSud.id_salle, id_user: coEnseignant.id_user });
    await SessionExamenGroupe.create({ id_session: examen.id_session, id_groupe: fixture.groupe.id_groupe });

    // Disponibilité déclarée et plage interdite appliquée
    await Disponibilite.create({
        id_user_enseignant: enseignant.id_user, id_creneau: fixture.creneau.id_creneau, date_debut: lundi, date_fin: dates[6],
        disponible: false, preference: "neutre",
    });
    const version = await VersionParametres.create({ libelle: "Version fictive", date_effet: decale(lundi, -7), statut: "appliquee" });
    await ContrainteDeclaree.create({
        id_version: version.id_version, gabarit: "plage_interdite", nature: "impossible",
        cibles: [{ type: "groupe", id: fixture.autreGroupe.id_groupe }], parametres: { jours: ["mardi"], debut: "08:00", fin: "12:00" },
    });
    return { admin, enseignant, coEnseignant, fixture, dates, lundi, salleSud, version };
};
