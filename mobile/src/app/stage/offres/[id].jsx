// Rôle : détail d'une offre. Postuler ouvre le lien https, sinon le courriel. Les deux adresses restent lisibles. Une offre fermée se lit comme absente.
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ExternalLink from 'lucide-react-native/icons/external-link';
import Mail from 'lucide-react-native/icons/mail';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../../board/Ecran';
import { ErreurApi } from '../../../api/client';
import { chargerAvisStage, chargerOffreStage } from '../../../api/donnees';
import { lireCache } from '../../../cache';
import CarteStage from '../../../bibliotheque/CarteStage';
import { avisDeLEntreprise } from '../../../stage/avisEntreprise';
import { ouvrirAdresse } from '../../../espaces/ouvrir';
import { cleCacheOffres, lienCandidature, periodeOffre, postuler, prixOffre } from '../../../stage/offres';
import { useOffresGardees } from '../../../stage/offresGardees';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import Icone from '../../../ui/Icone';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';

export default function OffreDeStage() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [offre, setOffre] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [essai, setEssai] = useState(0);
  const [horsLigne, setHorsLigne] = useState(null);
  const [retours, setRetours] = useState([]);
  const { estGardee, basculer } = useOffresGardees();

  useEffect(() => {
    let actif = true;
    chargerOffreStage(id)
      .then((lue) => {
        if (!actif) return;
        setOffre(lue);
        setHorsLigne(null);
        setLecture(null);
      })
      .catch(async (erreurRecue) => {
        if (!actif) return;
        if (erreurRecue instanceof ErreurApi && erreurRecue.code === 'RESEAU') {
          const stock = await lireCache(cleCacheOffres());
          const trouvee = (stock?.donnees ?? []).find((ligne) => String(ligne.id) === String(id));
          if (!actif) return;
          if (trouvee) {
            setOffre(trouvee);
            setHorsLigne(stock.le ?? true);
            setLecture(null);
            return;
          }
        }
        if (actif) setLecture(classerLecture(erreurRecue));
      });
    // Les retours de la même entreprise, s'il y en a ; sans réseau, la section ne s'affiche pas
    chargerAvisStage().then((avis) => actif && setRetours(avis)).catch(() => {});
    return () => {
      actif = false;
    };
  }, [id, essai]);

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
  const action = offre ? postuler(offre) : null;
  const retoursOffre = offre ? avisDeLEntreprise(retours, offre.entreprise) : [];
  const heureCache = typeof horsLigne === 'string'
    ? new Date(horsLigne).toLocaleTimeString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })
    : null;
  const lignes = offre ? [offre.entreprise, offre.ville, offre.filiere, offre.niveau, textePeriode].filter(Boolean) : [];

  return (
    <Ecran titre={t('app.stages.titre')} retour={retour} espaces={false}>
      {lecture ? (
        <EtatLecture
          etat={lecture}
          phrase={t(lecture === 'introuvable' ? 'app.stages.introuvable' : lecture === 'horsLigne' ? 'app.stages.horsLigneSansHeure' : 'app.stages.erreur')}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={() => setEssai((n) => n + 1)}
        />
      ) : null}
      {!offre && !lecture ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}
      {offre ? (
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
          {horsLigne ? (
            <Message>
              {t(typeof horsLigne === 'string' ? 'app.stages.horsLigne' : 'app.stages.horsLigneSansHeure', { heure: heureCache ?? '' })}
            </Message>
          ) : null}
          <View className="gap-2 px-4 pt-4">
            <Text className="font-demi text-2xl leading-8 text-lettre" accessibilityRole="header">{offre.titre}</Text>
            <Appui
              onPress={() => basculer(offre.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: estGardee(offre.id) }}
              accessibilityLabel={estGardee(offre.id) ? t('app.stages.retirerGardee') : t('app.stages.garder')}
              className="min-h-12 self-start justify-center"
            >
              <Text className="font-demi text-base text-accent">{estGardee(offre.id) ? t('app.stages.gardee') : t('app.stages.garder')}</Text>
            </Appui>
            {lignes.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
            {prix ? <Text className="font-demi text-xl text-lettre">{t('app.stages.parMois', { montant: prix })}</Text> : null}
            <Text className="mt-1 font-texte text-base leading-6 text-lettre" selectable>{offre.description}</Text>
            {lien ? <Text className="font-texte text-base text-lettre" selectable>{lien}</Text> : null}
            {offre.contact_email ? <Text className="font-texte text-base text-lettre" selectable>{offre.contact_email}</Text> : null}
            {action ? (
              <Appui
                onPress={() => (action.type === 'lien' ? ouvrirAdresse(action.valeur, couleurs) : Linking.openURL(`mailto:${action.valeur}`).catch(() => {}))}
                accessibilityRole="link"
                className="mt-2 min-h-12 flex-row items-center justify-center gap-2 rounded-pilule bg-accent px-4"
              >
                <Icone de={action.type === 'lien' ? ExternalLink : Mail} taille={20} couleur={couleurs.surAccent} />
                <Text className="font-demi text-base text-sur-accent">{t('app.stages.postuler')}</Text>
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
