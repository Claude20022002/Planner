// Rôle : devoir rendu en fichier. L'énoncé et la copie s'ouvrent dans l'aperçu. La signature est lue avant l'envoi.
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../board/Ecran';
import { planner } from '../api/client';
import { formaterPoids } from '../apercu/signatures';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import { SqueletteListe } from '../ui/Squelette';
import { choisirCopie, envoyerCopie } from './copie';

const ouvrirApercu = (router, id, source, fichier) => router.push({
  pathname: '/apercu',
  params: { source, id: String(id), titre: fichier.nom, nom: fichier.nom, mime: fichier.type_mime ?? '', taille: String(fichier.taille ?? '') },
});

export default function DevoirFichier() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [detail, setDetail] = useState(null);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(() => {
    planner(`/devoirs/${encodeURIComponent(id)}/fichier`).then(
      (d) => { setDetail(d); setErreur(''); },
      () => setErreur(t('app.devoirs.erreur'))
    );
  }, [id, t]);

  useEffect(() => {
    if (/^\d{1,10}$/.test(String(id ?? ''))) charger();
  }, [id, charger]);

  const rendre = async () => {
    setErreur('');
    const choisi = await choisirCopie();
    if (!choisi.ok) {
      if (choisi.raison === 'signature') setErreur(t('app.devoirs.signature'));
      else if (choisi.raison === 'echec') setErreur(t('app.devoirs.erreur'));
      return;
    }
    setEnvoi(true);
    const envoiFait = await envoyerCopie(id, choisi);
    setEnvoi(false);
    if (!envoiFait.ok) setErreur(t(envoiFait.raison === 'signature' ? 'app.devoirs.signature' : 'app.devoirs.erreur'));
    else charger();
  };

  const d = detail?.devoir;
  const note = detail?.rendu?.note;
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.devoirs.titre')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {erreur ? <Message>{erreur}</Message> : null}
        {!detail && !erreur ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
        {d ? (
          <View className="gap-3 px-4 pt-4">
            <Text className="font-gras text-2xl text-lettre" accessibilityRole="header">{d.titre}</Text>
            {d.consignes ? <Text className="font-texte text-base leading-6 text-lettre">{d.consignes}</Text> : null}
            {note != null ? <Text className="font-demi text-base text-lettre">{t('app.devoirs.note', { note })}</Text> : null}
            {detail.enonce ? (
              <Appui onPress={() => ouvrirApercu(router, id, 'devoir-enonce', detail.enonce)} accessibilityRole="button" className="min-h-12 justify-center rounded-petit border border-filet bg-cellule px-4">
                <Text className="font-demi text-base text-lettre">{t('app.devoirs.enonce')}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{[detail.enonce.nom, formaterPoids(detail.enonce.taille)].filter(Boolean).join(', ')}</Text>
              </Appui>
            ) : null}
            {detail.copie ? (
              <Appui onPress={() => ouvrirApercu(router, id, 'devoir-copie', detail.copie)} accessibilityRole="button" className="min-h-12 justify-center rounded-petit border border-filet bg-cellule px-4">
                <Text className="font-demi text-base text-lettre">{t('app.devoirs.maCopie')}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{[detail.copie.nom, formaterPoids(detail.copie.taille)].filter(Boolean).join(', ')}</Text>
              </Appui>
            ) : null}
            {note == null ? (
              <Appui onPress={rendre} disabled={envoi} accessibilityRole="button" className={`min-h-12 items-center justify-center rounded-pilule bg-accent ${envoi ? 'opacity-60' : ''}`}>
                <Text className="font-gras text-lg text-sur-accent">{t('app.devoirs.rendre')}</Text>
              </Appui>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
