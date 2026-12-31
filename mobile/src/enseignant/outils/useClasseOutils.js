// Rôle : la classe choisie dans un outil et ses étudiants (MOB-30), lus une fois puis gardés en mémoire.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { chargerEleves, chargerMesClasses, eleveAffiche } from '../../classes/api';
import { trierEleves } from '../../classes/eleves';
import { dernierAppel } from '../../classes/lecture';
import { classerLecture } from '../../ui/EtatLecture';
import { classesDesOutils } from './classes';
import { garder, garderListe, lireOutils, suivreOutils } from './memoire';

export default function useClasseOutils() {
  const { classes, derniere, listes } = useSyncExternalStore(suivreOutils, lireOutils);
  const [echec, setEchec] = useState(null); // { pour, etat } : l'échec d'une classe ne s'affiche pas sur une autre
  const appels = useRef(dernierAppel()).current;
  const classe = classes?.find((c) => c.id === derniere) ?? (classes?.length === 1 ? classes[0] : null);
  const liste = classe ? listes[classe.id] : null;
  const eleves = liste?.eleves;
  const pour = classe?.id ?? null;

  const charger = useCallback(async () => {
    const numero = appels.lancer();
    const { session } = lireOutils();
    const memeCompte = () => lireOutils().session === session;
    try {
      if (!classes) {
        const lues = classesDesOutils(await chargerMesClasses());
        if (memeCompte()) garder({ classes: lues });
      } else if (classe && !eleves) {
        const lus = await chargerEleves(classe.id_cours, classe.id_groupe);
        if (memeCompte()) garderListe(classe.id, { eleves: trierEleves((lus?.etudiants ?? []).map(eleveAffiche)) });
      }
    } catch (erreur) {
      if (appels.estDernier(numero)) setEchec({ pour, etat: classerLecture(erreur) });
    }
  }, [appels, classes, classe, eleves, pour]);
  useEffect(() => { charger(); }, [charger]);

  return {
    classes, classe, eleves,
    lecture: echec?.pour === pour && !(classe ? eleves : classes) ? echec.etat : null,
    charger: () => { setEchec(null); return charger(); },
    tour: liste?.tour, groupes: liste?.groupes,
    choisir: (id) => garder({ derniere: id }),
    garder: (champs) => garderListe(classe.id, champs),
  };
}
