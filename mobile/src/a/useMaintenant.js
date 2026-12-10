import { useCallback, useEffect, useRef, useState } from 'react';
import { maintenantEcole } from '../../../shared/dates.js';
import { DEVOIRS_ACTIFS } from '../../../shared/fonctions.js';
import { toLocalISODate } from '../../../shared/session.js';
import { chargerAlertes, chargerAnnonces, chargerDevoirs, chargerSeances } from '../api/donnees';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache } from '../cache';
import { HORIZON_TABLEAU_JOURS } from '../config';
import useRafraichissement from '../hooks/useRafraichissement';
import { debutSemaine, decalerJours, finSemaine } from './jours';

/**
 * Données de Maintenant (version A) : séances, examens et événements de la semaine affichée, et,
 * sur la semaine en cours, les jours suivants jusqu'à l'horizon du tableau (pour « prochain jour de
 * cours ») ; nouveautés non lues (annonces, puis alertes) ; devoirs s'ils sont ouverts.
 * Lit d'abord la copie gardée sur le téléphone (cache.js, effacée à la déconnexion), puis le
 * réseau ; sans réseau, la copie reste affichée avec son heure. Relu chaque minute et au retour au
 * premier plan (useRafraichissement). Rien du socle n'est modifié : seulement ses lectures.
 */

const VIDE = { pour: null, seances: [], examens: [], evenements: [], nouveautes: [], devoirs: [] };

const versDate = (iso) => {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(a, m - 1, j);
};

// Les dates reviennent de la copie en texte : on refait des Date
const relireSeance = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });
const depuisCopie = (copie, pour) => ({ ...VIDE, ...copie.donnees, pour, seances: (copie.donnees.seances ?? []).map(relireSeance) });

/** Période à charger pour le jour choisi : sa semaine, prolongée jusqu'à l'horizon si c'est la semaine en cours */
export const periode = (choisi, aujourdhui) => {
  const du = debutSemaine(choisi);
  const fin = finSemaine(choisi);
  if (du !== debutSemaine(aujourdhui)) return { du, au: fin };
  const horizon = decalerJours(aujourdhui, HORIZON_TABLEAU_JOURS);
  return { du, au: horizon > fin ? horizon : fin };
};

export const lireNouveautes = async (utilisateur) => {
  const [annonces, alertes] = await Promise.all([
    chargerAnnonces().catch(() => null),
    utilisateur ? chargerAlertes(utilisateur.id_user).catch(() => null) : [],
  ]);
  return [...(annonces?.annonces ?? []).filter((a) => !a.lu_le), ...(alertes ?? [])];
};

/**
 * Lit la période sur le réseau et en garde la copie ; en cas d'échec, la copie gardée.
 * Rend { donnees, le, horsLigne } : donnees est null sans réseau ni copie.
 */
const lirePeriode = async ({ du, au, cle, utilisateur }) => {
  try {
    const [edt, nouveautes, devoirs] = await Promise.all([
      chargerSeances(versDate(du), versDate(au)),
      lireNouveautes(utilisateur),
      DEVOIRS_ACTIFS ? chargerDevoirs().catch(() => []) : [],
    ]);
    const lu = { seances: edt.seances, examens: edt.examens, evenements: edt.evenements, nouveautes, devoirs };
    const le = new Date();
    ecrireCache(cle, lu, le);
    return { donnees: { ...lu, pour: du }, le: le.toISOString(), horsLigne: false };
  } catch (erreur) {
    const copie = await lireCache(cle);
    const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    return { donnees: copie ? depuisCopie(copie, du) : null, le: copie?.le ?? null, horsLigne: Boolean(copie) && horsLigne };
  }
};

export default function useMaintenant(utilisateur, choisi) {
  const [donnees, setDonnees] = useState(VIDE);
  const [etat, setEtat] = useState({ erreur: false, horsLigne: false, le: null, rafraichit: false });
  const [maintenant, setMaintenant] = useState(() => maintenantEcole());
  const { du, au } = periode(choisi, toLocalISODate(maintenant));
  const cle = `a.maintenant.${du}`;
  // Semaine affichée : une réponse arrivée après un changement de semaine est ignorée
  const cleCourante = useRef(cle);

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lirePeriode({ du, au, cle, utilisateur }).then((lu) => {
        if (cleCourante.current !== cle) return;
        if (lu.donnees) setDonnees(lu.donnees);
        setMaintenant(maintenantEcole());
        // Une relecture silencieuse qui échoue sans copie ne remplace pas ce qui est affiché
        setEtat((avant) => ({ erreur: !lu.donnees && (!silencieux || avant.erreur), horsLigne: lu.horsLigne, le: lu.le ?? avant.le, rafraichit: false }));
      }),
    [cle, du, au, utilisateur]
  );

  useEffect(() => {
    cleCourante.current = cle;
    let actif = true;
    // La copie s'affiche tout de suite, la mise à jour arrive ensuite
    lireCache(cle).then((copie) => {
      if (actif && copie) setDonnees((avant) => (avant.pour === du ? avant : depuisCopie(copie, du)));
    });
    charger();
    return () => {
      actif = false;
    };
  }, [cle, du, charger]);
  useRafraichissement(charger);

  const rafraichir = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };

  return { donnees, aJour: donnees.pour === du, etat, maintenant, recharger: charger, rafraichir };
}
