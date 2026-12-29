// Rôle : le fichier rendu par un étudiant : déjà gardé ou téléchargé avec reprise, dans le dossier isolé de l'aperçu. Sa signature, et non son nom, dit comment le lire.
import { useCallback, useEffect, useRef, useState } from 'react';
import { mimeDeNature, natureDuFichier } from '../../apercu/fichierLocal';
import { modeDe } from '../../apercu/signatures';
import { ouvrirAvec } from '../../documents/fichiers';
import { copieEtudiantGardee, telechargerCopieEtudiant } from './fichiers';

/** 'ouverture' : fichier illisible, ou refus du serveur qu'un nouvel essai ne lève pas ; 'coupure' : le prochain essai reprend. */
const raisonDe = (e) => (e?.message === 'taille' || /^statut 4\d\d$/.test(e?.message) ? 'ouverture' : 'coupure');

/** Lit la signature : `{ mode, mime }` ; un fichier d'un autre type est refusé. */
const reconnaitre = async (local, type) => {
  const nature = await natureDuFichier(local);
  const mode = modeDe(nature);
  if (!mode) throw new Error('signature');
  return { mode, mime: mimeDeNature(nature) ?? type };
};

/**
 * `rendu` : `{ taille, type_mime }`. `lecture` : `{ mode, mime }` une fois la signature lue ; mode 'pdf' ou 'image' se lisent ici,
 * 'externe' dans une autre application. `progression` : de 0 à 1 pendant le téléchargement, sinon null.
 */
export default function useCopieEtudiant(idDevoir, idUser, { taille, type_mime: type }) {
  const [gardee] = useState(() => copieEtudiantGardee(idDevoir, idUser, taille, type));
  const [recue, setRecue] = useState(null);
  const fichier = recue ?? gardee;
  const [lecture, setLecture] = useState(null);
  const [progression, setProgression] = useState(null);
  const [erreur, setErreur] = useState('');
  const cours = useRef(null);
  const monte = useRef(true);

  const illisible = useCallback(() => {
    if (!monte.current) return;
    setLecture(null);
    setErreur('ouverture');
  }, []);

  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
      cours.current?.interrompre();
    };
  }, []);

  useEffect(() => {
    if (gardee) reconnaitre(gardee, type).then((lue) => monte.current && setLecture(lue), illisible);
  }, [gardee, type, illisible]);

  const ouvrirAilleurs = (local = fichier, mime = lecture?.mime ?? type) => ouvrirAvec(local, mime).catch(illisible);

  const telecharger = async () => {
    if (cours.current) return undefined;
    setErreur('');
    setProgression(0);
    try {
      cours.current = telechargerCopieEtudiant(idDevoir, idUser, taille, type, setProgression);
      const local = await cours.current.promesse;
      if (!monte.current) return undefined;
      setRecue(local);
      const lue = await reconnaitre(local, type).catch(() => null);
      if (!lue) return illisible();
      if (!monte.current) return undefined;
      setLecture(lue);
      if (lue.mode === 'externe') await ouvrirAilleurs(local, lue.mime);
    } catch (e) {
      if (e?.message !== 'annulé') setErreur(raisonDe(e));
    } finally {
      cours.current = null;
      setProgression(null);
    }
    return undefined;
  };

  return { fichier, lecture, progression, erreur, telecharger, annuler: () => cours.current?.annuler(), ouvrirAilleurs: () => ouvrirAilleurs(), illisible };
}
