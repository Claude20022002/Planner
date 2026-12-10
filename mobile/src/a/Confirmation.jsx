import { Modal, StyleSheet, Text, View } from 'react-native';
import Pilule from './Pilule';
import { ESPACE, RAYON, useStyleA } from './style';

/**
 * Confirmation d'une action irréversible dans la version A (RI-07) : elle nomme l'objet et la
 * conséquence ; ses deux boutons sont des verbes, en casse normale (RI-26 : la boîte du système
 * d'Android les met en capitales) ; l'action est la seule pilule pleine (RI-01). Le retour
 * d'Android et un toucher hors de la carte renoncent, comme le bouton « renoncer ».
 */
export default function Confirmation({ visible, titre, texte, agir, renoncer, onAgir, onRenoncer }) {
  const { palette, textes } = useStyleA();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onRenoncer} statusBarTranslucent>
      <View style={styles.voile}>
        <View style={[styles.carte, { backgroundColor: palette.surface }]} accessibilityViewIsModal>
          <Text style={textes.titreCarte} accessibilityRole="header">
            {titre}
          </Text>
          <Text style={textes.texte}>{texte}</Text>
          <View style={styles.boutons}>
            <Pilule variante="secondaire" libelle={renoncer} onPress={onRenoncer} />
            <Pilule libelle={agir} onPress={onAgir} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Voile sombre fixe : il ne porte aucune information, seulement le retrait de l'écran dessous
  voile: { flex: 1, justifyContent: 'center', padding: ESPACE.m, backgroundColor: 'rgba(0,0,0,0.5)' },
  carte: { borderRadius: RAYON.feuille, padding: ESPACE.l, gap: ESPACE.m },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: ESPACE.s },
});
