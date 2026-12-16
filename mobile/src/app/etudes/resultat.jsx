// Rôle : détail d'un semestre publié. L'adresse ne porte que l'identifiant de contexte.
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran, { Message } from '../../board/Ecran';
import { dateLongue } from '../../etudes/format';
import { estHorsLigne, estIntrouvable, formaterNombreEvaluation, lirePublication } from '../../etudes/resultatsApi';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { couleursRoue } from '../../ui/rafraichir';
import { SqueletteListe } from '../../ui/Squelette';

const identifiant = (valeur) => (Array.isArray(valeur) ? valeur[0] : valeur);

const moyenneDe = (valeur, tx, langue) => (
  valeur == null || valeur === '' ? tx.moyenneIndisponible : formaterNombreEvaluation(valeur, langue, { moyenne: true })
);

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
    if (!id) {
      setPublication(null);
      setPhase('introuvable');
      return undefined;
    }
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

  const titre = [publication?.semestre_cursus !== '' && publication?.semestre_cursus != null
    ? remplir(tx.semestre, { semestre: publication.semestre_cursus }) : '',
  publication?.niveau !== '' && publication?.niveau != null ? remplir(tx.niveau, { niveau: publication.niveau }) : '']
    .filter(Boolean).join(', ');
  const credits = publication ? formaterNombreEvaluation(publication.credits_acquis, langue) : '';
  const decision = publication ? tx.etats[publication.decision] : '';

  return (
    <ScrollView
      className="flex-1 bg-fond"
      contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
      refreshControl={(
        <RefreshControl refreshing={false} onRefresh={() => setEssai((n) => n + 1)} {...couleursRoue(couleurs)} />
      )}
    >
      {phase === 'chargement' ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
      {phase === 'horsLigne' ? (
        <View className="gap-3">
          <Message>{tx.horsLigne}</Message>
          <Appui onPress={lancer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} exterieur="self-start" className="min-h-12 justify-center rounded-pilule bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {phase === 'introuvable' ? <Message>{tx.nonPublie}</Message> : null}
      {phase === 'echec' ? (
        <View className="gap-3">
          <Message>{tx.echec}</Message>
          <Appui onPress={lancer} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} exterieur="self-start" className="min-h-12 justify-center rounded-pilule bg-accent px-4">
            <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
      {publication && phase === 'pret' ? (
        <View className="gap-2">
          {titre ? <Text className="font-demi text-base text-lettre">{titre}</Text> : null}
          {publication.publie_le ? <Text className="font-texte text-base text-lettre">{remplir(tx.publieLe, { date: dateLongue(publication.publie_le, langue) })}</Text> : null}
          <Text className="font-texte text-base text-lettre">{remplir(tx.moyenneSemestre, { moyenne: moyenneDe(publication.moyenne_semestre, tx, langue) })}</Text>
          {credits !== '' ? <Text className="font-texte text-base text-lettre">{remplir(tx.credits, { credits })}</Text> : null}
          {decision ? <Text className="font-texte text-base text-lettre">{remplir(tx.decision, { decision })}</Text> : null}
          {(publication.lignes_modules || []).map((ligne) => {
            const creditsModule = formaterNombreEvaluation(ligne.credits_acquis, langue);
            const etat = tx.etats[ligne.etat];
            return (
              <View key={ligne.id_module} className="gap-1 rounded-petit bg-cellule px-4 py-3">
                <Text className="font-demi text-base text-lettre">{ligne.libelle}</Text>
                <Text className="font-texte text-base text-lettre">{remplir(tx.moyenneModule, { moyenne: moyenneDe(ligne.moyenne, tx, langue) })}</Text>
                {creditsModule !== '' ? <Text className="font-texte text-base text-lettre">{remplir(tx.credits, { credits: creditsModule })}</Text> : null}
                {etat ? <Text className="font-texte text-base text-lettre">{etat}</Text> : null}
              </View>
            );
          })}
        </View>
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
      titre={tx.titre}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}
      espaces={false}
    >
      <Corps key={`${utilisateur?.id_user ?? 'aucun'}/${id ?? ''}`} id={id} tx={tx} langue={i18n.language} />
    </Ecran>
  );
}
