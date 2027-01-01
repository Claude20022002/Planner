// Rôle : devoir rendu en fichier. L'énoncé et la copie s'ouvrent dans l'aperçu. La signature est lue avant l'envoi. L'étudiant lit s'il a rendu, quand, s'il est en retard, et ce que permet la règle du devoir (COU-02). Il coche les points à vérifier avant d'envoyer (COU-17) et lit les formats attendus (COU-19). Une copie écrite à la main part en photo.
import { useCallback, useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../board/Ecran';
import { planner } from '../api/client';
import { formaterPoids } from '../apercu/signatures';
import Appui from '../ui/Appui';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import BoutonEntete from '../ui/BoutonEntete';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import Passage from '../ui/Passage';
import ProgressionEnvoi from '../ui/ProgressionEnvoi';
import { SqueletteListe } from '../ui/Squelette';
import { natureLue, typesDeNature } from '../../../shared/devoirs/natures.js';
import { pointsLus } from '../../../shared/devoirs/pointsAVerifier.js';
import ChoisirCopie, { RelirePhoto } from './ChoisirCopie';
import PointsAVerifier from './PointsAVerifier';
import { direRemise, estTraite } from './remise';
import useChoixCopie from './useChoixCopie';
import useEnvoiCopie from './useEnvoiCopie';

const ouvrirApercu = (router, id, source, fichier) => router.push({
  pathname: '/apercu',
  params: { source, id: String(id), titre: fichier.nom, nom: fichier.nom, mime: fichier.type_mime ?? '', taille: String(fichier.taille ?? '') },
});

const REFUS_CHOIX = { appareil: 'app.remise.appareilRefuse', lourde: 'app.remise.photoLourde', photo: 'app.remise.photoErreur' };
const REFUS_ENVOI = { arrete: 'app.devoirs.envoiArrete', ferme: 'app.remise.refusFerme' };

export default function DevoirFichier() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [detail, setDetail] = useState(null);
  const [erreur, setErreur] = useState('');
  const [lecture, setLecture] = useState(null); // le devoir n'a pas pu être lu
  const [attente, setAttente] = useState(null); // copie choisie, pas encore arrivée : un échec la garde
  const [recu, setRecu] = useState(''); // seulement après la réponse du serveur
  const [coches, setCoches] = useState([]); // points cochés, jamais enregistrés
  const [ouvert, setOuvert] = useState(false); // les trois façons de rendre sa copie
  const [photo, setPhoto] = useState(null); // photo à relire avant l'envoi
  const [sens, setSens] = useState(null); // d'une étape à l'autre : 'avant' ou 'retour' ; rien à l'ouverture
  const nature = natureLue(detail?.devoir?.nature);
  const enPhoto = typesDeNature(nature).includes('image/jpeg');
  const formats = nature ? t(`app.remise.formats.${nature}`) : '';
  const mauvaisFormat = nature ? t('app.remise.mauvaisFormat', { formats }) : t('app.devoirs.signature');
  const copie = useEnvoiCopie();
  const choix = useChoixCopie();

  const lire = useCallback(() => planner(`/devoirs/${encodeURIComponent(id)}/fichier`), [id]);
  const charger = useCallback(() => {
    lire().then(
      (d) => { setDetail(d); setErreur(''); },
      (e) => setLecture(classerLecture(e))
    );
  }, [lire]);
  const reessayer = () => {
    setLecture(null);
    charger();
  };
  /** Relecture discrète : le message de l'envoi reste à l'écran */
  const relire = () => lire().then(setDetail, () => {});

  useEffect(() => {
    if (/^\d{1,10}$/.test(String(id ?? ''))) charger();
  }, [id, charger]);

  const partir = async (choisi) => {
    setErreur('');
    setRecu('');
    setSens('retour');
    setPhoto(null);
    setAttente(choisi);
    const fait = await copie.envoyer(id, choisi);
    if (fait.ok) {
      setAttente(null);
      setRecu(t('app.remise.arrivee'));
      setCoches([]); // une autre copie se vérifie à son tour
    }
    else if (fait.raison === 'signature') {
      setAttente(null);
      setErreur(mauvaisFormat);
      return;
    } else setErreur(t(REFUS_ENVOI[fait.raison] ?? 'app.devoirs.envoiErreur'));
    if (fait.raison === 'ferme') setAttente(null);
    // Après un arrêt ou un refus aussi : la copie a pu arriver juste avant, ou être déjà traitée ; l'écran montre ce que le serveur a
    relire();
  };

  const rendre = () => {
    setErreur('');
    setRecu(''); // jamais la coche d'avant à côté d'une erreur
    choix.oublierRefus();
    // Un rapport ou une présentation ne se rend pas en photo : il reste une seule façon, qui s'ouvre tout de suite
    if (!enPhoto) return choisir('fichier');
    setSens('avant');
    return setOuvert(true);
  };

  const choisir = async (source) => {
    setErreur('');
    const choisi = await choix.choisir(source, nature);
    if (!choisi) return;
    setOuvert(false);
    if (source === 'fichier') {
      await partir(choisi);
      return;
    }
    copie.garder(choisi.uri);
    setAttente(null); // la photo prend la place d'une copie qui n'était pas partie
    setPhoto({ ...choisi, source });
  };

  const renoncer = () => {
    choix.oublierRefus();
    setSens('retour');
    setOuvert(false);
    if (!photo) return;
    copie.garder(null);
    setPhoto(null);
  };

  const d = detail?.devoir;
  const note = detail?.rendu?.note;
  const traite = estTraite(detail?.rendu);
  const remise = direRemise(detail ?? {}, t, i18n.language);
  // Un envoi déjà parti garde sa progression, même si l'heure de fermeture passe pendant ce temps
  const depot = !remise.ferme || copie.envoi || Boolean(attente ?? photo);
  const points = pointsLus(d?.points_a_verifier);
  const restants = points.filter((p) => !coches.includes(p)).length;
  const raison = restants ? t('app.remise.pointsRestants', { count: restants }) : '';
  const direRefus = () => (choix.refus === 'signature' ? mauvaisFormat : t(REFUS_CHOIX[choix.refus] ?? 'app.devoirs.lectureErreur'));
  const refus = choix.refus ? direRefus() : '';
  const boutons = depot && !ouvert && !photo; // sinon, l'étape en cours a les siens
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.devoirs.titre')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {!d ? <EtatLecture etat={lecture} phrase={t('app.devoirs.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
        {!detail && !lecture ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
        {d ? (
          <View className="gap-3 px-4 pt-4">
            <Text className="font-gras text-2xl text-lettre" accessibilityRole="header">{d.titre}</Text>
            {remise.phrase ? <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{remise.phrase}</Text> : null}
            {d.consignes ? <Text className="font-texte text-base leading-6 text-lettre">{d.consignes}</Text> : null}
            {traite ? <Text className="font-demi text-base text-lettre">{note != null ? t('app.devoirs.note', { note }) : t('app.remise.valideSansNote')}</Text> : null}
            {detail.rendu?.commentaire ? (
              <View className="gap-1">
                <Text className="font-texte text-sm text-lettre-attenuee">{t('app.remise.commentaire')}</Text>
                <Text className="font-texte text-base leading-6 text-lettre">{detail.rendu.commentaire}</Text>
              </View>
            ) : null}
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
            {!traite ? (
              <View className="mt-2 gap-3">
                {remise.aide ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{remise.aide}</Text> : null}
                {depot && nature ? <Text className="font-demi text-base text-lettre">{t('app.remise.aRendreEn', { formats })}</Text> : null}
                {depot ? <PointsAVerifier points={points} coches={coches} fige={copie.envoi || ouvert} onChanger={setCoches} /> : null}
                <ErreurAnnoncee>{erreur || refus}</ErreurAnnoncee>
                {choix.refus === 'appareil' ? (
                  <Appui onPress={() => Linking.openSettings().catch(() => {})} accessibilityRole="button" className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
                    <Text className="font-demi text-base text-lettre">{t('app.appel.reglages')}</Text>
                  </Appui>
                ) : null}
                {depot && ouvert ? <Passage key="choix" sens={sens}><ChoisirCopie occupe={choix.occupe} onChoisir={choisir} onAnnuler={renoncer} /></Passage> : null}
                {depot && photo && !ouvert ? <Passage key="photo" sens={sens}><RelirePhoto photo={photo} occupe={choix.occupe} raison={raison} onEnvoyer={() => partir(photo)} onReprendre={() => choisir(photo.source)} onAnnuler={renoncer} /></Passage> : null}
                {boutons && attente && !copie.envoi ? <BoutonEnvoi titre={t('app.devoirs.renvoyer', { nom: attente.nom })} onPress={() => partir(attente)} envoi={choix.occupe} raison={raison} /> : null}
                {boutons && attente && !copie.envoi && !raison ? (
                  <Appui onPress={rendre} disabled={choix.occupe} accessibilityRole="button" className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
                    <Text className="font-demi text-base text-lettre">{t('app.devoirs.autreFichier')}</Text>
                  </Appui>
                ) : null}
                {boutons && (!attente || copie.envoi) ? <Passage key="rendre" sens={sens}><BoutonEnvoi titre={t(detail.copie ? 'app.remise.remplacer' : 'app.devoirs.rendre')} onPress={rendre} envoi={copie.envoi || choix.occupe} raison={raison} /></Passage> : null}
                <ProgressionEnvoi pourcent={copie.pourcent} onArreter={copie.arretable ? copie.arreter : undefined} recu={recu} />
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
