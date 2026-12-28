// Rôle : fiche complète d'un enseignant, ouverte depuis la page d'un cours (MOB-24) ; lue dans la copie du cours, donc aussi hors ligne.
import { ScrollView } from 'react-native';
import { useNetworkState } from 'expo-network';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../../board/Ecran';
import CarteEnseignant from '../../../cours/CarteEnseignant';
import { lireClasse } from '../../../cours/donneesCours';
import { textesCours } from '../../../cours/textes';
import { useCoursDeLaListe, useCopieCours } from '../../../cours/useCours';
import EtatsEcran from '../../../etudes/EtatsEcran';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';

/** `id` : l'enseignant ; `classe` : « idCours » ou « idCours-idGroupe », le cours d'où l'on vient */
export default function FicheEnseignantCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const reseau = useNetworkState();
  const { cours, introuvable } = useCoursDeLaListe(lireClasse(params.classe), params.nom, params.ligne);
  const { donnees, etat, recharger } = useCopieCours(cours);
  const enseignant = donnees?.enseignants?.find((e) => String(e.id_user) === String(params.id));
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;

  return (
    <Ecran titre={cours?.nom_cours || params.nom || tx.titre} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {cours ? <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.espace, reessayer: tx.reessayer }} langue={i18n.language} onReessayer={recharger} /> : null}
        {donnees?.partiel && !enseignant ? <EtatLecture etat="echec" phrase={tx.espace.partiel} libelleReessayer={tx.reessayer} onReessayer={recharger} /> : null}
        {introuvable || (donnees && !donnees.partiel && !enseignant) ? <Message>{tx.aPropos.introuvable}</Message> : null}
        {enseignant ? <CarteEnseignant enseignant={enseignant} tx={tx.aPropos} idCours={cours.id_cours} horsLigne={reseau.isConnected === false} /> : null}
      </ScrollView>
    </Ecran>
  );
}
