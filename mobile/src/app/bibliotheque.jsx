// Rôle : Bibliothèque Planner. Liens de l'école, recherche, filtres, liste, mes dépôts. Ni cours, ni stage, ni idées.
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Search from 'lucide-react-native/icons/search';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { chargerFilieres, listerDocumentsBibliotheque, listerLiensEcole, listerMesDepots, retirerDocumentBibliotheque } from '../api/donnees';
import BlocLiens from '../bibliotheque/BlocLiens';
import CarteDocument from '../bibliotheque/CarteDocument';
import { affichageLiens } from '../bibliotheque/liensEcole';
import PanneauFiltres from '../bibliotheque/PanneauFiltres';
import PucesFiltres from '../bibliotheque/PucesFiltres';
import { aArchive, listeEnCache, poidsConnu } from '../bibliotheque/lire';
import { ecrireCache, lireCache } from '../cache';
import { ouvrirAdresse } from '../espaces/ouvrir';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import EtatLecture from '../ui/EtatLecture';
import confirmer from '../ui/confirmer';
import { couleursRoue } from '../ui/rafraichir';
import { jourEtHeure } from '../quand';

const DELAI_MS = 350;
const cleCache = (vue) => (vue === 'depots' ? 'bibliotheque-depots' : 'bibliotheque-documents');

