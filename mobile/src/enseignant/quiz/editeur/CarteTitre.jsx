// Rôle : en tête du quiz, son titre et sa description, écrits sur place (MOB-25, lot B) ; ils s'enregistrent quand on quitte le champ.
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../theme';
import { SAISIE_GRANDE } from '../../../ui/saisie';

/** `onModifier(champs)` rend vrai si Planner a gardé le texte ; sinon le champ reprend celui d'avant, et l'écran dit pourquoi. */
export default function CarteTitre({ quiz, onModifier }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [titre, setTitre] = useState(quiz.titre);
  const [description, setDescription] = useState(quiz.description ?? '');

  const garder = async (cle, texte, remettre) => {
    const propre = texte.trim();
    const avant = quiz[cle] ?? '';
    if (propre === avant) return;
    if (cle === 'titre' && propre.length < 2) {
      remettre(avant);
      return;
    }
    if (!(await onModifier({ [cle]: propre }))) remettre(avant);
  };

  const commun = { placeholderTextColor: couleurs.lettreAttenuee };
  return (
    <View className="mx-4 mb-3 overflow-hidden rounded-carte bg-cellule">
      <View className="h-2.5 bg-accent" />
      <View className="gap-1 p-4">
        <TextInput
          {...commun}
          value={titre}
          onChangeText={setTitre}
          onEndEditing={() => garder('titre', titre, setTitre)}
          accessibilityLabel={t('app.quizProf.titreQuiz')}
          placeholder={t('app.quizProf.titreQuiz')}
          maxLength={200}
          returnKeyType="done"
          className="min-h-12 border-b border-filet font-gras text-lettre"
          style={SAISIE_GRANDE}
        />
        <TextInput
          {...commun}
          value={description}
          onChangeText={setDescription}
          onEndEditing={() => garder('description', description, setDescription)}
          accessibilityLabel={t('app.quizProf.description')}
          placeholder={t('app.quizProf.description')}
          maxLength={2000}
          multiline
          className="min-h-12 py-3 font-texte text-base text-lettre"
        />
      </View>
    </View>
  );
}
