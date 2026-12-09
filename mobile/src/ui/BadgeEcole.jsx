// Rôle : badge de l'école connectée (logo et nom court) en haut de chaque onglet (§ 10, question 44) ; rien tant que le serveur n'a pas donné d'identité.
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { badgeEcole } from '../ecole';

/** Le logo vient du serveur de l'école ; s'il ne charge pas, le nom reste seul. Aucun nom ni logo n'est écrit ici. */
export default function BadgeEcole() {
  const badge = badgeEcole();
  const [logoEnPanne, setLogoEnPanne] = useState(false);
  if (!badge) return null;
  return (
    <View className="flex-row items-center gap-2 self-start" accessible accessibilityLabel={badge.nom}>
      {badge.logo && !logoEnPanne ? (
        <Image source={{ uri: badge.logo }} className="h-5 w-5 rounded-petit" resizeMode="contain" onError={() => setLogoEnPanne(true)} accessibilityIgnoresInvertColors />
      ) : null}
      <Text className="font-demi text-xs text-lettre-attenuee" numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {badge.nom}
      </Text>
    </View>
  );
}
