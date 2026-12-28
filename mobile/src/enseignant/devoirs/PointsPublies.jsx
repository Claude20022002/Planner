// Rôle : points à vérifier d'un devoir publié, sur sa fiche (COU-17) : les lire, puis corriger les mots d'un point ou le retirer, jamais en ajouter. Un refus ou une réponse perdue garde la saisie.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import { POINTS_A_VERIFIER_ACTIFS } from '../../../../shared/fonctions.js';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { phraseRefus } from '../../refus/phrase';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { changerPoints, pointsFermes } from './api';
import ChampsPoints from './ChampsPoints';

/** `onOuvrir` : la saisie s'ouvre ; `onFait` : les points sont enregistrés. Sans point, rien : on n'en ajoute pas après la publication. */
export default function PointsPublies({ devoir, onOuvrir, onFait }) {
  const { t } = useTranslation();
  const [lignes, setLignes] = useState(null); // null : lecture
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const points = devoir.points_a_verifier;
  if (!points.length && !lignes) return null;

  const enregistrer = async () => {
    if (envoi) return;
    setRefus('');
    setEnvoi(true);
    try {
      await changerPoints(devoir.id, pointsSaisis(lignes));
      setLignes(null);
      onFait();
    } catch (erreur) {
      if (pointsFermes(erreur)) setRefus(t('app.devoirsEnseignant.pointsFermes'));
      else if (erreur?.code === 'POINT_AJOUTE') setRefus(t('app.devoirsEnseignant.pointsChanges'));
      else setRefus(phraseRefus(t, erreur, 'app.devoirsEnseignant.pointsNonConfirmes'));
    } finally {
      setEnvoi(false);
    }
  };

  if (lignes) {
    return (
      <View className="gap-3">
        <ChampsPoints lignes={lignes} ajout={false} aide={t('app.devoirsEnseignant.pointsApres')} onChanger={setLignes} />
        {refus ? <ErreurAction>{refus}</ErreurAction> : null}
        <BoutonEnvoi titre={t('app.devoirsEnseignant.enregistrerPoints')} onPress={enregistrer} envoi={envoi} />
        {envoi ? null : (
          <Appui onPress={() => { setRefus(''); setLignes(null); }} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
            <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.annuler')}</Text>
          </Appui>
        )}
      </View>
    );
  }
  return (
    <View className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.points')}</Text>
      {points.map((point, i) => <Text key={i} className="font-texte text-base leading-6 text-lettre">{`${i + 1}. ${point}`}</Text>)}
      {POINTS_A_VERIFIER_ACTIFS ? (
        <Appui onPress={() => { onOuvrir?.(); setLignes(points); }} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.modifierPoints')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.modifierPoints')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
