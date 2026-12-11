// Rôle : joindre une photo ou un PDF pour les absences choisies, puis l'envoyer. Aucun aperçu en grand.
import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import FileText from 'lucide-react-native/icons/file-text';
import Ecran, { Message } from '../../board/Ecran';
import { deposer } from '../../justificatifs/api';
import { choisirPdf, choisirPhoto, cloturer, prendrePhoto } from '../../justificatifs/depot';
import { cleErreur, envoiBloque, idsDe, poidsDe, reseauCoupe } from '../../justificatifs/regles';
import { textesJustificatifs } from '../../justificatifs/textes.fr';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';

const RAISONS = { permission: 'permission', lourde: 'lourde', echec: 'echecFichier' };

export default function Deposer() {
  const router = useRouter();
  const ids = idsDe(useLocalSearchParams().seances);
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesJustificatifs(i18n.language);
  const empile = width < 360 || (fontScale || 1) >= 2;
  const fichierRef = useRef(null);
  const momentRef = useRef('fermeture');
  const [fichier, setFichier] = useState(null);
  const [coupe, setCoupe] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fichierRef.current = fichier;
  }, [fichier]);

  useEffect(() => {
    let vivant = true;
    Network.getNetworkStateAsync().then((etat) => { if (vivant) setCoupe(reseauCoupe(etat)); }).catch(() => {});
    return () => {
      vivant = false;
      const moment = momentRef.current;
      momentRef.current = 'fermeture';
      cloturer(fichierRef.current, moment);
      fichierRef.current = null;
    };
  }, []);

  const choisir = async (action) => {
    if (envoi) return;
    const resultat = await action();
    if (!resultat?.ok) {
      if (resultat?.raison && resultat.raison !== 'annule') setMessage(tx[RAISONS[resultat.raison]] || tx.echecFichier);
      return;
    }
    const precedent = fichierRef.current;
    cloturer(precedent, 'abandon');
    momentRef.current = 'fermeture';
    fichierRef.current = resultat;
    setFichier(resultat);
    setMessage('');
  };

  const quitter = () => {
    momentRef.current = 'abandon';
    if (router.canGoBack()) router.back();
    else router.replace('/etudes/absences');
  };

  const raison = envoiBloque({ ids, fichier, coupe });
  const envoyer = async () => {
    if (raison || envoi) return;
    setEnvoi(true);
    setMessage('');
    try {
      const etat = await Network.getNetworkStateAsync();
      if (reseauCoupe(etat)) {
        setCoupe(true);
        setEnvoi(false);
        return;
      }
      await deposer(ids, fichier);
      momentRef.current = 'envoi';
      cloturer(fichierRef.current, 'envoi');
      fichierRef.current = null;
      momentRef.current = 'fermeture';
      setFichier(null);
      router.replace({ pathname: '/etudes/absences', params: { envoye: '1' } });
    } catch (erreur) {
      setMessage(tx[cleErreur(erreur)] || tx.refus);
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={tx.joindre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={quitter} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {coupe ? <Text className="font-texte text-base text-lettre">{tx.horsLigne}</Text> : null}
        {raison && raison !== 'horsLigne' ? <Text className="font-texte text-base text-lettre">{tx[raison]}</Text> : null}
        {message ? <Message>{message}</Message> : null}
        <View className={empile ? 'gap-3' : 'flex-row flex-wrap gap-3'}>
          <Appui onPress={() => choisir(prendrePhoto)} disabled={envoi} accessibilityRole="button" accessibilityLabel={tx.prendre} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.prendre}</Text>
          </Appui>
          <Appui onPress={() => choisir(choisirPhoto)} disabled={envoi} accessibilityRole="button" accessibilityLabel={tx.choisirPhoto} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.choisirPhoto}</Text>
          </Appui>
          <Appui onPress={() => choisir(choisirPdf)} disabled={envoi} accessibilityRole="button" accessibilityLabel={tx.choisirPdf} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.choisirPdf}</Text>
          </Appui>
        </View>
        {fichier?.uri ? (
          <View className="flex-row items-center gap-3">
            {fichier.vignette ? (
              <Image source={{ uri: fichier.uri }} style={{ width: 48, height: 48 }} accessible={false} />
            ) : (
              <Icone de={FileText} couleur={couleurs.lettre} />
            )}
            <Text className="font-texte text-base text-lettre">{poidsDe(fichier.octets, i18n.language)}</Text>
          </View>
        ) : null}
        <Appui
          onPress={envoyer}
          disabled={Boolean(raison) || envoi}
          haptique
          accessibilityRole="button"
          accessibilityLabel={tx.envoyer}
          accessibilityState={{ disabled: Boolean(raison) || envoi }}
          className={`min-h-12 items-center justify-center rounded-pilule px-5 py-3 ${raison || envoi ? 'bg-cellule' : 'bg-accent'}`}
        >
          <Text className={`font-demi text-base ${raison || envoi ? 'text-lettre-attenuee' : 'text-sur-accent'}`}>{tx.envoyer}</Text>
        </Appui>
      </ScrollView>
    </Ecran>
  );
}
