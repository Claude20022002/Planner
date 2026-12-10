// Rôle : changements récents du tableau de bord du renouveau : trois alertes au plus (reports, annulations),
// en dernier dans la journée. Le nombre d'alertes non lues est dit par la cloche de l'en-tête.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Fiche from './Fiche';
import Texte from './Texte';
import { ESPACES } from './jetons';

export const CHANGEMENTS_AFFICHES = 3;

/**
 * `alertes` : celles du serveur ({ id_notification, titre, message }) ; `surAppui` : la fiche devient une
 * zone touchable qui rend l'alerte.
 */
export default function Changements({ alertes = [], surAppui }) {
  const { t } = useTranslation();
  const liste = alertes.slice(0, CHANGEMENTS_AFFICHES);
  if (!liste.length) return null;
  return (
    <View style={{ gap: ESPACES[2] }}>
      <Texte variante="intertitre" accessibilityRole="header">
        {t('renouveau:tableau.changements')}
      </Texte>
      {liste.map((alerte) => (
        <Fiche
          key={alerte.id_notification}
          appuyer={surAppui ? () => surAppui(alerte) : undefined}
          accessibilityRole={surAppui ? 'button' : undefined}
          accessibilityLabel={`${alerte.titre}. ${alerte.message ?? ''}`.trim()}
          style={{ gap: ESPACES[1] }}
        >
          <Texte variante="intertitre" numberOfLines={2}>
            {alerte.titre}
          </Texte>
          {alerte.message ? (
            <Texte variante="secondaire" role="lettreDouce" numberOfLines={2}>
              {alerte.message}
            </Texte>
          ) : null}
        </Fiche>
      ))}
    </View>
  );
}
