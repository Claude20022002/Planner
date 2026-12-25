// Garde les dépôts en attente jusqu'à l'enregistrement, et ne rejoue que les rangs en échec.
import { useEffect, useState } from 'react';
import { evenementAPI } from '../../services/api';

export const TYPES_IMAGES = ['image/png', 'image/jpeg', 'image/webp'];
export const TYPES_PIECES = ['application/pdf', ...TYPES_IMAGES];
export const RANGS_PIECES = [1, 2, 3, 4, 5];
const TAILLE_MAX = 5 * 1024 * 1024;

const sansRang = (lignes, rang) => Object.fromEntries(Object.entries(lignes).filter(([cle]) => Number(cle) !== rang));
const cleErreur = (err) => ({ 400: 'formatRefuse', 401: 'connexion', 403: 'droit', 404: 'droit', 413: 'taille' })[err.status] ?? 'echec';

export default function useFichiersEvenement(idInitial) {
  const [fichiers, setFichiers] = useState({});
  const [choix, setChoix] = useState({});
  const [erreurs, setErreurs] = useState({});
  const [lecture, setLecture] = useState(idInitial ? 'charge' : 'prete');
  const [essai, setEssai] = useState(0);
  const [retire, setRetire] = useState(null);

  useEffect(() => {
    if (!idInitial) return;
    const controle = new AbortController();
    evenementAPI.fichiers(idInitial, controle.signal).then(({ affiche, pieces_jointes }) => {
      if (controle.signal.aborted) return;
      setFichiers(Object.fromEntries([affiche, ...pieces_jointes].filter(Boolean).map((f) => [f.rang, f])));
      setLecture('prete');
    }).catch(() => {
      if (!controle.signal.aborted) setLecture('echec');
    });
    return () => controle.abort();
  }, [idInitial, essai]);

  const relire = () => {
    setLecture('charge');
    setEssai((n) => n + 1);
  };
  const annuler = (rang) => {
    setChoix((courants) => sansRang(courants, rang));
    setErreurs((courantes) => sansRang(courantes, rang));
  };
  const choisir = (rang, fichier) => {
    const types = rang === 0 ? TYPES_IMAGES : TYPES_PIECES;
    const erreur = !fichier.size ? 'vide' : fichier.size > TAILLE_MAX ? 'taille' : !types.includes(fichier.type) ? 'formatRefuse' : null;
    setChoix((courants) => ({ ...courants, [rang]: fichier }));
    setErreurs((courantes) => ({ ...courantes, [rang]: erreur ? { cle: erreur, avantEnvoi: true } : null }));
  };
  const deposer = async (id, signal, avancer) => {
    const aEnvoyer = Object.entries(choix);
    let succes = true;
    for (const [index, [rang, fichier]] of aEnvoyer.entries()) {
      if (signal.aborted) return false;
      avancer({ numero: index + 1, total: aEnvoyer.length });
      try {
        const enregistre = await evenementAPI.deposerFichier(id, rang, fichier, signal);
        setFichiers((courants) => ({ ...courants, [rang]: enregistre }));
        annuler(Number(rang));
      } catch (err) {
        setErreurs((courantes) => ({ ...courantes, [rang]: { cle: signal.aborted ? 'arrete' : cleErreur(err) } }));
        succes = false;
      }
    }
    return succes;
  };
  const retirer = async (id, rang) => {
    try {
      await evenementAPI.retirerFichier(id, rang);
      setFichiers((courants) => sansRang(courants, rang));
      setErreurs((courantes) => sansRang(courantes, rang));
      setRetire(rang);
    } catch (err) {
      setErreurs((courantes) => ({ ...courantes, [rang]: { cle: cleErreur(err) === 'echec' ? 'retraitEchec' : cleErreur(err) } }));
    }
  };

  return {
    fichiers, choix, erreurs, lecture, retire, relire, annuler, choisir, deposer, retirer,
    avecChoix: Object.keys(choix).length > 0,
    choixARevoir: Object.values(erreurs).some((e) => e?.avantEnvoi),
  };
}
