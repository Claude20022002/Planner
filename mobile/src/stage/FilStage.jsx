// Rôle : la conversation entre le référent et l'étudiant d'un stage (MOB-23, lot 3, avenant du 28 déc.) : mes messages d'un côté, ceux de l'autre en face, la même pour les deux comptes (STA-05, lot D1), derniers messages en bas et visibles, précédents à la demande, champ en bas tant que le serveur laisse écrire.
import { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useClavier from '../formulaire/useClavier';
import Appui from '../ui/Appui';
import { annoncer } from '../ui/annoncer';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import { chargerFinDuFil, chargerPageFil, fusionnerMessages } from './monStage';
import BulleMessage from './BulleMessage';
import EcrireMessage from './EcrireMessage';
import { espaceDuFil, rangerFil } from './fil';

// Peu de messages : ils se posent en bas, près du champ
const CONTENU = { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingBottom: 12 };
// Les messages précédents s'ajoutent au-dessus sans déplacer ceux qu'on lit (le rang 0 est le bouton)
const GARDER_PLACE = { minIndexForVisible: 1 };
/** À moins de cette distance du bas, on est « en bas » : la conversation suit le clavier et le dernier message. */
const PRES_DU_BAS = 48;

/** `lecteur` : `referent` ou `etudiant`. `sujet` : la remise d'où vient « Commenter ». `visible` faux : la partie est derrière une autre ; elle garde la saisie et se relit quand elle revient. */
export default function FilStage({ id, lecteur, sujet, visible = true }) {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`${espaceDuFil(lecteur)}.${cle}`, options);
  const [fil, setFil] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [recu, setRecu] = useState('');
  const [suiteEchec, setSuiteEchec] = useState(false);
  const numero = useRef(0);
  const defilement = useRef(null);
  const enBas = useRef(true);
  // Le champ est hors de la zone qui défile : useClavier ne dit ici que si le clavier est ouvert
  const { ouvert: clavier } = useClavier(useRef(null));
  const margeBas = useSafeAreaInsets().bottom;

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    try {
      const lu = await chargerFinDuFil(id);
      if (ici !== numero.current) return;
      setFil(lu);
      setLecture(null);
    } catch (e) {
      if (ici !== numero.current) return;
      const etat = classerLecture(e);
      // Le stage n'est plus confié : rien de l'étudiant ne reste à l'écran
      if (etat === 'introuvable') setFil(null);
      setLecture(etat);
    }
  }, [id]);
  useFocusEffect(useCallback(() => { if (visible) charger(); }, [charger, visible]));

  const precedents = async () => {
    enBas.current = false;
    setSuiteEchec(false);
    try {
      const page = await chargerPageFil(id, fil.page - 1);
      setFil((f) => ({ ...f, page: page.page, messages: fusionnerMessages(f.messages, page.messages) }));
    } catch {
      setSuiteEchec(true);
    }
  };

  const envoye = (message) => {
    enBas.current = true;
    setFil((f) => ({ ...f, messages: fusionnerMessages(f.messages, [message]) }));
    setRecu(tx('envoye'));
    annoncer(tx('envoye'));
  };
  const refuse = (cle) => {
    setRecu('');
    if (cle !== 'nonConfie') return;
    setFil(null);
    setLecture('introuvable');
  };

  // Seul le doigt fait quitter le bas : un clavier qui s'ouvre ou un message qui arrive n'y changent rien
  const noterPlace = ({ nativeEvent: { contentOffset, layoutMeasurement, contentSize } }) => {
    enBas.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - PRES_DU_BAS;
  };
  const resterEnBas = () => { if (enBas.current) defilement.current?.scrollToEnd({ animated: false }); };

  const messages = fil?.messages;
  const lignes = useMemo(() => rangerFil(messages ?? [], i18n.language), [messages, i18n.language]);

  if (lecture === 'introuvable') return <EtatLecture etat="introuvable" phrase={tx('nonConfie')} />;
  if (!fil) return <EtatLecture etat={lecture} phrase={tx('filEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />;
  return (
    <View className="flex-1">
      <ScrollView
        ref={defilement}
        className="flex-1"
        contentContainerStyle={CONTENU}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        maintainVisibleContentPosition={GARDER_PLACE}
        onScrollEndDrag={noterPlace}
        onMomentumScrollEnd={noterPlace}
        onContentSizeChange={resterEnBas}
        onLayout={resterEnBas}
      >
        <View className="gap-2">
          {fil.page > 1 ? (
            <Appui onPress={precedents} accessibilityRole="button" accessibilityLabel={tx('precedents')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{tx('precedents')}</Text>
            </Appui>
          ) : null}
          {suiteEchec ? <Text className="font-texte text-sm text-lettre" accessibilityRole="alert">{tx('filEchec')}</Text> : null}
          {!lignes.length ? <Text className="py-4 text-center font-texte text-base text-lettre-attenuee">{tx('filVide')}</Text> : null}
        </View>
        {lignes.map((l) => (l.message
          ? <BulleMessage key={l.cle} message={l.message} lecteur={lecteur} debut={l.debut} fin={l.fin} />
          : <Text key={l.cle} className="mt-4 self-center font-moyen text-xs text-lettre-attenuee">{l.jour}</Text>))}
      </ScrollView>
      <View className="border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: clavier ? 8 : margeBas + 12 }}>
        {fil.lectureSeule ? (
          <Text className="font-texte text-base text-lettre">{tx('filClos')}</Text>
        ) : (
          <EcrireMessage id={id} lecteur={lecteur} amorce={sujet ? tx(`sujets.${sujet}`) : ''} recu={recu} onEnvoye={envoye} onRefus={refuse} />
        )}
      </View>
    </View>
  );
}
