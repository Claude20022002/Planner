// Rôle : garder le lot et ses copies à l'écran, de la sélection à la fin du dépôt.
import { useEffect, useRef, useState } from 'react';
import { publierSupport } from '../../classes/api';
import { choisirFichiersSupports } from '../../classes/choix';
import { deposerFichier } from '../../classes/depot';
import { creerGardeLotCopies } from '../../fichiers/copies';
import { creerLot, DELAI_ARRET_MS, executerLot, peutReprendre, remplacerLigne } from './lotDepot';

export default function useLotSupports({ idCours, idGroupe, relire }) {
  const [lot, setLot] = useState(null);
  const [erreurChoix, setErreurChoix] = useState(false);
  const [suivre, setSuivre] = useState(false);
  const [peutArreter, setPeutArreter] = useState(false);
  const [masquage, setMasquage] = useState(false);
  const gardeRef = useRef(null);
  const controle = useRef(null);
  const choixEnCours = useRef(false);
  const masqueEnCours = useRef(false);

  useEffect(() => {
    const garde = creerGardeLotCopies(() => controle.current?.abort());
    gardeRef.current = garde;
    return () => garde.fermer();
  }, []);

  const choisir = async (section) => {
    const garde = gardeRef.current;
    if (!garde || garde.ferme || choixEnCours.current) return;
    choixEnCours.current = true;
    setErreurChoix(false);
    try {
      const fichiers = await choisirFichiersSupports();
      const uniques = [...new Map(fichiers.map((fichier) => [fichier.uri, fichier])).values()];
      uniques.forEach(({ uri }) => garde.garder(uri));
      if (!garde.ferme && uniques.length) setLot(creerLot(uniques, section?.id_section ?? null, section?.titre));
    } catch {
      if (!garde.ferme) setErreurChoix(true);
    } finally {
      choixEnCours.current = false;
    }
  };

  const retirer = (cle) => {
    const ligne = lot.lignes.find((item) => item.cle === cle);
    gardeRef.current.retirer(ligne.fichier.uri);
    const lignes = lot.lignes.filter((item) => item.cle !== cle);
    setLot(lignes.length ? { ...lot, lignes } : null);
  };

  const fermer = () => {
    lot.lignes.forEach(({ fichier }) => { if (fichier) gardeRef.current.retirer(fichier.uri); });
    setLot(null);
  };

  const envoyer = async (publier) => {
    const garde = gardeRef.current;
    if (!garde || garde.ferme || controle.current || masqueEnCours.current) return;
    if (lot.etat !== 'pret' && !peutReprendre(lot)) return;
    const abort = new AbortController();
    controle.current = abort;
    const suivi = setTimeout(() => setSuivre(true), 1000);
    const arret = setTimeout(() => setPeutArreter(true), DELAI_ARRET_MS);
    try {
      await executerLot(lot, {
        publier,
        signal: abort.signal,
        deposer: (fichier, options) => garde.pendant(fichier.uri, () => deposerFichier({ ...fichier, ...options, idCours, idGroupe })),
        modifier: (suite) => { if (!garde.ferme) setLot(suite); },
        liberer: garde.retirer,
        relire: () => { if (!garde.ferme) relire?.(); },
        laisserReagir: () => new Promise((suite) => setTimeout(suite, 0)),
      });
    } finally {
      clearTimeout(suivi);
      clearTimeout(arret);
      controle.current = null;
      if (!garde.ferme) {
        setSuivre(false);
        setPeutArreter(false);
      }
    }
  };

  const masquer = async (ligne) => {
    const garde = gardeRef.current;
    if (garde.ferme || masqueEnCours.current) return;
    masqueEnCours.current = true;
    setMasquage(true);
    try {
      await publierSupport(ligne.idAMasquer, false);
      if (garde.ferme) return;
      setLot(remplacerLigne(lot, ligne.cle, { idAMasquer: null, etat: 'brouillon', raison: null }));
      relire?.();
    } catch {
      // Le bilan conserve le refus et permet de retenter le masquage.
    } finally {
      masqueEnCours.current = false;
      if (!garde.ferme) setMasquage(false);
    }
  };

  return {
    lot, erreurChoix, suivre, peutArreter, masquage, choisir, retirer, fermer, envoyer, masquer,
    arreter: () => controle.current?.abort(),
    versSection: (section) => setLot({ ...lot, section: section.id_section, titre: section.titre }),
  };
}
