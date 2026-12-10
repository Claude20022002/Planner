import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { chargerEspaceCours, chargerMesCours, chargerSeances } from '../api/donnees';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache } from '../cache';
import { JOURS_PRECHARGEMENT } from '../semaine/prechargement';

/**
 * Données de Mes cours (version A) : les séances des jours à venir (autant que le préchargement,
 * MOB-06), les classes qui ont un espace (/etudiant/cours) et le nombre de supports publiés dans
 * chacune (une lecture par classe ; en échec, `null` pour cette classe seulement).
 * Lit d'abord la copie gardée sur le téléphone (cache.js), puis le réseau ; sans réseau, la copie
 * reste affichée avec son heure. Relu à chaque retour sur l'onglet, pas chaque minute : la liste
 * change peu et coûte une requête par classe. Rien du socle n'est modifié : seulement ses lectures.
 */

const CLE = 'a.cours';
const VIDE = { seances: [], classes: [], supports: {} };

const relireSeance = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });
const depuisCopie = (copie) => ({ ...VIDE, ...copie.donnees, seances: (copie.donnees.seances ?? []).map(relireSeance) });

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
  try {
    const maintenant = new Date();
    const horizon = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + JOURS_PRECHARGEMENT);
    const [edt, classes] = await Promise.all([chargerSeances(maintenant, horizon), chargerMesCours()]);
    // Seulement ce dont la liste se sert : la copie reste petite
    const seances = edt.seances.map(({ raw, ...s }) => ({ ...s, raw: { id_groupe: raw?.id_groupe } }));
    const lu = { seances, classes, supports: await lireSupports(classes) };
    const le = new Date();
    ecrireCache(CLE, lu, le);
    return { donnees: lu, le: le.toISOString(), horsLigne: false };
  } catch (erreur) {
    const copie = await lireCache(CLE);
    const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    return { donnees: copie ? depuisCopie(copie) : null, le: copie?.le ?? null, horsLigne: Boolean(copie) && horsLigne };
  }
};

export default function useMesCours() {
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState({ erreur: false, horsLigne: false, le: null, rafraichit: false });
  const monte = useRef(true);
  // La première lecture n'est pas silencieuse : son échec sans copie doit montrer l'état d'échec
  const premiere = useRef(true);

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lire().then((lu) => {
        if (!monte.current) return;
        if (lu.donnees) setDonnees(lu.donnees);
        // Une relecture silencieuse qui échoue sans copie ne remplace pas ce qui est affiché
        setEtat((avant) => ({ erreur: !lu.donnees && (!silencieux || avant.erreur), horsLigne: lu.horsLigne, le: lu.le ?? avant.le, rafraichit: false }));
      }),
    []
  );

  useEffect(() => {
    monte.current = true;
    // La copie s'affiche tout de suite, la mise à jour arrive au retour sur l'onglet (useFocusEffect)
    lireCache(CLE).then((copie) => {
      if (monte.current && copie) setDonnees((avant) => avant ?? depuisCopie(copie));
    });
    return () => {
      monte.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      charger({ silencieux: !premiere.current });
      premiere.current = false;
    }, [charger])
  );

  const rafraichir = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };

  return { donnees, etat, recharger: charger, rafraichir };
}
