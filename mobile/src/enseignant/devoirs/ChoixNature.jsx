// Rôle : nature du travail d'un devoir (COU-19) : la choisir à la création, avec les formats acceptés écrits dessous ; sur la fiche, la lire et accepter tous les formats, sans retour possible.
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { NATURE_AUTRE, NATURES } from '../../../../shared/devoirs/natures.js';
import Choix from '../../formulaire/Choix';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import confirmer from '../../ui/confirmer';
import { accepterTousFormats } from './api';

const Formats = ({ nature }) => {
  const { t } = useTranslation();
  return <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.formatsAcceptes', { formats: t(`app.remise.formats.${nature}`) })}</Text>;
};

export default function ChoixNature({ valeur, onChanger }) {
  const { t } = useTranslation();
  return (
    <View className="gap-2">
      <Choix
        libelle={t('app.devoirsEnseignant.nature')}
        options={NATURES.map((id) => ({ id, nom: t(`app.devoirsEnseignant.natures.${id}`) }))}
        valeur={valeur}
        onChoisir={onChanger}
      />
      <Formats nature={valeur} />
    </View>
  );
}

/** `onOuvrir` : un essai commence ; `onFait` : le serveur accepte tous les formats. Sans nature, rien : tous le sont déjà. */
export function NaturePubliee({ devoir, onOuvrir, onFait }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  if (!devoir.nature) return null;
  const nom = t(`app.devoirsEnseignant.natures.${devoir.nature}`);

  const accepter = async () => {
    setRefus('');
    setEnvoi(true);
    try {
      await accepterTousFormats(devoir.id);
      onFait();
    } catch (erreur) {
      setRefus(phraseRefus(t, erreur, 'app.devoirsEnseignant.formatsNonConfirmes'));
    } finally {
      setEnvoi(false);
    }
  };
  const demander = () => {
    onOuvrir?.();
    confirmer({
      titre: t('app.devoirsEnseignant.confirmerFormats'),
      message: t('app.devoirsEnseignant.effetFormats', { formats: t(`app.remise.formats.${NATURE_AUTRE}`), nature: nom }),
      annuler: t('app.devoirsEnseignant.annuler'),
      action: t('app.devoirsEnseignant.accepterFormats'),
      surAction: accepter,
    });
  };

  return (
    <View className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.nature')}</Text>
      <Text className="font-texte text-base text-lettre">{nom}</Text>
      <Formats nature={devoir.nature} />
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <Appui onPress={demander} disabled={envoi} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.accepterFormats')} accessibilityState={{ busy: envoi, disabled: envoi }} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
        {envoi ? <ActivityIndicator color={couleurs.lettre} /> : <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.accepterFormats')}</Text>}
      </Appui>
    </View>
  );
}
