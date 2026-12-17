// Rôle : une ligne du fil des alertes (lot 13o) : un rond au logo du module (repli : une cloche) avec la pastille du type en bas à droite, le titre, le texte, la date relative ; non lue, fond teinté de l'accent et point à droite.
import { Text, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LocalSvg } from 'react-native-svg/css';
import Bell from 'lucide-react-native/icons/bell';
import { logoModule } from '../navigation/logosModules';
import { SEUIL_LISTE } from '../semaine/repli';
import { fondNonLue, fondTeinte, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateRelative } from './dates';
import { ICONES_PASTILLES } from './icones';
import { textesAlertes } from './liste';

const ROND = 48;
const PASTILLE = 20;

/** Rond et pastille : décoratifs, la ligne dit déjà ce qu'ils montrent. */
function Rond({ apparence, fondLigne }) {
  const theme = useTheme();
  const { couleurs } = theme;
  const logo = apparence.module ? logoModule(apparence.module) : null;
  const Pastille = ICONES_PASTILLES[apparence.pastille] ?? ICONES_PASTILLES.info;
  return (
    <View style={{ width: ROND, height: ROND }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ width: ROND, height: ROND, borderRadius: ROND / 2, overflow: 'hidden', backgroundColor: fondTeinte(theme, couleurs.accent) }} className="items-center justify-center">
        {logo ? <LocalSvg asset={logo} width={ROND} height={ROND} /> : <Icone de={Bell} taille={24} couleur={couleurs.accent} />}
      </View>
      <View
        style={{ position: 'absolute', right: -4, bottom: -4, width: PASTILLE + 4, height: PASTILLE + 4, borderRadius: (PASTILLE + 4) / 2, backgroundColor: couleurs.accent, borderWidth: 2, borderColor: fondLigne }}
        className="items-center justify-center"
      >
        <Icone de={Pastille} taille={12} couleur={couleurs.surAccent} epaisseur={2.5} />
      </View>
    </View>
  );
}

/** `maintenant` vient de l'écran : toutes les lignes se lisent à la même minute. */
export default function LigneFil({ element: e, maintenant, onPress }) {
  const { i18n } = useTranslation();
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const tx = textesAlertes(i18n.language);
  const date = dateRelative(e.date, maintenant, i18n.language);
  const fond = e.lue ? theme.couleurs.cellule : fondNonLue(theme);
  // À partir de 1,3 le texte n'est plus coupé : rien ne se perd à 200 %
  const lignes = (fontScale || 1) >= SEUIL_LISTE ? undefined : 3;
  const libelle = [e.lue ? null : tx.enTete, e.titre, e.texte, date].filter(Boolean).join('. ');
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      style={{ backgroundColor: fond }}
      className="min-h-12 flex-row items-start gap-3 px-4 py-3"
    >
      <Rond apparence={e.apparence} fondLigne={fond} />
      <View className="flex-1">
        <Text className={`text-base text-lettre ${e.lue ? 'font-texte' : 'font-demi'}`}>{e.titre}</Text>
        {e.texte ? <Text className="mt-1 font-texte text-sm leading-5 text-lettre-attenuee" numberOfLines={lignes}>{e.texte}</Text> : null}
        {date ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{date}</Text> : null}
      </View>
      {e.lue ? null : <View style={{ width: 10, height: 10 }} className="mt-2 rounded-pilule bg-accent" accessible={false} importantForAccessibility="no" />}
    </Appui>
  );
}
