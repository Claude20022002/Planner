// Rôle : offres de stage publiées. Filière et niveau partent au serveur ; le reste se filtre sur le téléphone.
import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { toLocalISODate } from '../../../../../shared/session.js';
import Ecran, { Message } from '../../../board/Ecran';
import { ErreurApi, planner } from '../../../api/client';
import { ecrireCache, lireCache } from '../../../cache';
import {
  FILTRES_GRATIFICATION,
  FILTRES_PERIODE,
  TRIS_OFFRES,
  carteOffre,
  cheminOffres,
  cleCacheOffres,
  filieresDesOffres,
  filtrerSurLeTelephone,
  offresDepuisCache,
  periodeOffre,
  valeursDistinctes,
} from '../../../stage/offres';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import Icone from '../../../ui/Icone';
import { SqueletteListe } from '../../../ui/Squelette';

function Rangee({ etiquette, options, valeur, onChoisir }) {
  if (options.length < 2) return null;
  return (
    <View>
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee">{etiquette}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
        {options.map((option) => {
          const actif = option.id === valeur;
          return (
            <Appui
              key={String(option.id ?? 'toutes')}
              onPress={() => onChoisir(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={option.nom}
              className={`min-h-12 justify-center rounded-pilule px-3.5 py-2 ${actif ? 'bg-accent' : 'border border-filet'}`}
            >
              <Text className={`font-demi text-base ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{option.nom}</Text>
            </Appui>
          );
        })}
      </ScrollView>
    </View>
  );
}

const heureDe = (iso, langue) =>
  new Date(iso).toLocaleTimeString(langue === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });

export default function OffresDeStage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [offres, setOffres] = useState(null);
  const [catalogue, setCatalogue] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);
  const [horsLigne, setHorsLigne] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [idFiliere, setIdFiliere] = useState(null);
  const [niveau, setNiveau] = useState(null);
  const [ville, setVille] = useState(null);
  const [periode, setPeriode] = useState('toutes');
  const [gratification, setGratification] = useState('toutes');
  const [tri, setTri] = useState('recente');
  const [essai, setEssai] = useState(0);
  const quand = toLocalISODate();

  useEffect(() => {
    let actif = true;
    const chemin = cheminOffres({ idFiliere, niveau });
    const cle = cleCacheOffres({ idFiliere, niveau });
    (async () => {
      try {
        const recues = (await planner(chemin))?.data ?? [];
        if (!actif) return;
        const liste = Array.isArray(recues) ? recues : [];
        setOffres(liste);
        setErreur(false);
        setHorsLigne(null);
        if (!idFiliere && !niveau) setCatalogue(liste);
        ecrireCache(cle, liste);
      } catch (erreurRecue) {
        if (!actif) return;
        const reseau = erreurRecue instanceof ErreurApi && erreurRecue.code === 'RESEAU';
        if (reseau) {
          const stockFiltre = await lireCache(cle);
          const stockComplet = idFiliere || niveau ? await lireCache(cleCacheOffres()) : null;
          if (!actif) return;
          const reprise = offresDepuisCache(stockFiltre, stockComplet, { idFiliere, niveau });
          if (reprise) {
            setOffres(reprise.offres);
            setErreur(false);
            setHorsLigne(reprise.le);
            if (!idFiliere && !niveau) setCatalogue(reprise.offres);
            return;
          }
        }
        setHorsLigne(null);
        setErreur(true);
      } finally {
        if (actif) setRafraichit(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [idFiliere, niveau, essai]);

  const sourcePuces = useMemo(() => catalogue ?? offres ?? [], [catalogue, offres]);
  const filieres = useMemo(() => filieresDesOffres(sourcePuces), [sourcePuces]);
  const niveaux = useMemo(() => valeursDistinctes(sourcePuces, 'niveau'), [sourcePuces]);
  const villes = useMemo(() => valeursDistinctes(sourcePuces, 'ville'), [sourcePuces]);
  const visibles = useMemo(
    () => filtrerSurLeTelephone(offres ?? [], { recherche, ville, periode, gratification, tri, quand }),
    [offres, recherche, ville, periode, gratification, tri, quand]
  );
  const textePeriode = (offre) => {
    const p = periodeOffre(offre);
    if (p.type === 'periode') return t('app.stages.periode', { debut: p.debut, fin: p.fin });
    if (p.type === 'debut') return t('app.stages.aPartirDu', { debut: p.debut });
    if (p.type === 'fin') return t('app.stages.jusquAu', { fin: p.fin });
    return null;
  };
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/ressources'))} />
  );
  const puces = (ids, cleTexte) => ids.map((id) => ({ id, nom: t(`app.stages.${cleTexte}.${id}`) }));

  return (
    <Ecran titre={t('app.stages.titre')} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={() => { setRafraichit(true); setEssai((n) => n + 1); }} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />}
      >
        <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande bg-cellule px-3">
          <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
          <TextInput
            value={recherche}
            onChangeText={setRecherche}
            placeholder={t('app.stages.rechercher')}
            placeholderTextColor={couleurs.lettreAttenuee}
            className="min-h-12 flex-1 font-texte text-base text-lettre"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel={t('app.stages.rechercher')}
          />
          {recherche ? (
            <Appui onPress={() => setRecherche('')} accessibilityRole="button" accessibilityLabel={t('app.commun.fermer')} className="h-12 w-12 items-center justify-center">
              <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
            </Appui>
          ) : null}
        </View>

        {(catalogue ?? offres)?.length > 0 ? (
          <View>
            <Rangee etiquette={t('app.stages.ville')} options={[{ id: null, nom: t('app.stages.toutesVilles') }, ...villes.map((nom) => ({ id: nom, nom }))]} valeur={ville} onChoisir={setVille} />
            <Rangee etiquette={t('app.stages.filiere')} options={[{ id: null, nom: t('app.stages.toutesFilieres') }, ...filieres]} valeur={idFiliere} onChoisir={setIdFiliere} />
            <Rangee etiquette={t('app.stages.niveau')} options={[{ id: null, nom: t('app.stages.tousNiveaux') }, ...niveaux.map((nom) => ({ id: nom, nom }))]} valeur={niveau} onChoisir={setNiveau} />
            <Rangee etiquette={t('app.stages.periodeFiltre')} options={puces(FILTRES_PERIODE, 'periodes')} valeur={periode} onChoisir={setPeriode} />
            <Rangee etiquette={t('app.stages.gratification')} options={puces(FILTRES_GRATIFICATION, 'gratifications')} valeur={gratification} onChoisir={setGratification} />
            <Rangee etiquette={t('app.stages.tri')} options={puces(TRIS_OFFRES, 'tris')} valeur={tri} onChoisir={setTri} />
          </View>
        ) : null}

        {horsLigne ? (
          <Message>
            {t(typeof horsLigne === 'string' ? 'app.stages.horsLigne' : 'app.stages.horsLigneSansHeure', { heure: typeof horsLigne === 'string' ? heureDe(horsLigne, i18n.language) : '' })}
          </Message>
        ) : null}
        {!offres && !erreur ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
        {erreur ? (
          <View>
            <Message>{t('app.stages.erreur')}</Message>
            <Appui onPress={() => setEssai((n) => n + 1)} accessibilityRole="button" className="mx-4 min-h-12 justify-center">
              <Text className="font-demi text-base text-accent">{t('app.tableau.reessayer')}</Text>
            </Appui>
          </View>
        ) : null}
        {offres && visibles.length === 0 ? <Message>{(catalogue ?? offres).length === 0 ? t('app.stages.aucune') : t('app.stages.aucunFiltre')}</Message> : null}

        {visibles.map((offre) => {
          const carte = carteOffre(offre);
          const dates = textePeriode(offre);
          return (
            <Appui
              key={offre.id}
              onPress={() => router.push({ pathname: '/stage/offres/[id]', params: { id: offre.id } })}
              accessibilityRole="button"
              accessibilityLabel={[carte.titre, carte.entreprise, carte.ville, dates, carte.prix].filter(Boolean).join(', ')}
              className="mx-4 mb-3 flex-row items-center gap-3 rounded-petit bg-cellule p-4"
            >
              <View className="flex-1 gap-0.5">
                <Text className="font-demi text-base leading-6 text-lettre">{carte.titre}</Text>
                {carte.prix ? <Text className="font-texte text-sm text-lettre">{t('app.stages.parMois', { montant: carte.prix })}</Text> : null}
                {carte.entreprise ? <Text className="font-texte text-sm text-lettre-attenuee">{carte.entreprise}</Text> : null}
                {carte.ville ? <Text className="font-texte text-sm text-lettre-attenuee">{carte.ville}</Text> : null}
                {dates ? <Text className="font-texte text-sm text-lettre-attenuee">{dates}</Text> : null}
              </View>
              <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
            </Appui>
          );
        })}
      </ScrollView>
    </Ecran>
  );
}
