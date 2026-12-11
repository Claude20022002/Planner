// Rôle : hub du renouveau : la liste des écrans de la proposition, avec pour chacun son résumé. Ceux qui
// ne sont pas encore écrits sont annoncés sans lien. Aucune session ni serveur n'est demandé.
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Bouton from '../../renouveau/Bouton';
import Ecran from '../../renouveau/Ecran';
import EnTete from '../../renouveau/EnTete';
import Etiquette from '../../renouveau/Etiquette';
import Fiche from '../../renouveau/Fiche';
import Texte from '../../renouveau/Texte';
import { ChevronAvant } from '../../renouveau/icones';
import { ESPACES } from '../../renouveau/jetons';
import { useTheme } from '../../renouveau/Theme';

/** Les écrans de la proposition, dans l'ordre du plan ; `route` : null tant que l'écran n'est pas écrit */
const ENTREES = [
  { cle: 'connexion', route: '/renouveau/connexion' },
  { cle: 'tableau', route: '/renouveau/tableau' },
  { cle: 'semaine', route: '/renouveau/semaine' },
  { cle: 'scan', route: '/renouveau/scan' },
  { cle: 'alertes', route: null },
  { cle: 'apercu', route: '/renouveau/apercu' },
];

export default function Hub() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  return (
    <Ecran defiler>
      <EnTete titre={t('renouveau:hub.titre')} sousTitre={t('renouveau:hub.sousTitre')} />
      <Texte variante="secondaire" role="lettreDouce">
        {t('renouveau:hub.note')}
      </Texte>
      {ENTREES.map(({ cle, route }) => (
        <Fiche key={cle} appuyer={route ? () => router.push(route) : undefined} accessibilityRole={route ? 'button' : undefined}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACES[3] }}>
            <View style={{ flex: 1, gap: ESPACES[1] }}>
              <Texte variante="intertitre">{t(`renouveau:hub.entrees.${cle}.nom`)}</Texte>
              <Texte variante="secondaire" role="lettreDouce">
                {t(`renouveau:hub.entrees.${cle}.resume`)}
              </Texte>
            </View>
            {route ? (
              <ChevronAvant size={20} color={theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" />
            ) : (
              <Etiquette texte={t('renouveau:hub.aVenir')} />
            )}
          </View>
        </Fiche>
      ))}
      <Texte variante="legende" role="lettreDouce">
        {t('renouveau:hub.session')}
      </Texte>
      <Bouton variante="secondaire" titre={t('renouveau:hub.existant')} onPress={() => router.replace('/')} />
    </Ecran>
  );
}
