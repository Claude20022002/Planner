// Rôle : activités (quiz, devoirs, jeux), joignables par lien. Le scan reste le chemin d'ouverture en séance.
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Pencil from 'lucide-react-native/icons/pencil';
import Ecran, { Message } from '../board/Ecran';
import { useAuth } from '../auth/AuthContext';
import { chargerActivites, chargerHistoriqueQuiz, choisirAvatar } from '../api/donnees';
import ChoixPersonnage from '../jeux/ChoixPersonnage';
import Personnage from '../jeux/Personnage';
import Scene from '../jeux/Scene';
import { ouvrirPartie } from '../quiz/ouvrir';
import useClassQuiz from '../hooks/useClassQuiz';
import { SIMULATIONS } from '../../../shared/simulations/catalogue.js';
import GroupeJeux from '../jeux/GroupeJeux';
import { DEVOIRS_ACTIFS } from '../../../shared/fonctions.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { SqueletteListe } from '../ui/Squelette';
import { couleursRoue } from '../ui/rafraichir';

const RAFRAICHISSEMENT_QUIZ_MS = 20000;
const ECRAN_JEU = { 'terminal-linux': '/terminal', ...Object.fromEntries(SIMULATIONS.map((jeu) => [jeu.code, { pathname: '/simulation', params: { code: jeu.code } }])) };
const lireTout = (avecQuiz) =>
  Promise.allSettled([chargerActivites(), avecQuiz ? chargerHistoriqueQuiz() : Promise.resolve([])]).then(([activites, historique]) => ({
    activites: activites.status === 'fulfilled' ? activites.value : null,
    historique: historique.status === 'fulfilled' ? historique.value : null,
    erreur: activites.status === 'rejected',
  }));

