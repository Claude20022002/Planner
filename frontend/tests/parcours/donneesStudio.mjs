/**
 * Données du parcours du studio de planification (EDT-09 E2, studio-e2.spec.cjs ; plan de travail § 13 et pas 7).
 * Une filière du régime « executive », que n'utilise aucun autre parcours, avec sa grille, sa salle, son enseignante
 * et son groupe : aucune génération ni aucun autre parcours ne pose de séance sur ces entités. La semaine est relative
 * au jour du passage (dans quatre semaines), pour que « date passée » ne la rattrape jamais.
 *
 * Une fois la séance du lundi au 1ᵉʳ créneau choisie : mardi au 1ᵉʳ créneau est « Impossible » (le groupe, la salle
 * et l'enseignante y ont déjà la séance du mardi) ; mercredi au 1ᵉʳ créneau est « Possible, mais » (vœu « à éviter »
 * de l'enseignante) ; les autres créneaux sont « Libres ». Trois comptes : planification (portée école, qui peut forcer),
 * planification de la filière (sans forçage) et direction.
 * Tous les noms sont fictifs.
 */

const JOURS = ["lundi", "mardi", "mercredi"];
const HEURES = [["09:00", "10:30"], ["10:45", "12:15"]];

const lundiDans = (semaines) => {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + 7 * semaines - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const plus = (date, jours) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};

/** Crée la filière, la grille, la salle, l'enseignante, les séances et les deux comptes ; rend ce que lit le parcours. */
export const preparerStudio = async ({ serveur, createUser, admin }) => {
  const { Campus, Cours, Creneau, Affectation, Disponibilite, Filiere, Groupe, Salle } = await serveur("models/index.js");
  const { remplacerRoles } = await serveur("services/habilitations/attribution.js");

  const filiere = await Filiere.create({ code_filiere: "STU", nom_filiere: "Studio (parcours)", regime: "executive" });
  const groupe = await Groupe.create({
    nom_groupe: "STU-1A", niveau: "1ère année", annee: 1, effectif: 24, annee_scolaire: "2026-2027", type_groupe: "td", id_filiere: filiere.id_filiere,
  });
  const cours = await Cours.create({
    code_cours: "STU-ALG", nom_cours: "Algèbre linéaire", niveau: "1ère année", volume_horaire: 30, type_cours: "CM", semestre: "S2",
    id_filiere: filiere.id_filiere,
  });
  const nord = await Campus.findOne({ where: { code: "N" } });
  const salle = await Salle.create({ nom_salle: "STU-101", type_salle: "Salle de cours", capacite: 40, id_campus: nord.id_campus });
  const enseignante = await createUser("enseignant", { prenom: "Leïla", nom: "Studio", email: "prof.studio.parcours@exemple.hestim.test" });

  const grille = {};
  for (const jour of JOURS) {
    grille[jour] = [];
    for (const [rang, [debut, fin]] of HEURES.entries()) {
      const creneau = { jour_semaine: jour, heure_debut: debut, heure_fin: fin, duree_minutes: 90, rang: rang + 1, regime: "executive" };
      grille[jour].push(await Creneau.create(creneau));
    }
  }
  const lundi = lundiDans(4);
  const seance = (decalage, jour) => Affectation.create({
    date_seance: plus(lundi, decalage), statut: "planifie", id_cours: cours.id_cours, id_groupe: groupe.id_groupe,
    id_user_enseignant: enseignante.id_user, id_salle: salle.id_salle, id_creneau: grille[jour][0].id_creneau, id_user_admin: admin.id_user,
  });
  const aChoisir = await seance(0, "lundi");
  const occupe = await seance(1, "mardi");
  await Disponibilite.create({
    id_user_enseignant: enseignante.id_user, id_creneau: grille.mercredi[0].id_creneau, date_debut: lundi, date_fin: plus(lundi, 6),
    disponible: true, preference: "eviter",
  });

  // La direction n'a pas de portée (ROLES_A_PORTEE) ; le planificateur porte celle de toute l'école
  const compteAvecRole = async (role, prenom, email, portees = []) => {
    const compte = await createUser("enseignant", { prenom, nom: "Studio", email });
    await remplacerRoles(admin, compte.id_user, { roles: [role], portees });
    return { email: compte.email };
  };
  return {
    lundi,
    vide: plus(lundi, 21),
    groupe: { id: groupe.id_groupe, nom: groupe.nom_groupe },
    cours: cours.nom_cours,
    salle: salle.nom_salle,
    seances: { aChoisir: aChoisir.id_affectation, occupe: occupe.id_affectation },
    // Créneaux par jour, dans l'ordre des heures : les parcours d'E3 remettent la séance à sa place par l'API
    creneaux: Object.fromEntries(JOURS.map((jour) => [jour, grille[jour].map((c) => c.id_creneau)])),
    planificateur: await compteAvecRole("resp_planification", "Samir", "planif.studio.parcours@exemple.hestim.test", [
      { role: "resp_planification", type: "ecole" },
    ]),
    direction: await compteAvecRole("direction", "Houda", "direction.studio.parcours@exemple.hestim.test"),
    // Planificateur d'une filière : il écrit dans sa portée, sans planning.forcer (réservé à la portée école)
    planificateurFiliere: await compteAvecRole("resp_planification", "Nadia", "planif.filiere.studio.parcours@exemple.hestim.test", [
      { role: "resp_planification", type: "filiere", id_filiere: filiere.id_filiere },
    ]),
  };
};
