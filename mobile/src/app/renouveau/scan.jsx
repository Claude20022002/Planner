// Rôle : écran de scan du renouveau : la permission et la caméra de l'existant (expo-camera), l'aiguillage du
// code lu (useScan) et le contenu présentatif (Scan). Le thème sombre est imposé : l'écran est posé sur
// l'image de la caméra, dont le fond est sombre dans les deux modes. Aucune fonction de l'existant n'est modifiée.
import { Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import Scan from '../../renouveau/Scan';
import useScan from '../../renouveau/useScan';
import { ThemeImpose, useTheme } from '../../renouveau/Theme';

function ScanSurFondSombre({ permission, surDemander }) {
  const router = useRouter();
  const theme = useTheme();
  const { resultat, lire, recommencer } = useScan();
  const fermer = () => (router.canGoBack() ? router.back() : router.replace('/renouveau'));
  // La caméra ne lit plus rien une fois un résultat affiché : « Scanner un autre code » la relance
  const camera = permission?.granted && !resultat ? (
    <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={lire} />
  ) : null;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.fondSombre }}>
      <Scan
        permission={permission}
        resultat={resultat}
        camera={camera}
        surFermer={fermer}
        surAutoriser={() => surDemander()}
        surReglages={() => Linking.openSettings()}
        surRecommencer={recommencer}
        surChangementTelephone={() => router.replace('/telephone')}
      />
    </SafeAreaView>
  );
}

export default function ScanEcran() {
  const [permission, demanderPermission] = useCameraPermissions();
  return (
    <ThemeImpose>
      <ScanSurFondSombre permission={permission} surDemander={demanderPermission} />
    </ThemeImpose>
  );
}
