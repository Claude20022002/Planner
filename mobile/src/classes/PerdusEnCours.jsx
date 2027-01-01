// Rôle : combien d'étudiants sont perdus en ce moment, pour l'enseignant de la séance (COU-20) : un nombre, jamais un nom, relu toutes les 15 secondes.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { textesPerdus, usePerdus } from '../cours/perdus';

export const RELECTURE_MS = 15000;
const delai = () => RELECTURE_MS;

export default function PerdusEnCours({ idCours, idGroupe }) {
  const { i18n } = useTranslation();
  const tx = textesPerdus(i18n.language);
  const { vue, coupee } = usePerdus(idCours, idGroupe, delai);
  if (!vue) return null;
  const phrase = vue.perdus === null ? tx.peu(vue.seuil) : tx.nombre(vue.perdus, vue.effectif);
  return (
    <View className="mx-4 mb-4 gap-1 rounded-petit bg-cellule p-4" accessible accessibilityLabel={[tx.titreProf, phrase, coupee ? tx.coupee : null].filter(Boolean).join('. ')}>
      <Text className="font-texte text-sm text-lettre-attenuee">{tx.titreProf}</Text>
      <Text className={vue.perdus === null ? 'font-texte text-base text-lettre' : 'font-gras text-lg text-lettre'}>{phrase}</Text>
      {coupee ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.coupee}</Text> : null}
    </View>
  );
}
