// Rôle : jeu collectif au tableau, rejoué sur le téléphone de l'étudiant.
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerTableauJeu, proposerAuTableau } from '../../api/donnees';
import { defisLinux } from '../../../../shared/terminal/jeu.js';
import { ecranDuTableau } from '../../../../shared/terminal/tableau.js';
import { THEMES, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { SqueletteListe } from '../../ui/Squelette';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const RAFRAICHIR_MS = 3000;
const NUIT = THEMES.sombre.couleurs;

/**
 * Jeu joué au tableau avec la classe : le défi projeté, la réponse envoyée à l'enseignant, et le
 * terminal de la classe rejoué avec le même moteur. Relu toutes les 3 secondes.
 */
export default function JeuDirect() {
  const { couleurs, scene } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const langue = i18n.language;
  const defis = useMemo(() => defisLinux(langue), [langue]);
  const [tableau, setTableau] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [saisie, setSaisie] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);
  const terminal = useRef(null);

  useEffect(() => {
    let actif = true;
    const lire = () =>
      chargerTableauJeu(id)
        .then((v) => {
          if (!actif) return;
          setTableau(v);
          setErreur(null);
        })
        .catch((e) => actif && setErreur(e?.message || t('app.sessionJeu.erreur')));
    lire();
    const minuterie = setInterval(lire, RAFRAICHIR_MS);
    return () => {
      actif = false;
      clearInterval(minuterie);
    };
  }, [id, t]);

  const defi = tableau ? defis.find((d) => d.id === tableau.id_defi) : null;
  const ecran = useMemo(() => (defi ? ecranDuTableau(defi.id, tableau.commandes, { langue }) : null), [defi, tableau, langue]);
  const ouverte = tableau?.statut === 'ouverte';
  const mienne = tableau?.ma_proposition;

  const envoyer = async () => {
    const texte = saisie.trim();
    if (!texte || envoi) return;
    setEnvoi(true);
    try {
      setTableau(await proposerAuTableau(id, texte));
      setSaisie('');
      setMessage(t('app.sessionJeu.envoyee'));
    } catch (e) {
      setMessage(e?.message || t('app.sessionJeu.erreur'));
    } finally {
      setEnvoi(false);
    }
  };

  const fermer = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  let contenu;
  if (!tableau) {
    contenu = erreur
      ? <Message>{erreur}</Message>
      : <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View>;
  } else if (!defi) contenu = <Message>{t('app.sessionJeu.erreur')}</Message>;
  else {
    const bloque = envoi || !saisie.trim();
    contenu = (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-2.5 p-4">
            <Text className="font-texte text-sm text-lettre-attenuee">{tableau.module?.code ?? ''}</Text>
            <Text className="font-gras text-xl text-lettre" accessibilityRole="header">{defi.titre}</Text>
            <Text className="rounded-petit bg-accent/10 px-2.5 font-demi text-base leading-6 text-lettre">{defi.objectif}</Text>
            {tableau.reussi ? <Text className="overflow-hidden rounded-carte p-3 font-demi text-base" style={{ color: scene.texte, backgroundColor: scene.ciel }} accessibilityLiveRegion="polite">{t('app.sessionJeu.reussi')}</Text> : null}
            {!ouverte ? <Text className="overflow-hidden rounded-carte p-3 font-demi text-base" style={{ color: scene.texte, backgroundColor: scene.ciel }}>{t('app.sessionJeu.terminee')}</Text> : null}
            {ouverte ? (
              <View className="flex-row items-center gap-2">
                <TextInput
                  value={saisie}
                  onChangeText={setSaisie}
                  onSubmitEditing={envoyer}
                  placeholder={t('app.sessionJeu.reponse')}
                  placeholderTextColor={couleurs.lettreAttenuee}
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                  maxLength={300}
                  returnKeyType="send"
                  className="min-h-12 flex-1 rounded-commande border border-filet px-3 text-lettre"
                  style={{ fontFamily: MONO, fontSize: 15 }}
                  accessibilityLabel={t('app.sessionJeu.reponse')}
                />
                <Appui onPress={envoyer} disabled={bloque} accessibilityRole="button" className={`min-h-12 items-center justify-center rounded-pilule bg-accent px-4 ${bloque ? 'opacity-60' : ''}`}>
                  <Text className="font-gras text-base text-sur-accent">{t('app.sessionJeu.envoyer')}</Text>
                </Appui>
              </View>
            ) : null}
            {message ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee" accessibilityLiveRegion="polite">{message}</Text> : null}
            {mienne ? (
              <Text className="font-texte text-sm leading-5 text-lettre-attenuee">
                {t(`app.sessionJeu.${mienne.statut}`)} <Text style={{ color: couleurs.lettre, fontFamily: MONO }}>{mienne.texte}</Text>
              </Text>
            ) : null}
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.sessionJeu.terminal')}</Text>
            <ScrollView
              ref={terminal}
              nestedScrollEnabled
              onContentSizeChange={() => terminal.current?.scrollToEnd({ animated: false })}
              style={{ height: 260, backgroundColor: NUIT.fond, paddingHorizontal: 10, paddingVertical: 8 }}
              className="rounded-petit"
            >
              {ecran.lignes.map((l, i) => (
                <Text key={i} selectable style={{ color: NUIT.lettre, fontFamily: MONO, fontSize: 13, lineHeight: 19, fontStyle: l.type === 'erreur' ? 'italic' : 'normal' }}>
                  {l.type === 'commande' ? <Text style={{ color: NUIT.lettreAttenuee, fontFamily: MONO }}>{`${l.invite} `}</Text> : null}
                  {l.texte}
                </Text>
              ))}
              <Text style={{ color: NUIT.lettreAttenuee, fontFamily: MONO, fontSize: 13, lineHeight: 19 }}>{ecran.invite}</Text>
            </ScrollView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <Ecran titre={t('app.sessionJeu.titre')} retour={fermer} espaces={false}>
      {contenu}
    </Ecran>
  );
}
