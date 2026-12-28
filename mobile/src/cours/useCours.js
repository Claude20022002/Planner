// Rôle : état des écrans de « Mes cours » : la liste (copie d'abord, puis le serveur, puis les nouveautés), la page d'un cours et celles qui s'ouvrent depuis elle.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { lireCours, lireCoursEnCache, lireListe, lireListeEnCache, lireNouveautes, lireEspacesEnCache, lireSondages, lireVus, marquerVu } from './chargerCours';
import { estNouveau } from '../../../shared/cours/flux.js';
import { compterNouveaux } from './donneesCours';

const ETAT_INITIAL = { chargement: true, erreur: false, horsLigne: false, rafraichit: false };

/** Relit au retour sur l'écran, sans roue ni attente : un devoir rendu ne doit plus se lire « À rendre » */
export function useRelectureAuRetour(charger) {
  const derniere = useRef(charger);
  const dejaVu = useRef(false);
  useEffect(() => {
    derniere.current = charger;
  }, [charger]);
  useFocusEffect(useCallback(() => {
    if (dejaVu.current) derniere.current();
    dejaVu.current = true;
  }, []));
}

/** La liste : { donnees, nouveaux: Set d'id_cours, supportsNouveaux: { id_cours: nombre }, etat, recharger, tirer } */
export function useListeCours() {
  const [donnees, setDonnees] = useState(null);
  const [nouveaux, setNouveaux] = useState(new Set());
  const [supportsNouveaux, setSupportsNouveaux] = useState({});
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const actif = useRef(true);

  const allumerPastilles = useCallback(async (cours) => {
    const vus = await lireVus();
    const surEspaces = (id, espaces) => {
      if (actif.current) setSupportsNouveaux((courants) => ({ ...courants, [id]: compterNouveaux(espaces, vus[id]) }));
    };
    const nouveautes = await lireNouveautes(cours, undefined, surEspaces);
    if (actif.current) setNouveaux(new Set(cours.filter((c) => estNouveau(nouveautes[c.id_cours], vus[c.id_cours])).map((c) => c.id_cours)));
  }, []);

  const compterEnCache = useCallback(async (cours) => {
    const vus = await lireVus();
    const copies = await Promise.all(cours.map(async (c) => [c.id_cours, compterNouveaux(await lireEspacesEnCache(c.id_cours), vus[c.id_cours])]));
    if (actif.current) setSupportsNouveaux((courants) => ({ ...Object.fromEntries(copies), ...courants }));
  }, []);

  // En promesse, comme useAccueil : l'état ne change qu'à la réponse, jamais pendant l'effet
  const charger = useCallback(
    () =>
      lireListe().then(
        (lu) => {
          if (!actif.current) return;
          setDonnees(lu);
          setEtat({ chargement: false, erreur: false, horsLigne: lu.horsLigne, rafraichit: false });
          if (lu.horsLigne) compterEnCache(lu.cours);
          else allumerPastilles(lu.cours);
        },
        () => actif.current && setEtat({ chargement: false, erreur: true, horsLigne: false, rafraichit: false })
      ),
    [allumerPastilles, compterEnCache]
  );

  useEffect(() => {
    actif.current = true;
    // La copie s'affiche tout de suite, la mise à jour arrive ensuite
    lireListeEnCache().then((copie) => {
      if (!actif.current || !copie) return;
      setDonnees((d) => d ?? copie);
      compterEnCache(copie.cours);
    });
    charger();
    return () => {
      actif.current = false;
    };
  }, [charger, compterEnCache]);
  useRelectureAuRetour(charger);

  const recharger = () => {
    setEtat((e) => ({ ...e, chargement: true, erreur: false }));
    charger();
  };
  const tirer = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };
  return { donnees, nouveaux, supportsNouveaux, etat, recharger, tirer };
}

/**
 * Le cours désigné par l'adresse (`classe` lue par lireClasse), avec toutes mes classes de ce cours :
 * la copie de la liste, sinon le serveur. Un lien de notification vers une classe absente de la
 * liste ouvre au moins cette classe. Rend { cours, introuvable }.
 */
