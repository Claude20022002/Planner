/**
 * Groupes de l'école pour le premier choix du studio (EDT-09 E2) : la liste `GET /api/groupes`, ouverte à tout
 * compte connecté. Un groupe hors de la portée du compte reste choisissable : la route de la semaine répond 404,
 * que l'écran dit (« n'est pas dans votre portée »). Sans liste, les groupes de la semaine affichée restent.
 */
import { useEffect, useState } from 'react';
import { groupeAPI } from '../../services/api';

export default function useGroupesStudio() {
  const [groupes, setGroupes] = useState([]);
  useEffect(() => {
    const controle = new AbortController();
    groupeAPI.getTous({}, controle.signal).then(setGroupes).catch(() => {});
    return () => controle.abort();
  }, []);
  return groupes;
}
