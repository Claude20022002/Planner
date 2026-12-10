// Rôle : contenu du tableau de bord du renouveau : la prochaine séance en fiche large, le trait de l'heure,
// le reste de la journée, les changements récents, et les quatre états (chargement, échec, vide, hors ligne).
// Il ne lit aucune donnée : l'écran lui donne celles du serveur, la galerie celles de l'essai.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { localeEcran } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import Bouton from './Bouton';
import Changements from './Changements';
import EtatVide from './EtatVide';
import Seance from './Seance';
import Squelette from './Squelette';
import Texte from './Texte';
import TraitMaintenant from './TraitMaintenant';
import Vedette from './Vedette';
import { useSquelette } from './attente';
import { ICONES } from './icones';
import { ESPACES } from './jetons';

const heure = (instant, langue) => new Date(instant).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });

/**
 * `vedette` : { session, phase } ou null ; `duJour` : les autres séances d'aujourd'hui ; `changements` : les
 * alertes ; `etat` : { chargement, erreur, horsLigne, le } ; `maintenant` : l'heure de l'école ;
 * `surSeance`, `surChangement`, `surReessayer`, `surVoirSemaine` : ce que font les appuis. `surVoirSemaine`
 * est facultatif : sans lui, l'état vide n'a pas d'action.
 */
export default function Journee({ vedette, duJour = [], changements = [], etat, maintenant, surSeance, surChangement, surReessayer, surVoirSemaine, style }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language;
  const squelette = useSquelette(etat.chargement);
  const vide = !etat.chargement && !etat.erreur && !vedette && duJour.length === 0;
  const trait = Boolean(vedette) && vedette.session.date === toLocalISODate(maintenant);
  return (
    <View style={[{ gap: ESPACES[4] }, style]}>
      {etat.horsLigne && etat.le ? (
        <Texte variante="legende" role="lettreDouce">
          {t('renouveau:commun.horsLigne', { heure: heure(etat.le, langue) })}
        </Texte>
      ) : null}
      {etat.erreur ? (
        <View style={{ gap: ESPACES[3] }}>
          <Texte variante="corps">{t('renouveau:tableau.erreur')}</Texte>
          <Bouton variante="secondaire" titre={t('renouveau:commun.reessayer')} onPress={surReessayer} />
        </View>
      ) : null}
      {squelette ? (
        <View style={{ gap: ESPACES[2] }}>
          <Squelette lignes={1} hauteur={132} etiquette={t('renouveau:commun.chargement')} />
          <Squelette lignes={2} etiquette={t('renouveau:commun.chargement')} />
        </View>
      ) : null}
      {vide ? (
        <EtatVide
          icone={ICONES.calendrier}
          titre={t('renouveau:tableau.aucune')}
          texte={t('renouveau:tableau.aucuneTexte')}
          action={surVoirSemaine ? t('renouveau:tableau.voirSemaine') : undefined}
          onAction={surVoirSemaine}
        />
      ) : null}
      {vedette ? <Vedette seance={vedette.session} phase={vedette.phase} maintenant={maintenant} surAppui={surSeance} /> : null}
      {trait ? <TraitMaintenant libelle={heure(maintenant, langue)} /> : null}
      {duJour.length ? (
        <View style={{ gap: ESPACES[2] }}>
          <Texte variante="intertitre" accessibilityRole="header">
            {t('renouveau:tableau.plusTard')}
          </Texte>
          {duJour.map((seance) => (
            <Seance key={seance.id} seance={seance} surAppui={surSeance} />
          ))}
        </View>
      ) : null}
      <Changements alertes={changements} surAppui={surChangement} />
    </View>
  );
}