export function useCoursDeLaListe(classe, nom = '', code = '') {
  const [resultat, setResultat] = useState({ cours: null, introuvable: !classe });
  const idCours = classe?.idCours;
  const idGroupe = classe?.idGroupe;

  useEffect(() => {
    if (!idCours) return undefined;
    let actif = true;
    const trouver = (liste) => liste?.cours.find((c) => c.id_cours === idCours) ?? null;
    (async () => {
      let cours = trouver(await lireListeEnCache());
      if (!cours) cours = trouver(await lireListe().catch(() => null));
      if (!cours && idGroupe) cours = { id_cours: idCours, code_cours: code, nom_cours: nom, classes: [{ id_groupe: idGroupe, nom_groupe: '', questions_actives: false }] };
      if (actif) setResultat({ cours, introuvable: !cours });
    })();
    return () => {
      actif = false;
    };
  }, [idCours, idGroupe, nom, code]);
  return resultat;
}

/**
 * L'espace d'un cours. `cours` vient de la liste (copie ou serveur) ; null tant qu'il n'est pas connu.
 * `vuLe` est la date de ma visite d'avant : lue à l'ouverture, car la lecture du cours pose la nouvelle.
 * Rend { donnees, sondages, vuLe, etat, recharger, tirer, rechargerSondages }.
 */
export function useEspaceCours(cours) {
  const [donnees, setDonnees] = useState(null);
  const [sondages, setSondages] = useState([]);
  const [vuLe, setVuLe] = useState(null);
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const actif = useRef(true);
  const id = cours?.id_cours;

  // `cours` est un état de useCoursDeLaListe : il ne change pas d'objet d'un rendu à l'autre
  const charger = useCallback(() => {
    if (!cours) return;
    lireCours(cours).then(
      (lu) => {
        if (!actif.current) return;
        setDonnees(lu);
        setEtat({ chargement: false, erreur: false, horsLigne: lu.horsLigne, rafraichit: false });
        if (!lu.horsLigne) marquerVu(cours.id_cours);
      },
      () => actif.current && setEtat({ chargement: false, erreur: true, horsLigne: false, rafraichit: false })
    );
  }, [cours]);

  const rechargerSondages = useCallback(() => {
    if (cours) lireSondages(cours).then((s) => actif.current && setSondages(s));
  }, [cours]);

  useEffect(() => {
    actif.current = true;
    if (id) {
      lireVus().then((vus) => actif.current && setVuLe((v) => v ?? vus[id] ?? null));
      lireCoursEnCache(id).then((copie) => actif.current && copie && setDonnees((d) => d ?? copie));
    }
    charger();
    rechargerSondages();
    return () => {
      actif.current = false;
    };
  }, [id, charger, rechargerSondages]);
  useRelectureAuRetour(charger);

  const recharger = () => {
    setEtat((e) => ({ ...e, chargement: true, erreur: false }));
    charger();
    rechargerSondages();
  };
  /** Le geste « tirer » : la roue tourne jusqu'à la réponse, le contenu reste affiché (G5-2) */
  const tirer = () => {
    if (!cours) return;
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
    rechargerSondages();
  };
  return { donnees, sondages, vuLe, etat, recharger, tirer, rechargerSondages };
}

/**
 * Une page ouverte depuis le cours (fiche d'un enseignant) : la copie que le cours vient
 * d'écrire, sans rien relire sur le réseau ; sans copie, une lecture. Rend { donnees, etat, recharger }.
 */
export function useCopieCours(cours) {
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    if (!cours) return undefined;
    let actif = true;
    (async () => (await lireCoursEnCache(cours.id_cours)) ?? lireCours(cours))().then(
      (lu) => {
        if (!actif) return;
        setDonnees(lu);
        setEtat({ ...ETAT_INITIAL, chargement: false });
      },
      () => actif && setEtat({ ...ETAT_INITIAL, chargement: false, erreur: true })
    );
    return () => {
      actif = false;
    };
  }, [cours, essai]);

  const recharger = () => {
    setEtat(ETAT_INITIAL);
    setEssai((n) => n + 1);
  };
  return { donnees, etat, recharger };
}
