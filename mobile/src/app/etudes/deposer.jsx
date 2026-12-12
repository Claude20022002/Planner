// Rôle : joindre une photo ou un PDF pour les absences choisies, puis l'envoyer. Aucun aperçu en grand.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import FileText from 'lucide-react-native/icons/file-text';
import Ecran, { Message } from '../../board/Ecran';
import { dateCourte } from '../../etudes/format';
import { envoiBloque, phrasesEcran, reseauCoupe } from '../../etudes/justificatifsC';
import { deposer, mesAbsences } from '../../justificatifs/api';
import { ChoixRefuse, choisirPdf, choisirPhoto, effacerCopie, prendrePhoto } from '../../justificatifs/depot';
import { cleErreur, poidsLisible, seancesDeParam } from '../../justificatifs/regles';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';

export default function Deposer() {
  const router = useRouter();
  const ids = seancesDeParam(useLocalSearchParams().seances);
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = phrasesEcran(t, i18n.language);
  const empile = width < 360 || (fontScale || 1) >= 2;
  const fichierRef = useRef(null);
  const monte = useRef(false);
  const operation = useRef(null);
  const [absences, setAbsences] = useState([]);
  const [fichier, setFichier] = useState(null);
  const [coupe, setCoupe] = useState(false);
  const [etape, setEtape] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    monte.current = true;
    Network.getNetworkStateAsync().then((etat) => { if (monte.current) setCoupe(reseauCoupe(etat)); }).catch(() => {});
    return () => {
      monte.current = false;
      effacerCopie(fichierRef.current?.uri);
      fichierRef.current = null;
    };
  }, []);

  const aDesAbsences = ids.length > 0;
  useEffect(() => {
    if (!aDesAbsences) return;
    let actif = true;
    mesAbsences().then((liste) => { if (actif) setAbsences(liste); }).catch(() => {});
    return () => { actif = false; };
  }, [aDesAbsences]);

  const garder = (nouveau) => {
    if (fichierRef.current?.uri !== nouveau?.uri) effacerCopie(fichierRef.current?.uri);
    fichierRef.current = nouveau;
    setFichier(nouveau);
  };

  const commencer = (phase) => {
    if (operation.current) return false;
    operation.current = phase;
    setEtape(phase);
    return true;
  };

  const terminer = () => {
    operation.current = null;
    if (monte.current) setEtape(null);
  };

  const occupe = Boolean(etape);
  const choisir = async (action, phase = 'reduction') => {
    if (!commencer(phase)) return;
    try {
      const resultat = await action();
      if (!resultat?.uri) return;
      if (!monte.current) {
        effacerCopie(resultat.uri);
        return;
      }
      garder({ ...resultat, vignette: String(resultat.type || '').startsWith('image/') });
      setMessage('');
    } catch (erreur) {
      if (monte.current && erreur instanceof ChoixRefuse) setMessage(t(`app.justificatifs.erreurs.${erreur.cle}`));
    } finally {
      terminer();
    }
  };

  const quitter = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/etudes/absences');
  };

  const enlever = () => {
    if (operation.current) return;
    garder(null);
    setMessage('');
  };

  const raison = envoiBloque({ ids, fichier, coupe });
  const envoyer = async () => {
    if (raison || !commencer('envoi')) return;
    setMessage('');
    try {
      const etat = await Network.getNetworkStateAsync();
      if (!monte.current) return;
      if (reseauCoupe(etat)) {
        setCoupe(true);
        return;
      }
      await deposer(ids, { uri: fichier.uri, type: fichier.type, octets: fichier.octets });
      if (!monte.current) return;
      garder(null);
      router.replace({ pathname: '/etudes/absences', params: { envoye: '1' } });
    } catch (erreur) {
      if (monte.current) setMessage(t(`app.justificatifs.erreurs.${cleErreur(erreur)}`));
    } finally {
      terminer();
    }
  };

  const dates = [...new Set(absences
    .filter((absence) => ids.includes(Number(absence.id_affectation)) && absence.date)
    .map((absence) => absence.date))]
    .sort()
    .map((date) => dateCourte(date, i18n.language))
    .join(', ');
  const poids = fichier ? poidsLisible(fichier.octets, {
    ko: t('app.justificatifs.depot.kilo'), mo: t('app.justificatifs.depot.mega'),
  }) : '';
  const attendre = etape === 'reduction' || etape === 'envoi';
  const libelleEnvoi = attendre ? t(`app.justificatifs.depot.${etape}`) : tx.envoyer;
  const desactive = Boolean(raison) || occupe;

  return (
    <Ecran titre={tx.joindre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={quitter} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {aDesAbsences ? (
          <View className="gap-1">
            <Text accessibilityRole="header" className="font-demi text-base text-lettre">
              {t('app.justificatifs.depot.pourAbsences', { count: ids.length })}
            </Text>
            {dates ? <Text className="font-texte text-base text-lettre">{dates}</Text> : null}
          </View>
        ) : null}
        {coupe ? <Text className="font-texte text-base text-lettre">{tx.horsLigne}</Text> : null}
        {raison && raison !== 'horsLigne' ? <Text className="font-texte text-base text-lettre">{tx[raison]}</Text> : null}
        {message ? <Message>{message}</Message> : null}
        <View className={empile ? 'gap-3' : 'flex-row flex-wrap gap-3'}>
          <Appui onPress={() => choisir(prendrePhoto)} disabled={occupe} accessibilityRole="button" accessibilityLabel={tx.prendre} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.prendre}</Text>
          </Appui>
          <Appui onPress={() => choisir(choisirPhoto)} disabled={occupe} accessibilityRole="button" accessibilityLabel={tx.choisirPhoto} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.choisirPhoto}</Text>
          </Appui>
          <Appui onPress={() => choisir(choisirPdf, 'pdf')} disabled={occupe} accessibilityRole="button" accessibilityLabel={tx.choisirPdf} className="min-h-12 items-center justify-center rounded-pilule border border-lettre px-4 py-3">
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
            <View className="flex-1 gap-1">
              <Text className="font-texte text-base text-lettre">{t('app.justificatifs.depot.choisi', { poids })}</Text>
              <Appui
                onPress={enlever}
                disabled={occupe}
                accessibilityRole="button"
                accessibilityLabel={t('app.justificatifs.depot.enlever')}
                accessibilityState={{ disabled: occupe }}
                className="min-h-[44px] justify-center self-start px-1"
              >
                <Text className="font-demi text-base text-lettre">{t('app.justificatifs.depot.enlever')}</Text>
              </Appui>
            </View>
          </View>
        ) : null}
        <Appui
          onPress={envoyer}
          disabled={desactive}
          haptique
          accessibilityRole="button"
          accessibilityLabel={libelleEnvoi}
          accessibilityState={{ disabled: desactive, busy: occupe }}
          className={`min-h-12 flex-row items-center justify-center gap-2 rounded-pilule px-5 py-3 ${desactive ? 'bg-cellule' : 'bg-accent'}`}
        >
          {attendre ? <ActivityIndicator color={couleurs.lettre} accessible={false} /> : null}
          <Text accessibilityLiveRegion="polite" className={`shrink font-demi text-base ${desactive ? 'text-lettre-attenuee' : 'text-sur-accent'}`}>
            {libelleEnvoi}
          </Text>
        </Appui>
      </ScrollView>
    </Ecran>
  );
}
