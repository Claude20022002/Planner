// Rôle : ligne « Appel » en tête de la page d'une classe (MOB-30, avenant 1). Toujours visible : elle ouvre l'appel du jour, sinon elle dit quand est la prochaine séance.
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import { maintenantEcole } from '../../../shared/dates.js';
import { chargerTableau } from '../api/donnees';
import FeuilleChoix from '../etudes/FeuilleChoix';
import { deA, jourEtHeure } from '../quand';
import LignePartie from './LignePartie';
import { dernierAppel } from './lecture';
import { HORIZON_JOURS, etatAppel, seancesDeLaClasse } from './prochaineSeance';
import { textesAppel } from './textesAppel';

export default function LigneAppel({ cle, idCours, idGroupe }) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const tx = textesAppel(i18n.language);
  const [lu, setLu] = useState(null); // { cle, seances } ou { cle, echec }
  const [choisir, setChoisir] = useState(false);
  const [appels] = useState(dernierAppel);

  const charger = useCallback(async () => {
    const numero = appels.lancer();
    if (!idCours || !idGroupe) return;
    try {
      const { seances } = await chargerTableau(HORIZON_JOURS, maintenantEcole(), 'enseignant');
      if (appels.estDernier(numero)) setLu({ cle, seances: seancesDeLaClasse(seances, idCours, idGroupe) });
    } catch {
      // Une relecture manquée garde ce qui est affiché ; l'écran de l'appel refera ses contrôles
      if (appels.estDernier(numero)) setLu((avant) => (avant?.cle === cle && avant.seances ? avant : { cle, echec: true }));
    }
  }, [appels, cle, idCours, idGroupe]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const ici = lu?.cle === cle ? lu : null;
  const horaire = (seance) => deA(seance.startLabel, seance.endLabel, i18n.language);
  const ouvrir = (seance) => router.push(`/appel/${seance.id}`);

  const ligne = () => {
    if (!ici) return {};
    if (ici.echec) return { phrase: tx.illisible, onPress: charger };
    const { aAppeler, sansDroit, prochaine } = etatAppel(ici.seances, maintenantEcole());
    if (aAppeler.length === 1) return { phrase: tx.aujourdhui(horaire(aAppeler[0])), attend: true, onPress: () => ouvrir(aAppeler[0]) };
    if (aAppeler.length) return { phrase: tx.plusieurs(aAppeler.length), attend: true, onPress: () => setChoisir(true), choix: aAppeler };
    if (sansDroit) return { phrase: tx.sansDroit };
    return { phrase: prochaine ? tx.prochaine(jourEtHeure(prochaine.start, i18n.language)) : tx.aucune(HORIZON_JOURS) };
  };
  const { phrase, attend, onPress, choix = [] } = ligne();

  return (
    <>
      <LignePartie icone={ClipboardCheck} titre={tx.titre} phrase={phrase} attend={attend} onPress={onPress} />
      <FeuilleChoix
        visible={choisir && choix.length > 0}
        titre={tx.choisir}
        fermer={() => setChoisir(false)}
        options={choix.map((s) => ({ cle: String(s.id), libelle: tx.seance(horaire(s), s.room), choisi: false, onPress: () => ouvrir(s) }))}
      />
    </>
  );
}
