// Rôle : combien d'étudiants ont ouvert chaque support d'une classe : { id_support: nombre } ; un échec n'affiche rien.
import { useEffect, useState } from 'react';
import { lecteursDuSupport } from '../../classes/api';

export default function useLecteurs(espace) {
  const [lecteurs, setLecteurs] = useState({});
  useEffect(() => {
    let vivant = true;
    const ids = (espace?.sections ?? []).flatMap((s) => (s.supports ?? []).map((x) => x.id_support));
    Promise.all(ids.map(async (id) => {
      try {
        const liste = await lecteursDuSupport(id);
        return [id, (liste ?? []).filter((l) => l.ouvert_le).length];
      } catch {
        return [id, null];
      }
    })).then((paires) => {
      if (vivant) setLecteurs(Object.fromEntries(paires));
    });
    return () => { vivant = false; };
  }, [espace]);
  return lecteurs;
}
