// Rôle : valider sans note toutes les copies reçues et pas encore traitées (COU-18), sous la liste d'un devoir : le nombre est dans le bouton, et la confirmation dit ce que les étudiants ne pourront plus faire (RI-07).
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import EnvoiReussi from '../../ui/EnvoiReussi';
import ErreurAction from '../../ui/ErreurAction';
import confirmer from '../../ui/confirmer';
import { phraseRefus } from '../../refus/phrase';
import { validerCopies } from './api';
import { aTraiter } from './etats';

/** `onValidees` : relire le devoir, rend une promesse. Une seule copie se valide depuis son écran : le bouton paraît à partir de deux. */
export default function ValiderRestantes({ idDevoir, copies, onValidees }) {
  const { t } = useTranslation();
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState('');
  const [refus, setRefus] = useState('');
  const restantes = copies.filter(aTraiter).map((c) => c.id_user);

  const valider = async () => {
    setEnvoi(true);
    setRefus('');
    setRecu('');
    try {
      const count = await validerCopies(idDevoir, restantes);
      setRecu(t('app.devoirsEnseignant.restantesValidees', { count }));
      await onValidees(); // le bouton reste occupé jusqu'à la nouvelle liste
    } catch (erreur) {
      setRefus(phraseRefus(t, erreur, 'app.devoirsEnseignant.validationNonConfirmee'));
    } finally {
      setEnvoi(false);
    }
  };

  const demander = () => confirmer({
    titre: t('app.devoirsEnseignant.confirmerRestantes', { count: restantes.length }),
    message: t('app.devoirsEnseignant.effetRestantes'),
    annuler: t('app.devoirsEnseignant.annuler'),
    action: t('app.devoirsEnseignant.validerSansNote'),
    surAction: valider,
  });

  return (
    <View className="gap-3">
      <EnvoiReussi>{recu}</EnvoiReussi>
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      {restantes.length > 1 ? <BoutonEnvoi titre={t('app.devoirsEnseignant.validerRestantes', { count: restantes.length })} onPress={demander} envoi={envoi} /> : null}
    </View>
  );
}
