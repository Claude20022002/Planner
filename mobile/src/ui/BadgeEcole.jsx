// Rôle : badge de l'école connectée (son logo, ou à défaut son nom court) en haut de chaque onglet (§ 10, question 44) ; rien tant que le serveur n'a pas donné d'identité.
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { HAUTEUR_LOGO, badgeEcole, largeurLogo } from '../ecole';

/**
 * Le logo vient du serveur de l'école. Il porte déjà le nom, qui n'est donc écrit que sans logo ou s'il ne charge
 * pas (chef, 9 déc. : « le titre se répète »). Le lecteur d'écran lit toujours le nom. Aucun nom ni logo n'est écrit ici.
 */
export default function BadgeEcole() {
  const badge = badgeEcole();
  const [logoEnPanne, setLogoEnPanne] = useState(false);
  // Carré tant que l'image n'a pas donné sa taille, puis ses proportions (un logo en largeur n'est plus réduit à une vignette)
  const [largeur, setLargeur] = useState(HAUTEUR_LOGO);
  if (!badge) return null;
  const avecLogo = Boolean(badge.logo) && !logoEnPanne;
  return (
    <View className="flex-row items-center gap-2 self-start" accessible accessibilityLabel={badge.nom}>
      {avecLogo ? (
        <Image
          source={{ uri: badge.logo }}
          style={{ height: HAUTEUR_LOGO, width: largeur }}
          resizeMode="contain"
          onLoad={(e) => setLargeur(largeurLogo(e.nativeEvent?.source?.width, e.nativeEvent?.source?.height))}
          onError={() => setLogoEnPanne(true)}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text className="font-demi text-xs text-lettre-attenuee" numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {badge.nom}
        </Text>
      )}
    </View>
  );
}
