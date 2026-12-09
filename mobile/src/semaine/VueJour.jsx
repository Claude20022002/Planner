// Rôle : vue Jour du Planning (avenant 2) : bande des six jours de la semaine affichée, puis le détail du jour choisi.
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { CIBLE_TACTILE, creerStyles } from '../theme';
import DetailJour from './DetailJour';
import { evenementsDuJour, examensDuJour, joursDeCours, seancesDuJour } from './jour';

/**
 * Changer de jour est un geste répété : ni animation ni vibration (règle de mouvement, avenant 2 § 5).
 * Les données sont celles de la semaine (clé `semaine.<lundi>`) : la vue marche hors ligne grâce au préchargement.
 */
export default function VueJour({ lundi, jourChoisi, choisir, seances, evenements = [], examens = [], onSeance }) {
  const { t, i18n } = useTranslation();
  const styles = useStyles();
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const aujourdhui = toLocalISODate(maintenantEcole());
  return (
    <View>
      <View style={styles.bande} accessibilityRole="tablist">
        {joursDeCours(lundi).map((iso) => {
          const date = new Date(`${iso}T12:00:00`);
          const choisi = iso === jourChoisi;
          const nb = seancesDuJour(seances, iso).length;
          const autre = examensDuJour(examens, iso).length + evenementsDuJour(evenements, iso).length > 0;
          return (
            <Pressable
              key={iso}
              onPress={() => choisir(iso)}
              style={[styles.jour, choisi && styles.jourChoisi]}
              accessibilityRole="tab"
              accessibilityState={{ selected: choisi }}
              accessibilityLabel={`${date.toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}, ${t('app.semaine.nbSeances', { count: nb })}`}
            >
              <Text style={[styles.nom, choisi && styles.texteChoisi]}>{date.toLocaleDateString(langue, { weekday: 'short' }).replace('.', '')}</Text>
              <Text style={[styles.numero, iso === aujourdhui && !choisi && styles.numeroAujourdhui, choisi && styles.texteChoisi]}>{date.getDate()}</Text>
              <View style={[styles.point, (nb || autre) && styles.pointPlein, choisi && styles.pointChoisi]} />
            </Pressable>
          );
        })}
      </View>
      <DetailJour jour={jourChoisi} seances={seances} evenements={evenements} examens={examens} onSeance={onSeance} titre={false} />
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  bande: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 10 },
  jour: { flex: 1, alignItems: 'center', gap: 2, minHeight: CIBLE_TACTILE + 16, paddingVertical: 6, borderRadius: t.rayons.md, backgroundColor: t.couleurs.cellule },
  jourChoisi: { backgroundColor: t.couleurs.accent },
  nom: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 12, textTransform: 'capitalize' },
  numero: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 17 },
  numeroAujourdhui: { color: t.couleurs.accent },
  texteChoisi: { color: t.couleurs.surAccent },
  point: { width: 5, height: 5, borderRadius: 3, marginTop: 2, backgroundColor: 'transparent' },
  pointPlein: { backgroundColor: t.couleurs.lettreAttenuee },
  pointChoisi: { backgroundColor: t.couleurs.surAccent },
}));
