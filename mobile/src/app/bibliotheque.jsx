// Rôle : Bibliothèque Planner. Liens de l'école, recherche, filtres, liste, mes dépôts. Ni cours, ni stage, ni idées.
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { chargerFilieres, listerDocumentsBibliotheque, listerLiensEcole, listerMesDepots, retirerDocumentBibliotheque } from '../api/donnees';
import BlocLiens from '../bibliotheque/BlocLiens';
import { affichageLiens } from '../bibliotheque/liensEcole';
import PanneauFiltres from '../bibliotheque/PanneauFiltres';
import PucesFiltres from '../bibliotheque/PucesFiltres';
import GrilleDocuments, { Reprendre } from '../bibliotheque/RayonsDocuments';
import RechercheDocuments from '../bibliotheque/RechercheDocuments';
import { listeEnCache, poidsConnu } from '../bibliotheque/lire';
import { ecrireCache, lireCache } from '../cache';
import { ouvrirAdresse } from '../espaces/ouvrir';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import EtatLecture from '../ui/EtatLecture';
import confirmer from '../ui/confirmer';
import { couleursRoue } from '../ui/rafraichir';
import { jourEtHeure } from '../quand';

const DELAI_MS = 350;
const cleCache = (vue) => (vue === 'depots' ? 'bibliotheque-depots' : 'bibliotheque-documents');

function Segment({ actif, libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: actif }} accessibilityLabel={libelle} exterieur="flex-1" className={`min-h-12 items-center justify-center rounded-petit border px-2 py-1 ${actif ? 'border-bord bg-fond' : 'border-transparent'}`}>
      <Text className={`text-center text-sm ${actif ? 'font-gras text-lettre' : 'font-demi text-lettre-attenuee'}`}>{libelle}</Text>
    </Appui>
  );
}

