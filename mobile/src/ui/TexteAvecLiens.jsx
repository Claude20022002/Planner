// Rôle : afficher un texte sélectionnable et ses liens touchables avec le kit mobile.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ouvrirAdresse } from '../espaces/ouvrir';
import { CIBLE_TACTILE, useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';
import { decouperLiens } from './liensTexte';

const STYLE_TEXTE = 'font-texte text-base leading-6 text-lettre';
const CIBLE = { minWidth: CIBLE_TACTILE, minHeight: CIBLE_TACTILE };

function PastilleLien({ adresse, site, couleurs, t }) {
  // Chargées au rendu : les écrans qui montrent un texte sans lien n'ont pas à les simuler dans leurs tests.
  const ArrowUpRight = require('lucide-react-native/icons/arrow-up-right').default;
  const Link2 = require('lucide-react-native/icons/link-2').default;
  return (
    <Appui
      onPress={() => ouvrirAdresse(adresse, couleurs)}
      accessibilityRole="link"
      accessibilityLabel={site}
      accessibilityHint={t('app.liens.ouvrirNavigateur')}
      exterieur="max-w-full rounded-pilule border border-bord focus:border-accent"
      className="flex-row items-center justify-center gap-2 rounded-pilule bg-cellule px-3 py-2"
      style={CIBLE}
    >
      <Icone de={Link2} taille={16} />
      <Text className="shrink font-demi text-sm text-lettre" style={{ writingDirection: 'ltr' }}>{site}</Text>
      <Icone de={ArrowUpRight} taille={16} />
    </Appui>
  );
}

/** Les liens ont leur propre cible accessible, les retours à la ligne restent ceux du texte. */
export default function TexteAvecLiens({ texte, className = STYLE_TEXTE }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const lignes = (texte ?? '').split(/\r\n?|\n/).map(decouperLiens);
  if (!lignes.some((ligne) => ligne.some((segment) => segment.adresse))) {
    return <Text selectable className={className}>{texte}</Text>;
  }
  return (
    <View>
      {lignes.map((ligne, numero) => (
        ligne.some((segment) => segment.adresse) ? (
          <View key={numero} className="flex-row flex-wrap items-center">
            {ligne.map((segment, position) => (
              segment.adresse
                ? <PastilleLien key={position} {...segment} couleurs={couleurs} t={t} />
                : <Text key={position} selectable className={`${className} max-w-full`}>{segment.texte}</Text>
            ))}
          </View>
        ) : (
          <Text key={numero} selectable className={className}>{ligne[0]?.texte ?? '\u00a0'}</Text>
        )
      ))}
    </View>
  );
}
