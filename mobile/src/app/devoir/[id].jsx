// Rôle : devoir noté sur téléphone ; masqué tant que DEVOIRS_ACTIFS est faux.
import { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Circle from 'lucide-react-native/icons/circle';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleDot from 'lucide-react-native/icons/circle-dot';
import CircleX from 'lucide-react-native/icons/circle-x';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Square from 'lucide-react-native/icons/square';
import SquareCheck from 'lucide-react-native/icons/square-check';
import Ecran, { Message } from '../../board/Ecran';
import { chargerDevoir, rendreDevoir } from '../../api/donnees';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';
import { DEVOIRS_ACTIFS, DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import DevoirFichier from '../../devoir/DevoirFichier';
import { garderBrouillon, lireBrouillon, oublierBrouillon } from '../../devoir/brouillon';
import { jourEtHeure } from '../../quand';
import { SAISIE } from '../../ui/saisie';

const reponseInitiale = (q) => {
  if (q.type === 'CHECK') return [];
  if (q.type === 'TEXT') return '';
  if (q.type === 'RANGE') return q.min ?? 0;
  if (q.type === 'ORDER') return [...(q.choix ?? [])];
  return null;
};

const texteAttendu = (q, t) => {
  if (q.attendue === null || q.attendue === undefined) return null;
  if (q.type === 'ABCD' || q.type === 'CHECK') return q.attendue.map((i) => q.choix?.[i]).filter(Boolean).join(', ');
  if (q.type === 'RANGE') return q.attendue.min === q.attendue.max ? String(q.attendue.min) : t('app.devoirs.intervalle', q.attendue);
  if (q.type === 'ORDER') return q.attendue.map((element, i) => `${i + 1}. ${element}`).join(', ');
  return q.attendue.join(t('app.devoirs.ou'));
};

function Choix({ libelle, actif, multiple, fige, onPress }) {
  const { couleurs } = useTheme();
  const icone = multiple ? (actif ? SquareCheck : Square) : actif ? CircleDot : Circle;
  return (
    <Appui onPress={onPress} disabled={fige} accessibilityRole={multiple ? 'checkbox' : 'radio'} accessibilityState={{ checked: actif, disabled: fige }} className={`min-h-12 flex-row items-center gap-2 rounded-commande border px-2 ${actif ? 'border-2 border-accent' : 'border-filet'}`}>
      <Icone de={icone} couleur={actif ? couleurs.accent : couleurs.lettreAttenuee} />
      <Text className="shrink font-texte text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

function Saisie({ question: q, valeur, changer, fige }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (q.type === 'ABCD' || q.type === 'VOTING') {
    return q.choix.map((c, i) => <Choix key={i} libelle={c} actif={valeur === i} fige={fige} onPress={() => changer(i)} />);
  }
  if (q.type === 'CHECK') {
    return q.choix.map((c, i) => <Choix key={i} libelle={c} multiple actif={valeur.includes(i)} fige={fige} onPress={() => changer(valeur.includes(i) ? valeur.filter((x) => x !== i) : [...valeur, i])} />);
  }
  if (q.type === 'TEXT') {
    return <TextInput value={valeur} onChangeText={changer} editable={!fige} maxLength={200} placeholder={t('app.devoirs.votreReponse')} placeholderTextColor={couleurs.lettreAttenuee} className="min-h-12 rounded-commande border border-filet px-3 font-texte text-lettre" style={SAISIE} accessibilityLabel={t('app.devoirs.votreReponse')} />;
  }
  if (q.type === 'RANGE') {
    const borne = (n) => Math.max(q.min, Math.min(q.max, n));
    return (
      <View className="flex-row items-center gap-3" accessibilityRole="adjustable" accessibilityValue={{ min: q.min, max: q.max, now: Number(valeur) }}>
        <Pressable onPress={() => changer(borne(Number(valeur) - 1))} disabled={fige} className="h-12 w-12 items-center justify-center rounded-commande border border-filet" accessibilityRole="button" accessibilityLabel={t('app.devoirs.diminuer')}>
          <Icone de={Minus} couleur={couleurs.lettre} />
        </Pressable>
        <Text className="min-w-14 text-center font-gras text-3xl text-lettre">{valeur}</Text>
        <Pressable onPress={() => changer(borne(Number(valeur) + 1))} disabled={fige} className="h-12 w-12 items-center justify-center rounded-commande border border-filet" accessibilityRole="button" accessibilityLabel={t('app.devoirs.augmenter')}>
          <Icone de={Plus} couleur={couleurs.lettre} />
        </Pressable>
        <Text className="ms-auto font-texte text-sm text-lettre-attenuee">{t('app.devoirs.intervalle', { min: q.min, max: q.max })}</Text>
      </View>
    );
  }
  if (q.type === 'ORDER') {
    const deplacer = (i, sens) => {
      const liste = [...valeur];
      [liste[i], liste[i + sens]] = [liste[i + sens], liste[i]];
      changer(liste);
    };
    return valeur.map((c, i) => (
      <View key={c} className="min-h-12 flex-row items-center gap-2 rounded-commande border border-filet ps-2">
        <Text className="w-5 font-gras text-base text-lettre-attenuee">{i + 1}</Text>
        <Text className="flex-1 font-texte text-base text-lettre">{c}</Text>
        <Pressable onPress={() => deplacer(i, -1)} disabled={fige || i === 0} className="h-12 w-12 items-center justify-center" accessibilityRole="button" accessibilityLabel={t('app.devoirs.monter', { choix: c })}>
          <Icone de={ArrowUp} taille={20} couleur={i === 0 ? couleurs.filet : couleurs.lettre} />
        </Pressable>
        <Pressable onPress={() => deplacer(i, 1)} disabled={fige || i === valeur.length - 1} className="h-12 w-12 items-center justify-center" accessibilityRole="button" accessibilityLabel={t('app.devoirs.descendre', { choix: c })}>
          <Icone de={ArrowDown} taille={20} couleur={i === valeur.length - 1 ? couleurs.filet : couleurs.lettre} />
        </Pressable>
      </View>
    ));
  }
  return null;
}

/** Écran d'un devoir ; devoirs masqués : une ancienne alerte ramène à l'accueil. */
export default function DevoirSiActif() {
  const { type } = useLocalSearchParams();
  if (String(type) === 'fichier') return DEVOIRS_FICHIER_ACTIFS ? <DevoirFichier /> : <Redirect href="/" />;
  return DEVOIRS_ACTIFS ? <Devoir /> : <Redirect href="/" />;
}

function Devoir() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs, scene } = useTheme();
  const { id } = useLocalSearchParams();
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [reponses, setReponses] = useState([]);
  const [envoi, setEnvoi] = useState(false);
  const [echecRendu, setEchecRendu] = useState(false);
  const [repris, setRepris] = useState(false);

  const charger = useCallback(
    () =>
      chargerDevoir(id).then(
        async (d) => {
          const modifiable = !d.rendu && d.devoir?.ouvert;
          if (!modifiable) oublierBrouillon(id);
          const brouillon = modifiable ? await lireBrouillon(id, d.questions) : null;
          setRepris(Boolean(brouillon));
          setReponses(brouillon ?? (d.questions ?? []).map((q) => (d.rendu ? q.ma_reponse : reponseInitiale(q))));
          setDonnees(d);
        },
        () => setErreur(true)
      ),
    [id]
  );
  useEffect(() => {
    if (/^\d{1,10}$/.test(String(id ?? ''))) charger();
  }, [id, charger]);

  const d = donnees?.devoir;
  const fige = Boolean(donnees?.rendu) || (d && !d.ouvert);
  // Chaque réponse est gardée sur le téléphone jusqu'au rendu (G5-7)
  const repondre = (index, valeur) => {
    const suite = reponses.map((x, j) => (j === index ? valeur : x));
    setReponses(suite);
    garderBrouillon(id, donnees.questions, suite);
  };
  const date = (iso) => jourEtHeure(iso, i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });

  const rendre = () =>
    Alert.alert(t('app.devoirs.rendre'), t('app.devoirs.confirmation'), [
      { text: t('app.commun.annuler'), style: 'cancel' },
      {
        text: t('app.devoirs.rendreDefinitif'),
        onPress: async () => {
          setEnvoi(true);
          setEchecRendu(false);
          try {
            await rendreDevoir(id, reponses);
            await oublierBrouillon(id);
            await charger();
          } catch {
            setEchecRendu(true);
          } finally {
            setEnvoi(false);
          }
        },
      },
    ]);

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.devoirs.titre')} retour={retour} espaces={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
          {erreur ? <Message>{t('app.devoirs.erreur')}</Message> : null}
          {!donnees && !erreur ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
          {d ? (
            <View className="gap-1 px-4 pt-4">
              <Text className="font-gras text-2xl text-lettre" accessibilityRole="header">{d.titre}</Text>
              {d.module?.nom ? <Text className="font-texte text-sm text-lettre-attenuee">{d.module.nom}</Text> : null}
              <Text className="font-texte text-sm text-lettre-attenuee">{t(d.ouvert ? 'app.devoirs.avant' : 'app.devoirs.clos', { date: date(d.date_limite) })}</Text>
            </View>
          ) : null}
          {donnees?.rendu ? (
            <View className="mx-4 mt-4 flex-row items-baseline gap-1 rounded-carte p-4" style={{ backgroundColor: scene.ciel }} accessible accessibilityLabel={t('app.devoirs.noteLue', { note: donnees.rendu.note, bonnes: donnees.rendu.bonnes, total: donnees.rendu.notees })}>
              <Text className="font-gras text-5xl" style={{ color: scene.texte }}>{donnees.rendu.note.toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR')}</Text>
              <Text className="font-texte text-lg" style={{ color: scene.texteAttenue }}>/20</Text>
              <View className="flex-1" />
              <Text className="font-texte text-sm" style={{ color: scene.texteAttenue }}>{t('app.devoirs.bonnes', { bonnes: donnees.rendu.bonnes, total: donnees.rendu.notees })}</Text>
            </View>
          ) : null}
          {donnees?.rendu && d.ouvert ? <Message discret>{t('app.devoirs.correctionApres', { date: date(d.date_limite) })}</Message> : null}

          {repris && !fige ? <Message discret>{t('app.devoirs.repris')}</Message> : null}

          {(donnees?.questions ?? []).map((q, i) => (
            <View key={q.index} className="mx-4 mt-3 gap-2 rounded-carte border border-filet bg-cellule p-3">
              <View className="flex-row items-start gap-2">
                <Text className="font-gras text-lg text-lettre-attenuee">{i + 1}</Text>
                <Text className="flex-1 font-demi text-base leading-6 text-lettre">{q.question}</Text>
                {q.juste === true ? (
                  <View accessible accessibilityLabel={t('app.devoirs.juste')}>
                    <Icone de={CircleCheck} couleur={couleurs.enCours} />
                  </View>
                ) : null}
                {q.juste === false && q.attendue !== null ? (
                  <View accessible accessibilityLabel={t('app.devoirs.faux')}>
                    <Icone de={CircleX} couleur={couleurs.annule} />
                  </View>
                ) : null}
              </View>
              <Saisie question={q} valeur={reponses[i] ?? reponseInitiale(q)} fige={fige} changer={(v) => repondre(i, v)} />
              {q.attendue !== undefined && texteAttendu(q) ? <Text className="font-demi text-sm text-en-cours">{t('app.devoirs.attendue', { reponse: texteAttendu(q) })}</Text> : null}
            </View>
          ))}

          {donnees && !fige ? (
            <View className="mx-4 mt-6 gap-3">
              <ErreurAnnoncee>{echecRendu ? t('app.devoirs.rendreErreur') : ''}</ErreurAnnoncee>
              <BoutonEnvoi titre={t('app.devoirs.rendre')} onPress={rendre} envoi={envoi} />
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
