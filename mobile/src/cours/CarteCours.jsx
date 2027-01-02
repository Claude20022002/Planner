// Rôle : ligne d'un cours dans « Mes cours » (COU-16) : pastille, nom, prof et groupe, prochaine séance, puis une nouveauté au plus.
import { heure, jour } from '../quand';
import { nomsDeMesClasses } from '../../../shared/cours/flux.js';
import { nomsEnseignants } from './ficheCours';
import LigneCours from './LigneCours';
import Pastille from './Pastille';

const COURT = { weekday: 'short', day: 'numeric', month: 'short' };
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** `seance` : la prochaine séance, ou rien ; `nouveaute` : la phrase à montrer, dite en texte (RI-20) */
export default function CarteCours({ cours, seance, nouveaute, langue, onPress }) {
  const groupes = nomsDeMesClasses(cours.classes);
  const quand = seance ? majuscule([jour(seance.date, langue, COURT), heure(seance.heure_debut, langue), seance.salle].filter(Boolean).join(', ')) : '';
  return <LigneCours tete={<Pastille cours={cours} />} titre={cours.nom_cours} details={[[...nomsEnseignants(cours.enseignants), ...groupes].join(', '), quand]} nouveau={nouveaute} onPress={onPress} />;
}
