// Rôle : une question de classe et sa réponse ; signalement (3 motifs) ; retrait de sa propre question.
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { localeEcran } from '../../../../../shared/dates.js';
import Ecran, { Message } from '../../../board/Ecran';
import { idValide, lireClasse, libelleAuteur, libelleEtat, MOTIFS, peutRetirer } from '../../../questions/logique';
import { chargerFil, retirerQuestion, signalerQuestion } from '../../../questions/api';
import { textesQuestions } from '../../../questions/textes';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';
import { reussir, toucher } from '../../../ui/haptique';
import { SqueletteCarte } from '../../../ui/Squelette';

const dateLongue = (iso, langue) => (iso ? new Date(iso).toLocaleString(localeEcran(langue), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '');

function Bouton({ libelle, onPress, principal = false, destructif = false }) {
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      className={`min-h-[48px] items-center justify-center rounded-pilule px-5 border ${principal ? 'bg-accent border-accent' : 'border-bord'}`}
    >
      <Text className={`font-demi text-base ${principal ? 'text-sur-accent' : destructif ? 'text-annule' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );
}

function PanneauSignalement({ tx, envoi, erreur, transmis, onEnvoyer, onAnnuler }) {
  const [motif, setMotif] = useState(null);
  const ts = tx.fil.signalement;
  if (transmis) return <Message>{ts.envoye}</Message>;
  return (
    <View className="bg-cellule rounded-carte p-4 gap-3">
      <Text className="text-lettre font-demi text-base">{ts.titre}</Text>
      <Text className="text-lettre-attenuee font-texte text-sm">{ts.aide}</Text>
      <View className="gap-2" accessibilityRole="radiogroup">
        {MOTIFS.map((m) => {
          const actif = motif === m;
          return (
            <Appui
              key={m}
              onPress={() => setMotif(m)}
              accessibilityRole="radio"
              accessibilityState={{ checked: actif }}
              className={`min-h-[48px] flex-row items-center gap-3 rounded-petit border px-4 py-3 ${actif ? 'border-accent' : 'border-bord'}`}
            >
              <View className={`w-5 h-5 rounded-pilule border-2 ${actif ? 'border-accent bg-accent' : 'border-bord'}`} />
              <Text className="text-lettre font-texte text-base">{ts.motifs[m]}</Text>
            </Appui>
          );
        })}
      </View>
      {erreur ? <Text className="text-annule font-texte text-sm">{ts.erreur}</Text> : null}
      <View className="flex-row flex-wrap gap-2">
        <Bouton libelle={envoi ? tx.poser.envoi : ts.envoyer} principal onPress={() => motif && !envoi && onEnvoyer(motif)} />
        <Bouton libelle={tx.fil.annuler} onPress={onAnnuler} />
      </View>
    </View>
  );
}

export default function FilDeQuestion() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const tx = textesQuestions(i18n.language).questions;
  const classe = lireClasse(params.classe);
  const idQuestion = typeof params.fil === 'string' ? params.fil : '';
  const [etat, setEtat] = useState({ fil: null, chargement: true, erreur: false });
  const [signalement, setSignalement] = useState({ ouvert: false, envoi: false, erreur: false, transmis: false, cible: 'question' });
  const [retrait, setRetrait] = useState({ envoi: false, erreur: false });

  const charger = useCallback(async () => {
    if (!classe || !idValide(idQuestion)) {
      setEtat({ fil: null, chargement: false, erreur: true });
      return;
    }
    setEtat((e) => ({ ...e, chargement: !e.fil, erreur: false }));
    try {
      const fil = await chargerFil(classe.idCours, classe.idGroupe, idQuestion);
      setEtat({ fil, chargement: false, erreur: false });
    } catch {
      // Un fil déjà affiché reste à l'écran si seul le rafraîchissement échoue
      setEtat((e) => ({ fil: e.fil, chargement: false, erreur: !e.fil }));
    }
  }, [classe?.idCours, classe?.idGroupe, idQuestion]);

  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));

  useEffect(() => {
    setSignalement({ ouvert: false, envoi: false, erreur: false, transmis: false, cible: 'question' });
  }, [idQuestion]);

  const { fil, chargement, erreur } = etat;
  const langue = i18n.language;

  const envoyerSignalement = async (motif) => {
    setSignalement((s) => ({ ...s, envoi: true, erreur: false }));
    try {
      await signalerQuestion(classe.idCours, classe.idGroupe, idQuestion, { cible: signalement.cible, motif });
      reussir();
      setSignalement((s) => ({ ...s, envoi: false, transmis: true }));
    } catch {
      setSignalement((s) => ({ ...s, envoi: false, erreur: true }));
    }
  };

  const demanderRetrait = () => {
    Alert.alert(tx.fil.retirer, tx.fil.retirerConfirme, [
      { text: tx.fil.annuler, style: 'cancel' },
      { text: tx.fil.retirerOui, style: 'destructive', onPress: retirer },
    ]);
  };

  const retirer = async () => {
    setRetrait({ envoi: true, erreur: false });
    try {
      await retirerQuestion(classe.idCours, classe.idGroupe, idQuestion);
      router.back();
    } catch {
      setRetrait({ envoi: false, erreur: true });
    }
  };

  const retour = (
    <Appui onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel={tx.retour} className="w-11 h-11 items-center justify-center">
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
    </Appui>
  );

  return (
    <Ecran titre={fil?.titre ? Array.from(fil.titre).slice(0, 40).join('') : tx.titre} droite={retour} espaces={false}>
      <ScrollView className="flex-1 bg-fond" contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 12, gap: 16 }}>
        {chargement && !fil ? <SqueletteCarte /> : null}
        {erreur && !fil ? <Message>{tx.fil.echec}</Message> : null}

        {fil ? (
          <>
            <View className="bg-cellule rounded-carte p-4 gap-2">
              <Text className="text-lettre-attenuee font-texte text-sm">
                {[libelleEtat(fil.etat, tx), libelleAuteur(fil.auteur, tx), dateLongue(fil.cree_le, langue)].filter(Boolean).join(' · ')}
              </Text>
              <Text className="text-lettre font-demi text-lg">{fil.titre}</Text>
              <Text className="text-lettre font-texte text-base leading-6">{fil.texte}</Text>
            </View>

            <View className="bg-cellule rounded-carte p-4 gap-2" accessibilityLabel={tx.fil.reponse}>
              <Text className="text-lettre-attenuee font-demi text-sm">{tx.fil.reponse}</Text>
              {fil.reponse ? (
                <>
                  <Text className="text-lettre font-texte text-base leading-6">{fil.reponse.texte}</Text>
                  <Text className="text-lettre-attenuee font-texte text-sm">
                    {[libelleAuteur(fil.reponse.auteur, tx), dateLongue(fil.reponse.cree_le, langue)].filter(Boolean).join(' · ')}
                  </Text>
                </>
              ) : (
                <Text className="text-lettre font-texte text-base">{tx.fil.sansReponse}</Text>
              )}
            </View>

            {!signalement.ouvert && !signalement.transmis ? (
              <View className="flex-row flex-wrap gap-2">
                {!fil.auteur?.est_moi ? (
                  <Bouton libelle={tx.fil.signaler} onPress={() => setSignalement((s) => ({ ...s, ouvert: true, cible: 'question', erreur: false }))} />
                ) : null}
                {fil.reponse && !fil.reponse.auteur?.est_moi ? (
                  <Bouton libelle={tx.fil.signalerReponse} onPress={() => setSignalement((s) => ({ ...s, ouvert: true, cible: 'reponse', erreur: false }))} />
                ) : null}
                {peutRetirer(fil) ? <Bouton libelle={tx.fil.retirer} destructif onPress={() => { toucher(); demanderRetrait(); }} /> : null}
              </View>
            ) : null}
            {retrait.erreur ? <Text className="text-annule font-texte text-sm">{tx.fil.retirerErreur}</Text> : null}

            {signalement.ouvert || signalement.transmis ? (
              <PanneauSignalement
                tx={tx}
                envoi={signalement.envoi}
                erreur={signalement.erreur}
                transmis={signalement.transmis}
                onEnvoyer={envoyerSignalement}
                onAnnuler={() => setSignalement((s) => ({ ...s, ouvert: false, erreur: false }))}
              />
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
