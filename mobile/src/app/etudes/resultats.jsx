// Rôle : liste des semestres publiés, filtrée par année. Rien n'est gardé sur le téléphone.
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useAuth } from '../../auth/AuthContext';
import Ecran, { Message } from '../../board/Ecran';
import FiltreAnneeSemestre from '../../etudes/FiltreAnneeSemestre';
import { parametresPublications, suivreChoix } from '../../etudes/periodesFiltre';
import {
  creditsPublication, datePublication, decisionPublication, lecturePublication, moyennePublication, titrePublication,
} from '../../etudes/phrasesResultat';
import { estHorsLigne, estIntrouvable, lirePublications } from '../../etudes/resultatsApi';
import { textesEtudes } from '../../etudes/textes';
import { TeteSemestre } from '../../etudes/TeteSemestre';
import { revenirVersApplications } from '../../navigation/applications';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';
import { SqueletteListe } from '../../ui/Squelette';

function Carte({ publication, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const titre = titrePublication(publication, tx);
  const date = datePublication(publication.publie_le, tx, langue);
  const moyenne = moyennePublication(publication.moyenne_semestre, tx, langue);
  const credits = creditsPublication(publication.credits_acquis, tx, langue);
  const decision = decisionPublication(publication.decision, tx);
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={lecturePublication({ titre, date, moyenne, credits, decision, tx })}
      className="min-h-12 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3"
    >
      <View className="flex-1">
        <TeteSemestre titre={titre} date={date} moyenne={moyenne} credits={credits} decision={decision} />
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}

function Corps({ tx, filtre, langue }) {
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const serie = useRef(suivreChoix());
  const choixRef = useRef(null);
  const [choix, setChoix] = useState(null);
  const [publications, setPublications] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limite: 20, total: 0 });
  const [phase, setPhase] = useState('attente');
  const [essai, setEssai] = useState(0);

  const lancer = useCallback(async (page, suite) => {
    const ticket = serie.current.nouveau();
    if (!suite) setPublications([]);
    setPhase('chargement');
    try {
      const lot = await lirePublications({ ...parametresPublications(choixRef.current), page });
      if (!serie.current.garde(ticket)) return;
      setPublications((liste) => (suite ? [...liste, ...lot.publications] : lot.publications));
      setMeta(lot);
      setPhase('pret');
    } catch (erreur) {
      if (!serie.current.garde(ticket)) return;
      setPublications([]);
      setPhase(estHorsLigne(erreur) ? 'horsLigne' : estIntrouvable(erreur) ? 'introuvable' : 'echec');
    }
  }, []);

  const retenir = (suivant) => {
    choixRef.current = suivant;
    setChoix(suivant);
    lancer(1, false, true);
  };

  const reessayer = () => {
    setPublications([]);
    if (choixRef.current) lancer(1, false);
    else {
      setPhase('attente');
      setEssai((n) => n + 1);
    }
  };

  const suite = meta.page * meta.limite < meta.total;
  const vide = phase === 'pret' && publications.length === 0;

  return (
    <ScrollView
      className="flex-1 bg-fond"
      contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
      refreshControl={(
        <RefreshControl refreshing={phase === 'chargement' && publications.length > 0} onRefresh={() => (choixRef.current ? lancer(1, false) : setEssai((n) => n + 1))} {...couleursRoue(couleurs)} />
      )}
    >
      <FiltreAnneeSemestre
        key={essai}
        tx={filtre}
        onChoix={(suivant) => retenir(suivant)}
        onIndisponible={(erreur) => {
          choixRef.current = null;
          setChoix(null);
          if (estHorsLigne(erreur)) {
            setPublications([]);
            setPhase('horsLigne');
            return;
          }
          lancer(1, false);
        }}
      />
      {publications.length === 0 && (phase === 'attente' || phase === 'chargement') ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
      {phase === 'introuvable' ? <Message>{tx.nonPublie}</Message> : null}
      {phase === 'horsLigne' || phase === 'echec' ? (
        <View className="gap-3">
          <Message>{phase === 'horsLigne' ? tx.horsLigne : tx.echec}</Message>
          <Appui onPress={reessayer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {vide ? <Message>{choix ? tx.videPeriode : tx.vide}</Message> : null}
      {publications.map((publication) => (
        <Carte
          key={publication.id_contexte}
          publication={publication}
          tx={tx}
          langue={langue}
          onPress={() => router.push({ pathname: '/etudes/resultat', params: { id: String(publication.id_contexte) } })}
        />
      ))}
      {suite && phase === 'pret' ? (
        <Appui onPress={() => lancer(meta.page + 1, true)} accessibilityRole="button" accessibilityLabel={tx.suivante} className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
          <Text className="font-demi text-base text-lettre">{tx.suivante}</Text>
        </Appui>
      ) : null}
    </ScrollView>
  );
}

export default function EcranResultats() {
  const router = useRouter();
  const { utilisateur } = useAuth();
  const { i18n, t } = useTranslation();
  const textes = textesEtudes(i18n.language);
  const tx = textes.resultats;
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />
  );
  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <Corps key={utilisateur?.id_user ?? 'aucun'} tx={tx} filtre={textes.filtre} langue={i18n.language} />
    </Ecran>
  );
}
