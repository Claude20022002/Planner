import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { heureEcole } from '../../../shared/dates.js';
import './textes';
import Pilule from './Pilule';
import { ESPACE, RAYON, TAILLES, useStyleA } from './style';

/**
 * États d'un écran de la version A (RI-27), chacun distinct :
 *  - Squelette : la forme des cartes à venir, aux mêmes dimensions, pour que rien ne saute ;
 *  - Echec : la phrase et « Réessayer » ;
 *  - Vide : la phrase et l'action utile ;
 *  - Fraicheur : « gardé sur ce téléphone, mis à jour à 08:02 » (copie du socle, sans réseau), à l'heure de l'école.
 * Le squelette est immobile : aucune pulsation, rien à couper en mouvement réduit.
 */

export function Squelette({ cartes = 3, hauteur = 84 }) {
  const { palette } = useStyleA();
  const { t } = useTranslation();
  return (
    <View accessible accessibilityLabel={t('a.etats.chargement')} accessibilityState={{ busy: true }} style={styles.pile}>
      {Array.from({ length: cartes }, (_, i) => (
        <View key={i} style={[styles.bloc, { height: hauteur, backgroundColor: palette.surface }]}>
          <View style={[styles.trait, { width: '30%', backgroundColor: palette.filet }]} />
          <View style={[styles.trait, { width: '65%', backgroundColor: palette.filet }]} />
        </View>
      ))}
    </View>
  );
}

export function Echec({ message, reessayer }) {
  const { textes } = useStyleA();
  const { t } = useTranslation();
  return (
    <View style={styles.message} accessibilityLiveRegion="polite">
      <Text style={textes.texte}>{message ?? t('a.etats.erreur')}</Text>
      {reessayer ? <Pilule libelle={t('a.etats.reessayer')} variante="secondaire" onPress={reessayer} /> : null}
    </View>
  );
}

export function Vide({ message, action, onAction }) {
  const { textes } = useStyleA();
  return (
    <View style={styles.message}>
      <Text style={textes.attenue}>{message}</Text>
      {action ? <Pilule libelle={action} variante="secondaire" onPress={onAction} /> : null}
    </View>
  );
}

/** « 08:02 » : l'heure de l'école, comme les séances et le jour affiché (M-10), jamais celle du téléphone */
const heureCourte = (instant) => {
  const { heures, minutes } = heureEcole(new Date(instant));
  return `${String(heures).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export function Fraicheur({ le, horsLigne = false }) {
  const { textes } = useStyleA();
  const { t } = useTranslation();
  if (!le) return null;
  const heure = heureCourte(le);
  return <Text style={[textes.petit, styles.fraicheur]}>{t(horsLigne ? 'a.etats.horsLigne' : 'a.etats.misAJour', { heure })}</Text>;
}

const styles = StyleSheet.create({
  pile: { gap: ESPACE.s },
  bloc: { borderRadius: RAYON.carte, padding: ESPACE.m, gap: ESPACE.s, justifyContent: 'center' },
  trait: { height: TAILLES.petit, borderRadius: RAYON.commande },
  message: { gap: ESPACE.m, paddingVertical: ESPACE.m },
  fraicheur: { paddingVertical: ESPACE.xs },
});
