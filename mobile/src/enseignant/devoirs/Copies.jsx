// Rôle : copies d'un devoir (MOB-16, lot 5b) : combien ont rendu et combien en retard, puis une ligne par étudiant visé, à noter d'abord ; la ligne ouvre l'écran où la copie se lit et se note.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EtatLecture from '../../ui/EtatLecture';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import { jourEtHeure } from '../../quand';
import { bilanCopies, direBilan, direCopie, nomDe, trierCopies } from './etats';

export default function Copies({ idDevoir, dateLimite, copies }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  if (!copies?.length) return <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.aucunEtudiant')} />;

  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.copies')}</Text>
      <Text className="font-texte text-base text-lettre">{direBilan(bilanCopies(copies), t)}</Text>
      <Groupe classe="">
        {trierCopies(copies).map((c) => {
          const etat = direCopie(c, c.delai ?? dateLimite, t, i18n.language);
          const delai = c.delai ? t('app.devoirsEnseignant.delaiJusquau', { date: jourEtHeure(c.delai, i18n.language) }) : '';
          return (
            <Appui
              key={c.id_user}
              onPress={() => router.push({ pathname: '/classe-enseignant/devoir/copie/[etudiant]', params: { etudiant: String(c.id_user), devoir: String(idDevoir) } })}
              accessibilityRole="button"
              accessibilityLabel={[nomDe(c), etat, delai].filter(Boolean).join(', ')}
              accessibilityHint={t('app.devoirsEnseignant.ouvrirCopie')}
              className="min-h-12 gap-1 px-4 py-3"
            >
              <Text className="font-demi text-base text-lettre">{nomDe(c)}</Text>
              <Text className="font-texte text-sm text-lettre-attenuee">{etat}</Text>
              {delai ? <Text className="font-texte text-sm text-lettre">{delai}</Text> : null}
            </Appui>
          );
        })}
      </Groupe>
    </View>
  );
}
