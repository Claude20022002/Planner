// Rôle : régler et suivre le minuteur du prof, même après avoir quitté l’écran.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useEcranAllume from '../../direct/ecranAllume';
import Anneau from '../../enseignant/outils/Anneau';
import BoutonOutil from '../../enseignant/outils/BoutonOutil';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { annulerMinuteur, lancerMinuteur, lireOutils, reglerMinuteur, suivreOutils, suspendreMinuteur } from '../../enseignant/outils/memoire';
import { DUREE_MAX_S, DUREES_MIN, ecrireReste, etatDe, peutLancer, resteA } from '../../enseignant/outils/minuteur';
import { textesMinuteur } from '../../enseignant/outils/textesMinuteur';
import Choix from '../../formulaire/Choix';
import Roue from '../../formulaire/Roue';
import { heure } from '../../quand';
import PiedAction from '../../ui/PiedAction';

const BATTEMENT_MS = 250;
const HEURES_MAX = DUREE_MAX_S / 3600;
const deux = (n) => String(n).padStart(2, '0');

function Reglage({ tx, secondes }) {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor(secondes / 60) % 60;
  const s = secondes % 60;
  const max = h === HEURES_MAX ? 0 : 59;
  return (
    <View className="gap-4 px-4 pt-4">
      <View className="flex-row gap-2">
        <Roue libelle={tx.heures} max={HEURES_MAX} valeur={h} onChanger={(n) => reglerMinuteur(n * 3600 + (n === HEURES_MAX ? 0 : m * 60 + s))} />
        <Roue libelle={tx.minutes} max={max} valeur={m} afficher={deux} onChanger={(n) => reglerMinuteur(h * 3600 + n * 60 + s)} />
        <Roue libelle={tx.secondes} max={max} valeur={s} afficher={deux} onChanger={(n) => reglerMinuteur(h * 3600 + m * 60 + n)} />
      </View>
      <Choix libelle={tx.rapides} options={DUREES_MIN.map((n) => ({ id: n * 60, nom: tx.rapide(n) }))} valeur={secondes} onChoisir={reglerMinuteur} />
    </View>
  );
}

export default function Minuteur() {
  const { i18n } = useTranslation();
  const langue = i18n.language;
  const tx = textesMinuteur(langue);
  const { minuteur, notificationMinuteur } = useSyncExternalStore(suivreOutils, lireOutils);
  const [maintenant, setMaintenant] = useState(Date.now);
  const etat = etatDe(minuteur, maintenant);
  const reste = resteA(minuteur, maintenant);
  const texteReste = ecrireReste(reste);
  const aide = notificationMinuteur === 'refusee' || notificationMinuteur === 'indisponible' ? tx[notificationMinuteur] : null;
  useEcranAllume(etat === 'tourne');

  useEffect(() => {
    if (minuteur.fin === null) return undefined;
    const battement = setInterval(() => {
      const instant = Date.now();
      setMaintenant(instant);
      if (instant >= minuteur.fin) clearInterval(battement);
    }, BATTEMENT_MS);
    return () => clearInterval(battement);
  }, [minuteur.fin]);

  const agir = (faire) => () => {
    faire();
    setMaintenant(Date.now());
  };
  const demarrer = () => lancerMinuteur(langue);
  const [libelle, faire] = {
    pret: [tx.demarrer, demarrer],
    pause: [tx.reprendre, demarrer],
    tourne: [tx.pause, suspendreMinuteur],
    fini: [tx.recommencer, annulerMinuteur],
  }[etat];
  const raison = etat === 'pret' && !peutLancer(minuteur) ? tx.tropCourt : undefined;

  return (
    <EcranOutil titre={tx.titre} pied={<PiedAction libelle={libelle} onPress={agir(faire)} raison={raison} />}>
      {etat === 'pret' ? <Reglage tx={tx} secondes={minuteur.duree / 1000} /> : (
        <View className="flex-1 items-center justify-center gap-3 px-4 py-4">
          <Anneau part={Math.min(1, reste / minuteur.duree)} texte={texteReste} libelle={tx.reste(texteReste)} />
          <Text className="text-center font-demi text-base text-lettre">
            {etat === 'tourne' ? tx.fin(heure(new Date(minuteur.fin), langue)) : etat === 'pause' ? tx.enPause : tx.termine}
          </Text>
          {etat !== 'fini' ? <BoutonOutil libelle={tx.annuler} onPress={agir(annulerMinuteur)} /> : null}
        </View>
      )}
      {aide ? <Text className="px-4 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{aide}</Text> : null}
    </EcranOutil>
  );
}
