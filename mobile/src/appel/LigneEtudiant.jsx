import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../theme';
import { STATUTS_APPEL, statutDe } from './statuts';

// L'icône ne fait que renforcer l'état, toujours écrit à côté (RI-05)
const ICONE = { present: 'check-circle-outline', retard: 'clock-outline', absent: 'close-circle-outline', vide: 'checkbox-blank-circle-outline' };

/**
 * Une ligne d'appel (MOB-02, PR B) : le nom, l'état écrit, puis trois choix au toucher (RI-40, aucun
 * glisser). La ligne entière est une cible ; un statut se retouche, donc rien n'est définitif.
 *
 * Hors ligne (MOB-08), l'écran passe le statut lui-même : `null` veut dire « pas encore renseigné »,
 * ce qui n'est pas une absence (seule une absence touchée en est une).
 */
export default function LigneEtudiant({ etudiant, changer, statut: statutDonne, desactive = false, enAttente = false }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const [ouvert, setOuvert] = useState(false);
  const statut = statutDonne === undefined ? statutDe(etudiant) : statutDonne;
  const couleur = statut === 'present' ? couleurs.enCours : statut === 'retard' ? couleurs.reporte : statut === 'absent' ? couleurs.annule : couleurs.lettreAttenuee;
  const nom = `${etudiant.prenom ?? ''} ${etudiant.nom ?? ''}`.trim();
  const etat = statut ? t(`app.enseignant.appel.statuts.${statut}`) : t('app.enseignant.appel.aRenseigner');

  return (
    <View style={styles.bloc}>
      <Pressable
        onPress={() => setOuvert((o) => !o)}
        style={styles.ligne}
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert, disabled: desactive, busy: enAttente }}
        accessibilityLabel={`${nom}, ${etat}`}
        accessibilityHint={t('app.enseignant.appel.ligneAide')}
      >
        <MaterialCommunityIcons name={ICONE[statut] ?? ICONE.vide} size={22} color={couleur} />
        <Text style={styles.nom} numberOfLines={1}>
          {nom}
        </Text>
        <Text style={[styles.etat, { color: couleur }]}>{etat}</Text>
        <MaterialCommunityIcons name={ouvert ? 'chevron-up' : 'chevron-down'} size={20} color={couleurs.lettreAttenuee} />
      </Pressable>
      {ouvert ? (
        <View style={styles.choix} accessibilityRole="radiogroup">
          {STATUTS_APPEL.map((choix) => (
            <Pressable
              key={choix}
              onPress={() => {
                setOuvert(false);
                if (choix !== statut) changer(choix);
              }}
              disabled={desactive}
              style={[styles.option, choix === statut && styles.optionActive]}
              accessibilityRole="radio"
              accessibilityState={{ checked: choix === statut, disabled: desactive }}
              accessibilityLabel={t('app.enseignant.appel.marquer', { statut: t(`app.enseignant.appel.statuts.${choix}`) })}
            >
              <Text style={[styles.optionTexte, choix === statut && styles.optionTexteActive]}>{t(`app.enseignant.appel.statuts.${choix}`)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  bloc: { borderBottomWidth: 1, borderBottomColor: t.couleurs.filet },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingLeft: 16, paddingRight: 12 },
  nom: { flex: 1, color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: 16 },
  etat: { fontFamily: t.polices.panneauGras, fontSize: 12, textTransform: t.capitales, letterSpacing: espace(t, 0.8) },
  choix: { flexDirection: 'row', gap: 8, paddingLeft: 16, paddingRight: 12, paddingBottom: 12 },
  option: { flex: 1, minHeight: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.sm, borderWidth: 1, borderColor: t.couleurs.filet },
  optionActive: { backgroundColor: t.couleurs.accent, borderColor: t.couleurs.accent },
  optionTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 14 },
  optionTexteActive: { color: t.couleurs.surAccent },
}));
