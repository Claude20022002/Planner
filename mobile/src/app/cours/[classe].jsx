// Rôle : espace d'un cours : nom, en-tête, pastilles (Flux, Supports, Questions, À propos), copie hors ligne (MOB-22).
import { useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { construireFlux, lireClasse, resumerSupports } from '../../cours/donneesCours';
import EnteteCours from '../../cours/EnteteCours';
import { ouvrirDocumentBibliotheque, ouvrirSupport } from '../../cours/ouvrirSupport';
import Parties from '../../cours/Parties';
import PartieAPropos from '../../cours/PartieAPropos';
import PartieFlux from '../../cours/PartieFlux';
import PartieQuestions, { classesAvecQuestions } from '../../cours/PartieQuestions';
import PartieSupports from '../../cours/PartieSupports';
import { textesCours } from '../../cours/textes';
import { useCoursDeLaListe, useEspaceCours } from '../../cours/useCours';
import EtatsEcran from '../../etudes/EtatsEcran';
import { lineColor, useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { couleursRoue } from '../../ui/rafraichir';

const texte = (v) => (typeof v === 'string' ? v : '');

/**
 * `classe` : « idCours » ou « idCours-idGroupe ». `partie` : flux, supports, questions ou aPropos.
 */
export default function EspaceDuCours() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const { cours, introuvable } = useCoursDeLaListe(lireClasse(params.classe), texte(params.nom), texte(params.ligne));
  const { donnees, sondages, etat, recharger, tirer, rechargerSondages } = useEspaceCours(cours);
  const [indisponible, setIndisponible] = useState(null);
  const [supportRate, setSupportRate] = useState(null);

  const parties = [
    { cle: 'flux', libelle: tx.parties.flux },
    { cle: 'supports', libelle: tx.parties.supports },
    ...(classesAvecQuestions(cours).length ? [{ cle: 'questions', libelle: tx.parties.questions }] : []),
    { cle: 'aPropos', libelle: tx.parties.aPropos },
  ];
  const active = parties.some((p) => p.cle === params.partie) ? params.partie : 'flux';
  const choisir = (partie) => router.setParams({ partie });

  const espaces = donnees?.espaces ?? [];
  const code = cours?.code_cours || espaces[0]?.cours?.code_cours || texte(params.ligne);
  const couleur = lineColor(code || undefined);
  const nom = cours?.nom_cours || espaces[0]?.cours?.nom_cours || texte(params.nom);
  const documents = donnees?.documents ?? [];
  const enseignants = (donnees?.enseignants?.length ? donnees.enseignants : cours?.enseignants) ?? [];
  const resume = donnees ? resumerSupports({ espaces, documents }) : { nombre: 0 };

  const ouvrirLeSupport = (s) => {
    setIndisponible(null);
    ouvrirSupport(router, s, code).catch((erreur) => {
      setSupportRate(s);
      setIndisponible(classerLecture(erreur));
    });
  };
  const ouvrirElement = (e) => {
    if (e.annonce) router.push({ pathname: '/annonce/[id]', params: { id: String(e.annonce.id) } });
    else if (e.document) ouvrirDocumentBibliotheque(router, e.document, code);
    else ouvrirLeSupport(e.support);
  };
  const ouvrirQuestions = (c) => router.push({ pathname: '/questions/[classe]', params: { classe: `${cours.id_cours}-${c.id_groupe}`, nom, ligne: code } });
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/cours'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        {nom ? <Text className="px-4 pb-2 pt-2 font-gras text-lg text-lettre" accessibilityRole="header">{nom}</Text> : null}
        {cours ? <EnteteCours cours={{ ...cours, enseignants: cours.enseignants?.length ? cours.enseignants : enseignants }} documents={resume.nombre} langue={i18n.language} tx={tx} onAPropos={() => choisir('aPropos')} chargement={etat.chargement && !donnees} /> : null}
        {introuvable ? <Message>{tx.espace.introuvable}</Message> : null}
        {cours ? <Parties parties={parties} active={active} onChoisir={choisir} libelle={tx.parties.liste} /> : null}
        {cours ? (
          <EtatsEcran etat={etat} donnees={donnees} tx={{ ...tx.espace, reessayer: tx.reessayer, horsLigne: tx.horsLigne }} langue={i18n.language} onReessayer={recharger} />
        ) : null}
        {indisponible ? (
          <EtatLecture
            etat={indisponible}
            phrase={tx.supports[indisponible === 'horsLigne' ? 'horsLigne' : indisponible === 'introuvable' ? 'retire' : 'indisponible']}
            libelleReessayer={tx.reessayer}
            onReessayer={() => supportRate && ouvrirLeSupport(supportRate)}
            action={indisponible === 'introuvable' ? { libelle: tx.supports.ouvrirBibliotheque, onPress: () => router.push('/bibliotheque') } : undefined}
          />
        ) : null}
        {cours && donnees && active === 'flux' ? (
          <PartieFlux
            flux={construireFlux({ espaces, documents, annonces: donnees.annonces })}
            sondages={sondages}
            onRechargerSondages={rechargerSondages}
            tx={tx}
            langue={i18n.language}
            onOuvrir={ouvrirElement}
            onVoirSupports={() => choisir('supports')}
          />
        ) : null}
        {cours && donnees && active === 'supports' ? (
          <PartieSupports espaces={espaces} documents={documents} couleur={couleur} tx={tx} onOuvrirSupport={ouvrirLeSupport} onOuvrirDocument={(d) => ouvrirDocumentBibliotheque(router, d, code)} />
        ) : null}
        {cours && active === 'questions' ? <PartieQuestions cours={cours} tx={tx} onOuvrir={ouvrirQuestions} /> : null}
        {cours && active === 'aPropos' ? <PartieAPropos enseignants={enseignants} seances={donnees?.seances} tx={tx} langue={i18n.language} chargement={etat.chargement && !donnees} idCours={cours.id_cours} horsLigne={etat.horsLigne} /> : null}
      </ScrollView>
    </Ecran>
  );
}
