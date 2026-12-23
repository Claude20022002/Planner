// Rôle : nouvelle demande du catalogue ou « Autre document », avec un usage facultatif.
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Check from 'lucide-react-native/icons/check';
import Ecran from '../../board/Ecran';
import {
  AUTRE_DOCUMENT, LIBELLE_DEMANDE_MAX, choixCatalogue, cleErreur, dispositionDemande, reseauCoupe, textesDemandes,
} from '../../documents/demandes';
import { envoyerDemande } from '../../documents/demandesApi';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import Icone from '../../ui/Icone';
import BoutonEntete from '../../ui/BoutonEntete';
import { roleDuCompte } from '../../api/donnees';
import FormulaireEnseignant from './formulaireEnseignant';

function DemanderEtudiant() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const catalogue = choixCatalogue(i18n.language);
  const reseau = Network.useNetworkState();
  const [choisi, setChoisi] = useState(null);
  const [libelle, setLibelle] = useState('');
  const [libelleVisite, setLibelleVisite] = useState(false);
  const [usage, setUsage] = useState('');
  const [reseauRefuse, setReseauRefuse] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');
  const verrou = useRef(false);
  const coupe = reseauCoupe(reseau) || reseauRefuse === reseau;
  const autre = choisi === AUTRE_DOCUMENT;
  const nomManquant = autre && !libelle.trim();
  const raison = coupe ? tx.creerHorsLigne : !choisi ? tx.choisirAvant : nomManquant ? tx.nomRequis : '';

  const envoyer = async () => {
    if (raison || verrou.current) return;
    verrou.current = true;
    setEnvoi(true);
    setMessage('');
    try {
      const etat = await Network.getNetworkStateAsync();
      if (reseauCoupe(etat)) {
        setReseauRefuse(reseau);
        return;
      }
      const creee = await envoyerDemande({ codeCatalogue: choisi, libelle, usage });
      router.replace(`/demandes/${creee.id}`);
    } catch (erreur) {
      setMessage(tx[cleErreur(erreur)] || tx.erreur);
    } finally {
      verrou.current = false;
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={tx.nouvelle} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} keyboardShouldPersistTaps="handled">
          <Text className="px-4 pt-4 font-texte text-sm text-lettre-attenuee">{tx.choix}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={tx.choix} className={empile ? 'gap-3 px-4 pt-2' : 'flex-row flex-wrap gap-3 px-4 pt-2'}>
            {catalogue.map(({ code, titre }) => {
              const actif = choisi === code;
              return (
                <Appui
                  key={code}
                  onPress={() => { setChoisi(code); setMessage(''); }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  accessibilityLabel={titre}
                  className={`min-h-12 justify-center rounded-petit border px-4 py-3 ${actif ? 'border-accent bg-cellule' : 'border-transparent bg-cellule'}`}
                >
                  <View className="flex-row items-center gap-2">
                    {actif ? <Icone de={Check} taille={18} couleur={couleurs.accent} /> : null}
                    <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
                  </View>
                </Appui>
              );
            })}
          </View>
          <View className="gap-4 px-4 pt-4">
            {autre ? (
              <ChampTexte libelle={tx.nom} value={libelle} maxLength={LIBELLE_DEMANDE_MAX} compteur
                onChangeText={(texte) => { setLibelle(texte); setMessage(''); }} onBlur={() => setLibelleVisite(true)}
                erreur={libelleVisite && nomManquant ? tx.nomRequis : undefined} />
            ) : null}
            <ChampTexte libelle={tx.usage} aide={tx.usageAide} value={usage} onChangeText={setUsage} maxLength={300} />
            <ErreurAnnoncee>{message}</ErreurAnnoncee>
            <BoutonEnvoi titre={tx.envoyer} onPress={envoyer} envoi={envoi} raison={raison} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}

export default function Demander() {
  return roleDuCompte?.() === 'enseignant' ? <FormulaireEnseignant /> : <DemanderEtudiant />;
}
