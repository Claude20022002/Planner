// Rôle : Mes notes, par semestre ou par date. Rien n'est écrit sur le téléphone.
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
import { ListeEpreuves } from '../../etudes/notesPubliees';
import { coefficientsEcole } from '../../etudes/modeResultats';
import { estHorsLigne, estIntrouvable, lireEpreuves, lirePublications } from '../../etudes/resultatsApi';
import { textesEtudes } from '../../etudes/textes';
import VuesNotes from '../../etudes/VuesNotes';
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
  // En coefficients (MOB-21 B1), la carte ne montre pas les crédits : réglage lu dans l'identité gardée
  const credits = coefficientsEcole() ? '' : creditsPublication(publication.credits_acquis, tx, langue);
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

const marqueDe = (vue, choix) => `${vue}:${choix?.idAnnee ?? ''}:${choix?.idPeriode ?? ''}`;

function Corps({ tx, filtre, langue }) {
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const serie = useRef(suivreChoix());
  const choixRef = useRef(null);
  const vueRef = useRef('semestre');
  const copieRef = useRef({ marque: '', lignes: [] });
  const [choix, setChoix] = useState(null);
  const [vue, setVue] = useState('semestre');
  const [lignes, setLignes] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limite: 20, total: 0 });
  const [phase, setPhase] = useState('attente');
  const [essai, setEssai] = useState(0);

  const lancer = useCallback(async (page, suite) => {
    const ticket = serie.current.nouveau();
    const vueDemandee = vueRef.current;
    const marque = marqueDe(vueDemandee, choixRef.current);
    const meme = marque === copieRef.current.marque && copieRef.current.lignes.length > 0;
    if (!suite && !meme) {
      copieRef.current = { marque, lignes: [] };
      setLignes([]);
    }
    setPhase('chargement');
    try {
      const filtrePage = { ...parametresPublications(choixRef.current), page };
      const lot = vueDemandee === 'date' ? await lireEpreuves(filtrePage) : await lirePublications(filtrePage);
      if (!serie.current.garde(ticket)) return;
      const recues = vueDemandee === 'date' ? lot.epreuves : lot.publications;
      const suivantes = suite ? [...copieRef.current.lignes, ...recues] : recues;
      copieRef.current = { marque, lignes: suivantes };
      setLignes(suivantes);
      setMeta(lot);
      setPhase('pret');
    } catch (erreur) {
      if (!serie.current.garde(ticket)) return;
      copieRef.current = { marque, lignes: [] };
      setLignes([]);
      setPhase(estHorsLigne(erreur) ? 'horsLigne' : estIntrouvable(erreur) ? 'introuvable' : 'echec');
    }
  }, []);

  const retenir = (suivant) => {
    choixRef.current = suivant;
    setChoix(suivant);
    lancer(1, false);
  };

  const choisirVue = (suivante) => {
    if (suivante === vueRef.current) return;
    vueRef.current = suivante;
    setVue(suivante);
    if (choixRef.current) lancer(1, false);
  };

  const reessayer = () => {
    copieRef.current = { marque: '', lignes: [] };
    setLignes([]);
    if (choixRef.current) lancer(1, false);
    else {
      setPhase('attente');
      setEssai((n) => n + 1);
    }
  };

  const suite = meta.page * meta.limite < meta.total;
  const vide = phase === 'pret' && lignes.length === 0;
  const parDate = vue === 'date';
  const ouvrir = (id) => router.push({ pathname: '/etudes/resultat', params: { id: String(id) } });

  return (
    <ScrollView
      className="flex-1 bg-fond"
      contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
      refreshControl={(
        <RefreshControl refreshing={phase === 'chargement' && lignes.length > 0} onRefresh={() => (choixRef.current ? lancer(1, false) : setEssai((n) => n + 1))} {...couleursRoue(couleurs)} />
      )}
    >
      <FiltreAnneeSemestre
        key={essai}
        tx={filtre}
        onChoix={(suivant) => retenir(suivant)}
        onIndisponible={(erreur) => {
          choixRef.current = null;
          setChoix(null);
          copieRef.current = { marque: '', lignes: [] };
          setLignes([]);
          if (estHorsLigne(erreur)) {
            setPhase('horsLigne');
            return;
          }
          lancer(1, false);
        }}
      />
      <VuesNotes vue={vue} tx={tx} onChoisir={choisirVue} />
      {lignes.length === 0 && (phase === 'attente' || phase === 'chargement') ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
      {phase === 'introuvable' ? <Message>{tx.nonPublie}</Message> : null}
      {phase === 'horsLigne' || phase === 'echec' ? (
        <View className="gap-3">
          <Message>{phase === 'horsLigne' ? tx.horsLigne : tx.echec}</Message>
          <Appui onPress={reessayer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {vide ? <Message>{parDate ? tx.videEpreuves : (choix ? tx.videPeriode : tx.vide)}</Message> : null}
      {parDate ? <ListeEpreuves epreuves={lignes} tx={tx} langue={langue} onOuvrir={ouvrir} /> : lignes.map((publication) => (
        <Carte
          key={publication.id_contexte}
          publication={publication}
          tx={tx}
          langue={langue}
          onPress={() => ouvrir(publication.id_contexte)}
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
