import { chargerEspaceCours, chargerMesCours, chargerSeances } from '../api/donnees';
import { JOURS_PRECHARGEMENT } from '../semaine/prechargement';
import useLecture from './useLecture';

/**
 * Données de Mes cours (version A) : les séances des jours à venir (autant que le préchargement,
 * MOB-06), les classes qui ont un espace (/etudiant/cours) et le nombre de supports publiés dans
 * chacune (une lecture par classe ; en échec, `null` pour cette classe seulement).
 * La copie gardée sur le téléphone d'abord, puis le réseau (useLecture.js) ; relu à chaque retour
 * sur l'onglet, pas chaque minute : la liste change peu et coûte une requête par classe.
 */

const CLE = 'a.cours';
const VIDE = { seances: [], classes: [], supports: {} };

const relireSeance = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });
const depuisCopie = (donnees) => ({ ...VIDE, ...donnees, seances: (donnees.seances ?? []).map(relireSeance) });

const nombreSupports = (espace) => (espace?.sections ?? []).reduce((n, s) => n + (s.supports?.length ?? 0), 0);

const lireSupports = async (classes) =>
  Object.fromEntries(
    await Promise.all(
      classes.map((c) =>
        chargerEspaceCours(c.id_cours, c.id_groupe).then(
          (espace) => [`${c.id_cours}-${c.id_groupe}`, nombreSupports(espace)],
          () => [`${c.id_cours}-${c.id_groupe}`, null]
        )
      )
    )
  );

const lire = async () => {
  const maintenant = new Date();
  const horizon = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + JOURS_PRECHARGEMENT);
  const [edt, classes] = await Promise.all([chargerSeances(maintenant, horizon), chargerMesCours()]);
  // Seulement ce dont la liste se sert : la copie reste petite
  const seances = edt.seances.map(({ raw, ...s }) => ({ ...s, raw: { id_groupe: raw?.id_groupe } }));
  return { seances, classes, supports: await lireSupports(classes) };
};

export default function useMesCours() {
  return useLecture(CLE, lire, depuisCopie);
}
