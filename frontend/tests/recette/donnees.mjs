/**
 * Données fictives et neutres de la recette QUA-13 (lot a, profil administration) : l'École Alpha,
 * un campus, une salle, un créneau, une filière, une promotion, un module, un enseignant permanent et
 * deux étudiants. Aucun nom réel, aucune école réelle ; les adresses sont sur le domaine réservé
 * `.test` et ne partent jamais (courriel désactivé par le serveur de recette).
 *
 * Les dates sont calculées par rapport à une semaine de référence (RECETTE_SEMAINE, AAAA-MM-JJ ;
 * sinon le jour de l'école dans le fuseau de l'installation, APP_TIMEZONE) : la période d'essai
 * commence le premier lundi du mois suivant, dure quatre semaines, et le lundi de sa deuxième
 * semaine est férié (saisi à la main).
 */

export const ECOLE = { nom: "École Alpha", nomCourt: "ALPHA" };

export const ADMIN = { email: "direction@ecole-alpha.test", prenom: "Camille", nom: "Arnaud", motDePasse: "Une phrase de passe pour la recette" };

export const CAMPUS = { code: "N", nom: "Campus Nord" };
export const SALLE = { nom: "N-101", type: "Salle de cours", capacite: 40 };
// Un seul créneau récurrent : la séance générée ne peut tomber que là
export const CRENEAU = { jour: "Lundi", debut: "08:30", fin: "10:00" };

export const FILIERE = { code: "INF", intitule: "Informatique" };
export const PROMOTION = { nom: "L1 INF", niveau: "1re année", annee: 1, effectif: 30 };
// 3 heures de CM : deux séances d'1 h 30 sur les trois lundis ouvrés de la période
export const MODULE = { code: "INF-ALG", intitule: "Algorithmique", niveau: "1re année", volume: 3 };

export const ENSEIGNANT = { nom: "Moreau", prenom: "Sacha", email: "sacha.moreau@ecole-alpha.test", specialite: "Informatique", departement: "Sciences et techniques", statut: "permanent", service: 192, motDePasseProvisoire: "Provisoire donné par la direction", motDePasse: "Une phrase pour enseigner sereinement" };
export const ETUDIANTS = [
  { nom: "Lefort", prenom: "Inès", email: "ines.lefort@ecole-alpha.test", numero: "A2026001", niveau: "L1" },
  { nom: "Bastide", prenom: "Noé", email: "noe.bastide@ecole-alpha.test", numero: "A2026002", niveau: "L1" },
];

// Pays des jours fériés choisi dans l'identité de l'école (ADM-11) ; son Jour de l'An tombe toujours
// dans l'année universitaire (1er septembre – 31 juillet), qui sert de repère à la relecture
export const PAYS_FERIES = { nom: "France", repere: "Jour de l'An" };

// Réglage de la Configuration (ADM-02) choisi par la recette, relu après rechargement
export const REGLE = { nom: "Séances sur des jours différents", importance: "Beaucoup" };

const JOUR_MS = 86_400_000;
const versDate = (texte) => new Date(`${texte}T12:00:00Z`);
const iso = (date) => date.toISOString().slice(0, 10);
const plusJours = (texte, n) => iso(new Date(versDate(texte).getTime() + n * JOUR_MS));

/** Jour de l'école (AAAA-MM-JJ) dans le fuseau de l'installation. */
export const jourEcole = (fuseau = process.env.APP_TIMEZONE || "UTC", maintenant = new Date()) => maintenant.toLocaleDateString("en-CA", { timeZone: fuseau });

/**
 * Calendrier d'essai à partir d'une date de référence (AAAA-MM-JJ) : année universitaire,
 * semestre, période de quatre semaines, lundi férié, mois à publier. Juillet et août renvoient à
 * septembre (hors année universitaire).
 */
export const calendrierEssai = (reference) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(reference))) throw new Error(`Semaine de référence illisible : « ${reference} » (AAAA-MM-JJ attendu).`);
  const ref = versDate(reference);
  let annee = ref.getUTCFullYear();
  let mois = ref.getUTCMonth() + 2; // mois suivant, de 1 à 13
  if (mois === 13) [annee, mois] = [annee + 1, 1];
  if (mois === 7 || mois === 8) mois = 9;
  const premier = `${annee}-${String(mois).padStart(2, "0")}-01`;
  const decalage = (8 - versDate(premier).getUTCDay()) % 7; // jusqu'au premier lundi
  const debut = plusJours(premier, decalage);
  const debutAnnee = mois >= 9 ? annee : annee - 1;
  return {
    annee: { libelle: `${debutAnnee}-${debutAnnee + 1}`, debut: `${debutAnnee}-09-01`, fin: `${debutAnnee + 1}-07-31` },
    semestre: mois >= 9 || mois === 1 ? "S1" : "S2",
    periode: { debut, fin: plusJours(debut, 26), semaines: 4 },
    ferie: { titre: "Journée de l'école (essai)", date: plusJours(debut, 7) },
    // Les lundis de la période : le premier, le troisième et le quatrième sont ouvrés
    lundis: [0, 7, 14, 21].map((n) => plusJours(debut, n)),
    mois: debut.slice(0, 7),
  };
};

/** Fichier CSV de l'import des enseignants, produit au vol (colonnes du modèle de l'écran). */
export const csvEnseignants = () =>
  [
    "nom;prenom;email;telephone;specialite;departement;grade;bureau;statut;service_annuel_heures;max_heures_semaine;entreprise",
    `${ENSEIGNANT.nom};${ENSEIGNANT.prenom};${ENSEIGNANT.email};;${ENSEIGNANT.specialite};${ENSEIGNANT.departement};;;${ENSEIGNANT.statut};${ENSEIGNANT.service};;`,
  ].join("\n");

/** Fichier CSV de l'import des étudiants, rattachés à la promotion créée à l'écran. */
export const csvEtudiants = () =>
  ["nom;prenom;email;telephone;numero_etudiant;niveau;groupe", ...ETUDIANTS.map((e) => `${e.nom};${e.prenom};${e.email};;${e.numero};${e.niveau};${PROMOTION.nom}`)].join("\n");
