// Rôle : bande des six jours de la semaine du renouveau : un repère, pas un bouton. Chaque jour montre son
// nom court, son numéro et le nombre de séances ; aujourd'hui est marqué par le mot « Aujourd'hui » et par
// un trait, jamais par la couleur seule (RI-20). Aucun appui : on change de semaine par les deux boutons.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { localeEcran } from '../../../shared/dates.js';
import { formatDayLabel, toLocalISODate } from '../../../shared/session.js';
import Texte from './Texte';
import { jourDeSeance } from './agenda';
import { ESPACES, TRAITS } from './jetons';
import { useTheme } from './Theme';

const dateDe = (iso) => {
  const [annee, mois, jour] = String(iso).split('-').map(Number);
  return new Date(annee, mois - 1, jour);
};
const nomCourt = (iso, langue) => new Intl.DateTimeFormat(localeEcran(langue), { weekday: 'short' }).format(dateDe(iso));
const numero = (iso, langue) => new Intl.DateTimeFormat(localeEcran(langue), { day: 'numeric' }).format(dateDe(iso));

/**
 * `jours` : les six dates « AAAA-MM-JJ » de la semaine ; `seances` : celles de la semaine ; `etat` : l'état
 * de l'écran — pendant un chargement, le nombre de séances n'est pas montré, il n'est pas encore connu ;
 * `maintenant` : l'heure de l'école.
 */
export default function BandeJours({ jours = [], seances = [], etat, maintenant, style }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const langue = i18n.language;
  const aujourdhui = toLocalISODate(maintenant);
  const charge = Boolean(etat?.chargement);
  return (
    <View style={[{ flexDirection: 'row', gap: ESPACES[1] }, style]}>
      {jours.map((iso) => {
        const estAujourdhui = iso === aujourdhui;
        const compte = charge ? null : seances.filter((seance) => jourDeSeance(seance) === iso).length;
        const role = estAujourdhui ? 'surSelection' : 'lettreDouce';
        const nom = [
          estAujourdhui ? t('renouveau:semaine.aujourdhui') : null,
          formatDayLabel(iso, langue),
          compte === null ? null : t('renouveau:semaine.nbSeances', { count: compte }),
        ]
          .filter(Boolean)
          .join(', ');
        return (
          <View
            key={iso}
            accessible
            accessibilityLabel={nom}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: ESPACES[1],
              paddingHorizontal: ESPACES[1],
              paddingVertical: ESPACES[2],
              borderTopWidth: TRAITS.accent,
              borderTopColor: estAujourdhui ? theme.action : 'transparent',
              backgroundColor: estAujourdhui ? theme.selection : 'transparent',
            }}
          >
            <Texte variante="legende" role={role} numberOfLines={2} style={{ textAlign: 'center' }}>
              {estAujourdhui ? t('renouveau:semaine.aujourdhui') : nomCourt(iso, langue)}
            </Texte>
            <Texte variante="intertitre" role={estAujourdhui ? 'surSelection' : 'lettre'}>
              {numero(iso, langue)}
            </Texte>
            {compte === null ? null : (
              <Texte variante="legende" role={role} numberOfLines={2} style={{ textAlign: 'center' }}>
                {t('renouveau:semaine.nbSeances', { count: compte })}
              </Texte>
            )}
          </View>
        );
      })}
    </View>
  );
}
