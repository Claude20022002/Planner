// Rôle : barre d'onglets flottante en pilule (avenant 2, § 10) : cinq colonnes égales, icône et libellé toujours visibles, pastille pleine derrière l'icône active.
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Compass from 'lucide-react-native/icons/compass';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Sun from 'lucide-react-native/icons/sun';
import { useTheme } from '../theme';
import { Verre } from '../verre/Verre';
import Icone from '../ui/Icone';
import { MARGE_COTE, PAD_PILULE, PASTILLE, PILULE_H, RETRECISSEMENT_MIN, TAILLE_ICONE, TAILLE_LIBELLE, ecartBas, routesVisibles, styleOnglet } from './barre';

const ICONES = { index: Sun, semaine: CalendarDays, scan: ScanLine, etudes: GraduationCap, ressources: Compass };

// Ombre légère sous la pilule : iOS seulement (sur Android, l'élévation d'un verre translucide se voit mal)
const OMBRE = Platform.OS === 'ios' ? { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } } : null;

/**
 * Le toucher d'un onglet suit le protocole de React Navigation : l'événement `tabPress` peut être
 * annulé (le Scanner s'y sert pour s'ouvrir par-dessus les onglets). Aucun mouvement au changement
 * d'onglet : un geste répété ne se fait pas attendre (avenant 2, § 5).
 * Chaque onglet montre son icône et son libellé, comme dans WhatsApp (chef, 9 déc.) : on reconnaît
 * chaque rubrique sans avoir à la toucher.
 */
export default function BarreOnglets({ state, descriptors, emitter, navigateToTab, insets }) {
  const { couleurs, verre } = useTheme();
  const cleActive = state.routes[state.index]?.key;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: MARGE_COTE, right: MARGE_COTE, bottom: ecartBas(insets?.bottom) }}>
      <View style={[{ borderRadius: PILULE_H / 2 }, OMBRE]}>
        <Verre style={{ borderRadius: PILULE_H / 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: verre.bord }} opacite={0.86}>
          <View role="tablist" style={{ flexDirection: 'row', alignItems: 'stretch', alignSelf: 'stretch', height: PILULE_H, padding: PAD_PILULE }}>
            {routesVisibles(state.routes).map((route) => {
              const actif = route.key === cleActive;
              const titre = descriptors[route.key]?.options.title ?? route.name;
              const appuyer = () => {
                const evenement = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!actif && !evenement.defaultPrevented) navigateToTab(route.key);
              };
              return (
                <Onglet
                  key={route.key}
                  nom={route.name}
                  titre={titre}
                  actif={actif}
                  appuyer={appuyer}
                  appuyerLong={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
                  couleurs={couleurs}
                />
              );
            })}
          </View>
        </Verre>
      </View>
    </View>
  );
}

function Onglet({ nom, titre, actif, appuyer, appuyerLong, couleurs }) {
  const [appuye, setAppuye] = useState(false);
  // La place de l'onglet est portée par une vue simple, en style fixe : le style en fonction d'un
  // Pressable n'était pas appliqué sur téléphone (essai du 9 déc. : onglets tassés à gauche)
  return (
    <View style={styleOnglet()}>
      <Pressable
        onPress={appuyer}
        onLongPress={appuyerLong}
        onPressIn={() => setAppuye(true)}
        onPressOut={() => setAppuye(false)}
        accessibilityRole="tab"
        accessibilityState={{ selected: actif }}
        accessibilityLabel={titre}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, opacity: appuye ? 0.7 : 1 }}
      >
        <View
          className={actif ? 'items-center justify-center rounded-pilule bg-accent' : 'items-center justify-center rounded-pilule'}
          style={{ width: PASTILLE.largeur, height: PASTILLE.hauteur }}
        >
          <Icone de={ICONES[nom]} taille={TAILLE_ICONE} couleur={actif ? couleurs.surAccent : couleurs.lettre} epaisseur={actif ? 2.25 : 2} />
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={RETRECISSEMENT_MIN}
          maxFontSizeMultiplier={1.2}
          className={actif ? 'font-demi text-accent' : 'font-moyen text-lettre'}
          style={{ fontSize: TAILLE_LIBELLE, paddingHorizontal: 2 }}
        >
          {titre}
        </Text>
      </Pressable>
    </View>
  );
}
