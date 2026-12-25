// Rôle : feuille « Refuser ce service » (MOB-23, lot 2) : rappel du module, motif obligatoire avant tout appel (comme la fenêtre du site), motif gardé si l'envoi échoue.
import { useState } from 'react';
import { Text, View } from 'react-native';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import Feuille from '../../verre/Feuille';
import { nomService, typeService } from './regles';

/** `onEnvoyer(motif)` rend une promesse ; `echec` : la phrase de l'échec, posée par la partie ; `raison` : hors ligne. */
export default function FeuilleRefus({ service, tx, envoi, echec, raison, onEnvoyer, fermer }) {
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState('');

  const envoyer = () => {
    const propre = motif.trim();
    if (!propre) {
      setErreur(tx.motifRequis);
      annoncer(tx.motifRequis);
      return;
    }
    setErreur('');
    onEnvoyer(propre);
  };

  return (
    <Feuille titre={tx.titreRefus} fermer={fermer} clavier>
      <View className="gap-4 px-4 pb-4">
        <Text className="font-texte text-base text-lettre-attenuee">{[nomService(service), typeService(service)].filter(Boolean).join(' · ')}</Text>
        <ChampTexte
          libelle={tx.motif}
          aide={tx.motifAide}
          erreur={erreur}
          value={motif}
          onChangeText={(texte) => { setMotif(texte); if (erreur) setErreur(''); }}
          accessibilityLabel={tx.motif}
          multiline
        />
        {echec ? <ErreurAction>{echec}</ErreurAction> : null}
        <BoutonEnvoi titre={tx.refuser} onPress={envoyer} envoi={envoi} raison={raison} />
      </View>
    </Feuille>
  );
}
