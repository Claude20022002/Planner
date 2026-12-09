import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { byStart } from '../../../shared/session.js';
import './textes';
import Carte from './Carte';
import CarteSeance from './CarteSeance';
import { Vide } from './Etats';
import { ESPACE, useStyleA } from './style';

/**
 * Fil d'un jour dans Maintenant (plan, § 4.2) : d'abord ce qui marque la journée (vacances,
 * jour férié, événement de l'école), puis les examens, puis les séances dans l'ordre. Pas de vue
 * mois : examens et événements s'insèrent dans le fil de leur jour (question 6). Un jour sans
 * rien : la phrase et « Voir le jour suivant ».
 */

const heure = (h) => (h ? String(h).slice(0, 5) : '');

export default function FilJour({ date, seances = [], examens = [], evenements = [], maintenant, onSeance, onJourSuivant }) {
  const { t } = useTranslation();
  const { textes } = useStyleA();
  const duJour = seances.filter((s) => s.date === date).sort(byStart);
  const exams = examens.filter((x) => x.date === date);
  const evts = evenements.filter((e) => e.date_debut <= date && e.date_fin >= date);

  if (!duJour.length && !exams.length && !evts.length) {
    return <Vide message={t('a.fil.vide')} action={onJourSuivant ? t('a.fil.jourSuivant') : null} onAction={onJourSuivant} />;
  }

  return (
    <View style={styles.fil}>
      {evts.map((e) => (
        <Carte key={`e${e.id}`}>
          <Text style={textes.petitFort}>{t('a.fil.evenement')}</Text>
          <Text style={textes.titreCarte}>{e.titre}</Text>
          {e.heure_debut ? <Text style={textes.petit}>{`${heure(e.heure_debut)}–${heure(e.heure_fin)}`}</Text> : null}
        </Carte>
      ))}
      {exams.map((x) => (
        <Carte key={`x${x.id}`}>
          <Text style={textes.petitFort}>{t('a.fil.examen')}</Text>
          <Text style={textes.titreCarte}>{x.titre}</Text>
          <Text style={textes.petit}>{[`${heure(x.heure_debut)}–${heure(x.heure_fin)}`, (x.salles ?? []).join(', ')].filter(Boolean).join(' · ')}</Text>
        </Carte>
      ))}
      {duJour.map((s) => (
        <CarteSeance key={s.id} seance={s} maintenant={maintenant} onPress={onSeance ? () => onSeance(s) : undefined} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fil: { gap: ESPACE.s },
});
