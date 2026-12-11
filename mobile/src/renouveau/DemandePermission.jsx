// Rôle : permission de la caméra du renouveau : ce qu'elle sert, et l'action pour l'accorder. Tant que
// l'appareil ne l'a pas donnée, le scan n'a pas de caméra : l'écran le dit au lieu de montrer un cadre vide.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Bouton from './Bouton';
import Texte from './Texte';
import { ICONES } from './icones';
import { ESPACES, MARGE } from './jetons';
import { useTheme } from './Theme';

/**
 * `peutDemander` : la demande est encore possible (premier lancement) ; sinon l'étudiant l'a refusée et
 * seule l'ouverture des réglages peut la rendre.
 */
export default function DemandePermission({ peutDemander = true, surAutoriser, surReglages, style }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const Icone = peutDemander ? ICONES.camera : ICONES.cameraBarree;
  return (
    <View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACES[4], paddingHorizontal: MARGE }, style]}>
      <Icone size={40} color={theme.surFondSombre} accessibilityElementsHidden importantForAccessibility="no" />
      {peutDemander ? null : (
        <Texte variante="intertitre" teinte={theme.surFondSombre} style={{ textAlign: 'center' }}>
          {t('renouveau:scan.refuse')}
        </Texte>
      )}
      <Texte variante="corps" teinte={theme.surFondSombre} style={{ textAlign: 'center' }}>
        {t('renouveau:scan.permission')}
      </Texte>
      <Bouton
        titre={t(peutDemander ? 'renouveau:scan.autoriser' : 'renouveau:scan.reglages')}
        onPress={peutDemander ? surAutoriser : surReglages}
        style={{ alignSelf: 'stretch' }}
      />
    </View>
  );
}
