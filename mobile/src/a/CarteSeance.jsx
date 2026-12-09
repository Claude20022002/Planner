import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { couleurStatut, useTheme } from '../theme';
import './textes';
import Carte from './Carte';
import { ESPACE, useStyleA } from './style';

/**
 * Une séance dans le fil du jour (plan, § 4.2) : l'heure en grand en début de ligne, puis la
 * matière, la salle, le type et l'enseignant. Un changement porte toujours un mot (« déplacé »,
 * « annulé », « à reprogrammer »), dans la couleur de son statut, jamais la couleur seule (RI-20).
 * Une séance passée porte « terminé » et passe en tons atténués, qui gardent 4,5:1 (une opacité
 * réduite aurait fait tomber le contraste). Texte très agrandi : l'heure passe au-dessus.
 */

const MOT_STATUT = { reporte: 'reporte', annule: 'annule', a_reprogrammer: 'aReprogrammer' };

export const etatSeance = (s, maintenant) => {
  if (MOT_STATUT[s.status]) return MOT_STATUT[s.status];
  if (s.end && s.end <= maintenant) return 'termine';
  if (s.start && s.start <= maintenant && s.end > maintenant) return 'enCours';
  return null;
};

export default function CarteSeance({ seance: s, maintenant, onPress }) {
  const { t } = useTranslation();
  const { textes, palette } = useStyleA();
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const etat = etatSeance(s, maintenant);
  const eteinte = etat === 'termine' || etat === 'annule';
  const couleurTexte = eteinte ? palette.texteAttenue : palette.texte;
  const couleurMot = MOT_STATUT[s.status] ? couleurStatut(theme, s.status) : palette.texte;

  const lieu = s.aDistance ? t('a.seance.aDistance') : s.room ? t('a.seance.salle', { salle: s.room }) : null;
  const details = [lieu, s.courseType, s.teacher].filter(Boolean).join(' · ');
  const mot = etat ? t(`a.seance.${etat}`) : null;
  const avant = s.status === 'reporte' && s.previousLabel ? t('a.seance.avant', { date: s.previousLabel }) : null;
  const lecture = [`${s.startLabel}–${s.endLabel}`, s.course, details, mot, avant].filter(Boolean).join(', ');

  return (
    <Carte onPress={onPress} accessibilityLabel={lecture}>
      <View style={[styles.ligne, fontScale >= 1.5 && styles.empile]}>
        <View style={styles.heures}>
          <Text style={[textes.titreCarte, styles.chiffres, { color: couleurTexte }]}>{s.startLabel}</Text>
          <Text style={[textes.petit, styles.chiffres]}>{s.endLabel}</Text>
        </View>
        <View style={styles.corps}>
          <Text style={[textes.titreCarte, { color: couleurTexte }, etat === 'annule' && styles.barre]}>{s.course}</Text>
          {details ? <Text style={textes.petit}>{details}</Text> : null}
          {mot || avant ? (
            <Text style={[textes.petitFort, { color: couleurMot }]}>{[mot, avant].filter(Boolean).join(' · ')}</Text>
          ) : null}
        </View>
      </View>
    </Carte>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', gap: ESPACE.m },
  empile: { flexDirection: 'column', gap: ESPACE.xs },
  heures: { minWidth: 56 },
  chiffres: { fontVariant: ['tabular-nums'] },
  corps: { flex: 1, gap: ESPACE.xs },
  barre: { textDecorationLine: 'line-through' },
});
