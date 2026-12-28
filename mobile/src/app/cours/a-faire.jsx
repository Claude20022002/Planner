// Rôle : « À faire » (COU-16) : mes devoirs de tous les cours, en retard, à rendre, rendus ; la dernière copie hors ligne. La fiche du devoir reste le seul lieu de dépôt.
import { RefreshControl, ScrollView, Text } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { classerAFaire } from '../../../../shared/cours/flux.js';
import Ecran, { Message } from '../../board/Ecran';
import { LigneDevoir } from '../../cours/lignesTravail';
import Partie from '../../cours/Partie';
import Pastille from '../../cours/Pastille';
import { textesCours } from '../../cours/textes';
import { useAFaire } from '../../cours/useAFaire';
import EtatsEcran from '../../etudes/EtatsEcran';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import { couleursRoue } from '../../ui/rafraichir';

const GROUPES = ['enRetard', 'aRendre', 'rendus'];

export default function AFaire() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const { donnees, actif, etat, recharger, tirer } = useAFaire();
  if (!actif) return <Redirect href="/cours" />;

  const groupes = classerAFaire(donnees?.devoirs);
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;
  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        <Text className="px-4 pt-2 font-gras text-3xl text-lettre" accessibilityRole="header">{tx.aFaire.titre}</Text>
        <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.aFaire, reessayer: tx.reessayer }} langue={i18n.language} onReessayer={recharger} />
        {donnees && !donnees.devoirs.length ? <Message>{tx.aFaire.vide}</Message> : null}
        {GROUPES.filter((cle) => groupes[cle].length).map((cle) => (
          <Partie key={cle} titre={tx.aFaire[cle]}>
            {groupes[cle].map((d) => (
              <LigneDevoir key={d.id} devoir={d} tete={<Pastille cours={d} />} details={[d.nom_cours]} tx={tx} langue={i18n.language} onPress={() => router.push({ pathname: '/devoir/[id]', params: { id: String(d.id), type: 'fichier' } })} />
            ))}
          </Partie>
        ))}
      </ScrollView>
    </Ecran>
  );
}
