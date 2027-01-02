// Rôle : page d'un cours (COU-16) : bandeau, puis deux onglets, « Flux » et « Travaux et devoirs » ; copie hors ligne. Chaque ligne ouvre l'objet, aucune ne le gère.
import { useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import Bandeau from '../../cours/Bandeau';
import JeSuisPerdu from '../../cours/JeSuisPerdu';
import { lireClasse } from '../../cours/donneesCours';
import { nomsDeMesClasses } from '../../../../shared/cours/flux.js';
import { prochaineDuCours } from '../../cours/ficheCours';
import OngletFlux from '../../cours/OngletFlux';
import OngletsCours from '../../cours/OngletsCours';
import OngletTravaux from '../../cours/OngletTravaux';
import { ouvrirDocumentBibliotheque, ouvrirSupport } from '../../cours/ouvrirSupport';
import { textesCours } from '../../cours/textes';
import { useCoursDeLaListe, useEspaceCours } from '../../cours/useCours';
import EtatsEcran from '../../etudes/EtatsEcran';
import { ouvrirSeance } from '../../seance/ouvrir';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { couleursRoue } from '../../ui/rafraichir';

const texte = (v) => (typeof v === 'string' ? v : '');
// Une séance relue dans la copie a ses heures en texte : la fiche attend des dates
const revivre = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/** `classe` : « idCours » ou « idCours-idGroupe ». `partie` : l'ancien onglet demandé par un lien ; `supports` ouvre « Travaux et devoirs », le reste ouvre le Flux. */
export default function PageDuCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const langue = i18n.language;
  const tx = textesCours(langue);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const [onglet, setOnglet] = useState(params.partie === 'supports' ? 'travaux' : 'flux');
  const [rate, setRate] = useState(null);
  const demandee = lireClasse(params.classe);
  const { cours, introuvable } = useCoursDeLaListe(demandee, texte(params.nom), texte(params.ligne));
  const { donnees, sondages, vuLe, etat, recharger, tirer, rechargerSondages } = useEspaceCours(cours);

  const espaces = donnees?.espaces ?? [];
  const code = cours?.code_cours || espaces[0]?.cours?.code_cours || texte(params.ligne);
  const nom = cours?.nom_cours || espaces[0]?.cours?.nom_cours || texte(params.nom);
  const groupes = espaces.length ? espaces.map((e) => e.classe) : cours?.classes ?? [];
  const enseignants = (donnees?.enseignants?.length ? donnees.enseignants : cours?.enseignants) ?? [];
  const publie = espaces.some((e) => e.sections.length > 0) || ['documents', 'devoirs', 'projets', 'annonces'].some((cle) => donnees?.[cle]?.length > 0) || sondages.length > 0;

  // Inscrit dans deux groupes du même cours : celui du lien, sinon le premier
  const groupeVise = (cours?.classes?.find((c) => c.id_groupe === demandee?.idGroupe) ?? cours?.classes?.[0])?.id_groupe;

  // L'adresse telle quelle : un cours ouvert par une notification peut manquer à la liste
  const adresse = { classe: texte(params.classe), nom, ligne: code };
  const ouvrir = {
    seance: (s) => ouvrirSeance(router, revivre(s)),
    enseignant: (e) => router.push({ pathname: '/cours/enseignant/[id]', params: { ...adresse, id: String(e.id_user) } }),
    questions: (c) => router.push({ pathname: '/questions/[classe]', params: { classe: `${cours.id_cours}-${c.id_groupe}`, nom, ligne: code } }),
    devoir: (d) => router.push({ pathname: '/devoir/[id]', params: { id: String(d.id), type: 'fichier' } }),
    annonce: (a) => router.push({ pathname: '/annonce/[id]', params: { id: String(a.id) } }),
    projet: (p) => router.push(`/projet/${p.id}`),
    document: (d) => ouvrirDocumentBibliotheque(router, d),
    bibliotheque: () => router.push('/bibliotheque'),
    support: (support) => {
      setRate(null);
      ouvrirSupport(router, support, code).catch((erreur) => setRate({ support, etat: classerLecture(erreur) }));
    },
  };
  const commun = { donnees, vuLe, tx, langue, ouvrir, rate };
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        <Bandeau cours={{ id_cours: cours?.id_cours, code_cours: code }} nom={nom} groupe={nomsDeMesClasses(groupes).join(', ')} />
        {introuvable ? <Message>{tx.espace.introuvable}</Message> : null}
        {cours ? (
          <>
            <JeSuisPerdu idCours={cours.id_cours} idGroupe={groupeVise} />
            <OngletsCours onglets={[{ cle: 'flux', libelle: tx.onglets.flux }, { cle: 'travaux', libelle: tx.onglets.travaux }]} actif={onglet} libelle={tx.onglets.libelle} onChoisir={setOnglet} />
            <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.espace, reessayer: tx.reessayer, horsLigne: tx.horsLigne }} langue={langue} onReessayer={recharger} />
            {donnees?.partiel ? <EtatLecture etat="echec" phrase={tx.espace.partiel} libelleReessayer={tx.reessayer} onReessayer={recharger} /> : null}
            {onglet === 'flux'
              ? <OngletFlux {...commun} cours={cours} prochaine={prochaineDuCours(cours, donnees?.seances)} enseignants={enseignants} sondages={sondages} onRechargerSondages={rechargerSondages} />
              : <OngletTravaux {...commun} />}
            {onglet === 'flux' && donnees && !donnees.partiel && !publie ? <Message>{tx.espace.vide}</Message> : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
