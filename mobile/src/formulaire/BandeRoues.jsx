// Rôle : la bande arrondie, d'un seul tenant, derrière les roues posées côte à côte (MOB-30, avenant 2).
import { View } from 'react-native';
import { VOISINS, useMesuresRoue } from './mesuresRoue';

export default function BandeRoues({ children }) {
  const { hauteur } = useMesuresRoue();
  return (
    <View className="flex-row px-2">
      <View pointerEvents="none" className="absolute inset-x-0 rounded-petit border border-filet bg-cellule" style={{ top: VOISINS * hauteur, height: hauteur, borderCurve: 'continuous' }} />
      {children}
    </View>
  );
}
