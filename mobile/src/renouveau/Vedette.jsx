// Rôle : la séance en vedette du tableau de bord du renouveau : la prochaine, ou celle en cours, en fiche
// large : l'heure, la matière, la salle, l'état et le temps qui reste. C'est la version longue du gabarit
// unique de séance (RI-10), pas une autre apparence.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatDayLabel, relativeTo, toLocalISODate } from '../../../shared/session.js';
import Etiquette from './Etiquette';
import Fiche from './Fiche';
import Texte from './Texte';
import { ESPACES } from './jetons';

/**
 * `seance` : une séance normalisée (start, end, startLabel, endLabel, course, courseType, room, status,
 * date, distanciel) ; `phase` : 'live' (en cours) ou 'next' (prochaine) ; `maintenant` : l'heure de l'école ;
 * `surAppui` : la fiche devient une zone touchable qui rend la séance.
 */
export default function Vedette({ seance, phase, maintenant, surAppui }) {
  const { t, i18n } = useTranslation();
  const enCours = phase === 'live';
  const statut = seance.status ?? 'planifie';
  const phaseTexte = t(enCours ? 'renouveau:tableau.enCours' : 'renouveau:tableau.prochaine');
  const duree = relativeTo(enCours ? seance.end : seance.start, i18n.language, maintenant);
  const quand = t(enCours ? 'renouveau:tableau.finitDans' : 'renouveau:tableau.commenceDans', { duree });
  const salle = seance.room ? t('renouveau:commun.salle', { salle: seance.room }) : null;
  const etat = t(`status.${statut}`);
  const autreJour = seance.date !== toLocalISODate(maintenant);
  const nom = surAppui ? `${phaseTexte}, ${seance.startLabel} ${seance.course}${salle ? `, ${salle}` : ''}, ${etat}. ${quand}` : undefined;
  return (
    <Fiche
      appuyer={surAppui ? () => surAppui(seance) : undefined}
      accessibilityRole={surAppui ? 'button' : undefined}
      accessibilityLabel={nom}
      style={{ gap: ESPACES[3] }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ESPACES[2] }}>
        <Texte variante="legende" role="action">
          {phaseTexte}
        </Texte>
        <Texte variante="heure">{`${seance.startLabel}–${seance.endLabel}`}</Texte>
      </View>
      {autreJour ? (
        <Texte variante="legende" role="lettreDouce">
          {formatDayLabel(seance.date, i18n.language)}
        </Texte>
      ) : null}
      <Texte variante="titre" numberOfLines={3}>
        {seance.course}
      </Texte>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACES[2] }}>
        {salle ? <Etiquette texte={salle} /> : null}
        {seance.distanciel ? <Etiquette texte={t('renouveau:commun.aDistance')} /> : null}
        {seance.courseType ? <Etiquette texte={seance.courseType} /> : null}
        <Etiquette statut={statut} texte={etat} />
      </View>
      <Texte variante="secondaire" role="lettreDouce">
        {quand}
      </Texte>
    </Fiche>
  );
}
