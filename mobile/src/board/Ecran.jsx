// Rôle : en-tête commun du nouveau style (avenant 2, § 10) : titre sur le fond, badge de l'école sur les écrans racine, bouton retour à gauche des pages de détail.
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BadgeEcole from '../ui/BadgeEcole';

/**
 * Écran du nouveau style (avenant 2, § 10) : un titre net sur le fond, sans bandeau, puis le contenu.
 * Écran racine (onglet, `espaces` par défaut) : le badge de l'école (logo et nom court) au-dessus du
 * titre, et à droite les boutons de l'écran. Plus de bouton des espaces (essai du 9 déc.) : Planner
 * et la Bibliothèque sont déjà dans la barre et dans Ressources ; les sites web sont dans le Compte.
 * Écran de détail (`espaces={false}`) : pas de badge, et le bouton passé en `droite` (retour ou fermer)
 * se place à gauche du titre, là où le pouce et l'habitude l'attendent. `retour` force cette place, `droite`
 * garde la sienne, `ecole` force ou retire le badge.
 */
export default function Ecran({ titre, droite, retour, espaces = true, ecole = espaces, children }) {
  const marges = useSafeAreaInsets();
  const detail = !espaces;
  const gauche = retour ?? (detail ? droite : null);
  const aDroite = retour ? droite : detail ? null : droite;
  return (
    <View className="flex-1 bg-fond">
      <View className="px-4 pb-2" style={{ paddingTop: marges.top + 8 }}>
        {ecole ? (
          <View className="mb-0.5 min-h-[20px] justify-center">
            <BadgeEcole />
          </View>
        ) : null}
        <View className="flex-row items-center">
          {gauche ? <View className="-ms-3">{gauche}</View> : null}
          <Text
            className={detail || retour ? 'flex-1 font-gras text-xl text-lettre' : 'flex-1 font-gras text-3xl text-lettre'}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            // Un titre long ou agrandi tient sur deux lignes à la racine ; un détail garde son en-tête court
            numberOfLines={detail || retour ? 1 : 2}
          >
            {titre}
          </Text>
          {aDroite ? <View className="-me-3 flex-row items-center">{aDroite}</View> : null}
        </View>
      </View>
      {children}
    </View>
  );
}

/** Message d'état (vide, erreur, hors ligne) */
export function Message({ children, discret = false }) {
  return <Text className={discret ? 'px-4 py-2 font-texte text-sm text-lettre-attenuee' : 'p-4 font-texte text-base leading-6 text-lettre'}>{children}</Text>;
}
