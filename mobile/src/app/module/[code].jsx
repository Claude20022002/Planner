// Rôle : documents publiés d'un module, en cartes. Le toucher ouvre la fiche, puis la lecture.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { chargerDocuments, chargerSupports } from '../../api/donnees';
import Etagere, { Couverture } from '../../bibliotheque/Etagere';
import { dejaTelecharge, formatDe, formatTaille } from '../../documents/fichiers';
import { lineColor } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import { SqueletteListe } from '../../ui/Squelette';

const CODE = /^[A-Za-z0-9_.-]{1,30}$/;

export default function Module() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { code, ligne, nom } = useLocalSearchParams();
  const [documents, setDocuments] = useState(null);
  const codeValide = typeof code === 'string' && CODE.test(code);
  const [erreurChargement, setErreur] = useState(false);
  const erreur = !codeValide || erreurChargement;
  const couleur = lineColor(typeof ligne === 'string' ? ligne : undefined);

  useEffect(() => {
    if (!codeValide) return;
    (async () => {
      try {
        const module = (await chargerSupports([code]))[code];
        setDocuments(module ? await chargerDocuments(module.module_id) : []);
      } catch {
        setErreur(true);
      }
    })();
  }, [code, codeValide]);

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={String(code ?? '')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {typeof nom === 'string' && nom ? <Text className="px-4 pb-1 pt-4 font-demi text-lg text-lettre">{nom}</Text> : null}
        {erreur ? <Message>{t('app.bibliotheque.indisponible')}</Message> : null}
        {documents?.length === 0 ? <Message>{t('app.bibliotheque.aucunDocument')}</Message> : null}
        {!documents && !erreur ? <View className="px-4 pt-4"><SqueletteListe nombre={3} libelle={t('app.commun.chargement')} /></View> : null}
        {documents?.length ? (
          <Etagere>
            {documents.map((d) => {
              const format = formatDe(d.mime_type).format;
              const local = Boolean(dejaTelecharge(d));
              return (
                <Couverture
                  key={d.id}
                  titre={d.title}
                  etiquette={local ? `${format} ✓` : format}
                  pied={[d.year_concern, formatTaille(d.file_size)].filter(Boolean).join(', ')}
                  couleur={couleur}
                  onPress={() => router.push({ pathname: '/document/[id]', params: { id: d.id, titre: d.title, ligne: typeof ligne === 'string' ? ligne : '' } })}
                  accessibilityLabel={[d.title, format, formatTaille(d.file_size), d.year_concern].filter(Boolean).join(', ')}
                />
              );
            })}
          </Etagere>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
