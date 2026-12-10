import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import Trophy from 'lucide-react-native/icons/trophy';
import { useAuth } from '../../auth/AuthContext';
import '../../a/textes';
import Carte from '../../a/Carte';
import { Echec, Fraicheur, Squelette, Vide } from '../../a/Etats';
import Page from '../../a/Page';
import { ESPACE, useStyleA, useTailleIcone } from '../../a/style';
import useMoi from '../../a/useMoi';

/**
 * Notes, page de la pile ouverte depuis Moi (plan mob-version-a.md, question 9) : ce que l'étudiant
 * peut déjà lire, ses résultats de quiz (points, rang), et ceux de ses devoirs quand les devoirs
 * sont ouverts. Les notes d'examen n'ont pas encore de route pour l'étudiant (VSC-04) : une phrase
 * le dit en tête, sans liste vide trompeuse (RI-27). Chaque résultat porte son mot (« Quiz »,
 * « Devoir ») à côté de son icône (RI-20).
 */
export default function Notes() {
  const { t } = useTranslation();
  const { utilisateur } = useAuth();
  const { palette, textes } = useStyleA();
  const taille = useTailleIcone();
  const { donnees, etat, recharger, rafraichir } = useMoi(utilisateur);

  let liste;
  if (!donnees) liste = etat.erreur ? <Echec message={t('a.moi.erreur')} reessayer={() => recharger()} /> : <Squelette cartes={2} />;
  else if (donnees.notes.length === 0) liste = <Vide message={t('a.notes.vide')} />;
  else
    liste = donnees.notes.map((n) => {
      const Icone = n.type === 'quiz' ? Trophy : ClipboardCheck;
      const resultat =
        n.type === 'quiz'
          ? [t('a.notes.score', { score: n.score }), n.rang && n.joueurs ? t('a.notes.rang', { rang: n.rang, joueurs: n.joueurs }) : null].filter(Boolean).join(' · ')
          : t('a.notes.note', { note: n.note });
      const genre = t(n.type === 'quiz' ? 'a.notes.quiz' : 'a.notes.devoir');
      return (
        <Carte key={`${n.type}-${n.id}`} accessibilityLabel={[genre, n.titre, n.module, resultat].filter(Boolean).join(', ')}>
          <View style={styles.genre}>
            <Icone size={taille} color={palette.texteAttenue} />
            <Text style={textes.petit}>{[genre, n.module].filter(Boolean).join(' · ')}</Text>
          </View>
          <Text style={textes.titreCarte}>{n.titre}</Text>
          <Text style={textes.texte}>{resultat}</Text>
        </Carte>
      );
    });

  return (
    <Page titre={t('a.notes.titre')} refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={rafraichir} tintColor={palette.accent} colors={[palette.accent]} />}>
      <Text style={textes.attenue}>{t('a.notes.examens')}</Text>
      <Fraicheur le={etat.le} horsLigne={etat.horsLigne} />
      {liste}
    </Page>
  );
}

const styles = StyleSheet.create({
  genre: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.xs },
});
