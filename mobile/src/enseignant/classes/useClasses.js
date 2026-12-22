// Rôle : état des écrans Classes de l'enseignant (MOB-16, lot 1a) : sa liste de classes et l'espace d'un couple cours-groupe, sans copie sur le téléphone.
import { useCallback, useEffect, useRef, useState } from 'react';
import { chargerEspaceCours } from '../../api/donnees';
import { chargerMesClasses } from './api';

const ETAT_INITIAL = { chargement: true, erreur: null, rafraichit: false };

/** Classe une erreur de lecture : accès perdu (403, 404), hors ligne ou échec temporaire */
export const classerErreurClasses = (erreur) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  if (statut === 403 || statut === 404) return 'accesPerdu';
  if (erreur?.code === 'RESEAU' || statut === 0) return 'horsLigne';
  return 'echec';
};

/** La liste des classes de l'enseignant : { classes, etat: { chargement, erreur, rafraichit }, recharger, tirer } */
export function useMesClasses() {
  const [classes, setClasses] = useState([]);
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const monte = useRef(true);
  const numero = useRef(0);

  // Réponse d'une requête plus ancienne ignorée : seule la dernière lancée compte
  const charger = useCallback(() => {
    const courant = ++numero.current;
    return chargerMesClasses().then(
      (liste) => {
        if (!monte.current || courant !== numero.current) return;
        setClasses(Array.isArray(liste) ? liste : []);
        setEtat({ chargement: false, erreur: null, rafraichit: false });
      },
      (erreur) => {
        if (!monte.current || courant !== numero.current) return;
        setEtat({ chargement: false, erreur: classerErreurClasses(erreur), rafraichit: false });
      }
    );
  }, []);

  useEffect(() => {
    monte.current = true;
    charger();
    return () => {
      monte.current = false;
    };
  }, [charger]);

  const recharger = () => {
    setEtat((e) => ({ ...e, chargement: true, erreur: null }));
    charger();
  };
  const tirer = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };
  return { classes, etat, recharger, tirer };
}

/**
 * L'espace d'une classe (idCours, idGroupe) : { espace, etat, recharger, tirer }.
 * Un couple incomplet ou absent n'interroge pas le serveur ; un changement de classe rend
 * périmée toute réponse encore en route.
 */
export function useClasseEnseignant(idCours, idGroupe) {
  const valide = Number.isFinite(idCours) && Number.isFinite(idGroupe);
  const cle = valide ? `${idCours}-${idGroupe}` : null;
  // La réponse est rangée sous la clé de sa classe : changer de classe redonne l'état de chargement sans setState dans un effet
  const [resultat, setResultat] = useState({ cle: null, espace: null, erreur: null });
  const [attente, setAttente] = useState({ cle: null, chargement: false, rafraichit: false });
  const monte = useRef(true);
  const numero = useRef(0);

  const charger = useCallback(() => {
    if (!valide) return Promise.resolve();
    const courant = ++numero.current;
    return chargerEspaceCours(idCours, idGroupe).then(
      (lu) => {
        if (!monte.current || courant !== numero.current) return;
        setResultat({ cle, espace: lu, erreur: null });
        setAttente({ cle: null, chargement: false, rafraichit: false });
      },
      (erreur) => {
        if (!monte.current || courant !== numero.current) return;
        setResultat({ cle, espace: null, erreur: classerErreurClasses(erreur) });
        setAttente({ cle: null, chargement: false, rafraichit: false });
      }
    );
  }, [idCours, idGroupe, valide, cle]);

  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
    };
  }, []);

  useEffect(() => {
    // Une réponse de l'ancienne classe arrivée après ce changement est ignorée
    numero.current += 1;
    if (valide) charger();
    return undefined;
  }, [charger, valide]);

  const recharger = () => {
    if (!valide) return;
    setAttente({ cle, chargement: true, rafraichit: false });
    charger();
  };
  const tirer = () => {
    if (!valide) return;
    setAttente({ cle, chargement: false, rafraichit: true });
    charger();
  };
  const recu = valide && resultat.cle === cle;
  const enAttente = attente.cle === cle;
  const etat = !valide
    ? { chargement: false, erreur: 'accesPerdu', rafraichit: false }
    : enAttente && attente.chargement
      ? { chargement: true, erreur: null, rafraichit: false }
      : recu
        ? { chargement: false, erreur: resultat.erreur, rafraichit: enAttente && attente.rafraichit }
        : ETAT_INITIAL;
  // L'espace affiché est toujours celui de la classe demandée, jamais celui d'une autre
  const lu = recu ? resultat.espace : null;
  const correspond = Boolean(lu) && Number(lu.classe?.id_cours) === Number(idCours) && Number(lu.classe?.id_groupe) === Number(idGroupe);
  return { espace: correspond ? lu : null, etat, recharger, tirer };
}
