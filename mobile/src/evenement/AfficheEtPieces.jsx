// Rôle : affiche et pièces jointes d'un événement (lot 13g) : l'affiche en tête, touchée elle s'ouvre dans l'aperçu ; une ligne par pièce (nom, type, poids), qui ouvre l'aperçu.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import ImageIcone from 'lucide-react-native/icons/image';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { detailFichier, obtenirAffiche, routeApercu } from './fichiers';

/** L'affiche en pleine largeur, au ratio de l'image, lue depuis sa copie locale ; rien tant qu'elle n'est pas là, ni si elle échoue. */
export function Affiche({ id, affiche, libelle, aide, ouvrir }) {
  const [ratio, setRatio] = useState(3 / 4);
  const cle = `${id}-${affiche.rang}-${affiche.taille}`;
  // Ce qui est lu vaut pour une seule affiche : une autre clé repart de rien
  const [lecture, setLecture] = useState({ cle: null, uri: null, echec: false });
  const { uri, echec } = lecture.cle === cle ? lecture : { uri: null, echec: false };

  useEffect(() => {
    let actif = true;
    obtenirAffiche(id, affiche).then(
      (fichier) => actif && setLecture({ cle, uri: fichier.uri, echec: false }),
      () => actif && setLecture({ cle, uri: null, echec: true })
    );
    return () => {
      actif = false;
    };
    // `affiche` est lu par sa clé (rang et taille) : un nouvel objet identique ne relance pas la lecture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  if (echec || !uri) return null;
  return (
    <Appui
      onPress={() => ouvrir(routeApercu(id, affiche))}
      accessibilityRole="imagebutton"
      accessibilityLabel={libelle}
      accessibilityHint={aide}
      className="overflow-hidden rounded-petit bg-cellule"
    >
      <Image
        source={{ uri }}
        onLoad={(e) => {
          const { width, height } = e.nativeEvent.source ?? {};
          if (width && height) setRatio(width / height);
        }}
        onError={() => setLecture({ cle, uri: null, echec: true })}
        resizeMode="contain"
        accessible={false}
        className="w-full"
        style={{ aspectRatio: ratio }}
      />
    </Appui>
  );
}

/** Une ligne par pièce jointe : icône, nom, puis « PDF, 1 Ko ». */
export function PiecesJointes({ id, pieces, aide, ouvrir }) {
  const { couleurs } = useTheme();
  return pieces.map((piece) => {
    const detail = detailFichier(piece);
    const image = typeof piece.type === 'string' && piece.type.startsWith('image/');
    return (
      <Appui
        key={piece.rang}
        onPress={() => ouvrir(routeApercu(id, piece))}
        accessibilityRole="button"
        accessibilityLabel={[piece.nom, detail].filter(Boolean).join(', ')}
        accessibilityHint={aide}
        className="min-h-12 flex-row items-center gap-3 py-2"
      >
        <Icone de={image ? ImageIcone : FileText} taille={20} couleur={couleurs.accent} />
        <View className="flex-1">
          <Text className="font-demi text-base text-lettre" numberOfLines={2}>{piece.nom}</Text>
          {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
        </View>
      </Appui>
    );
  });
}
