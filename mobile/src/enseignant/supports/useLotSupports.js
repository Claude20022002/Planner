// Rôle : garder le lot et ses copies à l'écran, du premier ajout à la fin du dépôt.
import { useEffect, useRef, useState } from 'react';
import { decrireSupport, publierSupport } from '../../classes/api';
import { choisirFichiersSupports } from '../../classes/choix';
import { deposerFichier, deposerLien } from '../../classes/depot';
import { creerGardeLotCopies } from '../../fichiers/copies';
import { ajouterFichiers, ajouterLien, corrigerLien, creerLot, DELAI_ARRET_MS, descriptifRefuse, executerLot, peutReprendre, remplacerLigne } from './lotDepot';

export default function useLotSupports({ idCours, idGroupe, section, relire }) {
  const [lot, setLot] = useState(() => creerLot(section?.id_section ?? null, section?.titre));
  const [erreurChoix, setErreurChoix] = useState(false);
  const [suivre, setSuivre] = useState(false);
  const [peutArreter, setPeutArreter] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const gardeRef = useRef(null);
  const controle = useRef(null);
  const choixEnCours = useRef(false);
  const suiteEnCours = useRef(false);

  useEffect(() => {
    const garde = creerGardeLotCopies(() => controle.current?.abort());
    gardeRef.current = garde;
    return () => garde.fermer();
  }, []);

  const choisir = async () => {
    const garde = gardeRef.current;
    if (!garde || garde.ferme || choixEnCours.current) return;
    choixEnCours.current = true;
    setErreurChoix(false);
    try {
      const fichiers = await choisirFichiersSupports();
      const uniques = [...new Map(fichiers.map((fichier) => [fichier.uri, fichier])).values()];
      uniques.forEach(({ uri }) => garde.garder(uri));
      if (!garde.ferme && uniques.length) setLot((avant) => ajouterFichiers(avant, uniques));
    } catch {
      if (!garde.ferme) setErreurChoix(true);
    } finally {
      choixEnCours.current = false;
    }
  };

  const retirer = (cle) => {
    const ligne = lot.lignes.find((item) => item.cle === cle);
    if (ligne?.fichier) gardeRef.current.retirer(ligne.fichier.uri);
    setLot((avant) => ({ ...avant, lignes: avant.lignes.filter((item) => item.cle !== cle) }));
  };

  const envoyer = async (publier) => {
    const garde = gardeRef.current;
    if (!garde || garde.ferme || controle.current || suiteEnCours.current || !lot.lignes.length) return;
    if (lot.etat !== 'pret' && !peutReprendre(lot)) return;
    const abort = new AbortController();
    controle.current = abort;
    const suivi = setTimeout(() => setSuivre(true), 1000);
    const arret = setTimeout(() => setPeutArreter(true), DELAI_ARRET_MS);
    const cible = { idCours, idGroupe };
    try {
      await executerLot(lot, {
        publier,
        signal: abort.signal,
        deposer: ({ fichier, lien }, options) => (lien
          ? deposerLien({ ...lien, ...cible, idSection: options.idSection, publier: options.publier, signal: options.signal })
          : garde.pendant(fichier.uri, () => deposerFichier({ ...fichier, ...options, ...cible }))),
        decrire: decrireSupport,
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

  /** Une seule action à la fois sur un support déjà déposé ; `action` rend ce que devient sa ligne. */
  const reprendreLigne = async (ligne, action) => {
    const garde = gardeRef.current;
    if (garde.ferme || suiteEnCours.current) return;
    suiteEnCours.current = true;
    setOccupe(true);
    try {
      const suite = await action();
      if (!garde.ferme) setLot((avant) => remplacerLigne(avant, ligne.cle, suite));
    } finally {
      suiteEnCours.current = false;
      if (!garde.ferme) setOccupe(false);
    }
  };

  const masquer = (ligne) => reprendreLigne(ligne, async () => {
    try {
      await publierSupport(ligne.idAMasquer, false);
    } catch {
      return {}; // Le bilan conserve le refus et permet de retenter le masquage.
    }
    relire?.();
    return { idAMasquer: null, etat: 'brouillon', raison: ligne.idADecrire ? 'descriptifEchoue' : null };
  });

  /** Avant le dépôt, le texte reste sur la ligne ; après un descriptif perdu, il part seul. Vidé, il n'y a plus rien à envoyer. */
  const decrire = (ligne, texte) => {
    const description = texte.trim();
    if (!ligne.idADecrire || !description) {
      setLot((avant) => remplacerLigne(avant, ligne.cle, { description, ...(ligne.idADecrire && { idADecrire: null, raison: null, message: null }) }));
      return Promise.resolve();
    }
    return reprendreLigne(ligne, () => decrireSupport(ligne.idADecrire, description).then(
      () => ({ description, idADecrire: null, raison: null, message: null }),
      (erreur) => ({ description, ...descriptifRefuse(ligne.idADecrire, erreur) }),
    ));
  };

  return {
    lot, erreurChoix, suivre, peutArreter, occupe, choisir, retirer, envoyer, masquer, decrire,
    ecrireLien: (lien, cle) => setLot((avant) => (cle === undefined ? ajouterLien(avant, lien) : corrigerLien(avant, cle, lien))),
    arreter: () => controle.current?.abort(),
    versSection: (choisie) => setLot((avant) => ({ ...avant, section: choisie.id_section, titre: choisie.titre })),
  };
}
