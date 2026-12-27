// Rôle : écrire à l'étudiant (MOB-23, lot 3) : rien ne part hors connexion ; après une réponse perdue, le texte reste et la même clé repart, sans doublon.
import { useRef, useState } from 'react';
import { View } from 'react-native';
import * as Network from 'expo-network';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { nouvelleReference } from '../../questions/api';
import { reseauCoupe } from '../../questions/logique';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import { cleRefusMessage, envoyerMessage, LIMITE_MESSAGE } from './api';

const horsConnexion = async () => {
  try {
    return reseauCoupe(await Network.getNetworkStateAsync());
  } catch {
    return false;
  }
};

/** `amorce` : « Rapport : », déjà écrit et modifiable ; seule, elle ne fait pas un message. `onRefus` reçoit la clé du refus. */
export default function EcrireMessage({ id, amorce = '', onEnvoye, onRefus }) {
  const { t } = useTranslation();
  const tx = (cle) => t(`app.stagesEncadres.${cle}`);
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
    <View className="gap-3">
      <ChampTexte
        libelle={tx('message')}
        aide={tx('messageAide')}
        value={texte}
        onChangeText={(v) => { setTexte(v); setErreur(''); }}
        multiline
        compteur
        maxLength={LIMITE_MESSAGE}
      />
      <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
      <BoutonEnvoi titre={tx('envoyer')} onPress={envoyer} envoi={envoi} />
    </View>
  );
}
