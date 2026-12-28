// Rôle : poser une question de classe (titre ≤ 120, texte ≤ 2 000) ; le brouillon reste si l'envoi échoue.
import { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import * as Network from 'expo-network';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../../board/Ecran';
import { poserQuestion, nouvelleReference } from '../../../questions/api';
import { cleErreur, LIMITE_TEXTE, LIMITE_TITRE, lireClasse, longueur, reseauCoupe, valideBrouillon } from '../../../questions/logique';
import { textesQuestions } from '../../../questions/textes';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import { laisserMessage } from '../../../ui/messageLaisse';
import { SAISIE } from '../../../ui/saisie';

export default function PoserQuestion() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const tx = textesQuestions(i18n.language).questions;
  const classe = lireClasse(params.classe);
  const [brouillon, setBrouillon] = useState({ titre: '', texte: '' });
  const [montrer, setMontrer] = useState(false);
  const [envoi, setEnvoi] = useState({ en_cours: false, message: '', ok: false });
  // Même référence pour tous les essais d'un même texte : le serveur renvoie la question déjà créée.
  // Un texte modifié reçoit une nouvelle référence, pour ne pas écraser une question déjà publiée.
  const reference = useRef({ valeur: null, titre: '', texte: '' });
  const verrou = useRef(false);

  const verification = valideBrouillon(brouillon);
  const erreurs = montrer ? verification.erreurs : {};
  // Clés : titre_vide, titre_trop_long, titre_controle, texte_vide, ... (textes.js)
  const libelleErreur = (champ) => (erreurs[champ] ? tx.poser.erreurs[`${champ}_${erreurs[champ]}`] : null);

  const modifier = (champ) => (valeur) => {
    setBrouillon((b) => ({ ...b, [champ]: valeur }));
    setEnvoi((e) => (e.ok ? e : { ...e, message: '' }));
  };

  const envoyer = async () => {
    setMontrer(true);
    if (verrou.current || !verification.ok || !classe) return;
    const titre = brouillon.titre.trim();
    const texte = brouillon.texte.trim();
    // Même texte : même référence, y compris après un refus hors ligne.
    if (reference.current.valeur == null || reference.current.titre !== titre || reference.current.texte !== texte) {
      reference.current = { valeur: nouvelleReference(), titre, texte };
    }
    verrou.current = true;
    try {
      let coupe = false;
      try {
        coupe = reseauCoupe(await Network.getNetworkStateAsync());
      } catch {
        coupe = false;
      }
      if (coupe) {
        setEnvoi({ en_cours: false, message: tx.poser.hors_ligne, ok: false });
        return;
      }
      setEnvoi({ en_cours: true, message: '', ok: false });
      await poserQuestion(classe.idCours, classe.idGroupe, { titre, texte, reference_demande: reference.current.valeur });
      setEnvoi({ en_cours: false, message: '', ok: true });
      laisserMessage('questions', tx.poser.envoyee);
      router.back(); // la liste se relit au retour
    } catch (erreur) {
      const cle = cleErreur(erreur);
      // Hors ligne, le message dit déjà que le texte est gardé
      const message = cle === 'hors_ligne' ? tx.poser.hors_ligne : `${tx.poser[cle] ?? tx.poser.erreur} ${tx.poser.gardee}`;
      setEnvoi({ en_cours: false, message, ok: false });
    } finally {
      verrou.current = false;
    }
  };

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const champ = (nom, max, placeholderLibelle, lignes) => {
    const valeur = brouillon[nom];
    const erreur = libelleErreur(nom);
    const compte = longueur(valeur.trim());
    return (
      <View className="gap-1">
        <Text className="text-lettre font-demi text-sm">{nom === 'titre' ? tx.poser.champTitre : tx.poser.champTexte}</Text>
        <TextInput
          value={valeur}
          onChangeText={modifier(nom)}
          multiline={lignes > 1}
          textAlignVertical={lignes > 1 ? 'top' : 'center'}
          accessibilityLabel={nom === 'titre' ? tx.poser.champTitre : tx.poser.champTexte}
          placeholder={placeholderLibelle}
          placeholderTextColor={couleurs.lettreAttenuee}
          editable={!envoi.en_cours}
          className={`rounded-petit border bg-cellule px-4 py-3 text-lettre font-texte ${lignes > 1 ? 'text-base' : ''} ${erreur ? 'border-annule' : 'border-bord'}`}
          style={lignes > 1 ? { minHeight: 180 } : { ...SAISIE, minHeight: 48 }}
        />
        <View className="flex-row justify-between">
          {erreur ? <Text className="text-annule font-texte text-sm flex-1">{erreur}</Text> : <View className="flex-1" />}
          <Text className={`font-texte text-sm ${compte > max ? 'text-annule' : 'text-lettre-attenuee'}`}>
            {tx.poser.compteur.replace('{{n}}', String(compte)).replace('{{max}}', String(max))}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <Ecran titre={tx.poser.titre} droite={retour} espaces={false}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView className="flex-1 bg-fond" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: margeBas + 24 }}>
          <Text className="text-lettre-attenuee font-texte text-sm">{tx.confidentialite}</Text>
          {!classe ? <Message>{tx.poser.indisponible}</Message> : null}
          {classe ? champ('titre', LIMITE_TITRE, tx.poser.champTitre, 1) : null}
          {classe ? champ('texte', LIMITE_TEXTE, tx.poser.champTexte, 6) : null}

          {envoi.message ? <Message>{envoi.message}</Message> : null}

          {classe ? <Appui
            onPress={envoyer}
            haptique
            accessibilityRole="button"
            accessibilityState={{ disabled: envoi.en_cours, busy: envoi.en_cours }}
            accessibilityLabel={envoi.en_cours ? tx.poser.envoi : tx.poser.envoyer}
            className="min-h-[48px] w-full flex-row items-center justify-center gap-2 rounded-petit bg-accent"
          >
            {envoi.en_cours ? <ActivityIndicator color={couleurs.surAccent} /> : null}
            <Text className="text-sur-accent font-demi text-base">{envoi.en_cours ? tx.poser.envoi : tx.poser.envoyer}</Text>
          </Appui> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
