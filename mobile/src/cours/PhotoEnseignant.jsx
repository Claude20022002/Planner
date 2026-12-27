// Rôle : visage d'un enseignant (MOB-24) : la photo qu'il a choisi de montrer, sinon ses initiales ; décoratif, le nom est écrit à côté.
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { initialesDe } from '../compte/photo';
import { photoDe } from './ficheCours';

/** `taille` : le diamètre en px ; le texte des initiales ne suit pas la taille du texte, le rond ne se déforme pas */
export default function PhotoEnseignant({ enseignant, taille = 64, fond = 'bg-fond' }) {
  const uri = photoDe(enseignant);
  const [illisible, setIllisible] = useState(null);
  const rond = { width: taille, height: taille, borderRadius: taille / 2 };
  return (
    <View className={`items-center justify-center overflow-hidden ${fond}`} style={rond} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {uri && illisible !== uri ? (
        <Image source={{ uri }} style={rond} resizeMode="cover" fadeDuration={0} onError={() => setIllisible(uri)} />
      ) : (
        <Text allowFontScaling={false} className={taille > 80 ? 'font-gras text-3xl text-lettre' : 'font-gras text-lg text-lettre'}>{initialesDe(enseignant.prenom, enseignant.nom)}</Text>
      )}
    </View>
  );
}
