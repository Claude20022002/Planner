// Rôle : minuteur du prof (MOB-30) : durée, temps restant en grand, pause ; il continue quand on ouvre une autre page.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useEcranAllume from '../../direct/ecranAllume';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { lancerMinuteur, lireOutils, reglerMinuteur, suivreOutils, suspendreMinuteur } from '../../enseignant/outils/memoire';
import { DUREE_MAX_S, DUREES_MIN, ecrireReste, etatDe, resteA } from '../../enseignant/outils/minuteur';
import { textesOutils } from '../../enseignant/outils/textes';
import Choix from '../../formulaire/Choix';
import ChampPas from '../../formulaire/ChampPas';
import Appui from '../../ui/Appui';
import PiedAction from '../../ui/PiedAction';
import { annoncer } from '../../ui/annoncer';

const BATTEMENT_MS = 250;

export default function Minuteur() {
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  const { minuteur } = useSyncExternalStore(suivreOutils, lireOutils);
  const [maintenant, setMaintenant] = useState(Date.now);
  const etat = etatDe(minuteur, maintenant);
  const reste = ecrireReste(resteA(minuteur, maintenant));
  const secondes = minuteur.duree / 1000;
  useEcranAllume(etat === 'tourne');

  useEffect(() => {
    if (minuteur.fin === null) return undefined;
    const battement = setInterval(() => {
      setMaintenant(Date.now());
      if (Date.now() >= minuteur.fin) clearInterval(battement);
    }, BATTEMENT_MS);
    return () => clearInterval(battement);
  }, [minuteur]);
  useEffect(() => { if (etat === 'fini') annoncer(tx.termine); }, [etat, tx]);

  // L'heure est relue à l'appui : après une longue pause, l'écran repart du bon temps
  const agir = (faire) => () => {
    faire();
    setMaintenant(Date.now());
  };
  const action = {
    pret: [tx.lancer, lancerMinuteur],
    pause: [tx.reprendre, lancerMinuteur],
    tourne: [tx.pause, suspendreMinuteur],
    fini: [tx.recommencer, () => reglerMinuteur(secondes)],
  }[etat];

  return (
    <EcranOutil titre={tx.outils.minuteur.titre} pied={<PiedAction libelle={action[0]} onPress={agir(action[1])} />}>
      <View className="flex-1 items-center justify-center px-4 py-10" accessible accessibilityRole="timer" accessibilityLabel={etat === 'fini' ? tx.termine : tx.tempsRestant(reste)}>
        <Text className="font-gras text-lettre" style={{ fontSize: 88, fontVariant: ['tabular-nums'], alignSelf: 'stretch', textAlign: 'center' }} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}>{reste}</Text>
        {etat === 'fini' ? <Text className="font-demi text-lg text-lettre">{tx.termine}</Text> : null}
      </View>
      {etat === 'pret' ? (
        <View className="gap-4 px-4">
          <Choix libelle={tx.duree} options={DUREES_MIN.map((n) => ({ id: n * 60, nom: tx.minutes(n) }))} valeur={secondes} onChoisir={reglerMinuteur} />
          <ChampPas libelle={tx.champMinutes} valeur={Math.floor(secondes / 60)} affiche={tx.minutes(Math.floor(secondes / 60))} max={DUREE_MAX_S / 60} onChanger={(n) => reglerMinuteur(n * 60 + (secondes % 60))} />
          <ChampPas libelle={tx.champSecondes} valeur={secondes % 60} affiche={tx.secondes(secondes % 60)} max={50} pas={10} onChanger={(n) => reglerMinuteur(Math.floor(secondes / 60) * 60 + n)} />
        </View>
      ) : null}
      {etat === 'pause' ? (
        <Appui onPress={() => reglerMinuteur(secondes)} accessibilityRole="button" accessibilityLabel={tx.recommencer} exterieur="self-center" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{tx.recommencer}</Text>
        </Appui>
      ) : null}
    </EcranOutil>
  );
}
