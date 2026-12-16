// Rôle : détail d'un semestre publié. L'adresse ne porte que l'identifiant de contexte.
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran, { Message } from '../../board/Ecran';
import {
  creditsPublication, datePublication, decisionPublication, moyennePublication, titrePublication,
} from '../../etudes/phrasesResultat';
import { estHorsLigne, estIntrouvable, lirePublication } from '../../etudes/resultatsApi';
import { textesEtudes } from '../../etudes/textes';
import { LigneModule, TeteSemestre } from '../../etudes/TeteSemestre';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Groupe from '../../ui/Groupe';
import { couleursRoue } from '../../ui/rafraichir';
import { SqueletteListe } from '../../ui/Squelette';

const identifiant = (valeur) => (Array.isArray(valeur) ? valeur[0] : valeur);

function Corps({ id, tx, langue }) {
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [publication, setPublication] = useState(null);
  const [phase, setPhase] = useState('chargement');
  const [essai, setEssai] = useState(0);

  const lancer = useCallback(async () => {
    setPublication(null);
    setPhase('chargement');
    try {
      setPublication(await lirePublication(id));
      setPhase('pret');
    } catch (erreur) {
      setPublication(null);
      setPhase(estHorsLigne(erreur) ? 'horsLigne' : estIntrouvable(erreur) ? 'introuvable' : 'echec');
    }
  }, [id]);

  useEffect(() => {
    if (!id) return undefined;
    let actif = true;
    (async () => {
      setPublication(null);
      setPhase('chargement');
      try {
        const lot = await lirePublication(id);
        if (!actif) return;
        setPublication(lot);
        setPhase('pret');
      } catch (erreur) {
        if (!actif) return;
        setPublication(null);
        setPhase(estHorsLigne(erreur) ? 'horsLigne' : estIntrouvable(erreur) ? 'introuvable' : 'echec');
      }
    })();
    return () => { actif = false; };
  }, [id, essai]);

  const phaseVue = id ? phase : 'introuvable';
  const publicationVue = id ? publication : null;
  const titre = titrePublication(publicationVue, tx);
  const credits = publicationVue ? creditsPublication(publicationVue.credits_acquis, tx, langue) : '';
  const decision = publicationVue ? decisionPublication(publicationVue.decision, tx) : '';
  const moyenne = publicationVue ? moyennePublication(publicationVue.moyenne_semestre, tx, langue) : '';

  return (
    <ScrollView
      className="flex-1 bg-fond"
      contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
      refreshControl={(
        <RefreshControl refreshing={false} onRefresh={() => setEssai((n) => n + 1)} {...couleursRoue(couleurs)} />
      )}
    >
      {phaseVue === 'chargement' ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
      {phaseVue === 'horsLigne' ? (
        <View className="gap-3">
          <Message>{tx.horsLigne}</Message>
          <Appui onPress={lancer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {phaseVue === 'introuvable' ? <Message>{tx.nonPublie}</Message> : null}
      {phaseVue === 'echec' ? (
        <View className="gap-3">
          <Message>{tx.echec}</Message>
          <Appui onPress={lancer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {publicationVue && phaseVue === 'pret' ? (
        <>
          <View className="rounded-petit bg-cellule px-4 py-3">
            <TeteSemestre
              titre={titre}
              date={datePublication(publicationVue.publie_le, tx, langue, { longue: true })}
              moyenne={moyenne}
              credits={credits}
              decision={decision}
            />
          </View>
          <Groupe classe="">
            {(publicationVue.lignes_modules || []).map((ligne) => (
              <LigneModule
                key={ligne.id_module}
                libelle={ligne.libelle}
                note={moyennePublication(ligne.moyenne, tx, langue)}
                credits={creditsPublication(ligne.credits_acquis, tx, langue)}
                etat={decisionPublication(ligne.etat, tx, tx.etatsModule)}
              />
            ))}
          </Groupe>
        </>
      ) : null}
    </ScrollView>
  );
}

export default function EcranResultat() {
  const router = useRouter();
  const id = identifiant(useLocalSearchParams().id);
  const { utilisateur } = useAuth();
  const { i18n, t } = useTranslation();
  const tx = textesEtudes(i18n.language).resultats;
  return (
    <Ecran
      titre={tx.releve}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}
      espaces={false}
    >
      <Corps key={`${utilisateur?.id_user ?? 'aucun'}/${id ?? ''}`} id={id} tx={tx} langue={i18n.language} />
    </Ecran>
  );
}
