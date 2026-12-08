import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { creerStyles } from '../theme';

/**
 * Squelette d'une liste : la forme des lignes à venir, aux mêmes dimensions qu'une séance (`forme`
 * `seance`) ou qu'un étudiant d'appel (`forme` `eleve`), pour que rien ne saute à l'arrivée (RI-35,
 * skill `conception-mobile` § 4). Purement statique : aucune durée hors de la charte n'est introduite
 * (RI-22), et il disparaît dès que les données arrivent.
 */
export default function SqueletteListe({ lignes = 3, forme = 'seance' }) {
  const { t } = useTranslation();
  const styles = useStyles();
  const eleve = forme === 'eleve';
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('commun.chargement')}>
      {Array.from({ length: lignes }, (_, rang) => (
        <View key={rang} style={styles.ligne}>
          <View style={eleve ? styles.puce : styles.heure} />
          <View style={styles.centre}>
            <View style={[styles.titre, eleve && styles.titreEleve]} />
            <View style={[styles.detail, eleve && styles.detailEleve]} />
          </View>
          {eleve ? <View style={styles.chevron} /> : null}
        </View>
      ))}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: t.couleurs.filet,
    gap: 10,
  },
  heure: { width: 52, height: 14, borderRadius: 2, backgroundColor: t.couleurs.filet },
  centre: { flex: 1, gap: 6 },
  titre: { width: '62%', height: 14, borderRadius: 2, backgroundColor: t.couleurs.filet },
  detail: { width: '38%', height: 11, borderRadius: 2, backgroundColor: t.couleurs.filet },
  // Forme d'une ligne d'appel : icône d'état, nom, état écrit, chevron
  puce: { width: 22, height: 22, borderRadius: 11, backgroundColor: t.couleurs.filet },
  titreEleve: { width: '52%' },
  detailEleve: { width: '24%' },
  chevron: { width: 16, height: 16, borderRadius: 2, backgroundColor: t.couleurs.filet },
}));
