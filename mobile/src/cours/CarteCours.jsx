// Rôle : rangée de « Mes cours », avec le nombre de supports, leurs auteurs et l'état de nouveauté.
import { I18nManager, Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `nouveau` : quelque chose est arrivé depuis ma dernière visite ; dit en texte, pas seulement en couleur (RI-20) */
export default function CarteCours({ cours, nouveau, resume, sousTitre: sousTitreDonne, tx, onPress }) {
  const { couleurs } = useTheme();
  const libelle = nouveau ? tx.carte.replace('{{nom}}', cours.nom_cours) : cours.nom_cours;
  const sousTitre = sousTitreDonne || (resume ? tx.resume(resume) : '');
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={[libelle, sousTitre].filter(Boolean).join(', ')} className="min-h-16 flex-row items-center gap-3 rounded-petit px-4 py-3">
      <View className="h-3 w-3 rounded-pilule" style={{ backgroundColor: lineColor(cours.code_cours) }} />
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={2}>{cours.nom_cours}</Text>
        {sousTitre ? <Text className="font-texte text-sm text-lettre-attenuee">{sousTitre}</Text> : null}
        {nouveau ? (
          <View className="flex-row">
            <View className="rounded-pilule bg-fond px-2 py-1">
              <Text className="font-gras text-xs text-accent">{tx.nouveau}</Text>
            </View>
          </View>
        ) : null}
      </View>
      <View style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
        <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
      </View>
    </Appui>
  );
}
