// Rôle : liste des appels hors ligne (MOB-08) : les séances préparées sur cet appareil, leur état et
// l'envoi de celles qui attendent le réseau ; en tête, les séances de la semaine à préparer.
import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CloudDownload from 'lucide-react-native/icons/cloud-download';
import CloudUpload from 'lucide-react-native/icons/cloud-upload';
import Ecran, { Message } from '../../../board/Ecran';
import { chargerTableau } from '../../../api/donnees';
import { useAuth } from '../../../auth/AuthContext';
import useRafraichissement from '../../../hooks/useRafraichissement';
import { envoyer, preparations, synchroniser } from '../../../appel/horsLigne/file';
import { cochesProvisoires, preparationExpiree } from '../../../appel/horsLigne/regles';
import { peutPreparerHorsLigne } from '../../../appel/statuts';
import { detailSeance, echeanceDe, etatCoffre, heureDe } from '../../../appel/horsLigne/affichage';
import { textesEnseignant } from '../../../enseignant/textes';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';
import Icone from '../../../ui/Icone';
import { couleursRoue } from '../../../ui/rafraichir';

const couleurDe = (couleurs, etat) =>
  etat === 'envoye' ? couleurs.enCours : etat === 'refuse' ? couleurs.annule : etat === 'attente' ? couleurs.reporte : couleurs.lettreAttenuee;

/**
 * Appels hors ligne (MOB-08) : les séances préparées sur cet appareil, leur état, et l'envoi de celles
 * qui attendent le réseau. Rien de nominatif n'est lisible ici : c'est l'écran de la séance qui montre
 * les noms, et seulement tant que le brouillon n'est pas envoyé. En tête, les séances des sept prochains
 * jours que le serveur laisse appeler se préparent d'un toucher.
 */
