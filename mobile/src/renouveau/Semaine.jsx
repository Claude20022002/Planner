// Rôle : contenu de la semaine du renouveau : les jours et leurs fiches — événements, examens, puis séances —,
// le trait de l'heure dans le jour courant, et les quatre états (chargement, échec, vide, hors ligne). Il ne lit
// aucune donnée : l'écran lui donne celles du serveur, la galerie celles de l'essai.
import { Fragment, useMemo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { localeEcran } from '../../../shared/dates.js';
import { formatDayLabel, toLocalISODate } from '../../../shared/session.js';
import Bouton from './Bouton';
import EtatVide from './EtatVide';
import Evenement from './Evenement';
import Examen from './Examen';
import Seance from './Seance';
import Squelette from './Squelette';
import Texte from './Texte';
import TraitMaintenant from './TraitMaintenant';
import { repartirParJour } from './agenda';
import { useSquelette } from './attente';
import { ICONES } from './icones';
import { ESPACES } from './jetons';

const heure = (instant, langue) => new Date(instant).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });

/** Le rang de la séance devant laquelle poser le trait de l'heure : la première qui commence après maintenant */
const rangDuTrait = (seances, maintenant) => {
  const rang = seances.findIndex((seance) => seance.start && seance.start > maintenant);
  return rang === -1 ? seances.length : rang;
};

/**
 * `jours` : les six dates de la semaine ; `seances`, `evenements`, `examens` : ceux de la semaine ;
 * `etat` : { chargement, erreur, horsLigne, jamaisOuverte, le } ; `maintenant` : l'heure de l'école ;
 * `surSeance`, `surEvenement`, `surReessayer` : ce que font les appuis.
 */
export default function Semaine({ jours = [], seances = [], evenements = [], examens = [], etat, maintenant, surSeance, surEvenement, surReessayer, style }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language;
  const squelette = useSquelette(etat.chargement);
  const parJour = useMemo(() => (etat.chargement ? [] : repartirParJour({ seances, evenements, examens }, jours)), [etat.chargement, seances, evenements, examens, jours]);
  const vide = !etat.chargement && !etat.erreur && parJour.length === 0;
  const aujourdhui = toLocalISODate(maintenant);
  const libelle = heure(maintenant, langue);

  return (
    <View style={[{ gap: ESPACES[4] }, style]}>
      {etat.horsLigne && etat.le ? (
        <Texte variante="legende" role="lettreDouce">
          {t('renouveau:commun.horsLigne', { heure: heure(etat.le, langue) })}
        </Texte>
      ) : null}
      {etat.erreur ? (
        <View style={{ gap: ESPACES[3] }}>
          <Texte variante="corps">{t(etat.jamaisOuverte ? 'renouveau:semaine.jamaisOuverte' : 'renouveau:semaine.erreur')}</Texte>
          <Bouton variante="secondaire" titre={t('renouveau:commun.reessayer')} onPress={surReessayer} />
        </View>
      ) : null}
      {squelette ? <Squelette lignes={3} etiquette={t('renouveau:commun.chargement')} /> : null}
      {vide ? <EtatVide icone={ICONES.calendrier} titre={t('renouveau:semaine.vide')} texte={t('renouveau:semaine.videTexte')} /> : null}
      {parJour.map((jour) => {
        const estAujourdhui = jour.iso === aujourdhui;
        const trait = estAujourdhui && jour.seances.length ? rangDuTrait(jour.seances, maintenant) : null;
        const titre = estAujourdhui ? `${t('renouveau:semaine.aujourdhui')}, ${formatDayLabel(jour.iso, langue)}` : formatDayLabel(jour.iso, langue);
        return (
          <View key={jour.iso} style={{ gap: ESPACES[2] }}>
            <Texte variante="intertitre" accessibilityRole="header">
              {titre}
            </Texte>
            {jour.evenements.map((evenement, rang) => (
              <Evenement key={`e${evenement.id ?? rang}`} evenement={evenement} surAppui={surEvenement} />
            ))}
            {jour.examens.map((examen, rang) => (
              <Examen key={`x${examen.id ?? rang}`} examen={examen} />
            ))}
            {jour.seances.map((seance, rang) => (
              <Fragment key={seance.id ?? rang}>
                {trait === rang ? <TraitMaintenant libelle={libelle} /> : null}
                <Seance seance={seance} surAppui={surSeance} />
              </Fragment>
            ))}
            {trait === jour.seances.length ? <TraitMaintenant libelle={libelle} /> : null}
          </View>
        );
      })}
    </View>
  );
}
