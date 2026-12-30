// Rôle : copies d'un devoir (MOB-16, lot 5b) : combien ont rendu et combien en retard, puis une ligne par étudiant visé, à traiter d'abord, avec une pastille qui montre qui a rendu ; la ligne ouvre l'écran où la copie se lit et se note. En bas, valider sans note les copies restantes (COU-18).
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EtatLecture from '../../ui/EtatLecture';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import { jourEtHeure } from '../../quand';
import { bilanCopies, detailCopie, direBilan, etatCopie, nomDe, trierCopies } from './etats';
import PastilleCopie from './PastilleCopie';
import ValiderRestantes from './ValiderRestantes';

/** `onChange` : des copies ont été validées, relire le devoir. */
export default function Copies({ idDevoir, dateLimite, copies, onChange }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  if (!copies?.length) return <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.aucunEtudiant')} />;

  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.copies')}</Text>
      <Text className="font-texte text-base text-lettre">{direBilan(bilanCopies(copies), t)}</Text>
      <Groupe classe="">
        {trierCopies(copies).map((c) => {
          const etat = etatCopie(c);
          const detail = detailCopie(c, c.delai ?? dateLimite, t, i18n.language);
          const delai = c.delai ? t('app.devoirsEnseignant.delaiJusquau', { date: jourEtHeure(c.delai, i18n.language) }) : '';
          return (
            <Appui
              key={c.id_user}
              onPress={() => router.push({ pathname: '/classe-enseignant/devoir/copie/[etudiant]', params: { etudiant: String(c.id_user), devoir: String(idDevoir) } })}
              accessibilityRole="button"
              accessibilityLabel={[nomDe(c), t(`app.devoirsEnseignant.etats.${etat}`), detail, delai].filter(Boolean).join(', ')}
              accessibilityHint={t('app.devoirsEnseignant.ouvrirCopie')}
              className="min-h-12 gap-1 px-4 py-3"
            >
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="shrink grow basis-40 font-demi text-base text-lettre">{nomDe(c)}</Text>
                <PastilleCopie etat={etat} />
              </View>
              {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
              {delai ? <Text className="font-texte text-sm text-lettre">{delai}</Text> : null}
            </Appui>
          );
        })}
      </Groupe>
      <ValiderRestantes idDevoir={idDevoir} copies={copies} onValidees={onChange} />
    </View>
  );
}