export default function AppelsHorsLigne() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur, compte: compteSession, etat: etatSession } = useAuth();
  const compte = compteSession ?? utilisateur?.id_user;
  const tx = textesEnseignant(i18n.language);
  const sansCompte = !compte && Boolean(etatSession) && etatSession !== 'chargement';
  const [lignes, setLignes] = useState(null);
  const [avenir, setAvenir] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [annonce, setAnnonce] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);
  const [envoi, setEnvoi] = useState(null);

  // Envoyer d'abord ce qui attend (le retour du réseau est le signal), puis relire la liste
  const charger = useCallback(
    ({ silencieux = false } = {}) => {
      const lireAvenir = compte
        ? chargerTableau(7, new Date(), 'enseignant')
            .then(({ seances }) => setAvenir((seances ?? []).filter((s) => peutPreparerHorsLigne(s))))
            .catch(() => {})
        : Promise.resolve();
      const lireLocal = (compte
        ? synchroniser(compte)
            .catch(() => [])
            .then((issues) => preparations(compte).then((fraiches) => ({ issues, fraiches })))
        : Promise.resolve(null)
      ).then(
        (lu) => {
          if (!lu) {
            if (!silencieux) setLignes([]);
            return;
          }
          setLignes(lu.fraiches);
          setErreur(null);
          if (lu.issues.some((i) => i.etat === 'envoye')) setAnnonce(true);
        },
        (e) => {
          setErreur(etatCoffre(e));
          if (!silencieux) setLignes([]);
        }
      );
      return Promise.all([lireLocal, lireAvenir]).finally(() => setRafraichit(false));
    },
    [compte]
  );

  useEffect(() => {
    if (etatSession !== 'chargement') charger();
  }, [etatSession, charger]);
  useRafraichissement(charger);

  const relancer = async (ligne) => {
    setEnvoi(ligne.id);
    setAnnonce(false);
    try {
      await envoyer(ligne);
      await charger({ silencieux: true });
    } finally {
      setEnvoi(null);
    }
  };

  const reessayer = () => {
    setErreur(null);
    setLignes(null);
    charger();
  };

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const dejaPreparee = (id) => (lignes ?? []).some((l) => String(l.id) === String(id));
  const aPreparer = lignes === null || erreur || sansCompte ? [] : avenir.filter((s) => !dejaPreparee(s.id));

  const seancePrete = (s) => (
    <Appui
      key={`a-${s.id}`}
      onPress={() => router.push(`/appel/horsLigne/${s.id}`)}
      className="min-h-14 flex-row items-center gap-3 border-b border-filet ps-4 pe-3 py-3"
      accessibilityRole="button"
      accessibilityLabel={`${s.cours ?? tx.horsLigne.titre}, ${tx.horsLigne.preparer}`}
      accessibilityHint={tx.horsLigne.entreeAide}
    >
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {s.cours ?? tx.horsLigne.titre}
        </Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{detailSeance(s, i18n.language)}</Text>
      </View>
      <Icone de={CloudDownload} taille={22} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );

  const ligneDe = ({ item }) => {
    const s = item.seance ?? {};
    const expiree = preparationExpiree(item.expire_le);
    const etatTexte = tx.horsLigne.etats[item.etat] ?? item.etat;
    const dernier = heureDe(item.modifie_le, i18n.language);
    const echeance = echeanceDe(item.expire_le, i18n.language);
    const detail = detailSeance(s, i18n.language);
    const occupe = envoi === item.id;
    const provisoire = cochesProvisoires(item);
    return (
      <View className="flex-row items-center border-b border-filet">
        <Appui
          exterieur="flex-1"
          onPress={() => router.push(`/appel/horsLigne/${item.id}`)}
          className="min-h-14 flex-row items-center gap-3 ps-4 pe-3 py-3"
          accessibilityRole="button"
          accessibilityLabel={`${s.cours ?? tx.horsLigne.titre}, ${etatTexte}${provisoire ? `, ${tx.horsLigne.provisoireCourt}` : ''}`}
        >
          <View className="flex-1 gap-1">
            <Text className="font-demi text-base text-lettre" numberOfLines={1} maxFontSizeMultiplier={1.4}>
              {s.cours ?? tx.horsLigne.titre}
            </Text>
            {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
            <Text className="font-demi text-xs" style={{ color: couleurDe(couleurs, item.etat) }} maxFontSizeMultiplier={1.4}>
              {etatTexte}
            </Text>
            {provisoire ? (
              <Text className="font-texte text-xs text-lettre-attenuee" maxFontSizeMultiplier={1.4}>{tx.horsLigne.provisoireCourt}</Text>
            ) : null}
            {item.etat === 'brouillon' && dernier && Object.keys(item.choisis ?? {}).length ? (
              <Text className="font-texte text-xs text-lettre-attenuee">{tx.horsLigne.dernierChoix(dernier)}</Text>
            ) : null}
            {item.etat === 'envoye' && item.recu_le ? (
              <Text className="font-texte text-xs text-lettre-attenuee">{tx.horsLigne.envoyeA(heureDe(item.recu_le, i18n.language))}</Text>
            ) : null}
            {item.etat === 'refuse' ? (
              <Text className="font-texte text-xs text-lettre-attenuee">{tx.horsLigne.codes[item.code ?? 'REFUS'] ?? tx.horsLigne.codes.REFUS}</Text>
            ) : null}
            {expiree && item.etat !== 'refuse' ? <Text className="font-texte text-xs text-lettre-attenuee">{tx.horsLigne.expire}</Text> : null}
            {item.etat === 'attente' && echeance ? (
              <Text className="font-texte text-xs text-lettre-attenuee">{tx.horsLigne.echeanceA(echeance)}</Text>
            ) : null}
          </View>
          {item.etat === 'attente' ? null : <Icone de={ChevronRight} taille={22} couleur={couleurs.lettreAttenuee} />}
        </Appui>
        {item.etat === 'attente' ? (
          <View className="pe-3">
            <Appui
              onPress={() => relancer(item)}
              disabled={occupe}
              style={{ opacity: occupe ? 0.6 : 1 }}
              className="h-12 w-12 items-center justify-center rounded-petit bg-accent"
              accessibilityRole="button"
              accessibilityLabel={tx.horsLigne.envoyer}
              accessibilityState={{ busy: occupe, disabled: occupe }}
            >
              <Icone de={CloudUpload} taille={22} couleur={couleurs.surAccent} />
            </Appui>
          </View>
        ) : null}
      </View>
    );
  };

  const entete = (
    <View>
      {annonce ? (
        <View
          className="mx-4 mt-3 rounded-petit bg-cellule p-3"
          style={{ borderStartWidth: 4, borderStartColor: couleurs.enCours }}
          accessibilityRole="alert"
        >
          <Text className="font-texte text-sm leading-5 text-lettre">{tx.horsLigne.envoyeTexte}</Text>
        </View>
      ) : null}
      {erreur ? (
        <EtatLecture
          compact
          etat="echec"
          phrase={tx.horsLigne[erreur]}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={erreur === 'echec' ? reessayer : undefined}
        />
      ) : null}
      {sansCompte ? <Message>{tx.horsLigne.sansCompte}</Message> : null}
      {!erreur && !sansCompte && lignes === null ? <Message discret>{t('app.commun.chargement')}</Message> : null}
      {aPreparer.length ? (
        <View className="pt-3">
          <Text className="px-4 pb-1 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">
            {tx.horsLigne.aPreparerTitre}
          </Text>
          {aPreparer.map(seancePrete)}
        </View>
      ) : null}
      {lignes !== null && !erreur && !sansCompte && lignes.length === 0 && aPreparer.length === 0 ? (
        <Message>{tx.horsLigne.vide}</Message>
      ) : null}
    </View>
  );

  return (
    <Ecran titre={tx.horsLigne.titre} droite={retour} espaces={false}>
      <FlatList
        data={lignes ?? []}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={entete}
        renderItem={ligneDe}
        contentContainerStyle={{ paddingBottom: margeBas + 16 }}
        refreshControl={
          <RefreshControl
            refreshing={rafraichit}
            onRefresh={() => {
              setRafraichit(true);
              charger();
            }}
            {...couleursRoue(couleurs)}
          />
        }
      />
    </Ecran>
  );
}
