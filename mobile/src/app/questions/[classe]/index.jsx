// Rôle : questions de classe d'un cours (COU-04) : la liste filtrée, la page suivante, « Poser une question ».
import { useCallback, useRef, useState } from 'react';
import { I18nManager, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { localeEcran, maintenantEcole } from '../../../../../shared/dates.js';
import { chargerFilsQuestions } from '../../../api/donnees';
import { ecrireCache, lireCache } from '../../../cache';
import Ecran, { Message } from '../../../board/Ecran';
import { cleCacheFils, cleErreur, filtreServeur, FILTRES, fusionnerFils, idValide, lireClasse, libelleAuteur, libelleEtat, relirePremierePage, remplir } from '../../../questions/logique';
import { textesQuestions } from '../../../questions/textes';
import { lineColor, useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import EnvoiReussi from '../../../ui/EnvoiReussi';
import Icone from '../../../ui/Icone';
import { useMessageLaisse } from '../../../ui/messageLaisse';
import { SqueletteListe } from '../../../ui/Squelette';
import { couleursRoue } from '../../../ui/rafraichir';
import { heure } from '../../../quand';

const Suivant = I18nManager.isRTL ? ChevronLeft : ChevronRight;

const heureCourte = (iso, langue) => (iso ? heure(maintenantEcole(iso), langue) : '');
const dateCourte = (iso, langue) => (iso ? maintenantEcole(iso).toLocaleDateString(localeEcran(langue), { day: 'numeric', month: 'short' }) : '');

function CarteFil({ fil, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const detail = [libelleEtat(fil.etat, tx), libelleAuteur(fil.auteur, tx), dateCourte(fil.cree_le, langue)].filter(Boolean).join(', ');
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${fil.titre}. ${detail}`} className="bg-cellule rounded-petit px-4 py-3 gap-1">
      <View className="flex-row items-center gap-3">
        <Text className="flex-1 text-lettre font-demi text-base" numberOfLines={2}>{fil.titre}</Text>
        <Icone de={Suivant} taille={18} couleur={couleurs.lettreAttenuee} />
      </View>
      <Text className="text-lettre-attenuee font-texte text-sm">{detail}</Text>
    </Appui>
  );
}

export default function QuestionsDeLaClasse() {
  const router = useRouter();
  const message = useMessageLaisse('questions');
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const tx = textesQuestions(i18n.language).questions;
  const classe = lireClasse(params.classe);
  const nom = typeof params.nom === 'string' ? params.nom : '';
  const ligne = typeof params.ligne === 'string' ? params.ligne : '';
  const [filtre, setFiltre] = useState('toutes');
  const [liste, setListe] = useState({ fils: null, idsPremiere: null, curseur: null, misAJour: null, chargement: true, suite: false, rafraichit: false, erreur: false, horsLigne: false, cle: null });
  const requete = useRef(0);
  const idCours = classe?.idCours;
  const idGroupe = classe?.idGroupe;

  // Une page ; `apres` = curseur de la page suivante. Une réponse périmée (autre filtre) est ignorée.
  const charger = useCallback(async (apres = null, { silencieux = false, tirer = false } = {}) => {
    if (!idCours || !idValide(idCours) || !idValide(idGroupe)) {
      setListe((e) => ({ ...e, fils: null, chargement: false, rafraichit: false, erreur: true, horsLigne: false, cle: 'indisponible' }));
      return;
    }
    const n = ++requete.current;
    const cle = cleCacheFils(idCours, idGroupe, filtre);
    setListe((e) => {
      const garde = silencieux && !apres && Array.isArray(e.fils);
      return {
        ...e,
        chargement: !apres && !garde,
        suite: Boolean(apres),
        rafraichit: Boolean(tirer),
        erreur: garde ? e.erreur : false,
        horsLigne: garde ? e.horsLigne : false,
      };
    });
    try {
      const page = await chargerFilsQuestions(idCours, idGroupe, { filtre: filtreServeur(filtre), curseur: apres ?? undefined });
      if (n !== requete.current) return;
      setListe((e) => {
        const recus = page.fils || [];
        const relire = !apres && silencieux && e.fils?.length && e.idsPremiere?.length;
        const aLaSuite = relire && e.fils.length > e.idsPremiere.length;
        return {
          fils: relire ? relirePremierePage(e.fils, e.idsPremiere, recus) : (apres ? fusionnerFils(e.fils, recus) : recus),
          idsPremiere: apres ? e.idsPremiere : recus.map((f) => f.id_question),
          curseur: aLaSuite ? e.curseur : page.curseur,
          misAJour: null,
          chargement: false,
          suite: false,
          rafraichit: false,
          erreur: false,
          horsLigne: false,
          cle: null,
        };
      });
      if (!apres) ecrireCache(cle, { fils: page.fils, curseur: page.curseur });
    } catch (erreur) {
      if (n !== requete.current) return;
      const cleErr = cleErreur(erreur);
      const reseau = cleErr === 'hors_ligne';
      // La copie gardée ne sert qu'hors ligne : un 404 ne doit pas réafficher une classe fermée.
      const cache = !apres && reseau ? await lireCache(cle) : null;
      if (n !== requete.current) return;
      setListe((e) => {
        const depuisCache = !e.fils ? cache?.donnees : null;
        const fils = e.fils ?? depuisCache?.fils ?? null;
        return {
          fils,
          idsPremiere: e.idsPremiere?.length ? e.idsPremiere : (fils ? fils.map((f) => f.id_question) : null),
          curseur: e.fils ? e.curseur : (depuisCache?.curseur ?? null),
          misAJour: depuisCache && cache ? cache.le : null,
          chargement: false,
          suite: false,
          rafraichit: false,
          erreur: !reseau && fils == null,
          horsLigne: reseau,
          cle: cleErr,
        };
      });
    }
  }, [idCours, idGroupe, filtre]);

  // Au retour : la première page se relit sans effacer les pages déjà chargées.
  useFocusEffect(useCallback(() => {
    charger(null, { silencieux: true });
  }, [charger]));

  const changerFiltre = (f) => {
    setFiltre(f);
    setListe((e) => ({ ...e, fils: null, idsPremiere: null, curseur: null, misAJour: null, chargement: true, rafraichit: false, erreur: false, horsLigne: false, cle: null }));
  };

  const parametres = { classe: params.classe ?? '', nom, ligne };
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const { fils, curseur, misAJour, chargement, suite, erreur, horsLigne, cle } = liste;
  const messageBloque = horsLigne ? tx.liste.horsLigneVide : (cle === 'indisponible' ? tx.liste.indisponible : tx.liste.echec);

  return (
    <Ecran titre={nom || tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 128, paddingHorizontal: 16, paddingTop: 12, gap: 12 }}
        refreshControl={<RefreshControl refreshing={liste.rafraichit} onRefresh={() => charger(null, { silencieux: true, tirer: true })} {...couleursRoue(couleurs)} />}
      >
        <EnvoiReussi>{message}</EnvoiReussi>
        {ligne ? (
          <View className="flex-row items-center gap-2">
            <View className="w-3 h-3 rounded-commande" style={{ backgroundColor: lineColor(ligne) }} />
            <Text className="text-lettre-attenuee font-texte text-sm">{ligne}</Text>
          </View>
        ) : null}
        <Text className="text-lettre-attenuee font-texte text-sm">{tx.confidentialite}</Text>

        <View className="flex-row flex-wrap gap-2" accessibilityRole="tablist">
          {FILTRES.map((f) => {
            const actif = filtre === f;
            return (
              <Appui
                key={f}
                onPress={() => changerFiltre(f)}
                accessibilityRole="tab"
                accessibilityState={{ selected: actif }}
                className={`min-h-[44px] justify-center rounded-pilule px-4 border ${actif ? 'bg-accent border-accent' : 'border-bord'}`}
              >
                <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{tx.filtres[f]}</Text>
              </Appui>
            );
          })}
        </View>

        {horsLigne && fils ? (
          <Message discret>{misAJour ? remplir(tx.liste.horsLigne, { heure: heureCourte(misAJour, i18n.language) }) : tx.liste.horsLigneVide}</Message>
        ) : null}
        {chargement && !fils ? <SqueletteListe nombre={3} libelle={tx.liste.chargement} /> : null}

        {(erreur || (horsLigne && !fils)) && !chargement ? (
          <View className="gap-3">
            <Message>{messageBloque}</Message>
            <Appui onPress={() => charger()} haptique accessibilityRole="button" accessibilityLabel={tx.liste.reessayer} exterieur="self-start" className="min-h-[48px] justify-center bg-accent rounded-petit px-4 py-3">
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
          <Appui onPress={() => charger(curseur)} accessibilityRole="button" exterieur="self-center" className="rounded-petit border border-bord px-4 py-3">
            <Text className="text-lettre font-demi text-base">{tx.liste.suivantes}</Text>
          </Appui>
        ) : null}
        {suite ? <SqueletteListe nombre={1} libelle={tx.liste.chargement} /> : null}
      </ScrollView>

      {cle !== 'indisponible' ? (
      <View className="absolute bottom-0 bg-fond px-4 pt-3" style={{ start: 0, end: 0, paddingBottom: margeBas + 12 }}>
        <Appui
          onPress={() => router.push({ pathname: '/questions/[classe]/poser', params: parametres })}
          haptique
          accessibilityRole="button"
          className="min-h-[48px] w-full items-center justify-center rounded-petit bg-accent"
        >
          <Text className="text-sur-accent font-demi text-base text-center">{tx.liste.poser}</Text>
        </Appui>
      </View>
      ) : null}
    </Ecran>
  );
}
