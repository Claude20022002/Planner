// Rôle : jeu Terminal Linux sur téléphone, défi en haut et console sombre en bas.
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../board/Ecran';
import { useAuth } from '../auth/AuthContext';
import { chargerAccueilJeux, chargerProgressionJeu, enregistrerReussite } from '../api/donnees';
import BandeTerminal from '../jeux/BandeTerminal';
import Personnage from '../jeux/Personnage';
import { INDICES_MAX, NIVEAU_REPONSE, PartieTerminal, defisLinux, pointsPour } from '../../../shared/terminal/jeu.js';
import { THEMES, useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import EtatLecture from '../ui/EtatLecture';

const CODE = 'terminal-linux';
const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const NUIT = THEMES.sombre.couleurs;

/** État d'une partie : remis à zéro quand le défi ou l'essai change (clé de la partie) */
const partieNeuve = (cle) => ({ cle, lignes: [], saisie: '', indices: 0, retour: null });

/**
 * Le défi en haut, le terminal simulé dessous (même moteur que le web). L'objectif est vérifié
 * après chaque commande. Le terminal reste sombre dans tous les thèmes ; une réussite fait
 * apparaître le personnage du joueur, une seule fois.
 */
export default function Terminal() {
  const { couleurs, scene } = useTheme();
  const marges = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const { defi: demande } = useLocalSearchParams();
  const langue = i18n.language;
  const defis = useMemo(() => defisLinux(langue), [langue]);
  const [reussis, setReussis] = useState(() => new Map());
  const [progression, setProgression] = useState(null);
  const [essaiProgression, setEssaiProgression] = useState(0);
  const [avatar, setAvatar] = useState(null);
  const [choisi, setChoisi] = useState(typeof demande === 'string' ? demande : null);
  const courantId = defis.some((d) => d.id === choisi) ? choisi : (defis.find((d) => !reussis.has(d.id)) ?? defis[0]).id;
  const index = defis.findIndex((d) => d.id === courantId);
  const defi = defis[index];
  const [essai, setEssai] = useState(0);
  const cle = `${courantId}#${essai}`;
  const partie = useMemo(
    () => new PartieTerminal(courantId, { joueur: utilisateur?.prenom || 'etudiant', langue }),
    // essai : nouvelle partie à « Recommencer »
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [courantId, essai, utilisateur?.prenom]
  );
  const [etatPartie, setEtatPartie] = useState(() => partieNeuve(cle));
  const { lignes, saisie, indices, retour } = etatPartie.cle === cle ? etatPartie : partieNeuve(cle);
  const majPartie = (modif) => setEtatPartie((e) => ({ ...(e.cle === cle ? e : partieNeuve(cle)), ...(typeof modif === 'function' ? modif(e.cle === cle ? e : partieNeuve(cle)) : modif) }));
  const ecran = useRef(null);
  const champ = useRef(null);

  useEffect(() => {
    chargerProgressionJeu(CODE)
      .then((p) => {
        setReussis(new Map((p?.defis ?? []).map((d) => [d.id, d])));
        setProgression('ok');
      })
      .catch(() => setProgression('echec'));
    chargerAccueilJeux()
      .then((a) => setAvatar(a?.profil?.avatar ?? null))
      .catch(() => {});
  }, [essaiProgression]);

  const executer = async () => {
    const ligne = saisie;
    if (!ligne.trim()) return majPartie({ saisie: '' });
    const invite = partie.invite;
    const r = partie.executer(ligne);
    const sorties = [];
    if (r.erreur) sorties.push({ type: 'erreur', texte: r.erreur.replace(/\n$/, '') });
    if (r.sortie) sorties.push({ type: 'sortie', texte: r.sortie.replace(/\n$/, '') });
    majPartie((e) => ({ saisie: '', lignes: r.effacer ? sorties : [...e.lignes, { type: 'commande', invite, texte: ligne }, ...sorties].slice(-300) }));
    if (retour?.ok || !partie.verifier().ok) return undefined;
    if (!choisi) setChoisi(defi.id);
    let points = reussis.get(defi.id)?.points ?? pointsPour(defi.xp, indices);
    if (!reussis.has(defi.id)) {
      try {
        points = (await enregistrerReussite(CODE, defi.id, indices, [...partie.historique])).points;
        setReussis((m) => new Map(m).set(defi.id, { id: defi.id, points }));
      } catch {
        // Hors ligne : la réussite est affichée, elle sera enregistrée en rejouant le défi
      }
    }
    return majPartie({ retour: { ok: true, points } });
  };

  const verifier = () => {
    const v = partie.verifier();
    majPartie({ retour: v.ok ? { ok: true, points: reussis.get(defi.id)?.points ?? pointsPour(defi.xp, indices) } : { ok: false, message: v.message } });
  };

  const toucher = (touche) => {
    if (touche.action === 'tab') {
      const r = partie.completer(saisie);
      majPartie((e) => ({ saisie: r.valeur, lignes: r.suggestions.length > 1 ? [...e.lignes, { type: 'erreur', texte: r.suggestions.join('   ') }] : e.lignes }));
    } else if (touche.action === 'derniere') {
      majPartie({ saisie: partie.historique.at(-1) ?? '' });
    } else {
      majPartie((e) => ({ saisie: e.saisie + touche.texte }));
    }
    champ.current?.focus();
  };

  const suivant = defis[index + 1];
  const fermer = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.terminal.titre')} retour={fermer} espaces={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0 border-b border-filet py-2.5" contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {defis.map((d, i) => {
            const actif = d.id === courantId;
            return (
              <Pressable key={d.id} onPress={() => setChoisi(d.id)} className={`h-12 min-w-12 flex-row items-center justify-center gap-1.5 rounded-commande border px-2 ${actif ? 'border-accent bg-cellule' : 'border-filet'}`} accessibilityRole="button" accessibilityState={{ selected: actif }} accessibilityLabel={`${i + 1}. ${d.titre}${reussis.has(d.id) ? `, ${t('app.terminal.reussi')}` : ''}`}>
                <View className="h-2 w-2 rounded-pilule border border-filet" style={reussis.has(d.id) ? { backgroundColor: couleurs.enCours, borderColor: couleurs.enCours } : undefined} />
                <Text className={`font-gras text-base ${actif ? 'text-lettre' : 'text-lettre-attenuee'}`}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-1.5 p-4">
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.terminal.niveau', { n: defi.niveau })}, {defi.niveauNom}</Text>
            {defi.boss ? <Text className="font-demi text-sm text-lettre">{t('app.terminal.boss')}</Text> : null}
            <Text className="font-gras text-xl text-lettre" accessibilityRole="header">{defi.titre}</Text>
            {progression === 'echec' ? (
              <EtatLecture compact etat="echec" phrase={t('app.terminal.progression')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssaiProgression((n) => n + 1)} />
            ) : null}
            <Text className="font-texte text-base leading-6 text-lettre-attenuee">{defi.explication}</Text>
            <Text className="rounded-petit bg-accent/10 px-2.5 font-demi text-base leading-6 text-lettre">{defi.objectif}</Text>
            {defi.indices.slice(0, Math.min(indices, INDICES_MAX)).map((indice, i) => (
              <Text key={i} className="font-texte text-sm text-lettre-attenuee">{`${i + 1}. ${indice}`}</Text>
            ))}
            {indices >= NIVEAU_REPONSE ? (
              <Text className="mt-1 rounded-petit p-2.5" style={{ color: NUIT.lettre, fontFamily: MONO, fontSize: 14, backgroundColor: NUIT.cellule }}>{defi.solution}</Text>
            ) : null}

            {retour?.ok ? (
              <Animated.View entering={ZoomIn.springify().damping(14)} className="mt-2 flex-row items-center gap-3 rounded-carte p-3" style={{ backgroundColor: scene.ciel }} accessibilityLiveRegion="polite" accessible accessibilityLabel={t('app.terminal.reussite', { points: retour.points })}>
                <Personnage avatar={avatar} idUser={utilisateur?.id_user} taille={56} anime />
                <View className="flex-1">
                  <Text className="font-gras text-xl" style={{ color: scene.texte }}>{t('app.terminal.bravo')}</Text>
                  <Text className="font-texte text-base" style={{ color: scene.texteAttenue }}>{t('app.terminal.plusPoints', { points: retour.points })}</Text>
                </View>
              </Animated.View>
            ) : null}
            {retour && !retour.ok ? <Text className="mt-2 font-texte text-sm text-lettre">{retour.message}</Text> : null}

            <View className="mt-2 flex-row flex-wrap gap-2">
              {retour?.ok && suivant ? (
                <Bouton plein onPress={() => setChoisi(suivant.id)}>{t('app.terminal.suivant')}</Bouton>
              ) : (
                <Bouton plein onPress={verifier}>{t('app.terminal.verifier')}</Bouton>
              )}
              {!retour?.ok && indices < INDICES_MAX ? <Bouton onPress={() => majPartie((e) => ({ indices: e.indices + 1 }))}>{t('app.terminal.indice', { n: indices + 1, total: INDICES_MAX })}</Bouton> : null}
              {!retour?.ok && indices === INDICES_MAX ? <Bouton onPress={() => majPartie({ indices: NIVEAU_REPONSE })}>{t('app.terminal.reponse')}</Bouton> : null}
              <Bouton onPress={() => setEssai((n) => n + 1)}>{t('app.terminal.recommencer')}</Bouton>
            </View>
          </View>
        </ScrollView>

        <BandeTerminal
          lignes={lignes}
          invite={partie.invite}
          saisie={saisie}
          onSaisie={(valeur) => majPartie({ saisie: valeur })}
          onExecuter={executer}
          champ={champ}
          ecran={ecran}
          onTouche={toucher}
          margeBas={marges.bottom}
          selection={couleurs.reporte}
          libelleSaisie={t('app.terminal.saisie')}
          libelleDerniere={t('app.terminal.derniere')}
        />
      </KeyboardAvoidingView>
    </Ecran>
  );
}

function Bouton({ plein = false, onPress, children }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" className={plein ? 'min-h-12 justify-center rounded-pilule bg-accent px-4' : 'min-h-12 justify-center rounded-commande border border-filet px-3'}>
      <Text className={plein ? 'font-gras text-base text-sur-accent' : 'font-texte text-sm text-lettre'}>{children}</Text>
    </Appui>
  );
}
