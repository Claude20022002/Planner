// Rôle : écrire les points à vérifier d'un devoir (COU-17) : un champ par point, « Retirer », et « Ajouter un point » tant que le devoir n'est pas publié. Une ligne laissée vide ne compte pas.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { POINTS_MAX, POINT_LONGUEUR_MAX } from '../../../../shared/devoirs/pointsAVerifier.js';
import ChampTexte from '../../formulaire/ChampTexte';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

/** `lignes` : les textes en cours de saisie ; `ajout` : faux après la publication ; `aide` : ce que l'étudiant en fera, ou ce qui est encore permis. */
export default function ChampsPoints({ lignes, ajout = true, aide, onChanger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [ajoute, setAjoute] = useState(false); // le clavier s'ouvre sur un point ajouté ici, pas sur un point repris
  return (
    <View className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.points')}</Text>
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{aide}</Text>
      {lignes.map((ligne, i) => (
        <View key={i} className="flex-row items-start gap-2">
          <View className="flex-1">
            <ChampTexte
              libelle={t('app.devoirsEnseignant.point', { numero: i + 1 })}
              value={ligne}
              multiline
              court
              submitBehavior="blurAndSubmit"
              maxLength={POINT_LONGUEUR_MAX}
              compteur
              autoFocus={ajoute && i === lignes.length - 1}
              onChangeText={(v) => onChanger(lignes.map((l, j) => (j === i ? v : l)))}
            />
          </View>
          <Appui
            onPress={() => onChanger(lignes.filter((_, j) => j !== i))}
            accessibilityRole="button"
            accessibilityLabel={t('app.devoirsEnseignant.retirerPoint', { numero: i + 1 })}
            className="mt-6 h-12 w-12 items-center justify-center"
          >
            <Icone de={X} couleur={couleurs.lettre} />
          </Appui>
        </View>
      ))}
      {ajout && lignes.length < POINTS_MAX ? (
        <Appui
          onPress={() => { setAjoute(true); onChanger([...lignes, '']); }}
          accessibilityRole="button"
          accessibilityLabel={t('app.devoirsEnseignant.ajouterPoint')}
          className="min-h-12 items-center justify-center rounded-petit border border-filet px-4"
        >
          <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.ajouterPoint')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
