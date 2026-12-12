// Rôle : groupe « Sur le web » du Compte. Chaque ligne ouvre le site déjà connecté, sans feuille.
import { Text, View } from 'react-native';
import ExternalLink from 'lucide-react-native/icons/external-link';
import { adresseEspace } from '../../../shared/espaces.js';
import { ouvrirSurLeWeb } from '../espaces/ouvrir';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { espacesPourLeWeb } from './surLeWeb';

const langueDe = (langue) => ((langue || '').startsWith('en') ? 'en' : 'fr');

/** Une ligne par espace web. L'icône est un lien externe, pas un chevron. */
export default function GroupeSurLeWeb({ role, textes, langue }) {
  const { couleurs } = useTheme();
  const lignes = espacesPourLeWeb(role);
  const lang = langueDe(langue);
  if (lignes.length === 0) return null;
  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{textes.surLeWeb}</Text>
      <Text className="px-4 pb-1 font-texte text-sm text-lettre-attenuee">{textes.surLeWebAide}</Text>
      {lignes.map((espace, index) => (
        <View key={espace.code}>
          {index > 0 ? <View className="ms-4 h-px bg-filet" /> : null}
          <Appui
            onPress={() => ouvrirSurLeWeb(adresseEspace(espace.code, { role }), couleurs)}
            accessibilityRole="link"
            accessibilityLabel={espace.titre[lang]}
            className="min-h-12 flex-row items-center gap-3 px-4 py-3"
          >
            <Text className="flex-1 font-texte text-base text-lettre">{espace.titre[lang]}</Text>
            <Icone de={ExternalLink} taille={20} couleur={couleurs.lettreAttenuee} />
          </Appui>
        </View>
      ))}
    </View>
  );
}
