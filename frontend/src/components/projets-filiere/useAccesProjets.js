// Visibilité de la tuile, d'après les droits de création ou une lecture réelle de la liste privée.
import { useEffect, useState } from 'react';
import { filiereAPI, projetsFiliere } from '../../services/api';
import { aPorteeCycle, filieresDeCreation, porteeDirecte } from './accesProjets';

export function useAccesProjets(user) {
  const direct = porteeDirecte(user);
  const [compteAutorise, setCompteAutorise] = useState(null);
  useEffect(() => {
    if (!user || direct) return;
    const controle = new AbortController();
    const autoriser = (acces) => {
      if (acces && !controle.signal.aborted) setCompteAutorise(user);
    };
    projetsFiliere.liste({ limite: 1 }, controle.signal).then(({ total }) => autoriser(total > 0)).catch(() => {});
    if (aPorteeCycle(user)) {
      filiereAPI.getTous({}, controle.signal).then((filieres) => autoriser(filieresDeCreation(user, filieres).length > 0)).catch(() => {});
    }
    return () => controle.abort();
  }, [user, direct]);
  return direct || Boolean(user && compteAutorise === user);
}
