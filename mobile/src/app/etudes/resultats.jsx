// Rôle : liste des semestres publiés, filtrée par année. Rien n'est gardé sur le téléphone.
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran, { Message } from '../../board/Ecran';
import { localeEcran } from '../../../../shared/dates.js';
import FiltreAnneeSemestre from '../../etudes/FiltreAnneeSemestre';
import { parametresPublications, suivreChoix } from '../../etudes/periodesFiltre';
import { estHorsLigne, estIntrouvable, formaterNombreEvaluation, lirePublications } from '../../etudes/resultatsApi';
import { remplir, textesEtudes } from '../../etudes/textes';
import { revenirVersApplications } from '../../navigation/applications';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { couleursRoue } from '../../ui/rafraichir';
import { SqueletteListe } from '../../ui/Squelette';

const titreDe = (publication, tx) => [publication.semestre_cursus !== '' && publication.semestre_cursus != null
  ? remplir(tx.semestre, { semestre: publication.semestre_cursus }) : '',
publication.niveau !== '' && publication.niveau != null ? remplir(tx.niveau, { niveau: publication.niveau }) : '']
  .filter(Boolean).join(', ');

const moyenneDe = (valeur, tx, langue) => (
  valeur == null || valeur === '' ? tx.moyenneIndisponible : formaterNombreEvaluation(valeur, langue, { moyenne: true })
);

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
          <Appui onPress={reessayer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} exterieur="self-start" className="min-h-12 justify-center rounded-pilule bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {vide ? <Message>{choix ? tx.videPeriode : tx.vide}</Message> : null}
      {publications.map((publication) => {
        const titre = titreDe(publication, tx);
        const semestre = publication.semestre_cursus != null && publication.semestre_cursus !== ''
          ? remplir(tx.semestre, { semestre: publication.semestre_cursus }) : '';
        const jour = publication.publie_le
          ? new Date(`${String(publication.publie_le).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), { day: 'numeric', month: 'short', year: 'numeric' })
          : '';
        const date = jour ? remplir(tx.publieLe, { date: jour }) : '';
        const moyenne = remplir(tx.moyenneSemestre, { moyenne: moyenneDe(publication.moyenne_semestre, tx, langue) });
        const credits = formaterNombreEvaluation(publication.credits_acquis, langue);
        const decision = tx.etats[publication.decision];
        const phraseDecision = decision ? remplir(tx.decision, { decision }) : '';
        const phraseCredits = credits !== '' ? remplir(tx.credits, { credits }) : '';
        return (
          <Appui
            key={publication.id_contexte}
            onPress={() => router.push({ pathname: '/etudes/resultat', params: { id: String(publication.id_contexte) } })}
            accessibilityRole="button"
            accessibilityLabel={[semestre, date, moyenne, phraseCredits, phraseDecision].filter(Boolean).join(', ')}
            className="min-h-12 gap-1 rounded-petit bg-cellule px-4 py-3"
          >
            {titre ? <Text className="font-demi text-base text-lettre">{titre}</Text> : null}
            {date ? <Text className="font-texte text-base text-lettre">{date}</Text> : null}
            <Text className="font-texte text-base text-lettre">{moyenne}</Text>
            {phraseCredits ? <Text className="font-texte text-base text-lettre">{phraseCredits}</Text> : null}
            {phraseDecision ? <Text className="font-texte text-base text-lettre">{phraseDecision}</Text> : null}
          </Appui>
        );
      })}
      {suite && phase === 'pret' ? (
        <Appui onPress={() => lancer(meta.page + 1, true)} accessibilityRole="button" accessibilityLabel={tx.suivante} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4">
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
