// Rôle : un stage de l'étudiant (STA-05, lot D1) : Déclaration seule jusqu'à la signature, puis Suivi, Dépôts et Échanges, selon ce que le serveur ouvre.
import { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { chargerConvention, chargerSuiviStage } from '../../../api/donnees';
import Ecran, { Message } from '../../../board/Ecran';
import Parties from '../../../cours/Parties';
import { effacerCopiesStage } from '../../../enseignant/stages/fichiers';
import DeclarationStage from '../../../stage/DeclarationStage';
import DepotsStage from '../../../stage/DepotsStage';
import FilStage from '../../../stage/FilStage';
import SuiviStage from '../../../stage/SuiviStage';
import { cleEchecConvention } from '../../../stage/convention';
import { lireMonStage } from '../../../stage/monStage';
import BoutonEntete from '../../../ui/BoutonEntete';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import { Squelette } from '../../../ui/Squelette';

/** Une partie quittée reste montée : un envoi continue, un message commencé n'est pas perdu. */
const place = (visible) => ({ flex: 1, display: visible ? 'flex' : 'none' });

export default function MonStage() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { id } = useLocalSearchParams();
  const [convention, setConvention] = useState(undefined);
  const [cle, setCle] = useState(null);
  const [vue, setVue] = useState(null);
  const [lectureVue, setLectureVue] = useState('chargement');
  const [suivi, setSuivi] = useState(null);
  const [lectureSuivi, setLectureSuivi] = useState('chargement');
  const [choisie, setChoisie] = useState('declaration');
  const [ouvertes, setOuvertes] = useState(['declaration']);
  const numero = useRef(0);
  const depots = useRef(0); // une lecture partie avant un dépôt ne remplace pas la fiche relue après lui

  const lireVue = useCallback(async (encore) => {
    const avant = depots.current;
    try {
      const lue = await lireMonStage(id);
      if (!encore() || avant !== depots.current) return;
      setVue(lue);
      setLectureVue(null);
      if (!lue.conserves) effacerCopiesStage(id);
    } catch (e) {
      if (encore()) setLectureVue(classerLecture(e));
    }
  }, [id]);
  const lireSuivi = useCallback(async (encore) => {
    try {
      const lu = await chargerSuiviStage(id);
      if (!encore()) return;
      setSuivi({ taux: lu.taux, jalons: lu.jalons, presences: lu.presences });
      setLectureSuivi(null);
    } catch (e) {
      if (encore()) setLectureSuivi(classerLecture(e));
    }
  }, [id]);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    const encore = () => ici === numero.current;
    setCle(null);
    try {
      const lue = await chargerConvention(id);
      if (!encore()) return;
      setConvention(lue);
      if (lue?.statut === 'signee') await Promise.all([lireVue(encore), lireSuivi(encore)]);
    } catch (erreur) {
      if (!encore()) return;
      const perdue = classerLecture(erreur) === 'introuvable';
      if (perdue) effacerCopiesStage(id);
      // Une coupure au retour de l'aperçu ne vide pas l'écran : un fichier choisi y attend peut-être
      setConvention((c) => (perdue ? null : c ?? null));
      setCle(cleEchecConvention(erreur));
    }
  }, [id, lireVue, lireSuivi]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const apresDepot = (relue, depose) => {
    if (depose || relue) depots.current += 1;
    if (relue) setVue(relue);
    else if (depose) charger();
  };
  const choisir = (partie) => {
    setChoisie(partie);
    setOuvertes((o) => (o.includes(partie) ? o : [...o, partie]));
  };

  const signee = convention?.statut === 'signee';
  const cles = ['declaration', ...(signee ? ['suivi', 'depots'] : []), ...(signee && vue?.peut.echanger ? ['echanges'] : [])];
  // Une seule façon d'écrire au référent : Échanges s'il est ouvert, sinon l'e-mail. Rien pendant la lecture : le bouton paraîtrait puis partirait
  const parCourriel = !signee || (lectureVue !== 'chargement' && !vue?.peut.ecrire);
  const active = cles.includes(choisie) ? choisie : 'declaration';
  const montee = (partie) => cles.includes(partie) && ouvertes.includes(partie);
  const etat = (lecture, phrase) => (
    <EtatLecture etat={lecture} phrase={t(`app.monStage.${lecture === 'horsLigne' ? 'horsLigne' : phrase}`)} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} compact />
  );
  const page = (partie, contenu) => (montee(partie) ? (
    <View key={partie} style={place(active === partie)}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: margeBas + 24 }}>{contenu}</ScrollView>
    </View>
  ) : null);

  return (
    <Ecran titre={convention?.entreprise || t('app.convention.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {convention === undefined ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : null}
      {convention === null ? <Message>{t(`app.convention.${cle || 'erreur'}`)}</Message> : null}
      {convention && cle ? <ErreurAnnoncee classe="px-4 pb-2">{t(`app.convention.${cle}`)}</ErreurAnnoncee> : null}
      {cles.length > 1 ? <Parties parties={cles.map((c) => ({ cle: c, libelle: t(`app.monStage.partie.${c}`) }))} active={active} onChoisir={choisir} libelle={t('app.monStage.parties')} /> : null}
      {convention ? page('declaration', <DeclarationStage id={id} convention={convention} ecrireReferent={parCourriel} onConvention={setConvention} onSupprimee={() => router.back()} />) : null}
      {page('suivi', suivi ? <SuiviStage suivi={suivi} /> : etat(lectureSuivi, 'suiviEchec'))}
      {page('depots', vue ? <DepotsStage idStage={id} vue={vue} onVue={apresDepot} /> : etat(lectureVue, 'echec'))}
      {montee('echanges') ? (
        // Enfant direct de l'écran : la hauteur du clavier se mesure depuis le haut du parent
        <KeyboardAvoidingView style={place(active === 'echanges')} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <FilStage id={id} lecteur="etudiant" visible={active === 'echanges'} />
        </KeyboardAvoidingView>
      ) : null}
    </Ecran>
  );
}