export default function Jeux() {
  const { couleurs, scene } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const [donnees, setDonnees] = useState(null);
  const [rafraichit, setRafraichit] = useState(false);
  const [avatarChoisi, setAvatarChoisi] = useState(null);
  const [choix, setChoix] = useState(false);
  const { actif: classQuiz } = useClassQuiz();
  const quizDe = (m) => (classQuiz ? m.quiz ?? [] : []);
  const devoirsDe = (m) => (DEVOIRS_ACTIFS && classQuiz ? m.devoirs ?? [] : []);

  const charger = useCallback(
    () =>
      lireTout(classQuiz).then((d) => {
        setDonnees((avant) => ({ ...d, activites: d.activites ?? avant?.activites ?? null, historique: d.historique ?? avant?.historique ?? [] }));
        setRafraichit(false);
      }),
    [classQuiz]
  );

  useEffect(() => {
    charger();
    const id = setInterval(() => charger(), RAFRAICHISSEMENT_QUIZ_MS);
    return () => clearInterval(id);
  }, [charger]);

  const modules = donnees?.activites?.modules ?? [];
  const avatar = avatarChoisi ?? donnees?.activites?.profil?.avatar;
  const jeux = [...new Map(modules.flatMap((m) => m.jeux).map((j) => [j.code, j])).values()];
  const total = jeux.reduce((somme, j) => ({ points: somme.points + j.progression.points, reussis: somme.reussis + j.progression.reussis }), { points: 0, reussis: 0 });
  const rien = donnees && !donnees.erreur && !modules.some((m) => quizDe(m).length || devoirsDe(m).length || m.jeux.length);
  const ouvrir = (p) => ouvrirPartie({ router, partie: p, couleurs });
  const historique = classQuiz ? donnees?.historique ?? [] : [];
  const dateCourte = (iso) => new Date(iso).toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const choisir = (nouvel) => {
    const avant = avatar;
    setAvatarChoisi(nouvel);
    setChoix(false);
    choisirAvatar(nouvel).catch(() => setAvatarChoisi(avant ?? null));
  };

  return (
    <Ecran titre={t('app.activites.titre')} espaces={false} retour={<BoutonEntete icone={ChevronLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} scrollIndicatorInsets={{ bottom: margeBas }} refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={() => { setRafraichit(true); charger(); }} {...couleursRoue(couleurs)} />}>
        <Scene>
          <View className="flex-1 flex-row items-end gap-3 px-4 pb-4">
            <Appui onPress={() => setChoix(true)} accessibilityRole="button" accessibilityLabel={t('app.jeux.changerPersonnage')} className="h-16 w-16 items-center justify-end">
              <Personnage avatar={avatar} idUser={utilisateur?.id_user} taille={64} />
              <View className="absolute bottom-0.5 right-0.5 h-5 w-5 items-center justify-center rounded-pilule border-2 bg-accent" style={{ borderColor: scene.ciel }}>
                <Icone de={Pencil} taille={12} couleur={couleurs.surAccent} />
              </View>
            </Appui>
            <View className="flex-1 pb-6" accessible accessibilityLabel={t('app.jeux.score', { prenom: utilisateur?.prenom ?? '', points: total.points, reussis: total.reussis })}>
              <Text className="font-gras text-2xl" style={{ color: scene.texte }} numberOfLines={1}>{utilisateur?.prenom}</Text>
              <Text className="font-texte text-base" style={{ color: scene.texte }}>{t('app.jeux.points', { points: total.points })}</Text>
              <Text className="font-texte text-sm" style={{ color: scene.texteAttenue }}>{t('app.jeux.defisReussis', { count: total.reussis })}</Text>
            </View>
          </View>
        </Scene>

        {donnees?.erreur ? <Message>{t('app.jeux.erreur')}</Message> : null}
        {!donnees ? <View className="px-4 pt-4"><SqueletteListe nombre={3} libelle={t('app.commun.chargement')} /></View> : null}
        {rien ? <Message discret>{t('app.activites.rien')}</Message> : null}

        {modules.map((m) => {
          if (!quizDe(m).length && !devoirsDe(m).length && !m.jeux.length) return null;
          return (
            <View key={m.code} className="mt-2 gap-3">
              <Text className="px-4 pt-3 font-demi text-base text-lettre" accessibilityRole="header">{m.nom}</Text>
              {quizDe(m).map((p) => (
                <View key={`quiz-${p.id}`} className="mx-4 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3">
                  <View className="h-2 w-2 rounded-pilule" style={{ backgroundColor: couleurs.enCours }} />
                  <View className="flex-1">
                    <Text className="font-texte text-sm text-en-cours">{t('app.jeux.enCours')}</Text>
                    <Text className="mt-0.5 font-demi text-base text-lettre">{p.titre}</Text>
                    <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{t('app.jeux.code', { pin: p.pin })}</Text>
                  </View>
                  {p.url ? (
                    <Appui onPress={() => ouvrir(p)} accessibilityRole="button" accessibilityLabel={`${t('app.jeux.rejoindre')} : ${p.titre}`} className="min-h-12 justify-center rounded-pilule bg-accent px-4">
                      <Text className="font-demi text-base text-sur-accent">{t('app.jeux.rejoindre')}</Text>
                    </Appui>
                  ) : null}
                </View>
              ))}
              {devoirsDe(m).map((dv) => {
                const aRendre = dv.ouvert && !dv.rendu;
                const etat = dv.rendu ? t('app.devoirs.note', { note: dv.rendu.note }) : aRendre ? t('app.devoirs.avant', { date: dateCourte(dv.date_limite) }) : t('app.devoirs.nonRendu');
                const but = t(`app.activites.buts.${dv.but ?? 'verifier'}`);
                return (
                  <Appui key={`devoir-${dv.id}`} onPress={() => router.push(`/devoir/${dv.id}`)} accessibilityRole="button" accessibilityLabel={`${dv.titre}, ${etat}`} className="mx-4 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3">
                    <View className="h-2 w-2 rounded-pilule bg-filet" style={aRendre ? { backgroundColor: couleurs.lettre } : dv.rendu ? { backgroundColor: couleurs.enCours } : undefined} />
                    <View className="flex-1">
                      <Text className="font-texte text-sm text-lettre-attenuee">{but}</Text>
                      {dv.notion ? <Text className="font-texte text-sm text-lettre-attenuee">{dv.notion}</Text> : null}
                      <Text className="mt-0.5 font-demi text-base text-lettre" numberOfLines={2}>{dv.titre}</Text>
                      <Text className={`mt-0.5 font-texte text-sm ${aRendre ? 'text-lettre' : 'text-lettre-attenuee'}`}>{etat}</Text>
                    </View>
                    <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
                  </Appui>
                );
              })}
              <GroupeJeux jeux={m.jeux} langue={i18n.language} ouvrir={(code) => ECRAN_JEU[code] && router.push(ECRAN_JEU[code])} />
            </View>
          );
        })}

        {historique.length ? (
          <View className="mt-2 gap-3">
            <Text className="px-4 pt-3 font-demi text-base text-lettre" accessibilityRole="header">{t('app.jeux.derniersQuiz')}</Text>
            {historique.slice(0, 5).map((h) => (
              <Appui key={h.id} onPress={() => router.push(`/resultats/${h.id}`)} accessibilityRole="button" accessibilityLabel={`${h.titre}, ${t('app.jeux.resumeQuiz', { score: h.score, count: h.rang, ordinal: true, total: h.nb_joueurs })}`} className="mx-4 flex-row items-center gap-3 rounded-petit bg-cellule px-4 py-3">
                <View className="h-2 w-2 rounded-pilule bg-filet" style={h.rang <= 3 ? { backgroundColor: couleurs.enCours } : undefined} />
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre" numberOfLines={1}>{h.titre}</Text>
                  {h.module ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{h.module.nom}</Text> : null}
                  <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{t('app.jeux.resumeQuiz', { score: h.score, count: h.rang, ordinal: true, total: h.nb_joueurs })}</Text>
                </View>
                <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
              </Appui>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <ChoixPersonnage visible={choix} actuel={avatar} choisir={choisir} fermer={() => setChoix(false)} />
    </Ecran>
  );
}
