// Rôle : état des deux écrans de « Mes cours et supports » : la liste (copie d'abord, puis le serveur, puis les pastilles) et l'espace d'un cours.
import { useCallback, useEffect, useRef, useState } from 'react';
import { lireCours, lireCoursEnCache, lireListe, lireListeEnCache, lireNouveautes, lireResumeEnCache, lireSondages, lireVus, marquerVu } from './chargerCours';
import { estNouveau } from './donneesCours';

const ETAT_INITIAL = { chargement: true, erreur: false, horsLigne: false, rafraichit: false };

/** La liste : { cours, nouveaux: Set d'id_cours, misAJour, etat, recharger, tirer } */
export function useListeCours() {
  const [donnees, setDonnees] = useState(null);
  const [nouveaux, setNouveaux] = useState(new Set());
  const [resumes, setResumes] = useState({});
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const actif = useRef(true);

  const allumerPastilles = useCallback(async (cours) => {
    const surResume = (id, resume) => {
      if (actif.current) setResumes((courants) => ({ ...courants, [id]: resume }));
    };
    const [nouveautes, vus] = await Promise.all([lireNouveautes(cours, undefined, surResume), lireVus()]);
    if (actif.current) setNouveaux(new Set(cours.filter((c) => estNouveau(nouveautes[c.id_cours], vus[c.id_cours])).map((c) => c.id_cours)));
  }, []);

  const lireResumesEnCache = useCallback(async (cours) => {
    const copies = await Promise.all(cours.map(async (c) => [c.id_cours, await lireResumeEnCache(c.id_cours)]));
    if (actif.current) setResumes((courants) => ({ ...Object.fromEntries(copies), ...courants }));
  }, []);

  // En promesse, comme useAccueil : l'état ne change qu'à la réponse, jamais pendant l'effet
  const charger = useCallback(
    () =>
      lireListe().then(
        (lu) => {
          if (!actif.current) return;
          setDonnees(lu);
          setEtat({ chargement: false, erreur: false, horsLigne: lu.horsLigne, rafraichit: false });
          if (lu.horsLigne) lireResumesEnCache(lu.cours);
          else allumerPastilles(lu.cours);
        },
        () => actif.current && setEtat({ chargement: false, erreur: true, horsLigne: false, rafraichit: false })
      ),
    [allumerPastilles, lireResumesEnCache]
  );

  useEffect(() => {
    actif.current = true;
    // La copie s'affiche tout de suite, la mise à jour arrive ensuite
    lireListeEnCache().then((copie) => {
      if (!actif.current || !copie) return;
      setDonnees((d) => d ?? copie);
      lireResumesEnCache(copie.cours);
    });
    charger();
    return () => {
      actif.current = false;
    };
  }, [charger, lireResumesEnCache]);

  const recharger = () => {
    setEtat((e) => ({ ...e, chargement: true, erreur: false }));
    charger();
  };
  const tirer = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };
  return { donnees, nouveaux, resumes, etat, recharger, tirer };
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
 * Rend { espaces, documents, sondages, misAJour, etat, recharger, tirer, rechargerSondages }.
 */
export function useEspaceCours(cours) {
  const [donnees, setDonnees] = useState(null);
  const [sondages, setSondages] = useState([]);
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
    if (id) lireCoursEnCache(id).then((copie) => actif.current && copie && setDonnees((d) => d ?? copie));
    charger();
    rechargerSondages();
    return () => {
      actif.current = false;
    };
  }, [id, charger, rechargerSondages]);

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
  return { donnees, sondages, etat, recharger, tirer, rechargerSondages };
}
