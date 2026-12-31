// Rôle : l'étudiant dit qu'il est perdu, pendant son cours seulement (COU-20) ; il peut le retirer. Rien ne s'affiche hors du cours.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Hand from 'lucide-react-native/icons/hand';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { annoncer } from '../ui/annoncer';
import { retirer, signaler, textesPerdus, usePerdus } from './perdus';

// Relire quand le signal s'éteint, sinon à la fin du cours : une seconde de marge pour le serveur
const delai = (vue) => ((vue.signale_s ?? vue.reste_s) + 1) * 1000;

export default function JeSuisPerdu({ idCours, idGroupe }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesPerdus(i18n.language);
  const { vue, recevoir, relire } = usePerdus(idCours, idGroupe, delai);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState(false);
  if (!vue) return null;
  const signale = vue.signale_s !== null;

  const agir = async () => {
    setEnvoi(true);
    setEchec(false);
    try {
      const suite = await (signale ? retirer : signaler)(idCours, idGroupe);
      recevoir(suite);
      if (suite.signale_s) annoncer(tx.signale);
    } catch (erreur) {
      // 409 : le cours vient de finir, la ligne disparaît
      if (erreur?.statut === 409) relire();
      else setEchec(true);
    } finally {
      setEnvoi(false);
    }
  };

  const libelle = signale ? tx.compris : tx.perdu;
  return (
    <View className="mx-4 mt-4 gap-2 rounded-petit bg-cellule p-4">
      {signale ? <Text className="font-demi text-base text-lettre">{tx.signale}</Text> : null}
      <Appui
        onPress={agir}
        disabled={envoi}
        haptique
        accessibilityRole="button"
        accessibilityState={{ disabled: envoi, busy: envoi }}
        accessibilityLabel={libelle}
        className={`min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet px-4 ${envoi ? 'opacity-45' : ''}`}
      >
        {signale ? null : <Icone de={Hand} taille={20} couleur={couleurs.accent} />}
        <Text className="font-demi text-base text-lettre">{libelle}</Text>
      </Appui>
      <Text className="font-texte text-sm text-lettre-attenuee">{signale ? tx.duree : tx.promesse}</Text>
      {echec ? <Text className="font-texte text-sm text-annule" accessibilityLiveRegion="polite">{tx.echec}</Text> : null}
    </View>
  );
}