export default function Bibliotheque() {
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const { top } = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [vue, setVue] = useState('documents');
  const [saisie, setSaisie] = useState('');
  const [terme, setTerme] = useState('');
  const [type, setType] = useState(null);
  const [idFiliere, setIdFiliere] = useState(null);
  const [panneau, setPanneau] = useState(false);
  const [filieres, setFilieres] = useState([]);
  const [lot, setLot] = useState({ liste: [], page: 1, suite: false, total: 0 });
  const [etat, setEtat] = useState({ chargement: true, erreur: false, horsLigne: false, heure: '', suite: false, rafraichit: false });
  const [retrait, setRetrait] = useState({ enCours: null, echec: null });
  const [liensEcole, setLiensEcole] = useState({ ferme: false, liens: [] });
  const [aReprendre, setAReprendre] = useState([]);
  const requete = useRef(0);

  useEffect(() => {
    let vivant = true;
    lireCache(cleCache('documents')).then((copie) => {
      if (vivant) setAReprendre(listeEnCache(copie));
    });
    return () => { vivant = false; };
  }, []);

  useEffect(() => {
    const minuterie = setTimeout(() => setTerme(saisie.trim().length >= 2 ? saisie.trim() : ''), DELAI_MS);
    return () => clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    let vivant = true;
    chargerFilieres().then((liste) => vivant && setFilieres(liste)).catch(() => vivant && setFilieres([]));
    return () => { vivant = false; };
  }, []);

  const lireLiens = useCallback(async () => {
    try {
      const reponse = await listerLiensEcole();
      setLiensEcole(affichageLiens({ data: reponse?.data }));
    } catch (erreur) {
      setLiensEcole(affichageLiens({ erreur }));
    }
  }, []);

  useEffect(() => {
    let vivant = true;
    listerLiensEcole().then(
      (reponse) => { if (vivant) setLiensEcole(affichageLiens({ data: reponse?.data })); },
      (erreur) => { if (vivant) setLiensEcole(affichageLiens({ erreur })); },
    );
    return () => { vivant = false; };
  }, []);

  const charger = useCallback(async (page, remplacer) => {
    const numero = ++requete.current;
    try {
      const reponse = vue === 'depots'
        ? await listerMesDepots(page)
        : await listerDocumentsBibliotheque({ q: terme, type, idFiliere, page });
      if (requete.current !== numero) return;
      const data = reponse?.data ?? [];
      const total = Number(reponse?.pagination?.total);
      const suivant = {
        liste: data,
        page,
        suite: Boolean(reponse?.pagination?.hasNext),
        total: Number.isFinite(total) ? total : data.length,
      };
      setLot((actuel) => (remplacer ? suivant : { ...suivant, liste: [...actuel.liste, ...data] }));
      if (remplacer) ecrireCache(cleCache(vue), { liste: data, total: suivant.total });
      setEtat({ chargement: false, erreur: false, horsLigne: false, heure: '', suite: false, rafraichit: false });
    } catch {
      if (requete.current !== numero) return;
      if (!remplacer) {
        setEtat((e) => ({ ...e, chargement: false, suite: true, rafraichit: false }));
        return;
      }
      const cache = await lireCache(cleCache(vue));
      if (requete.current !== numero) return;
      const liste = listeEnCache(cache);
      setLot({ liste, page: 1, suite: false, total: liste.length });
      setEtat({ chargement: false, erreur: liste.length === 0, horsLigne: liste.length > 0, heure: cache?.le ?? '', suite: false, rafraichit: false });
    }
  }, [vue, terme, type, idFiliere]);

  useEffect(() => {
    let vivant = true;
    Promise.resolve().then(() => { if (vivant) charger(1, true); });
    return () => {
      vivant = false;
      requete.current += 1;
    };
  }, [charger]);

  const ouvrir = (document) => router.push({
    pathname: '/apercu',
    params: {
      source: 'bibliotheque',
      id: String(document.uid),
      titre: document.titre ?? '',
      mime: document.fichier?.type_mime ?? '',
      taille: poidsConnu(document.fichier?.taille) ? String(document.fichier.taille) : '',
    },
  });

  const retirer = async (document) => {
    if (!document.mine) return;
    setRetrait({ enCours: document.uid, echec: null });
    try {
      await retirerDocumentBibliotheque(document.uid);
      const sansDocument = (liste) => liste.filter((item) => item.uid !== document.uid);
      setLot((actuel) => ({ ...actuel, liste: sansDocument(actuel.liste), total: Math.max(0, actuel.total - 1) }));
      setAReprendre(sansDocument);
      setRetrait({ enCours: null, echec: null });
      for (const cle of [cleCache('documents'), cleCache('depots')]) {
        const copie = await lireCache(cle);
        const liste = listeEnCache(copie);
        const restante = sansDocument(liste);
        if (restante.length !== liste.length) await ecrireCache(cle, { ...copie.donnees, liste: restante, total: Math.max(restante.length, (copie.donnees.total ?? 0) - 1) }, new Date(copie.le));
      }
    } catch {
      setRetrait({ enCours: null, echec: document.uid });
    }
  };
  // Le retrait efface le fichier : on le confirme en nommant le document (RI-07)
  const demanderRetrait = (document) => confirmer({
    titre: t('app.bibliotheque.retirerQuoi', { titre: document.titre }),
    message: t('app.bibliotheque.retirerDocumentSuite'),
    annuler: t('app.commun.annuler'),
    action: t('app.bibliotheque.retirer'),
    surAction: () => retirer(document),
  });

  const filtresActifs = Boolean(type || idFiliere);
  // Un filtre changé relit la liste : l'attente se montre tout de suite
  const filtrer = (changer) => {
    setEtat((e) => ({ ...e, chargement: true, erreur: false }));
    changer();
  };
  const choisis = [
    type ? { cle: 'type', nom: t(`app.bibliotheque.types.${type}`), onRetirer: () => filtrer(() => setType(null)) } : null,
    idFiliere ? { cle: 'filiere', nom: filieres.find((f) => f.id === idFiliere)?.nom ?? t('app.bibliotheque.filiere'), onRetirer: () => filtrer(() => setIdFiliere(null)) } : null,
  ].filter(Boolean);
  const heureCopie = etat.heure ? jourEtHeure(etat.heure, i18n?.language) : '';
  const documents = vue === 'documents';
  const rechercheActive = documents && (terme || filtresActifs);
  const archives = documents ? lot.liste.filter((document) => document.type === 'archive') : [];
  const cartes = documents ? lot.liste.filter((document) => document.type !== 'archive') : lot.liste;
  const choisirVue = (choix) => { if (choix !== vue) filtrer(() => setVue(choix)); };
  const entete = (
    <Text className="px-4 font-gras text-3xl text-lettre" accessibilityRole="header">{t('app.onglets.bibliotheque')}</Text>
  );

  return (
    <View className="flex-1 bg-fond" style={{ paddingTop: top + 8 }}>
      <View className="self-start ps-1">
        <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />
      </View>
      {liensEcole.ferme ? (
        <>
          {entete}
          <EtatLecture etat="echec" phrase={t('app.bibliotheque.indisponible')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={lireLiens} />
        </>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: margeBas }}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={() => { setEtat((e) => ({ ...e, rafraichit: true })); charger(1, true); lireLiens(); }} {...couleursRoue(couleurs)} />}
        >
          {entete}
          <BlocLiens liens={liensEcole.liens} titre={t('app.bibliotheque.liensEcole')} onOuvrir={(adresse) => ouvrirAdresse(adresse, couleurs)} />
          {documents ? <RechercheDocuments saisie={saisie} onSaisie={setSaisie} onEffacer={() => { setSaisie(''); setTerme(''); }} t={t} /> : null}
          <View className="mx-4 mt-3 flex-row gap-1 rounded-petit bg-cellule p-1" accessibilityRole="tablist">
            <Segment actif={documents} libelle={t('app.onglets.bibliotheque')} onPress={() => choisirVue('documents')} />
            <Segment actif={!documents} libelle={t('app.bibliotheque.mesDepots')} onPress={() => choisirVue('depots')} />
          </View>
          {documents ? <PucesFiltres filtres={choisis} onOuvrir={() => setPanneau(true)} /> : null}
          {documents && !rechercheActive ? <Reprendre documents={aReprendre} t={t} onOuvrir={ouvrir} /> : null}
          {etat.chargement ? <EtatLecture etat="chargement" nombreSquelette={4} libelleChargement={t('app.commun.chargement')} /> : null}
          {etat.erreur ? <EtatLecture etat="echec" phrase={t('app.bibliotheque.indisponible')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger(1, true)} /> : null}
          {etat.horsLigne ? (
            <EtatLecture
              etat="horsLigne"
              phrase={heureCopie ? t('app.bibliotheque.copieDu', { quand: heureCopie }) : t('app.bibliotheque.horsLigne')}
              heure={etat.heure || undefined}
              libelleReessayer={t('app.tableau.reessayer')}
              onReessayer={() => charger(1, true)}
            />
          ) : null}
          {!etat.chargement && !etat.erreur && !etat.horsLigne && lot.liste.length === 0 ? (
            rechercheActive ? (
              <EtatLecture
                etat="filtre"
                phrase={terme ? t('app.bibliotheque.aucunDocument', { terme }) : t('app.bibliotheque.aucunFiltre')}
                libelleEffacer={terme && !filtresActifs ? t('app.bibliotheque.effacer') : t('app.bibliotheque.effacerFiltres')}
                onEffacer={() => { setSaisie(''); setTerme(''); setType(null); setIdFiliere(null); }}
              />
            ) : (
              <EtatLecture etat="vide" phrase={t(documents ? 'app.bibliotheque.vide' : 'app.bibliotheque.depotsVides')} discret />
            )
          ) : null}
          {!etat.chargement && !etat.erreur ? (
            <>
              <GrilleDocuments documents={cartes} retrait={retrait} onOuvrir={ouvrir} onRetirer={demanderRetrait} t={t} />
              <GrilleDocuments documents={archives} titre={t('app.bibliotheque.archives')} retrait={retrait} onOuvrir={ouvrir} onRetirer={demanderRetrait} t={t} />
            </>
          ) : null}
          {lot.suite && !etat.chargement && !etat.erreur && !etat.suite ? (
            <Appui onPress={() => charger(lot.page + 1, false)} accessibilityRole="button" exterieur="mx-4 mt-4 self-start" className="min-h-12 items-center justify-center rounded-petit px-4">
              <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.suite')}</Text>
            </Appui>
          ) : null}
          {etat.suite ? <EtatLecture etat="echec" phrase={t('app.bibliotheque.suiteEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger(lot.page + 1, false)} /> : null}
        </ScrollView>
      )}
      <PanneauFiltres
        visible={panneau && !liensEcole.ferme}
        fermer={() => setPanneau(false)}
        filieres={filieres}
        type={type}
        idFiliere={idFiliere}
        onType={(valeur) => { if (type !== valeur) filtrer(() => setType(valeur)); }}
        onFiliere={(valeur) => { if (idFiliere !== valeur) filtrer(() => setIdFiliere(valeur)); }}
        onEffacer={() => { if (filtresActifs) filtrer(() => { setType(null); setIdFiliere(null); }); }}
        nombre={lot.total}
      />
    </View>
  );
}
