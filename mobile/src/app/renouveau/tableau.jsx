// Rôle : écran du tableau de bord du renouveau : la date du jour en titre, la cloche des alertes à droite,
// puis la journée — la prochaine séance en fiche large, le trait de l'heure, le reste du jour, les changements
// récents. Les données viennent de useTableau ; le détail d'une séance, la liste des alertes et la semaine de
// la proposition sont ceux de l'application existante, dont aucune fonction n'est modifiée ici.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { formatDayLabel, toLocalISODate } from '../../../../shared/session.js';
import { useAuth } from '../../auth/AuthContext';
import Appui from '../../renouveau/Appui';
import Ecran from '../../renouveau/Ecran';
import EnTete from '../../renouveau/EnTete';
import Journee from '../../renouveau/Journee';
import Pastille from '../../renouveau/Pastille';
import { ICONES } from '../../renouveau/icones';
import { ESPACES, HAUTEURS } from '../../renouveau/jetons';
import { useTheme } from '../../renouveau/Theme';
import useTableau from '../../renouveau/useTableau';
import { ouvrirSeance } from '../../seance/ouvrir';

export default function Tableau() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const { utilisateur } = useAuth();
  const { vedette, duJour, alertes, etat, maintenant, charger } = useTableau(utilisateur);

  const Cloche = ICONES.cloche;
  // Le nombre d'alertes est un texte, jamais une couleur seule (RI-20) ; il est aussi dans le nom accessible
  const compte = !alertes.length ? null : alertes.length > 99 ? t('renouveau:commun.plusDe99') : String(alertes.length);
  const nomCloche = compte ? `${t('renouveau:onglets.alertes')}, ${t('renouveau:alertes.nonLues', { count: alertes.length })}` : t('renouveau:onglets.alertes');
  const retour = { surPress: () => (router.canGoBack() ? router.back() : router.replace('/renouveau')), nom: t('renouveau:commun.retour') };

  return (
    <Ecran defiler>
      <EnTete
        titre={formatDayLabel(toLocalISODate(maintenant), i18n.language)}
        sousTitre={t('renouveau:tableau.titre')}
        retour={retour}
        action={
          <Appui
            onPress={() => router.push('/alertes')}
            accessibilityRole="button"
            accessibilityLabel={nomCloche}
            styleZone={{ minWidth: HAUTEURS.cible, minHeight: HAUTEURS.cible, justifyContent: 'center' }}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: ESPACES[2] }}
          >
            <Cloche size={24} color={theme.lettre} accessibilityElementsHidden importantForAccessibility="no" />
            <Pastille texte={compte} />
          </Appui>
        }
      />
      <Journee
        vedette={vedette}
        duJour={duJour}
        changements={alertes}
        etat={etat}
        maintenant={maintenant}
        surSeance={(seance) => ouvrirSeance(router, seance)}
        surChangement={() => router.push('/alertes')}
        surReessayer={() => charger()}
        surVoirSemaine={() => router.push('/renouveau/semaine')}
      />
    </Ecran>
  );
}
