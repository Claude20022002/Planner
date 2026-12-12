// Rôle : idée de projet, en carte. Le texte se déplie au toucher. L'auteur peut retirer la sienne.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';

export default function CarteIdee({ idee, onRetirer, retrait = false, echec = '' }) {
  const { t } = useTranslation();
  const [deplie, setDeplie] = useState(false);
  const filiere = typeof idee.filiere === 'string' ? idee.filiere : idee.filiere?.code;
  const meta = [
    filiere,
    idee.level ? String(idee.level).toUpperCase() : null,
    idee.estimated_weeks ? t('app.bibliotheque.semaines', { count: idee.estimated_weeks }) : null,
    idee.difficulty ? t(`app.bibliotheque.difficultes.${idee.difficulty}`, { defaultValue: '' }) : null,
  ].filter(Boolean);

  return (
    <View className="mx-4 mb-3 gap-1.5 rounded-petit bg-cellule p-4">
      <Appui onPress={() => setDeplie((d) => !d)} accessibilityRole="button" accessibilityState={{ expanded: deplie }} className="gap-1.5">
        <Text className="font-demi text-base leading-6 text-lettre">{idee.title}</Text>
        {meta.map((ligne) => (
          <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>
        ))}
        {idee.description ? (
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee" numberOfLines={deplie ? undefined : 3}>{idee.description}</Text>
        ) : null}
      </Appui>
      {idee.mine && onRetirer ? (
        <Appui
          onPress={() => onRetirer(idee)}
          disabled={retrait}
          accessibilityRole="button"
          accessibilityLabel={t('app.bibliotheque.retirerIdee')}
          accessibilityState={{ disabled: retrait, busy: retrait }}
          className="min-h-12 justify-center"
        >
          <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.retirerIdee')}</Text>
        </Appui>
      ) : null}
      <ErreurAnnoncee>{echec}</ErreurAnnoncee>
    </View>
  );
}