function Puce({ actif, libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: actif }} className={`min-h-12 justify-center rounded-pilule px-4 ${actif ? 'bg-accent' : 'border border-filet'}`}>
      <Text className={`font-demi text-base ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );
}

export default function Bibliotheque() {
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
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
    try {
      const reponse = vue === 'depots'
        ? await listerMesDepots(page)
        : await listerDocumentsBibliotheque({ q: terme, type, idFiliere, page });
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
      if (!remplacer) {
        setEtat((e) => ({ ...e, chargement: false, suite: true, rafraichit: false }));
        return;
      }
      const cache = await lireCache(cleCache(vue));
      const liste = listeEnCache(cache);
      setLot({ liste, page: 1, suite: false, total: liste.length });
      setEtat({ chargement: false, erreur: liste.length === 0, horsLigne: liste.length > 0, heure: cache?.le ?? '', suite: false, rafraichit: false });
    }
  }, [vue, terme, type, idFiliere]);

  useEffect(() => {
    let vivant = true;
    const demande = vue === 'depots' ? listerMesDepots(1) : listerDocumentsBibliotheque({ q: terme, type, idFiliere, page: 1 });
    demande.then(
      (reponse) => {
        if (!vivant) return;
        const data = reponse?.data ?? [];
        const total = Number(reponse?.pagination?.total);
        const suivant = { liste: data, page: 1, suite: Boolean(reponse?.pagination?.hasNext), total: Number.isFinite(total) ? total : data.length };
        setLot(suivant);
        ecrireCache(cleCache(vue), { liste: data, total: suivant.total });
        setEtat({ chargement: false, erreur: false, horsLigne: false, heure: '', suite: false, rafraichit: false });
      },
      async () => {
        if (!vivant) return;
        const cache = await lireCache(cleCache(vue));
        if (!vivant) return;
        const liste = listeEnCache(cache);
        setLot({ liste, page: 1, suite: false, total: liste.length });
        setEtat({ chargement: false, erreur: liste.length === 0, horsLigne: liste.length > 0, heure: cache?.le ?? '', suite: false, rafraichit: false });
      }
    );
    return () => { vivant = false; };
  }, [vue, terme, type, idFiliere]);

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
      setLot((actuel) => ({ ...actuel, liste: actuel.liste.filter((item) => item.uid !== document.uid) }));
      setRetrait({ enCours: null, echec: null });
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

  if (liensEcole.ferme) {
    return (
      <Ecran titre={t('app.onglets.bibliotheque')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
        <EtatLecture etat="echec" phrase={t('app.bibliotheque.indisponible')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={lireLiens} />
      </Ecran>
    );
  }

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

  const archives = vue === 'documents' && aArchive(lot.liste) ? lot.liste.filter((document) => document.type === 'archive') : [];
  const cartes = vue === 'documents' ? lot.liste.filter((document) => document.type !== 'archive') : lot.liste;

  return (
    <Ecran titre={t('app.onglets.bibliotheque')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={() => { setEtat((e) => ({ ...e, rafraichit: true })); charger(1, true); lireLiens(); }} {...couleursRoue(couleurs)} />}
      >
        <BlocLiens liens={liensEcole.liens} titre={t('app.bibliotheque.liensEcole')} onOuvrir={(adresse) => ouvrirAdresse(adresse, couleurs)} />
        <View className="mx-4 mt-3 flex-row gap-2" accessibilityRole="tablist">
          <Puce actif={vue === 'documents'} libelle={t('app.bibliotheque.documents')} onPress={() => { setEtat((e) => ({ ...e, chargement: true, erreur: false })); setVue('documents'); }} />
          <Puce actif={vue === 'depots'} libelle={t('app.bibliotheque.mesDepots')} onPress={() => { setEtat((e) => ({ ...e, chargement: true, erreur: false })); setVue('depots'); }} />
        </View>
        {vue === 'documents' ? (
          <>
            <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande bg-cellule px-3">
              <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
              <TextInput
                value={saisie}
                onChangeText={setSaisie}
                placeholder={t('app.bibliotheque.rechercher')}
                placeholderTextColor={couleurs.lettreAttenuee}
                className="min-h-12 flex-1 font-texte text-base text-lettre"
                returnKeyType="search"
                autoCorrect={false}
                accessibilityLabel={t('app.bibliotheque.rechercher')}
              />
              {saisie ? (
                <Appui onPress={() => { setSaisie(''); setTerme(''); }} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacer')} className="h-12 w-12 items-center justify-center">
                  <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
                </Appui>
              ) : null}
            </View>
            <Appui onPress={() => setPanneau(true)} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.filtres')} exterieur="mx-4 mb-1 mt-3 self-start" className="min-h-12 flex-row items-center gap-2 rounded-pilule border border-filet px-4">
              <Icone de={SlidersHorizontal} taille={18} couleur={couleurs.lettre} />
              <Text className="font-demi text-base text-lettre">{t('app.bibliotheque.filtres')}</Text>
            </Appui>
            <PucesFiltres filtres={choisis} />
          </>
        ) : null}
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
          terme || filtresActifs ? (
            <EtatLecture
              etat="filtre"
              phrase={terme ? t('app.bibliotheque.aucunDocument', { terme }) : t('app.bibliotheque.aucunFiltre')}
              libelleEffacer={terme && !filtresActifs ? t('app.bibliotheque.effacer') : t('app.bibliotheque.effacerFiltres')}
              onEffacer={() => { setSaisie(''); setTerme(''); setType(null); setIdFiliere(null); }}
            />
          ) : (
            <EtatLecture etat="vide" phrase={t('app.bibliotheque.vide')} discret />
          )
        ) : null}
        {cartes.map((document) => (
          <CarteDocument key={document.uid} document={document} t={t} retrait={retrait.enCours === document.uid} echec={retrait.echec === document.uid} onOuvrir={() => ouvrir(document)} onRetirer={() => demanderRetrait(document)} />
        ))}
        {archives.length ? <Text className="px-4 pb-2 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{t('app.bibliotheque.archives')}</Text> : null}
        {archives.map((document) => (
          <CarteDocument key={document.uid} document={document} t={t} retrait={retrait.enCours === document.uid} echec={retrait.echec === document.uid} onOuvrir={() => ouvrir(document)} onRetirer={() => demanderRetrait(document)} />
        ))}
        {lot.suite ? (
          <Appui onPress={() => charger(lot.page + 1, false)} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.suite')}</Text>
          </Appui>
        ) : null}
        {etat.suite ? <EtatLecture etat="echec" phrase={t('app.bibliotheque.suiteEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger(lot.page + 1, false)} /> : null}
      </ScrollView>
      <PanneauFiltres
        visible={panneau}
        fermer={() => setPanneau(false)}
        filieres={filieres}
        type={type}
        idFiliere={idFiliere}
        onType={(valeur) => filtrer(() => setType(valeur))}
        onFiliere={(valeur) => filtrer(() => setIdFiliere(valeur))}
        onEffacer={() => filtrer(() => { setType(null); setIdFiliere(null); })}
        nombre={lot.total}
      />
    </Ecran>
  );
}
