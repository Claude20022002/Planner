// Rôle : supports d'un cours ouverts depuis sa page (MOB-24, lot A) : une section, ou toutes, dans l'ordre de l'enseignant ; lus dans la copie du cours, donc aussi hors ligne.
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../../board/Ecran';
import { lireClasse, listerSections } from '../../../cours/donneesCours';
import { ouvrirDocumentBibliotheque, ouvrirSupport } from '../../../cours/ouvrirSupport';
import PartieSupports from '../../../cours/PartieSupports';
import { textesCours } from '../../../cours/textes';
import { useCoursDeLaListe, useCopieCours } from '../../../cours/useCours';
import EtatsEcran from '../../../etudes/EtatsEcran';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';

/**
 * `nature` : « tous » ; CM, TD et TP viendront avec le lot D. `section` : une seule section.
 * `vu` : la date de ma visite d'avant, donnée par la page du cours, pour marquer « Nouveau ».
 */
export default function SupportsDuCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const { cours, introuvable } = useCoursDeLaListe(lireClasse(params.classe), params.nom, params.ligne);
  const { donnees, etat, recharger } = useCopieCours(cours);
  const [rate, setRate] = useState(null);

  const toutes = listerSections(donnees?.espaces, params.vu);
  const sections = params.section ? toutes.filter((s) => String(s.id) === params.section) : toutes;
  const documents = params.section ? [] : donnees?.documents ?? [];
  const seule = params.section ? sections[0] : null;
  const code = cours?.code_cours ?? '';

  const ouvrir = (support) => {
    setRate(null);
    ouvrirSupport(router, support, code).catch((erreur) => setRate({ support, etat: classerLecture(erreur) }));
  };
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;

  return (
    <Ecran titre={cours?.nom_cours || params.nom || tx.titre} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        <Text className="px-4 pb-2 pt-2 font-gras text-3xl text-lettre" accessibilityRole="header">{seule?.titre || tx.supports.titre}</Text>
        {cours ? <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.espace, reessayer: tx.reessayer }} langue={i18n.language} onReessayer={recharger} /> : null}
        {rate ? (
          <EtatLecture
            etat={rate.etat}
            phrase={tx.supports[rate.etat === 'horsLigne' ? 'horsLigne' : rate.etat === 'introuvable' ? 'retire' : 'indisponible']}
            libelleReessayer={tx.reessayer}
            onReessayer={() => ouvrir(rate.support)}
            action={rate.etat === 'introuvable' ? { libelle: tx.supports.ouvrirBibliotheque, onPress: () => router.push('/bibliotheque') } : undefined}
          />
        ) : null}
        {introuvable || (donnees && !sections.length && !documents.length) ? <Message>{tx.supports.vide}</Message> : null}
        <PartieSupports sections={sections} titres={!seule} documents={documents} tx={tx} onOuvrirSupport={ouvrir} onOuvrirDocument={(d) => ouvrirDocumentBibliotheque(router, d)} />
      </ScrollView>
    </Ecran>
  );
}
