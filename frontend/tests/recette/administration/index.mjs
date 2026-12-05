/**
 * Scénario du profil administration (recette QUA-13, lot a) : à chaque étape jouable du catalogue,
 * sa fonction, y compris l'action partagée de l'enseignant (son propre contexte de navigateur).
 * Les étapes attendues n'ont pas de fonction : le moteur les range sans les jouer.
 */
import { baseNeuve, choisirMotDePasse, commandePremierAdmin, doubleAuthentification, premiereConnexion } from "./premierCompte.mjs";
import { anneeEtSemestre, campus, configuration, creneau, ferie, identite, salle } from "./etablissement.mjs";
import { feriesDuPays } from "./feries.mjs";
import { enseignant, enseignements, etudiants, filiere, module, motDePasseProvisoire, promotion } from "./referentiel.mjs";
import { accepterService, premiereConnexionEnseignant } from "./enseignant.mjs";
import { generer, publier, relireMoisPublie, verifierSeances, versionActive } from "./planning.mjs";

export const IMPLEMENTATIONS = {
  "ADM-A01": baseNeuve,
  "ADM-A02": commandePremierAdmin,
  "ADM-A03": choisirMotDePasse,
  "ADM-A04": premiereConnexion,
  "ADM-A05": doubleAuthentification,
  "ADM-A07": identite,
  "ADM-A09": anneeEtSemestre,
  "ADM-A10": ferie,
  "ADM-A11": feriesDuPays,
  "ADM-A12": campus,
  "ADM-A13": salle,
  "ADM-A14": creneau,
  "ADM-A15": configuration,
  "ADM-A16": filiere,
  "ADM-A17": promotion,
  "ADM-A18": module,
  "ADM-A19": enseignant,
  "ADM-A21": etudiants,
  "ADM-A22": enseignements,
  "ADM-A24": motDePasseProvisoire,
  "ADM-A25": premiereConnexionEnseignant,
  "ADM-A26": accepterService,
  "ADM-A27": generer,
  "ADM-A28": verifierSeances,
  "ADM-A29": versionActive,
  "ADM-A30": publier,
  "ADM-A31": relireMoisPublie,
};
