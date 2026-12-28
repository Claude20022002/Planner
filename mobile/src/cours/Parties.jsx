// Rôle : pastilles des parties d'un cours (Flux, Supports, Questions), en tête de l'espace ; elles défilent à l'horizontale à 320 dp et texte à 200 % (Q5).
import { ScrollView, Text } from 'react-native';
import Appui from '../ui/Appui';

// Le conteneur d'une ScrollView ne passe pas par NativeWind ici : un style simple, sans gauche ni droite
const CONTENU = { gap: 8, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 };
// Une ScrollView prend ou cède la hauteur libre : posée au-dessus d'une autre, elle s'écrasait sous une longue liste, ou laissait un vide sous une courte (essai iPhone du 27 déc.)
const HAUTEUR_FIXE = { flexGrow: 0, flexShrink: 0 };

/**
 * `parties` : [{ cle, libelle }] ; `active` : la clé choisie. Sans animation : changer de partie est
 * un geste répété (avenant 2, § 5). La partie choisie se lit au fond, à la graisse et au soulignement,
 * jamais à la seule couleur (RI-20).
 */
export default function Parties({ parties, active, onChoisir, libelle }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={libelle}
      style={HAUTEUR_FIXE}
      contentContainerStyle={CONTENU}
    >
      {parties.map((p) => {
        const choisie = p.cle === active;
        return (
          <Appui
            key={p.cle}
            onPress={() => onChoisir(p.cle)}
            accessibilityRole="tab"
            accessibilityState={{ selected: choisie }}
            accessibilityLabel={p.libelle}
            className={`min-h-12 items-center justify-center rounded-pilule px-4 ${choisie ? 'bg-accent' : 'bg-cellule'}`}
          >
            <Text className={choisie ? 'font-gras text-base text-sur-accent underline' : 'font-demi text-base text-lettre'}>{p.libelle}</Text>
          </Appui>
        );
      })}
    </ScrollView>
  );
}
