// Rôle : nouvelle demande du catalogue ou « Autre document », avec un usage facultatif. Le document se choisit dans une liste.
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import {
  AUTRE_DOCUMENT, LIBELLE_DEMANDE_MAX, choixCatalogue, cleErreur, reseauCoupe, textesDemandes,
} from '../../documents/demandes';
import { envoyerDemande } from '../../documents/demandesApi';
import FeuilleChoix from '../../etudes/FeuilleChoix';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import ChampListe from '../../ui/ChampListe';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import { laisserMessage } from '../../ui/messageLaisse';
import BoutonEntete from '../../ui/BoutonEntete';
import { roleDuCompte } from '../../api/donnees';
import FormulaireEnseignant from './formulaireEnseignant';

function DemanderEtudiant() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const catalogue = choixCatalogue(i18n.language);
  const reseau = Network.useNetworkState();
  const [choisi, setChoisi] = useState(null);
  const [liste, setListe] = useState(false);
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
  const titreChoisi = catalogue.find((item) => item.code === choisi)?.titre ?? null;

  const choisir = (code) => {
    setChoisi(code);
    setMessage('');
    if (code !== AUTRE_DOCUMENT) {
      setLibelle('');
      setLibelleVisite(false);
    }
  };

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
      laisserMessage('demande', tx.arrivee);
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
          <View className="gap-4 px-4 pt-4">
            <ChampListe
              libelle={t('app.demandeDocument.champ')}
              valeur={titreChoisi}
              placeholder={t('app.demandeDocument.choisir')}
              listeLibelle={t('app.demandeDocument.liste')}
              onPress={() => setListe(true)}
            />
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
      <FeuilleChoix
        visible={liste}
        titre={t('app.demandeDocument.champ')}
        fermer={() => setListe(false)}
        options={catalogue.map(({ code, titre }) => ({
          cle: code,
          libelle: titre,
          choisi: choisi === code,
          onPress: () => choisir(code),
        }))}
      />
    </Ecran>
  );
}

export default function Demander() {
  return roleDuCompte?.() === 'enseignant' ? <FormulaireEnseignant /> : <DemanderEtudiant />;
}
