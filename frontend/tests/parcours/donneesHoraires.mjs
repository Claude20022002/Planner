/**
 * Données du parcours des horaires saisonniers (EDT-02, horaires-saisonniers.spec.cjs). Une filière du
 * régime « continue », que n'utilise aucun autre parcours : sa grille de ramadan ne touche donc aucune
 * autre séance, même si un autre parcours confirme un Ramadan. Grille normale : rang 1 de 9 h à 10 h 30,
 * rang 2 de 10 h 45 à 12 h 15 ; grille de ramadan : rang 1 de 10 h à 11 h 30, pas de rang 2.
 * Séances d'un enseignant à lui, dans la semaine du lundi 5 au vendredi 9 juillet 2027 (après le S2) :
 * une par jour au rang 1 (elles changent d'horaire), une au rang 2 le mercredi (elle garde ses heures et
 * chevauche celle du rang 1 : trois conflits), plus le vendredi d'avant et le lundi d'après (hors période).
 * Ces dates sont dans jours.mjs : les autres parcours évitent ces lundis, où la salle est prise.
 */
import { HORAIRES_SAISONNIERS } from "./jours.mjs";

const { avant: AVANT, semaine: SEMAINE, apres: APRES } = HORAIRES_SAISONNIERS;
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi"];

/** Crée la filière, la grille, l'enseignant et les séances ; rend ce que lit le parcours. */
export const preparerHoraires = async ({ createUser, Filiere, Groupe, Cours, Creneau, Affectation }, { admin, salle }) => {
  const enseignant = await createUser("enseignant", { prenom: "Karim", nom: "Saisonnier", email: "prof.horaires.parcours@exemple.hestim.test" });
  const filiere = await Filiere.create({ code_filiere: "HOR", nom_filiere: "Horaires saisonniers (parcours)", regime: "continue" });
  const groupe = await Groupe.create({ nom_groupe: "HOR-1", niveau: "1ère année", annee: 1, effectif: 20, annee_scolaire: "2026-2027", type_groupe: "td", id_filiere: filiere.id_filiere });
  const cours = await Cours.create({ code_cours: "HOR-MEC", nom_cours: "Mécanique", niveau: "1ère année", volume_horaire: 30, type_cours: "CM", semestre: "S2", id_filiere: filiere.id_filiere });

  const grille = {};
  for (const jour of JOURS) {
    const creneau = (heure_debut, heure_fin, rang, variante = "normale") => Creneau.create({ jour_semaine: jour, heure_debut, heure_fin, duree_minutes: 90, rang, regime: "continue", variante });
    grille[jour] = [await creneau("09:00", "10:30", 1), await creneau("10:45", "12:15", 2)];
    await creneau("10:00", "11:30", 1, "ramadan");
  }
  const jourDe = (date) => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay() - 1];
  const seance = (date, rang) =>
    Affectation.create({
      date_seance: date,
      statut: "planifie",
      id_cours: cours.id_cours,
      id_groupe: groupe.id_groupe,
      id_user_enseignant: enseignant.id_user,
      id_salle: salle.id_salle,
      id_creneau: grille[jourDe(date)][rang - 1].id_creneau,
      id_user_admin: admin.id_user,
    });
  const semaine = [];
  for (const date of SEMAINE) semaine.push(await seance(date, 1));
  const conflit = await seance(SEMAINE[2], 2);
  const avant = await seance(AVANT, 1);
  const apres = await seance(APRES, 1);

  return {
    titre: "Ramadan (parcours)",
    debut: SEMAINE[0],
    fin: SEMAINE[4],
    enseignant: { email: enseignant.email },
    groupe: { id: groupe.id_groupe, nom: groupe.nom_groupe },
    seanceSemaine: semaine[1].id_affectation,
    seanceConflit: conflit.id_affectation,
    horsPeriode: [avant.id_affectation, apres.id_affectation],
    seanceApres: apres.id_affectation,
  };
};
