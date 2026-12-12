import { chargerEspaceCours, chargerMesCours, chargerSeances } from '../api/donnees';
import { JOURS_PRECHARGEMENT } from '../semaine/prechargement';
import { classeDuCours, lireParametre } from './pageCours';
import useLecture from './useLecture';

/**
 * Données de la page d'un cours (version A ; règles dans pageCours.js) : la classe du cours parmi
 * celles de l'étudiant, ses séances des jours à venir (autant que le préchargement), et l'espace de
 * la classe (sections et supports) quand elle en a un. La copie gardée sur le téléphone d'abord,
 * puis le réseau (useLecture.js) : la page s'ouvre aussi sans réseau. Deux ou trois lectures, pas
 * une par classe.
 */

const relireSeance = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });
const depuisCopie = (donnees) => ({ ...donnees, seances: (donnees.seances ?? []).map(relireSeance) });

const lire = (parametre) => async () => {
  const quoi = lireParametre(parametre);
  const maintenant = new Date();
  const horizon = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + JOURS_PRECHARGEMENT);
  const [edt, classes] = await Promise.all([chargerSeances(maintenant, horizon), chargerMesCours()]);
  const classe = classeDuCours(classes, quoi);
  // Depuis une notification, la classe donne le code ; sans classe, le code vient de l'adresse
  const code = classe?.code_cours ?? quoi.code;
  const espace = classe ? await chargerEspaceCours(classe.id_cours, classe.id_groupe).catch(() => null) : null;
  // Seulement les séances du cours, et ce dont la page se sert : la copie reste petite
  const seances = edt.seances.filter((s) => s.courseCode === code).map(({ raw, ...s }) => s);
  return { code, nom: classe?.nom_cours ?? seances[0]?.course ?? null, classe, espace, seances };
};

export default function useCours(parametre) {
  return useLecture(`a.cours.page.${parametre}`, lire(parametre), depuisCopie);
}
