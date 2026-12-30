// Rôle : quiz en direct du Studio, sur le téléphone de l'étudiant.
import { Image, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Hourglass from 'lucide-react-native/icons/hourglass';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../board/Ecran';
import useEcranAllume from '../../direct/ecranAllume';
import ReponseDirect from '../../quiz/ReponseDirect';
import useDirect from '../../quiz/useDirect';
import { phraseRefus } from '../../refus/phrase';
import { ENVOI_IMMEDIAT, cleResultat, reponseVide } from '../../quiz/direct';
import { sourceMediaDirect } from '../../api/donnees';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';

/**
 * Quiz en direct : attendre le lancement, répondre pendant le chrono, voir son résultat et son
 * rang, puis le podium. Même déroulé que le joueur web ; seul le serveur corrige.
 */
export default function QuizDirect() {
  const { couleurs, scene } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { vue, restant, valeur, changer, envoyer, envoi, erreur, termine } = useDirect(id);

  useEcranAllume(Boolean(vue) && !termine && vue.etape !== 'termine');

  const quitter = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const fermer = <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={quitter} />;

  const enQuestion = vue?.etape === 'question';
  const question = vue?.question;
  // Le serveur ferme la question lui-même ; d'ici là, l'étudiant sait qu'il est trop tard
  const tempsEcoule = enQuestion && restant === 0 && !vue.repondu && !envoi;
  const figee = !enQuestion || vue.repondu || envoi || restant === 0;
  const choisir = (r) => {
    changer(r);
    if (ENVOI_IMMEDIAT.includes(question.type) && !figee) envoyer(r);
  };

  let contenu;
  if (termine) contenu = <Message>{t('app.direct.termine')}</Message>;
  else if (!vue) {
    contenu = erreur
      ? <Message>{phraseRefus(t, erreur, 'app.direct.erreur')}</Message>
      : <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View>;
  } else if (vue.etape === 'attente') {
    contenu = (
      <View className="flex-1 items-center justify-center gap-3 p-6">
        <Icone de={Hourglass} taille={56} couleur={couleurs.lettre} />
        <Text className="text-center font-demi text-lg text-lettre">{t('app.direct.pret')}</Text>
      </View>
    );
  } else if (vue.etape === 'termine') {
    contenu = (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-3 p-4">
          <Text className="text-center font-gras text-2xl text-lettre" accessibilityRole="header">{t('app.direct.finTitre')}</Text>
          {vue.mon_rang ? <Text className="text-center font-demi text-lg text-lettre">{t(vue.mon_rang === 1 ? 'app.direct.monRang_un' : 'app.direct.monRang', { rang: vue.mon_rang, joueurs: vue.joueurs, points: vue.mon_total })}</Text> : null}
          {(vue.podium ?? []).map((j) => (
            <View key={`${j.rang}-${j.prenom}-${j.nom}`} className="flex-row items-center gap-3 rounded-petit bg-cellule p-3">
              <Text className="w-7 text-center font-gras text-lg text-lettre">{j.rang}</Text>
              <Text className="flex-1 font-texte text-base text-lettre-attenuee">{[j.prenom, j.nom].filter(Boolean).join(' ')}</Text>
              <Text className="font-demi text-base text-lettre">{t('app.direct.points', { count: j.points })}</Text>
            </View>
          ))}
          <Appui onPress={quitter} accessibilityRole="button" className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
            <Text className="font-gras text-base text-sur-accent">{t('app.commun.fermer')}</Text>
          </Appui>
        </View>
      </ScrollView>
    );
  } else if (question) {
    const statut = vue.ma_reponse?.statut ?? 'sans_reponse';
    const bloque = figee || reponseVide(valeur);
    contenu = (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="gap-3 p-4">
          <View className="flex-row items-center justify-between">
            <Text className="font-demi text-sm text-lettre-attenuee">{t('app.direct.question', { n: vue.index + 1, total: vue.total })}</Text>
            {enQuestion && restant !== null ? (
              <Text className="font-gras text-3xl text-lettre" style={restant <= 5 ? { color: couleurs.reporte } : undefined} accessibilityLabel={t('app.direct.restant', { count: restant })}>
                {restant}
              </Text>
            ) : null}
          </View>
          {!enQuestion ? (
            <View className={`gap-1 rounded-carte border-2 bg-cellule p-3 ${statut === 'juste' ? 'border-en-cours' : 'border-reporte'}`} accessibilityLiveRegion="polite">
              <Text className="text-center font-demi text-lg text-lettre">{t(`app.direct.resultat.${cleResultat(statut)}`)}</Text>
              {vue.ma_reponse?.points > 0 ? <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.direct.gagnes', { count: vue.ma_reponse.points })}</Text> : null}
              <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t(vue.mon_rang === 1 ? 'app.direct.total_un' : 'app.direct.total', { points: vue.mon_total, rang: vue.mon_rang ?? '–', joueurs: vue.joueurs })}</Text>
            </View>
          ) : null}
          <Text className="font-demi text-lg leading-7 text-lettre" accessibilityRole="header">{question.enonce}</Text>
          {vue.media?.type === 'image' ? (
            <Image source={sourceMediaDirect(id, vue.media.id_media)} style={{ width: '100%', height: 200 }} resizeMode="contain" accessibilityLabel={vue.media.description || t('app.direct.image')} />
          ) : vue.media ? (
            <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.direct.mediaEcran')}</Text>
          ) : null}
          <ReponseDirect
            question={question}
            valeur={enQuestion ? valeur : vue.ma_reponse?.reponse ?? null}
            onChange={choisir}
            desactive={figee}
            bonneReponse={enQuestion ? undefined : vue.bonne_reponse}
          />
          {!enQuestion && vue.explication ? <Text className="font-texte text-base leading-6 text-lettre">{vue.explication}</Text> : null}
          {tempsEcoule ? <Text className="font-demi text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{t('app.direct.tempsEcoule')}</Text> : null}
          {enQuestion && !vue.repondu && !tempsEcoule && !ENVOI_IMMEDIAT.includes(question.type) ? (
            <Appui onPress={() => envoyer(valeur)} disabled={bloque} accessibilityRole="button" className={`min-h-14 items-center justify-center rounded-petit bg-accent px-4 ${bloque ? 'opacity-60' : ''}`}>
              <Text className="font-gras text-base text-sur-accent">{t('app.direct.valider')}</Text>
            </Appui>
          ) : null}
          {enQuestion && vue.repondu ? (
            <Text className="overflow-hidden rounded-carte p-3 font-demi text-base" style={{ color: scene.texte, backgroundColor: scene.ciel }} accessibilityLiveRegion="polite">{t('app.direct.envoyee')}</Text>
          ) : null}
          {vue.etape === 'classement' ? <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.direct.attenteSuite')}</Text> : null}
          {erreur ? <Text className="font-texte text-base leading-6 text-lettre-attenuee" accessibilityLiveRegion="polite">{phraseRefus(t, erreur, 'app.direct.erreur')}</Text> : null}
        </View>
      </ScrollView>
    );
  } else contenu = <Message>{t('app.direct.pret')}</Message>;

  return (
    <Ecran titre={vue?.titre ?? t('app.direct.titre')} retour={fermer} espaces={false}>
      {contenu}
    </Ecran>
  );
}
