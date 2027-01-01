// Rôle : régler et suivre le minuteur du prof, même après avoir quitté l’écran.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useEcranAllume from '../../direct/ecranAllume';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import X from 'lucide-react-native/icons/x';
import Anneau from '../../enseignant/outils/Anneau';
import BoutonRond from '../../enseignant/outils/BoutonRond';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { annulerMinuteur, lancerMinuteur, lireOutils, nommerMinuteur, reglerMinuteur, suivreOutils, suspendreMinuteur } from '../../enseignant/outils/memoire';
import { ecrireReste, etatDe, peutLancer, resteA } from '../../enseignant/outils/minuteur';
import { useRecentsMinuteur } from '../../enseignant/outils/recentsMinuteur';
import ListeRecents from '../../enseignant/outils/ListeRecents';
import { Description, Duree } from '../../enseignant/outils/ReglageMinuteur';
import { textesMinuteur } from '../../enseignant/outils/textesMinuteur';
import { useRegistreRoues } from '../../formulaire/rouesEnCours';
import { heure } from '../../quand';

const BATTEMENT_MS = 250;
// Pendant le décompte, l'écran n'a rien d'autre à montrer : l'anneau et ses boutons se tiennent au milieu. Sur un petit écran, le contenu défile.
const AU_MILIEU = { flexGrow: 1, justifyContent: 'center', gap: 32 };

export default function Minuteur() {
  const { i18n } = useTranslation();
  const langue = i18n.language;
  const tx = textesMinuteur(langue);
  const { minuteur, nomMinuteur, notificationMinuteur } = useSyncExternalStore(suivreOutils, lireOutils);
  const { recents, retenir, effacer } = useRecentsMinuteur();
  const roues = useRegistreRoues();
  const enMouvement = useSyncExternalStore(roues.suivre, roues.enMouvement);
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
  const nom = nomMinuteur.trim();
  const demarrer = () => {
    roues.poser();
    const regle = lireOutils().minuteur;
    if (etat === 'pret' && peutLancer(regle)) retenir({ s: regle.duree / 1000, nom });
    lancerMinuteur(langue);
  };
  const relancer = (recent) => {
    reglerMinuteur(recent.s);
    nommerMinuteur(recent.nom);
    retenir(recent);
    agir(() => lancerMinuteur(langue))();
  };
  const [icone, libelle, faire] = {
    pret: [Play, tx.demarrer, demarrer],
    pause: [Play, tx.reprendre, demarrer],
    tourne: [Pause, tx.pause, suspendreMinuteur],
    fini: [RotateCcw, tx.recommencer, annulerMinuteur],
  }[etat];
  // Une roue qui tourne n'a pas encore donné sa valeur : le bouton reste ouvert, et l'appui l'arrête sur le cran affiché
  const raison = etat === 'pret' && !enMouvement && !peutLancer(minuteur) ? tx.tropCourt : undefined;

  return (
    <EcranOutil titre={tx.titre}>
      <View testID="minuteur" style={etat === 'pret' ? { gap: 16 } : AU_MILIEU}>
        {etat === 'pret' ? <Duree tx={tx} secondes={minuteur.duree / 1000} roues={roues} /> : (
          <View className="items-center gap-3 px-4">
            <Anneau part={Math.min(1, reste / minuteur.duree)} texte={texteReste} libelle={tx.reste(texteReste)} />
            {nom ? <Text className="text-center font-demi text-lg text-lettre">{nom}</Text> : null}
            <Text className="text-center font-demi text-base text-lettre">
              {etat === 'tourne' ? tx.fin(heure(new Date(minuteur.fin), langue)) : etat === 'pause' ? tx.enPause : tx.termine}
            </Text>
          </View>
        )}
        <View className="flex-row justify-between px-6">
          <BoutonRond icone={X} libelle={tx.annuler} onPress={agir(annulerMinuteur)} inactif={etat === 'pret' || etat === 'fini'} />
          <BoutonRond icone={icone} plein libelle={libelle} onPress={agir(faire)} inactif={Boolean(raison)} aide={raison} />
        </View>
      </View>
      {raison ? <Text className="px-4 text-center font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{raison}</Text> : null}
      {aide ? <Text className="px-4 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{aide}</Text> : null}
      {etat === 'pret' ? (
        <>
          <Description tx={tx} nom={nomMinuteur} />
          <ListeRecents recents={recents} tx={tx} onLancer={relancer} onEffacer={effacer} />
        </>
      ) : null}
    </EcranOutil>
  );
}
