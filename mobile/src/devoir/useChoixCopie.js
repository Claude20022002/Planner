// Rôle : choisir la copie à rendre (photo prise, photo du téléphone ou fichier), un seul choix à la fois, et garder la raison d'un refus.
import { useRef, useState } from 'react';
import { choisirCopie } from './copie';
import { choisirPhotoCopie, prendrePhotoCopie } from './photoCopie';

const SOURCES = { appareil: prendrePhotoCopie, galerie: choisirPhotoCopie, fichier: choisirCopie };

/** `choisir(source, nature)` : un fichier suit les formats du devoir (COU-19). Rend la copie choisie, ou null ; `refus` dit alors pourquoi, sauf si l'étudiant a renoncé. */
export default function useChoixCopie() {
  const [occupe, setOccupe] = useState(false);
  const [refus, setRefus] = useState('');
  const enCours = useRef(false);

  const choisir = async (source, nature) => {
    if (enCours.current) return null;
    enCours.current = true;
    setOccupe(true);
    setRefus('');
    const choisi = await SOURCES[source](nature);
    enCours.current = false;
    setOccupe(false);
    if (choisi.ok) return choisi;
    if (choisi.raison !== 'annule') setRefus(choisi.raison);
    return null;
  };

  return { occupe, refus, choisir, oublierRefus: () => setRefus('') };
}
