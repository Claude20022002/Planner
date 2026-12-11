// Rôle : contenu présentatif du scan du renouveau : le bandeau de titre sur fond sombre avec la croix
// « Fermer », puis l'un des quatre états — l'attente de la permission, la permission à demander ou refusée,
// la lecture (caméra, viseur, consigne sur un voile), le résultat. Il ne lit ni la caméra ni le réseau : la
// route lui donne la caméra et le résultat, la galerie des données fictives.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from './Appui';
import DemandePermission from './DemandePermission';
import ResultatScan from './ResultatScan';
import Texte from './Texte';
import Viseur from './Viseur';
import { ICONES } from './icones';
import { ESPACES, HAUTEURS, MARGE, RAYONS } from './jetons';
import { useTheme } from './Theme';

/**
 * `permission` : celle d'expo-camera (null tant qu'elle n'est pas connue) ; `resultat` : ce qu'a donné le
 * code lu ; `camera` : la vue caméra, posée sous le viseur ; les `sur…` : ce que font les appuis.
 */
export default function Scan({ permission, resultat, camera, surFermer, surAutoriser, surReglages, surRecommencer, surChangementTelephone, style }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const centre = { flex: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACES[4], paddingHorizontal: MARGE };

  let contenu;
  if (!permission) {
    contenu = (
      <View accessible accessibilityRole="progressbar" accessibilityLabel={t('renouveau:commun.chargement')} style={centre}>
        <Viseur />
        <Texte variante="secondaire" teinte={theme.surFondSombre}>
          {t('renouveau:commun.chargement')}
        </Texte>
      </View>
    );
  } else if (!permission.granted) {
    contenu = <DemandePermission peutDemander={Boolean(permission.canAskAgain)} surAutoriser={surAutoriser} surReglages={surReglages} />;
  } else if (resultat) {
    contenu = (
      <ResultatScan
        resultat={resultat}
        surFermer={surFermer}
        surRecommencer={surRecommencer}
        surChangementTelephone={surChangementTelephone}
      />
    );
  } else {
    contenu = (
      <View style={{ flex: 1 }}>
        {camera}
        <View pointerEvents="none" style={[centre, { paddingBottom: ESPACES[6] }]}>
          <Viseur />
          <View style={{ backgroundColor: theme.voile, borderRadius: RAYONS.fiche, paddingHorizontal: ESPACES[4], paddingVertical: ESPACES[3] }}>
            <Texte variante="corps" teinte={theme.surFondSombre} style={{ textAlign: 'center' }}>
              {t('renouveau:scan.consigne')}
            </Texte>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[{ flex: 1, backgroundColor: theme.fondSombre }, style]}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: ESPACES[3],
          minHeight: HAUTEURS.entete,
          paddingHorizontal: MARGE,
          paddingTop: ESPACES[3],
          paddingBottom: ESPACES[2],
        }}
      >
        <Texte variante="titreEcran" teinte={theme.surFondSombre} accessibilityRole="header">
          {t('renouveau:scan.titre')}
        </Texte>
        <Appui
          onPress={surFermer}
          accessibilityRole="button"
          accessibilityLabel={t('renouveau:commun.fermer')}
          styleZone={{ minWidth: HAUTEURS.cible, minHeight: HAUTEURS.cible, justifyContent: 'center' }}
          style={{ alignItems: 'center', justifyContent: 'center' }}
        >
          <ICONES.fermer size={24} color={theme.surFondSombre} accessibilityElementsHidden importantForAccessibility="no" />
        </Appui>
      </View>
      {contenu}
    </View>
  );
}
