// Rôle : nouvelle demande. Un modèle demandable, un usage facultatif, rien sans réseau.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Check from 'lucide-react-native/icons/check';
import Ecran from '../../board/Ecran';
import {
  cleErreur, delaiIndicatif, demandesDe, dispositionDemande, reseauCoupe, textesDemandes,
} from '../../documents/demandes';
import { envoyerDemande, listerModelesDemandables } from '../../documents/demandesApi';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import Icone from '../../ui/Icone';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';
import { SqueletteListe } from '../../ui/Squelette';

export default function Demander() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const [modeles, setModeles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [echecModeles, setEchecModeles] = useState(false);
  const [essai, setEssai] = useState(0);
  const [choisi, setChoisi] = useState(null);
  const [usage, setUsage] = useState('');
  const [coupe, setCoupe] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let vivant = true;
    Network.getNetworkStateAsync().then((etat) => { if (vivant) setCoupe(reseauCoupe(etat)); }).catch(() => {});
    listerModelesDemandables().then(
      (reponse) => { if (vivant) { setModeles(demandesDe(reponse)); setChargement(false); } },
      () => { if (vivant) { setEchecModeles(true); setChargement(false); } }
    );
    return () => { vivant = false; };
  }, [essai]);

  const reessayer = () => {
    setEchecModeles(false);
    setChargement(true);
    setEssai((n) => n + 1);
  };

  const envoyer = async () => {
    if (!choisi || envoi || coupe) return;
    setEnvoi(true);
    setMessage('');
    try {
      const etat = await Network.getNetworkStateAsync();
      if (reseauCoupe(etat)) {
        setCoupe(true);
        setEnvoi(false);
        return;
      }
      const creee = await envoyerDemande({ idModele: choisi, usage });
      router.replace(`/demandes/${creee.id}`);
    } catch (erreur) {
      setMessage(tx[cleErreur(erreur)] || tx.erreur);
      setEnvoi(false);
    }
  };

  const bloque = !choisi || envoi || coupe;

  return (
    <Ecran titre={tx.nouvelle} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} keyboardShouldPersistTaps="handled">
          {chargement ? <View className="px-4 pt-4"><SqueletteListe nombre={2} libelle={t('app.commun.chargement')} /></View> : null}
          {echecModeles ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
          {!chargement && !echecModeles && modeles.length === 0 ? <EtatLecture etat="vide" phrase={tx.aucunModele} /> : null}
          <Text className="px-4 pt-4 font-texte text-sm text-lettre-attenuee">{tx.choix}</Text>
          <View accessibilityRole="radiogroup" className={empile ? 'gap-3 px-4 pt-2' : 'flex-row flex-wrap gap-3 px-4 pt-2'}>
            {modeles.map((modele) => {
              const actif = choisi === modele.id;
              const delai = delaiIndicatif(modele);
              return (
                <Appui
                  key={modele.id}
                  onPress={() => setChoisi(modele.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  accessibilityLabel={modele.titre}
                  className={`min-h-12 justify-center rounded-petit border px-4 py-3 ${actif ? 'border-accent bg-cellule' : 'border-transparent bg-cellule'}`}
                >
                  <View className="flex-row items-center gap-2">
                    {actif ? <Icone de={Check} taille={18} couleur={couleurs.accent} /> : null}
                    <Text className="flex-1 font-demi text-base text-lettre">{modele.titre}</Text>
                  </View>
                  {delai ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{tx.delai(delai)}</Text> : null}
                </Appui>
              );
            })}
          </View>
          <View className="gap-1.5 px-4 pt-4">
            <Text className="font-texte text-sm text-lettre-attenuee">{tx.usage}</Text>
            <TextInput
              value={usage}
              onChangeText={setUsage}
              placeholder={tx.usageAide}
              placeholderTextColor={couleurs.lettreAttenuee}
              maxLength={300}
              accessibilityLabel={tx.usage}
              className="min-h-12 rounded-commande border border-filet bg-cellule px-3 font-texte text-base text-lettre"
            />
          </View>
          <View className="gap-3 px-4 pt-4">
            <Appui
              onPress={envoyer}
              disabled={bloque}
              haptique
              accessibilityRole="button"
              accessibilityState={{ disabled: bloque, busy: envoi }}
              className={`min-h-12 items-center justify-center rounded-pilule px-4 ${bloque ? 'bg-filet' : 'bg-accent'}`}
            >
              <Text className={`font-demi text-base ${bloque ? 'text-lettre-attenuee' : 'text-sur-accent'}`}>{tx.envoyer}</Text>
            </Appui>
            {coupe ? <Text className="font-texte text-base leading-6 text-lettre">{tx.horsLigne}</Text> : null}
            <ErreurAnnoncee>{message}</ErreurAnnoncee>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
