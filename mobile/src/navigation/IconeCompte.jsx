// Rôle : icône de l'onglet Compte (avenant 5, § 3.1) : la photo de l'étudiant, sinon ses initiales, dans un rond ; décorative, l'onglet porte son nom.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import UserRound from 'lucide-react-native/icons/user-round';
import { useAuth } from '../auth/AuthContext';
import { initialesDe, lirePhoto } from '../compte/photo';
import { useTheme } from '../theme';
import Icone from '../ui/Icone';
import { TAILLE_ICONE } from './barre';

/** Rond un peu plus grand que les icônes voisines, pour qu'un visage se reconnaisse */
const ROND = TAILLE_ICONE + 4;

/**
 * La photo est relue quand l'onglet change d'état : une photo changée dans le Compte paraît dans la
 * barre dès qu'on le quitte. Actif, le rond prend un liseré de la couleur du texte sur l'accent, pour
 * rester visible sur la pastille. Sans nom ni photo, l'icône d'une personne.
 */
export default function IconeCompte({ actif }) {
  const { couleurs } = useTheme();
  const { utilisateur } = useAuth();
  const id = utilisateur?.id_user;
  const [uri, setUri] = useState(null);
  useEffect(() => {
    let vivant = true;
    lirePhoto(id).then((chemin) => { if (vivant) setUri(chemin); }).catch(() => {});
    return () => { vivant = false; };
  }, [id, actif]);
  const initiales = initialesDe(utilisateur?.prenom, utilisateur?.nom);
  if (!uri && !initiales) {
    return <Icone de={UserRound} taille={TAILLE_ICONE} couleur={actif ? couleurs.surAccent : couleurs.lettre} epaisseur={actif ? 2.25 : 2} />;
  }
  const rond = {
    width: ROND,
    height: ROND,
    borderRadius: ROND / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.accent,
    borderWidth: actif ? 2 : 0,
    borderColor: couleurs.surAccent,
  };
  return (
    <View style={rond} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {uri ? (
        <Image source={{ uri }} style={{ width: ROND, height: ROND }} accessibilityIgnoresInvertColors />
      ) : (
        <Text allowFontScaling={false} className="font-demi" style={{ fontSize: 11, color: couleurs.surAccent }}>{initiales}</Text>
      )}
    </View>
  );
}
