// Rôle : barre d'onglets flottante en pilule (avenant 2, § 10) : verre détaché des bords, pastille pleine sous l'onglet actif qui seul montre son libellé.
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Compass from 'lucide-react-native/icons/compass';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Sun from 'lucide-react-native/icons/sun';
import { useTheme } from '../theme';
import { Verre } from '../verre/Verre';
import Icone from '../ui/Icone';
import {
  ECART_ICONE_LIBELLE, LARGEUR_MIN_ONGLET, MARGE_COTE, PAD_ACTIF, PAD_PILULE, PILULE_H, TAILLE_ICONE, TAILLE_ICONE_ACTIVE,
  TAILLE_ICONE_SCAN, TAILLE_LIBELLE, ecartBas, routesVisibles,
} from './barre';

const ICONES = { index: Sun, semaine: CalendarDays, scan: ScanLine, etudes: GraduationCap, ressources: Compass };

// Ombre légère sous la pilule : iOS seulement (sur Android, l'élévation d'un verre translucide se voit mal)
const OMBRE = Platform.OS === 'ios' ? { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } } : null;

/**
 * Le toucher d'un onglet suit le protocole de React Navigation : l'événement `tabPress` peut être
 * annulé (le Scanner s'y sert pour s'ouvrir par-dessus les onglets). Aucun mouvement au changement
 * d'onglet : un geste répété ne se fait pas attendre (avenant 2, § 5).
 */
export default function BarreOnglets({ state, descriptors, emitter, navigateToTab, insets }) {
  const { couleurs, verre } = useTheme();
  const cleActive = state.routes[state.index]?.key;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: MARGE_COTE, right: MARGE_COTE, bottom: ecartBas(insets?.bottom) }}>
      <View style={[{ borderRadius: PILULE_H / 2 }, OMBRE]}>
        <Verre style={{ borderRadius: PILULE_H / 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: verre.bord }} opacite={0.72}>
          <View role="tablist" className="flex-row items-center" style={{ height: PILULE_H, padding: PAD_PILULE }}>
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
  const scan = nom === 'scan';
  const couleur = actif ? couleurs.surAccent : scan ? couleurs.accent : couleurs.lettreAttenuee;
  const taille = actif ? TAILLE_ICONE_ACTIVE : scan ? TAILLE_ICONE_SCAN : TAILLE_ICONE;
  return (
    <Pressable
      onPress={appuyer}
      onLongPress={appuyerLong}
      accessibilityRole="tab"
      accessibilityState={{ selected: actif }}
      accessibilityLabel={titre}
      style={({ pressed }) => ({
        // Les onglets au repos se partagent la place ; l'actif prend celle de son libellé et le coupe au besoin
        flexGrow: actif ? 0 : 1,
        flexShrink: actif ? 1 : 0,
        flexBasis: actif ? 'auto' : LARGEUR_MIN_ONGLET,
        minWidth: LARGEUR_MIN_ONGLET,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        className={actif ? 'h-[52px] flex-row items-center justify-center rounded-pilule bg-accent' : 'h-[52px] flex-row items-center justify-center rounded-pilule'}
        style={actif ? { paddingHorizontal: PAD_ACTIF, gap: ECART_ICONE_LIBELLE } : null}
      >
        <Icone de={ICONES[nom]} taille={taille} couleur={couleur} epaisseur={actif ? 2.25 : 2} />
        {actif ? (
          <Text numberOfLines={1} maxFontSizeMultiplier={1.2} className="flex-shrink font-demi text-sur-accent" style={{ fontSize: TAILLE_LIBELLE }}>
            {titre}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
