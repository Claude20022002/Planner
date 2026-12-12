import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CloudOff from 'lucide-react-native/icons/cloud-off';
import RotateCw from 'lucide-react-native/icons/rotate-cw';
import './textes';
import Pilule from './Pilule';
import { ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * États d'un écran de la version A (RI-27), chacun distinct :
 *  - Squelette : la forme des cartes à venir, aux mêmes dimensions, pour que rien ne saute ;
 *  - Echec : la phrase et « Réessayer » ;
 *  - Vide : la phrase et l'action utile ;
 *  - Fraicheur : « mis à jour il y a 2 min », ou sans réseau « gardé sur ce téléphone, mis à jour il y
 *    a 2 h », précédé d'un nuage barré (A15 : une durée plutôt qu'une heure, car l'heure de l'école et
 *    celle du téléphone peuvent différer). Relue chaque minute tant qu'elle est affichée.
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
      {reessayer ? <Pilule icone={RotateCw} libelle={t('a.etats.reessayer')} variante="secondaire" onPress={reessayer} /> : null}
    </View>
  );
}

export function Vide({ message, action, onAction }) {
  const { textes } = useStyleA();
  // Annoncé quand il paraît : après une recherche, « aucun résultat » se lit sans chercher (RI-27)
  return (
    <View style={styles.message} accessibilityLiveRegion="polite">
      <Text style={textes.attenue}>{message}</Text>
      {action ? <Pilule libelle={action} variante="secondaire" onPress={onAction} /> : null}
    </View>
  );
}

const MINUTE_MS = 60 * 1000;

/** Ancienneté d'une copie : { unite: 'instant' | 'minutes' | 'heures' | 'jours', nombre } (règle pure) */
export const anciennete = (le, instant = Date.now()) => {
  const minutes = Math.max(0, Math.floor((new Date(instant) - new Date(le)) / MINUTE_MS));
  if (minutes < 1) return { unite: 'instant', nombre: 0 };
  if (minutes < 60) return { unite: 'minutes', nombre: minutes };
  if (minutes < 24 * 60) return { unite: 'heures', nombre: Math.floor(minutes / 60) };
  return { unite: 'jours', nombre: Math.floor(minutes / (24 * 60)) };
};

const CLE_ANCIENNETE = { instant: 'a.etats.instant', minutes: 'a.etats.ilYaMinutes', heures: 'a.etats.ilYaHeures', jours: 'a.etats.ilYaJours' };

/** L'instant présent, relu chaque minute : « il y a 2 min » avance sans attendre une relecture */
const useInstant = () => {
  const [instant, setInstant] = useState(() => Date.now());
  useEffect(() => {
    const minuterie = setInterval(() => setInstant(Date.now()), MINUTE_MS);
    return () => clearInterval(minuterie);
  }, []);
  return instant;
};

export function Fraicheur({ le, horsLigne = false }) {
  const { textes, palette } = useStyleA();
  const { t } = useTranslation();
  const taille = useTailleIcone(TAILLES.petit);
  const instant = useInstant();
  if (!le) return null;
  const { unite, nombre } = anciennete(le, instant);
  const quand = t(CLE_ANCIENNETE[unite], { count: nombre });
  return (
    <View style={styles.fraicheur}>
      {horsLigne ? <CloudOff size={taille} color={palette.texteAttenue} /> : null}
      <Text style={[textes.petit, styles.ligneFraicheur]}>{t(horsLigne ? 'a.etats.horsLigne' : 'a.etats.misAJour', { quand })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pile: { gap: ESPACE.s },
  bloc: { borderRadius: RAYON.carte, padding: ESPACE.m, gap: ESPACE.s, justifyContent: 'center' },
  trait: { height: TAILLES.petit, borderRadius: RAYON.commande },
  message: { gap: ESPACE.m, paddingVertical: ESPACE.m },
  fraicheur: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.xs, paddingVertical: ESPACE.xs },
  ligneFraicheur: { flexShrink: 1 },
});
