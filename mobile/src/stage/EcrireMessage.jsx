// Rôle : écrire dans le fil d'un stage (MOB-23, lot 3), dans la barre du bas de la conversation : rien ne part hors connexion ; après une réponse perdue, le texte reste et la même clé repart, sans doublon.
import { useRef, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import * as Network from 'expo-network';
import { useTranslation } from 'react-i18next';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import { nouvelleReference } from '../questions/api';
import { reseauCoupe } from '../questions/logique';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import EnvoiReussi from '../ui/EnvoiReussi';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import Icone from '../ui/Icone';
import { espaceDuFil } from './fil';
import { cleRefusMessage, envoyerMessage, LIMITE_MESSAGE } from './monStage';

// Le champ grandit avec le texte, puis défile : la conversation reste visible au-dessus
const HAUTEUR_MAX = { maxHeight: 132 };
/** Le compteur ne paraît qu'à l'approche de la limite. */
const COMPTER_DES = LIMITE_MESSAGE - 200;

const horsConnexion = async () => {
  try {
    return reseauCoupe(await Network.getNetworkStateAsync());
  } catch {
    return false;
  }
};

/** `amorce` : « Rapport : », déjà écrit et modifiable ; seule, elle ne fait pas un message. `recu` : la phrase du dernier envoi réussi, jusqu'à la saisie suivante, que dit `onSaisie`. `onRefus` reçoit la clé du refus. */
export default function EcrireMessage({ id, lecteur, amorce = '', recu = '', onSaisie, onEnvoye, onRefus }) {
  const { t } = useTranslation();
  const tx = (cle) => t(`${espaceDuFil(lecteur)}.${cle}`);
  const { couleurs } = useTheme();
  const [texte, setTexte] = useState(amorce);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  // Une clé par texte : le même texte la réutilise à chaque essai, un texte changé en prend une autre
  const essai = useRef({ cle: null, texte: '' });

  const envoyer = async () => {
    if (envoi) return;
    const propre = texte.trim();
    if (!propre || propre === amorce.trim()) {
      setErreur(tx('refus.vide'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      if (await horsConnexion()) {
        setErreur(tx('refus.horsLigne'));
        return;
      }
      if (essai.current.texte !== propre) essai.current = { cle: nouvelleReference(), texte: propre };
      const message = await envoyerMessage(id, essai.current);
      // Le même texte écrit une seconde fois est un nouveau message
      essai.current = { cle: null, texte: '' };
      setTexte('');
      onEnvoye(message);
    } catch (refus) {
      const cle = cleRefusMessage(refus);
      setErreur(tx(`refus.${cle}`));
      onRefus?.(cle);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <View className="gap-2">
      <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
      <View className="flex-row items-end gap-2">
        <TextInput
          value={texte}
          onChangeText={(v) => { setTexte(v); setErreur(''); onSaisie?.(); }}
          multiline
          maxLength={LIMITE_MESSAGE}
          textAlignVertical="top"
          placeholder={tx('message')}
          placeholderTextColor={couleurs.lettreAttenuee}
          accessibilityLabel={tx('message')}
          accessibilityHint={tx('messageAide')}
          className="min-h-12 flex-1 rounded-grand border border-bord bg-cellule px-4 py-3 font-texte text-base text-lettre"
          style={HAUTEUR_MAX}
        />
        <Appui
          onPress={envoyer}
          disabled={envoi}
          haptique
          accessibilityRole="button"
          accessibilityLabel={tx('envoyer')}
          accessibilityState={{ busy: envoi, disabled: envoi }}
          className="h-12 w-12 items-center justify-center rounded-pilule bg-accent"
        >
          {envoi ? <ActivityIndicator color={couleurs.surAccent} /> : <Icone de={ArrowUp} taille={24} couleur={couleurs.surAccent} />}
        </Appui>
      </View>
      <View className="flex-row items-start gap-3">
        {recu ? <EnvoiReussi classe="flex-1">{recu}</EnvoiReussi> : <Text className="flex-1 font-texte text-sm text-lettre-attenuee">{tx('messageAide')}</Text>}
        {texte.length >= COMPTER_DES ? <Text className="font-texte text-sm text-lettre-attenuee">{`${texte.length} / ${LIMITE_MESSAGE}`}</Text> : null}
      </View>
    </View>
  );
}
