// Rôle : détail d'une offre de stage, candidature ou courriel, puis les retours d'anciens stagiaires de la même entreprise. Une offre fermée se lit comme absente.
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ExternalLink from 'lucide-react-native/icons/external-link';
import Mail from 'lucide-react-native/icons/mail';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../../board/Ecran';
import { chargerAvisStage, chargerOffreStage } from '../../../api/donnees';
import CarteStage from '../../../bibliotheque/CarteStage';
import { avisDeLEntreprise } from '../../../stage/avisEntreprise';
import { ouvrirAdresse } from '../../../espaces/ouvrir';
import { lienCandidature, periodeOffre, prixOffre } from '../../../stage/offres';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import Icone from '../../../ui/Icone';
import { SqueletteListe } from '../../../ui/Squelette';

export default function OffreDeStage() {
  const { id } = useLocalSearchParams();
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [offre, setOffre] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [retours, setRetours] = useState([]);

  useEffect(() => {
    let actif = true;
    chargerOffreStage(id).then((lue) => actif && setOffre(lue)).catch(() => actif && setErreur(true));
    // Les retours de la même entreprise, s'il y en a ; sans réseau, la section ne s'affiche pas
    chargerAvisStage().then((avis) => actif && setRetours(avis)).catch(() => {});
    return () => {
      actif = false;
    };
  }, [id]);

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/stage/offres'))} />
  );
  const periode = offre ? periodeOffre(offre) : { type: null };
  const textePeriode = periode.type === 'periode'
    ? t('app.stages.periode', { debut: periode.debut, fin: periode.fin })
    : periode.type === 'debut'
      ? t('app.stages.aPartirDu', { debut: periode.debut })
      : periode.type === 'fin'
        ? t('app.stages.jusquAu', { fin: periode.fin })
        : null;
  const prix = offre ? prixOffre(offre) : null;
  const lien = offre ? lienCandidature(offre) : null;
  const retoursOffre = offre ? avisDeLEntreprise(retours, offre.entreprise) : [];
  const lignes = offre ? [offre.entreprise, offre.ville, offre.filiere, offre.niveau, textePeriode].filter(Boolean) : [];

  return (
    <Ecran titre={t('app.stages.titre')} retour={retour} espaces={false}>
      {erreur ? <Message>{t('app.stages.introuvable')}</Message> : null}
      {!offre && !erreur ? <View className="px-4 pt-4"><SqueletteListe nombre={2} libelle={t('app.commun.chargement')} /></View> : null}
      {offre ? (
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
          <View className="gap-2 px-4 pt-4">
            <Text className="font-demi text-2xl leading-8 text-lettre" accessibilityRole="header">{offre.titre}</Text>
            {lignes.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
            {prix ? <Text className="font-demi text-xl text-lettre">{t('app.stages.parMois', { montant: prix })}</Text> : null}
            <Text className="mt-1 font-texte text-base leading-6 text-lettre" selectable>{offre.description}</Text>
            {lien ? (
              <Appui onPress={() => ouvrirAdresse(lien, couleurs)} accessibilityRole="link" className="mt-2 min-h-12 flex-row items-center justify-center gap-2 rounded-pilule bg-accent px-4">
                <Icone de={ExternalLink} taille={20} couleur={couleurs.surAccent} />
                <Text className="font-demi text-base text-sur-accent">{t('app.stages.postuler')}</Text>
              </Appui>
            ) : null}
            {offre.contact_email ? (
              <Appui onPress={() => Linking.openURL(`mailto:${offre.contact_email}`).catch(() => {})} accessibilityRole="link" className="min-h-12 flex-row items-center gap-3 rounded-petit border border-filet bg-cellule px-4 py-3">
                <Icone de={Mail} taille={20} />
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre">{t('app.stages.ecrireA')}</Text>
                  <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{offre.contact_email}</Text>
                </View>
              </Appui>
            ) : null}
          </View>
          {retoursOffre.length > 0 ? (
            <View className="gap-3 px-4 pt-8">
              <View>
                <Text className="font-demi text-lg text-lettre" accessibilityRole="header">{t('app.stages.retours')}</Text>
                <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{t('app.stages.retoursAide', { entreprise: offre.entreprise })}</Text>
              </View>
              {retoursOffre.map((avis) => <CarteStage key={avis.id} avis={avis} />)}
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
