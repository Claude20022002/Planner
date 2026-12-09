// Rôle : bibliothèque (cours, modules, documents, stages, idées), en cartes, avec une recherche en tête.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../board/Ecran';
import { chargerAvisStage, chargerIdeesProjet, chargerMesCours, chargerSeances, chargerSupports, rechercherDocuments, retirerIdee } from '../api/donnees';
import Etagere, { Couverture } from '../bibliotheque/Etagere';
import CarteStage from '../bibliotheque/CarteStage';
import CarteIdee from '../bibliotheque/CarteIdee';
import { cleEchecIdee, reseauCoupe } from '../bibliotheque/idee';
import CarteOffresStage from '../bibliotheque/CarteOffresStage';
import { formatDe, formatTaille } from '../documents/fichiers';
import { lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { Squelette, SqueletteListe } from '../ui/Squelette';

const JOURS_MODULES = 42;
const DELAI_RECHERCHE_MS = 350;

/** Comparaison sans casse ni accents (« memoire » trouve « Mémoire ») */
const normaliser = (texte) =>
  String(texte ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
const contient = (terme, ...champs) => champs.some((c) => normaliser(c).includes(terme));

const lireBibliotheque = async () => {
  const { seances } = await chargerSeances(new Date(), new Date(Date.now() + JOURS_MODULES * 864e5));
  const parCode = new Map();
  seances.forEach((s) => s.courseCode && !parCode.has(s.courseCode) && parCode.set(s.courseCode, { code: s.courseCode, nom: s.course, ligne: s.lineKey }));
  const liste = [...parCode.values()].sort((a, b) => a.nom.localeCompare(b.nom));
  const [cours, supports, avis, idees] = await Promise.all([
    chargerMesCours().catch(() => []),
    chargerSupports(liste.map((m) => m.code)).catch(() => null),
    chargerAvisStage().catch(() => []),
    chargerIdeesProjet().catch(() => ({ idees: [], suite: false })),
  ]);
  return { cours, liste, supports: supports ?? {}, avis, idees, sansStudyLib: supports === null };
};

function Titre({ children }) {
  return <Text className="px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{children}</Text>;
}

/**
 * Bibliothèque : recherche en tête, mes cours, les modules suivis, les avis de stage et les idées
 * de projets. Une panne de StudyLib laisse les modules, les avis et les idées.
 */
export default function Bibliotheque() {
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const { t } = useTranslation();
  const router = useRouter();
  const [cours, setCours] = useState([]);
  const [modules, setModules] = useState([]);
  const [supports, setSupports] = useState({});
  const [stages, setStages] = useState([]);
  const [idees, setIdees] = useState({ liste: [], page: 1, suite: false, chargement: false });
  const [retrait, setRetrait] = useState({ id: null, message: '' });
  const [etat, setEtat] = useState({ chargement: true, indisponible: false, rafraichit: false });
  const [saisie, setSaisie] = useState('');
  const [terme, setTerme] = useState('');
  const [resultats, setResultats] = useState({ documents: [], idees: [], chargement: false });

  const charger = useCallback(
    () =>
      lireBibliotheque().then(
        ({ cours: mesCours, liste, supports: sup, avis, idees: premieres, sansStudyLib }) => {
          setCours(mesCours);
          setModules(liste);
          setSupports(sup);
          setStages(avis);
          setIdees({ liste: premieres.idees, page: 1, suite: premieres.suite, chargement: false });
          setEtat({ chargement: false, indisponible: sansStudyLib, rafraichit: false });
        },
        () => setEtat({ chargement: false, indisponible: true, rafraichit: false })
      ),
    []
  );

  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));

  useEffect(() => {
    const minuterie = setTimeout(() => setTerme(saisie.trim().length >= 2 ? saisie.trim() : ''), DELAI_RECHERCHE_MS);
    return () => clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    if (!terme) return undefined;
    let actif = true;
    Promise.all([rechercherDocuments(terme).catch(() => []), chargerIdeesProjet(terme).catch(() => ({ idees: [] }))]).then(([documents, trouvees]) => {
      if (actif) setResultats({ documents, idees: trouvees.idees, chargement: false });
    });
    return () => {
      actif = false;
    };
  }, [terme]);

  const changerSaisie = (texte) => {
    setSaisie(texte);
    if (texte.trim().length >= 2) setResultats((r) => ({ ...r, chargement: true }));
  };

  const ideesSuivantes = async () => {
    setIdees((i) => ({ ...i, chargement: true }));
    try {
      const suite = await chargerIdeesProjet('', idees.page + 1);
      setIdees((i) => ({ liste: [...i.liste, ...suite.idees], page: i.page + 1, suite: suite.suite, chargement: false }));
    } catch {
      setIdees((i) => ({ ...i, chargement: false }));
    }
  };

  const retirer = async (idee) => {
    setRetrait({ id: idee.id, message: '' });
    try {
      const etat = await Network.getNetworkStateAsync();
      if (reseauCoupe(etat)) {
        setRetrait({ id: null, message: t('app.idee.retraitHorsLigne') });
        return;
      }
      await retirerIdee(idee.id);
      const sans = (liste) => liste.filter((item) => item.id !== idee.id);
      setIdees((i) => ({ ...i, liste: sans(i.liste) }));
      setResultats((r) => ({ ...r, idees: sans(r.idees) }));
      setRetrait({ id: null, message: '' });
    } catch (erreur) {
      setRetrait({ id: null, message: t(`app.idee.${cleEchecIdee(erreur, 'retrait')}`) });
    }
  };

  const enRecherche = Boolean(terme);
  const cle = normaliser(terme);
  const coursAffiches = useMemo(() => (enRecherche ? cours.filter((c) => contient(cle, c.nom_cours, c.code_cours)) : cours), [enRecherche, cours, cle]);
  const modulesAffiches = useMemo(() => (enRecherche ? modules.filter((m) => contient(cle, m.nom, m.code)) : modules), [enRecherche, modules, cle]);
  const stagesAffiches = useMemo(() => (enRecherche ? stages.filter((a) => contient(cle, a.company, a.position, a.description, a.city)) : stages.slice(0, 5)), [enRecherche, stages, cle]);
  const ideesAffichees = enRecherche ? resultats.idees : idees.liste;
  const rien = enRecherche && !resultats.chargement && !coursAffiches.length && !modulesAffiches.length && !resultats.documents.length && !stagesAffiches.length && !ideesAffichees.length;
  const ligneDe = (code) => modules.find((m) => m.code === code)?.ligne ?? code;

  const etagereCours = coursAffiches.length ? (
    <Etagere accessibilityLabel={t('app.bibliotheque.mesCours')}>
      {coursAffiches.map((c) => (
        <Couverture
          key={`${c.id_cours}-${c.id_groupe}`}
          titre={c.nom_cours}
          etiquette={c.code_cours}
          pied={c.nom_groupe}
          couleur={lineColor(ligneDe(c.code_cours))}
          onPress={() => router.push({ pathname: '/cours/[classe]', params: { classe: `${c.id_cours}-${c.id_groupe}`, nom: c.nom_cours, ligne: ligneDe(c.code_cours) ?? '' } })}
          accessibilityLabel={`${c.nom_cours}, ${c.nom_groupe}`}
        />
      ))}
    </Etagere>
  ) : null;

  const etagereModules = modulesAffiches.length ? (
    <Etagere accessibilityLabel={t('app.bibliotheque.etagere')}>
      {modulesAffiches.map((m) => {
        const n = supports[m.code]?.documents ?? 0;
        return (
          <Couverture
            key={m.code}
            titre={m.nom}
            etiquette={m.code}
            pied={t('app.bibliotheque.documents', { count: n })}
            couleur={lineColor(m.ligne)}
            onPress={() => router.push({ pathname: '/module/[code]', params: { code: m.code, ligne: m.ligne ?? '', nom: m.nom } })}
            disabled={!supports[m.code]}
            accessibilityLabel={`${m.nom}, ${t('app.bibliotheque.documents', { count: n })}`}
          />
        );
      })}
    </Etagere>
  ) : null;

  return (
    <Ecran titre={t('app.onglets.bibliotheque')} espaces={false} retour={<BoutonEntete icone={ChevronLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        scrollIndicatorInsets={{ bottom: margeBas }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={() => { setEtat((e) => ({ ...e, rafraichit: true })); charger(); }} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />}
      >
        <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande bg-cellule px-3">
          <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
          <TextInput
            value={saisie}
            onChangeText={changerSaisie}
            placeholder={t('app.bibliotheque.rechercher')}
            placeholderTextColor={couleurs.lettreAttenuee}
            className="min-h-12 flex-1 font-texte text-base text-lettre"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel={t('app.bibliotheque.rechercher')}
          />
          {resultats.chargement && saisie.trim().length >= 2 ? <Squelette className="h-4 w-4" rond /> : null}
          {saisie ? (
            <Appui onPress={() => { setSaisie(''); setTerme(''); }} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacer')} className="h-12 w-12 items-center justify-center">
              <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
            </Appui>
          ) : null}
        </View>

        {etat.chargement ? <View className="px-4 pt-4"><SqueletteListe nombre={4} libelle={t('app.commun.chargement')} /></View> : null}
        {etat.indisponible ? <Message>{t('app.bibliotheque.indisponible')}</Message> : null}
        {rien ? <Message discret>{t('app.bibliotheque.aucunResultat', { terme })}</Message> : null}

        {coursAffiches.length ? <Titre>{t('app.bibliotheque.mesCours')}</Titre> : null}
        {etagereCours}

        {!enRecherche || modulesAffiches.length ? <Titre>{t('app.bibliotheque.mesModules')}</Titre> : null}
        {!enRecherche && !etat.chargement && modules.length === 0 ? <Message discret>{t('app.bibliotheque.aucunModule')}</Message> : null}
        {etagereModules}

        {enRecherche && resultats.documents.length ? (
          <>
            <Titre>{t('app.bibliotheque.resultatsDocuments')}</Titre>
            <Etagere>
              {resultats.documents.map((d) => (
                <Couverture
                  key={d.id}
                  titre={d.title}
                  etiquette={[formatDe(d.mime_type).format, d.module?.code].filter(Boolean).join(', ')}
                  pied={[d.year_concern, formatTaille(d.file_size)].filter(Boolean).join(', ')}
                  couleur={lineColor(d.module?.code)}
                  onPress={() => router.push({ pathname: '/document/[id]', params: { id: d.id, titre: d.title, ligne: '' } })}
                  accessibilityLabel={[d.title, d.module?.name, formatTaille(d.file_size)].filter(Boolean).join(', ')}
                />
              ))}
            </Etagere>
          </>
        ) : null}

        {!enRecherche || stagesAffiches.length ? (
          <View className="flex-row items-end">
            <Text className="flex-1 px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.bibliotheque.stages')}</Text>
            {!enRecherche ? (
              <Appui onPress={() => router.push('/stage/partager')} accessibilityRole="button" className="min-h-12 justify-end px-4 pb-2">
                <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.partagerStage')}</Text>
              </Appui>
            ) : null}
          </View>
        ) : null}
        {!enRecherche ? <CarteOffresStage /> : null}
        {!enRecherche && !etat.chargement && stages.length === 0 ? <Message discret>{t('app.bibliotheque.aucunStage')}</Message> : null}
        {stagesAffiches.map((a) => <CarteStage key={a.id} avis={a} />)}

        {!enRecherche || ideesAffichees.length ? (
          <View className="flex-row items-end">
            <Text className="flex-1 px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{t('app.bibliotheque.projets')}</Text>
            {!enRecherche ? (
              <Appui onPress={() => router.push('/idee')} accessibilityRole="button" className="min-h-12 justify-end px-4 pb-2">
                <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.proposerIdee')}</Text>
              </Appui>
            ) : null}
          </View>
        ) : null}
        {retrait.message ? <Text accessibilityLiveRegion="polite" className="px-4 font-demi text-base leading-6 text-reporte">{retrait.message}</Text> : null}
        {ideesAffichees.map((idee) => <CarteIdee key={idee.id} idee={idee} onRetirer={retirer} retrait={retrait.id === idee.id} />)}
        {!enRecherche && idees.suite ? (
          <Appui onPress={ideesSuivantes} disabled={idees.chargement} accessibilityRole="button" className="min-h-12 items-center justify-center">
            {idees.chargement ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.plusIdees')}</Text>}
          </Appui>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
