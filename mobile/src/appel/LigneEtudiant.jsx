import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Appui from '../board/Appui';
import { CIBLE_TACTILE, creerStyles, espace, useTheme } from '../theme';
import { STATUTS_APPEL, statutDe } from './statuts';

// L'icône ne fait que renforcer l'état, toujours écrit à côté (RI-05)
const ICONE = { present: 'check-circle-outline', retard: 'clock-outline', absent: 'close-circle-outline' };

/**
 * Une ligne d'appel (MOB-02, PR B) : le nom, l'état écrit, puis trois choix au toucher (RI-40, aucun
 * glisser). La ligne entière est une cible ; un statut se retouche, donc rien n'est définitif. Chaque
 * cible rend le retour d'appui commun (97 %, 120 ms).
 */
export default function LigneEtudiant({ etudiant, changer, desactive = false, enAttente = false }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const styles = useStyles();
  const [ouvert, setOuvert] = useState(false);
  const statut = statutDe(etudiant);
  const couleur = statut === 'present' ? couleurs.enCours : statut === 'retard' ? couleurs.reporte : couleurs.annule;
  const nom = `${etudiant.prenom ?? ''} ${etudiant.nom ?? ''}`.trim();
  const etat = t(`app.enseignant.appel.statuts.${statut}`);

  return (
    <View style={styles.bloc}>
      <Appui
        onPress={() => setOuvert((o) => !o)}
        style={styles.ligne}
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert, disabled: desactive, busy: enAttente }}
        accessibilityLabel={`${nom}, ${etat}`}
        accessibilityHint={t('app.enseignant.appel.ligneAide')}
      >
        <MaterialCommunityIcons name={ICONE[statut]} size={22} color={couleur} />
        <Text style={styles.nom} numberOfLines={1}>
          {nom}
        </Text>
        <Text style={[styles.etat, { color: couleur }]}>{etat}</Text>
        <MaterialCommunityIcons name={ouvert ? 'chevron-up' : 'chevron-down'} size={20} color={couleurs.lettreAttenuee} />
      </Appui>
      {ouvert ? (
        <View style={styles.choix} accessibilityRole="radiogroup">
          {STATUTS_APPEL.map((choix) => (
            <Appui
              key={choix}
              conteneur={styles.optionBoite}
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
            </Appui>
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
  optionBoite: { flex: 1 },
  option: { flex: 1, minHeight: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.sm, borderWidth: 1, borderColor: t.couleurs.filet },
  optionActive: { backgroundColor: t.couleurs.accent, borderColor: t.couleurs.accent },
  optionTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 14 },
  optionTexteActive: { color: t.couleurs.surAccent },
}));
