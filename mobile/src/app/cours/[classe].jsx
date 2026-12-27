// Rôle : page d'un cours (MOB-24), à lire en défilant : prochaine séance, questions et sondages ouverts, enseignants, supports, à rendre, annonces ; copie hors ligne. Une partie vide ne s'affiche pas.
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import BlocAnnonces from '../../cours/BlocAnnonces';
import BlocARendre from '../../cours/BlocARendre';
import BlocEnseignant from '../../cours/BlocEnseignant';
import BlocProchaine from '../../cours/BlocProchaine';
import BlocSupports from '../../cours/BlocSupports';
import { lireClasse, listerSections } from '../../cours/donneesCours';
import { prochaineDuCours } from '../../cours/ficheCours';
import PartieQuestions, { classesAvecQuestions } from '../../cours/PartieQuestions';
import SondagesOuverts from '../../cours/SondagesOuverts';
import { textesCours } from '../../cours/textes';
import { useCoursDeLaListe, useEspaceCours } from '../../cours/useCours';
import { partieVisee, useHauteur } from '../../cours/useHauteur';
import EtatsEcran from '../../etudes/EtatsEcran';
import { ouvrirSeance } from '../../seance/ouvrir';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import { couleursRoue } from '../../ui/rafraichir';

const texte = (v) => (typeof v === 'string' ? v : '');
// Une séance relue dans la copie a ses heures en texte : la fiche attend des dates
const revivre = (s) => ({ ...s, start: s.start ? new Date(s.start) : null, end: s.end ? new Date(s.end) : null });

/**
 * `classe` : « idCours » ou « idCours-idGroupe ». `partie` : flux, supports, questions ou aPropos, les
 * anciens onglets : la page s'ouvre à la hauteur de leur contenu.
 */
export default function PageDuCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const { cours, introuvable } = useCoursDeLaListe(lireClasse(params.classe), texte(params.nom), texte(params.ligne));
  const { donnees, sondages, vuLe, etat, recharger, tirer, rechargerSondages } = useEspaceCours(cours);

  const espaces = donnees?.espaces ?? [];
  const code = cours?.code_cours || espaces[0]?.cours?.code_cours || texte(params.ligne);
  const nom = cours?.nom_cours || espaces[0]?.cours?.nom_cours || texte(params.nom);
  const enseignants = (donnees?.enseignants?.length ? donnees.enseignants : cours?.enseignants) ?? [];
  const sections = listerSections(espaces, vuLe);
  const documents = donnees?.documents ?? [];
  const projets = donnees?.projets ?? [];
  const devoirs = donnees?.devoirs ?? [];
  const annonces = donnees?.annonces ?? [];
  const prochaine = prochaineDuCours(cours, donnees?.seances);
  const questions = classesAvecQuestions(cours).length > 0;
  const aDesSupports = sections.length > 0 || documents.length > 0;
  const partage = aDesSupports || devoirs.length > 0 || projets.length > 0 || annonces.length > 0 || sondages.length > 0;

  const affichees = [questions && 'questions', enseignants.length && 'enseignant', aDesSupports && 'supports', annonces.length && 'annonces'].filter(Boolean);
  const { zone, poser, surGlisser } = useHauteur(partieVisee(params.partie, affichees));

  // L'adresse telle quelle : un cours ouvert par une notification peut manquer à la liste
  const adresse = { classe: texte(params.classe), nom, ligne: code };
  const ouvrirSupports = (section) => router.push({ pathname: '/cours/supports/[nature]', params: { ...adresse, nature: 'tous', vu: vuLe ?? '', ...(section && { section: String(section.id) }) } });
  const ouvrirQuestions = (c) => router.push({ pathname: '/questions/[classe]', params: { classe: `${cours.id_cours}-${c.id_groupe}`, nom, ligne: code } });
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        ref={zone}
        onScrollBeginDrag={surGlisser}
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        {nom ? <Text className="px-4 pb-3 pt-2 font-gras text-3xl text-lettre" accessibilityRole="header">{nom}</Text> : null}
        {introuvable ? <Message>{tx.espace.introuvable}</Message> : null}
        {cours ? <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.espace, reessayer: tx.reessayer, horsLigne: tx.horsLigne }} langue={i18n.language} onReessayer={recharger} /> : null}
        <BlocProchaine prochaine={prochaine} tx={tx.prochaine} langue={i18n.language} onPress={prochaine?.seance ? () => ouvrirSeance(router, revivre(prochaine.seance)) : undefined} />
        {questions ? <View {...poser('questions')}><PartieQuestions cours={cours} tx={tx} onOuvrir={ouvrirQuestions} /></View> : null}
        <SondagesOuverts sondages={sondages} onRecharger={rechargerSondages} />
        <View {...poser('enseignant')}>
          <BlocEnseignant enseignants={enseignants} tx={tx.aPropos} onOuvrir={(e) => router.push({ pathname: '/cours/enseignant/[id]', params: { ...adresse, id: String(e.id_user) } })} />
        </View>
        <View {...poser('supports')}><BlocSupports sections={sections} documents={documents} tx={tx} onOuvrir={ouvrirSupports} /></View>
        <BlocARendre
          devoirs={devoirs}
          projets={projets}
          tx={tx.aRendre}
          langue={i18n.language}
          onOuvrirDevoir={(d) => router.push({ pathname: '/devoir/[id]', params: { id: String(d.id), type: 'fichier' } })}
          onOuvrir={(p) => router.push(`/projet/${p.id}`)}
        />
        <View {...poser('annonces')}>
          <BlocAnnonces annonces={annonces} titre={tx.annonces} langue={i18n.language} onOuvrir={(a) => router.push({ pathname: '/annonce/[id]', params: { id: String(a.id) } })} />
        </View>
        {donnees && !partage ? <Message>{tx.espace.vide}</Message> : null}
      </ScrollView>
    </Ecran>
  );
}
