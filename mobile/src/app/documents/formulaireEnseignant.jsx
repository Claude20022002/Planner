// Rôle : dépôt d’une attestation de travail ou d’une demande libre, avec la même référence en cas de relance.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Check from 'lucide-react-native/icons/check';
import Ecran from '../../board/Ecran';
import { cleErreur, reseauCoupe, textesDemandes } from '../../documents/demandes';
import {
  CODES_ENSEIGNANT, TEXTE_LIBRE_MAX, corpsDepotEnseignant, nouvelleReference, periodeRefusee,
  texteLibreRefuse, textesEnseignant,
} from '../../documents/demandesEnseignant';
import { envoyerDemandeEnseignant } from '../../documents/demandesApi';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import Icone from '../../ui/Icone';
import { laisserMessage } from '../../ui/messageLaisse';
import BoutonEntete from '../../ui/BoutonEntete';

export default function FormulaireEnseignant() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const te = textesEnseignant(i18n.language);
  const reseau = Network.useNetworkState();
  const [choisi, setChoisi] = useState(null);
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [texte, setTexte] = useState('');
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [reseauRefuse, setReseauRefuse] = useState(null);
  const verrou = useRef(false);
  const reference = useRef(null);
  const empreinte = useRef('');
  const coupe = reseauCoupe(reseau) || reseauRefuse === reseau;
  const actuel = `${choisi}|${debut}|${fin}|${texte.trim()}`;
  useEffect(() => {
    if (empreinte.current !== actuel) {
      empreinte.current = actuel;
      reference.current = null;
    }
  }, [actuel]);
  const raison = coupe ? tx.creerHorsLigne
    : !choisi ? te.choisirAvant
      : choisi === 'attestation_travail' && periodeRefusee(debut, fin) ? te.datesRefusees
        : choisi === 'demande_libre' && texteLibreRefuse(texte) ? te.texteRefuse
          : '';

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
      if (empreinte.current !== actuel) {
        empreinte.current = actuel;
        reference.current = null;
      }
      if (!reference.current) reference.current = nouvelleReference();
      const corps = corpsDepotEnseignant({ code: choisi, debut, fin, texte, reference: reference.current });
      const creee = await envoyerDemandeEnseignant(corps);
      laisserMessage('demande', te.arrivee);
      router.replace(`/demandes/${creee.id}`);
    } catch (erreur) {
      setMessage(tx[cleErreur(erreur)] || tx.erreur);
    } finally {
      verrou.current = false;
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={te.nouvelle} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} keyboardShouldPersistTaps="handled">
          <View accessibilityRole="radiogroup" accessibilityLabel={tx.choix} className="gap-3 px-4 pt-4">
            {CODES_ENSEIGNANT.map((code) => {
              const actif = choisi === code;
              const titre = code === 'attestation_travail' ? te.attestation : te.libre;
              return (
                <Appui key={code} onPress={() => { setChoisi(code); setMessage(''); }} accessibilityRole="radio"
                  accessibilityState={{ checked: actif }} accessibilityLabel={titre}
                  className={`min-h-12 justify-center rounded-petit border px-4 py-3 ${actif ? 'border-accent bg-cellule' : 'border-transparent bg-cellule'}`}>
                  <View className="flex-row items-center gap-2">
                    {actif ? <Icone de={Check} taille={18} couleur={couleurs.accent} /> : null}
                    <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
                  </View>
                </Appui>
              );
            })}
          </View>
          <View className="gap-4 px-4 pt-4">
            {choisi === 'attestation_travail' ? <>
              <ChampTexte libelle={te.debut} aide={te.datesAide} value={debut} onChangeText={setDebut} />
              <ChampTexte libelle={te.fin} value={fin} onChangeText={setFin} />
            </> : null}
            {choisi === 'demande_libre' ? (
              <ChampTexte libelle={te.texte} aide={te.texteAide} value={texte} onChangeText={setTexte} maxLength={TEXTE_LIBRE_MAX} compteur />
            ) : null}
            <ErreurAnnoncee>{message}</ErreurAnnoncee>
            <BoutonEnvoi titre={te.envoyer} onPress={envoyer} envoi={envoi} raison={raison} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
