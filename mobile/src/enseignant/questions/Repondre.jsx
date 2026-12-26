// Rôle : répondre à une question de la classe (MOB-16, lot 4) : texte, visibilité, envoi avec la même référence à chaque essai,
// rien hors connexion (réponse 5 du chef), relecture du fil après un refus ou une réponse perdue, le texte gardé.
import { useRef, useState } from 'react';
import { View } from 'react-native';
import * as Network from 'expo-network';
import { useTranslation } from 'react-i18next';
import { nouvelleReference } from '../../questions/api';
import { LIMITE_TEXTE, longueur, reseauCoupe } from '../../questions/logique';
import ChampTexte from '../../formulaire/ChampTexte';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import { cleRefusReponse, publierReponse } from './api';

/** La réponse publiée par ce compte, dans un fil relu. */
export const maReponse = (fil) => (fil?.reponse?.auteur?.est_moi === true ? fil.reponse : null);

/**
 * `onRelire` : relit le fil et le rend (ou null) ; `onPubliee` : la réponse est sur le serveur ; `onConflit` : une autre
 * réponse existe (409), appelé avant la relecture pour que l'écran garde ce champ et son texte sous la réponse relue.
 */
export default function Repondre({ idCours, idGroupe, idQuestion, onRelire, onPubliee, onConflit }) {
  const { t } = useTranslation();
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  // Une référence par texte : un nouvel essai du même texte la réutilise, le serveur rend alors le même reçu
  const reference = useRef({ valeur: null, texte: '' });

  const envoyer = async () => {
    const propre = texte.trim();
    if (!propre) return setErreur(t('app.questionsClasse.vide_reponse'));
    if (longueur(propre) > LIMITE_TEXTE) return setErreur(t('app.questionsClasse.tropLongue'));
    let coupe = false;
    try {
      coupe = reseauCoupe(await Network.getNetworkStateAsync());
    } catch {
      coupe = false;
    }
    if (coupe) return setErreur(t('app.questionsClasse.horsLigne'));
    if (reference.current.valeur == null || reference.current.texte !== propre) reference.current = { valeur: nouvelleReference(), texte: propre };
    setErreur('');
    setEnvoi(true);
    try {
      await publierReponse(idCours, idGroupe, idQuestion, { texte: propre, reference_demande: reference.current.valeur });
      onPubliee?.();
    } catch (refus) {
      const cle = cleRefusReponse(refus);
      if (cle === 'dejaRepondue') onConflit?.();
      // Le fil relu dit si la réponse est arrivée malgré tout, ou montre celle d'un co-enseignant (409)
      const fil = await onRelire?.().catch(() => null);
      if (maReponse(fil)) onPubliee?.();
      else setErreur(t(`app.questionsClasse.${cle}`));
    } finally {
      setEnvoi(false);
    }
    return undefined;
  };

  return (
    <View className="gap-3">
      <ChampTexte
        libelle={t('app.questionsClasse.reponse')}
        aide={t('app.questionsClasse.visibilite')}
        value={texte}
        onChangeText={(v) => { setTexte(v); setErreur(''); }}
        multiline
        compteur
        maxLength={LIMITE_TEXTE}
      />
      <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
      <BoutonEnvoi titre={t('app.questionsClasse.publier')} onPress={envoyer} envoi={envoi} />
    </View>
  );
}
