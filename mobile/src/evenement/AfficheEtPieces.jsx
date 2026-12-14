// Rôle : affiche et pièces jointes d'un événement (lot 13g) : l'affiche en tête, touchée elle s'ouvre dans l'aperçu ; une ligne par pièce (nom, type, poids), qui ouvre l'aperçu. Sur données mobiles, rien ne part sans appui (avenant 6, lot 13i). Les lignes des pièces servent aussi aux projets (lot 13m) : la copie et la route sont données par l'écran.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import FileText from 'lucide-react-native/icons/file-text';
import ImageIcone from 'lucide-react-native/icons/image';
import { useModeTelechargement } from '../apercu/reseau';
import { formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import AfficheGardee from '../ui/AfficheGardee';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { detailFichier, obtenirAffiche, routeApercu } from './fichiers';

/** L'affiche en pleine largeur, lue depuis sa copie locale (ui/AfficheGardee.jsx). */
export function Affiche({ id, affiche, libelle, aide, ouvrir }) {
  return (
    <AfficheGardee
      cle={`evenement-${id}-${affiche.rang}-${affiche.taille}`}
      type={affiche.type}
      taille={affiche.taille}
      obtenir={(autorisee) => obtenirAffiche(id, affiche, autorisee)}
      libelle={libelle}
      aide={aide}
      ouvrir={() => ouvrir(routeApercu(id, affiche))}
    />
  );
}

/**
 * Une ligne par pièce jointe : icône, nom, puis « PDF, 1 Ko » ; sur données mobiles, « Télécharger (1 Ko) » si elle n'est pas gardée.
 * `copie(piece)` dit si la pièce est déjà sur le téléphone, `route(piece)` donne la route de l'aperçu (lot 13m).
 */
export function PiecesJointes({ pieces, aide, ouvrir, copie, route }) {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const mode = useModeTelechargement();
  return pieces.map((piece) => {
    const detail = detailFichier(piece);
    const image = typeof piece.type === 'string' && piece.type.startsWith('image/');
    const aTelecharger = mode === 'appui' && !copie(piece);
    const telecharger = aTelecharger ? t('app.pieces.telecharger', { taille: formatTaille(Number(piece.taille)) }) : null;
    return (
      <Appui
        key={piece.rang}
        onPress={() => ouvrir(route(piece))}
        accessibilityRole="button"
        accessibilityLabel={[piece.nom, detail, telecharger].filter(Boolean).join(', ')}
        accessibilityHint={aide}
        className="min-h-12 flex-row items-center gap-3 py-2"
      >
        <Icone de={image ? ImageIcone : FileText} taille={20} couleur={couleurs.accent} />
        <View className="flex-1">
          <Text className="font-demi text-base text-lettre" numberOfLines={2}>{piece.nom}</Text>
          {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
          {telecharger ? <Text className="mt-1 font-demi text-sm text-accent">{telecharger}</Text> : null}
        </View>
      </Appui>
    );
  });
}
