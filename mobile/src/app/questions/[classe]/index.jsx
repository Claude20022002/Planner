// Rôle : questions de classe d'un cours (COU-04) : la liste filtrée, la page suivante, « Poser une question ».
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { localeEcran } from '../../../../../shared/dates.js';
import { chargerFilsQuestions } from '../../../api/donnees';
import { ecrireCache, lireCache } from '../../../cache';
import Ecran, { Message } from '../../../board/Ecran';
import { cleCacheFils, cleErreur, filtreServeur, FILTRES, fusionnerFils, idValide, lireClasse, libelleAuteur, libelleEtat, remplir } from '../../../questions/logique';
import { textesQuestions } from '../../../questions/textes';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';
import { toucher } from '../../../ui/haptique';
import { SqueletteListe } from '../../../ui/Squelette';

const heureCourte = (iso, langue) => (iso ? new Date(iso).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' }) : '');
const dateCourte = (iso, langue) => (iso ? new Date(iso).toLocaleDateString(localeEcran(langue), { day: 'numeric', month: 'short' }) : '');

function CarteFil({ fil, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const detail = [libelleEtat(fil.etat, tx), libelleAuteur(fil.auteur, tx), dateCourte(fil.cree_le, langue)].filter(Boolean).join(' · ');
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${fil.titre}. ${detail}`} className="bg-cellule rounded-petit px-4 py-3 gap-1">
      <View className="flex-row items-center gap-3">
        <Text className="flex-1 text-lettre font-demi text-base" numberOfLines={2}>{fil.titre}</Text>
        <Icone de={ChevronRight} taille={18} couleur={couleurs.lettreAttenuee} />
      </View>
      <Text className="text-lettre-attenuee font-texte text-sm">{detail}</Text>
    </Appui>
  );
}

export default function QuestionsDeLaClasse() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const tx = textesQuestions(i18n.language).questions;
  const classe = lireClasse(params.classe);
  const nom = typeof params.nom === 'string' ? params.nom : '';
  const ligne = typeof params.ligne === 'string' ? params.ligne : '';
  const [filtre, setFiltre] = useState('toutes');
  const [liste, setListe] = useState({ fils: null, curseur: null, misAJour: null, chargement: true, suite: false, erreur: false, horsLigne: false });
  const requete = useRef(0);
  const idCours = classe?.idCours;
  const idGroupe = classe?.idGroupe;

  // Une page ; `apres` = curseur de la page suivante. Une réponse périmée (autre filtre) est ignorée.
  const charger = useCallback(async (apres = null) => {
    if (!idCours || !idValide(idCours) || !idValide(idGroupe)) {
      setListe((e) => ({ ...e, chargement: false, erreur: true }));
      return;
    }
    const n = ++requete.current;
    const cle = cleCacheFils(idCours, idGroupe, filtre);
    setListe((e) => ({ ...e, chargement: !apres, suite: Boolean(apres), erreur: false, horsLigne: false }));
    try {
      const page = await chargerFilsQuestions(idCours, idGroupe, { filtre: filtreServeur(filtre), curseur: apres ?? undefined });
      if (n !== requete.current) return;
      setListe((e) => ({
        fils: apres ? fusionnerFils(e.fils, page.fils) : page.fils,
        curseur: page.curseur,
        misAJour: null,
        chargement: false,
        suite: false,
        erreur: false,
        horsLigne: false,
      }));
      if (!apres) ecrireCache(cle, { fils: page.fils, curseur: page.curseur });
    } catch (erreur) {
      if (n !== requete.current) return;
      const reseau = cleErreur(erreur) === 'hors_ligne';
      const cache = apres ? null : await lireCache(cle);
      if (n !== requete.current) return;
      setListe((e) => {
        const fils = e.fils ?? cache?.donnees?.fils ?? null;
        return {
          fils,
          curseur: e.fils ? e.curseur : (cache?.donnees?.curseur ?? null),
          misAJour: !e.fils && cache ? cache.le : e.misAJour,
          chargement: false,
          suite: false,
          erreur: !fils,
          horsLigne: Boolean(fils) && reseau,
        };
      });
    }
  }, [idCours, idGroupe, filtre]);

  // Au retour sur l'écran (après une question publiée ou un fil ouvert), la liste se relit
  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));

  const changerFiltre = (f) => {
    setFiltre(f);
    setListe((e) => ({ ...e, fils: null, curseur: null, misAJour: null, chargement: true, erreur: false, horsLigne: false }));
  };

  const parametres = { classe: params.classe ?? '', nom, ligne };
  const retour = (
    <Appui onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel={tx.retour} className="w-11 h-11 items-center justify-center">
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
    </Appui>
  );

  const { fils, curseur, misAJour, chargement, suite, erreur, horsLigne } = liste;

  return (
    <Ecran titre={nom || tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 96, paddingHorizontal: 16, paddingTop: 12, gap: 12 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => charger()} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />}
      >
        <View className="flex-row flex-wrap gap-2" accessibilityRole="tablist">
          {FILTRES.map((f) => {
            const actif = filtre === f;
            return (
              <Appui
                key={f}
                onPress={() => changerFiltre(f)}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                className={`rounded-pilule px-4 py-2 border ${actif ? 'bg-accent border-accent' : 'border-bord'}`}
              >
                <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{tx.filtres[f]}</Text>
              </Appui>
            );
          })}
        </View>

        {horsLigne && misAJour ? <Message discret>{remplir(tx.liste.horsLigne, { heure: heureCourte(misAJour, i18n.language) })}</Message> : null}
        {chargement && !fils ? <SqueletteListe nombre={3} libelle={tx.liste.chargement} /> : null}

        {erreur ? (
          <View className="gap-3">
            <Message>{tx.liste.echec}</Message>
            <Appui onPress={() => charger()} haptique accessibilityRole="button" accessibilityLabel={tx.liste.reessayer} className="self-start bg-accent rounded-pilule px-5 py-3">
              <Text className="text-sur-accent font-demi text-base">{tx.liste.reessayer}</Text>
            </Appui>
          </View>
        ) : null}

        {fils && !fils.length ? <Message>{filtre === 'toutes' ? tx.liste.vide : tx.liste.videFiltre}</Message> : null}

        {fils?.map((fil) => (
          <CarteFil
            key={fil.id_question}
            fil={fil}
            tx={tx}
            langue={i18n.language}
            onPress={() => router.push({ pathname: '/questions/[classe]/[fil]', params: { ...parametres, fil: String(fil.id_question) } })}
          />
        ))}

        {fils && curseur && !suite ? (
          <Appui onPress={() => charger(curseur)} accessibilityRole="button" className="self-center rounded-pilule border border-bord px-5 py-3">
            <Text className="text-lettre font-demi text-base">{tx.liste.suivantes}</Text>
          </Appui>
        ) : null}
        {suite ? <SqueletteListe nombre={1} libelle={tx.liste.chargement} /> : null}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
        <Appui
          onPress={() => {
            toucher();
            router.push({ pathname: '/questions/[classe]/poser', params: parametres });
          }}
          accessibilityRole="button"
          className="min-h-[48px] items-center justify-center rounded-pilule bg-accent"
        >
          <Text className="text-sur-accent font-demi text-base">{tx.liste.poser}</Text>
        </Appui>
      </View>
    </Ecran>
  );
}
