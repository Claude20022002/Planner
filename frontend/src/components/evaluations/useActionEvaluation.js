// Gère l'accusé de réception d'une écriture et sa reprise explicite après interruption.
import { useRef, useState } from 'react';
import { estInterruption } from './modele';

export default function useActionEvaluation() {
  const [etat, setEtat] = useState({});
  const verrou = useRef(false);
  const reprise = useRef(false);
  const executer = async (operation) => {
    if (verrou.current || reprise.current) return null;
    verrou.current = true;
    setEtat({ attente: true });
    try {
      const donnees = await operation();
      setEtat({ fait: true });
      return donnees;
    } catch (erreur) {
      reprise.current = estInterruption(erreur);
      setEtat({ erreur, reprise: reprise.current });
      return null;
    } finally {
      verrou.current = false;
    }
  };
  return { ...etat, executer, bloquee: etat.attente || etat.reprise };
}
