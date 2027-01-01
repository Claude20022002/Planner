// Rôle : fiche d'un devoir donné par l'enseignant (MOB-16, lots 5a et 5b), derrière DEVOIRS_FICHIER_ACTIFS : titre, échéance, règle de retard et « Donner plus de temps » (COU-02), consigne, nature du travail (COU-19), points à vérifier (COU-17), énoncé (ouvrir, joindre avec progression), puis les copies et leur note.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Redirect, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import Ecran from '../../../board/Ecran';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import ErreurAction from '../../../ui/ErreurAction';
import EnvoiReussi from '../../../ui/EnvoiReussi';
import ProgressionEnvoi from '../../../ui/ProgressionEnvoi';
import Appui from '../../../ui/Appui';
import { formaterPoids } from '../../../apercu/signatures';
import { chargerDevoir, devoirsFermes } from '../../../enseignant/devoirs/api';
import { NaturePubliee } from '../../../enseignant/devoirs/ChoixNature';
import Copies from '../../../enseignant/devoirs/Copies';
import { echeanceEcrite } from '../../../enseignant/devoirs/PartieDevoirs';
import { PlusDeTempsClasse } from '../../../enseignant/devoirs/PlusDeTemps';
import PointsPublies from '../../../enseignant/devoirs/PointsPublies';
import { direRegle } from '../../../enseignant/devoirs/regle';
import useEnvoiEnonce from '../../../enseignant/devoirs/useEnvoiEnonce';

function FicheDevoir() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [fiche, setFiche] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [message, setMessage] = useState('');
  const [refus, setRefus] = useState('');
  const [joint, setJoint] = useState(''); // énoncé arrivé ; `message` : temps en plus donné
  const [temps, setTemps] = useState(false);
  const { choisir, envoyer, pourcent, arreter } = useEnvoiEnonce();
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    try {
      const lue = await chargerDevoir(id);
      if (ici !== numero.current) return;
      setFiche(lue);
      setLecture(lue.devoir ? null : 'introuvable');
    } catch (erreur) {
      if (ici !== numero.current) return;
      setLecture(devoirsFermes(erreur) ? 'ferme' : classerLecture(erreur));
      // Sinon la coche reviendrait, annoncée une seconde fois, à la relecture
      setMessage('');
      setJoint('');
    }
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const joindre = async () => {
    setRefus('');
    setMessage('');
    setJoint('');
    const fichier = await choisir();
    if (!fichier) return;
    try {
      await envoyer(id, fichier);
      setJoint(t('app.devoirsEnseignant.enonceJoint'));
      charger();
    } catch (erreur) {
      if (erreur?.name !== 'AbortError') setRefus(t('app.devoirsEnseignant.enonceEchec'));
    }
  };

  const tempsDonne = () => {
    setTemps(false);
    setJoint('');
    setMessage(t('app.devoirsEnseignant.tempsDonne'));
    charger();
  };

  const change = (cle) => () => {
    setJoint('');
    setMessage(t(`app.devoirsEnseignant.${cle}`));
    charger();
  };

  const ouvrirEnonce = () => router.push({
    pathname: '/apercu',
    params: { source: 'devoir-enonce', id: String(id), titre: fiche.enonce.nom, nom: fiche.enonce.nom, mime: fiche.enonce.type_mime ?? '', taille: String(fiche.enonce.taille ?? '') },
  });

  const devoir = fiche?.devoir;
  const poids = formaterPoids(fiche?.enonce?.taille);
  return (
    <Ecran titre={devoir?.titre || t('app.devoirsEnseignant.partie')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" /> : null}
      {lecture === 'ferme' ? <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.ferme')} /> : null}
      {lecture === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.devoirsEnseignant.introuvable')} /> : null}
      {lecture && !['chargement', 'ferme', 'introuvable'].includes(lecture) ? (
        <EtatLecture etat={lecture} phrase={t('app.devoirsEnseignant.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />
      ) : null}
      {!lecture && devoir ? (
        <ScrollView contentContainerStyle={{ gap: 12, padding: 16, paddingBottom: 32 }}>
          <Text className="font-texte text-base text-lettre">{t('app.devoirsEnseignant.aRendre', { date: echeanceEcrite(devoir.date_limite, i18n.language) })}</Text>
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{direRegle(devoir, t, i18n.language)}</Text>
          {temps ? <PlusDeTempsClasse devoir={devoir} onFait={tempsDonne} onAnnuler={() => setTemps(false)} /> : (
            <Appui onPress={() => { setMessage(''); setTemps(true); }} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.donnerTemps')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.donnerTemps')}</Text>
            </Appui>
          )}
          {devoir.consignes ? <Text className="font-texte text-base leading-6 text-lettre">{devoir.consignes}</Text> : null}
          <NaturePubliee devoir={devoir} onOuvrir={() => setMessage('')} onFait={change('formatsOuverts')} />
          <PointsPublies devoir={devoir} onOuvrir={() => setMessage('')} onFait={change('pointsEnregistres')} />
          <View className="gap-1">
            <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.devoirsEnseignant.enonce')}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">
              {fiche.enonce ? `${fiche.enonce.nom}${poids ? ` (${poids})` : ''}` : t('app.devoirsEnseignant.sansEnonce')}
            </Text>
          </View>
          <EnvoiReussi>{message}</EnvoiReussi>
          {refus ? <ErreurAction>{refus}</ErreurAction> : null}
          <ProgressionEnvoi pourcent={pourcent} onArreter={arreter} recu={joint} />
          {fiche.enonce && pourcent === null ? (
            <Appui onPress={ouvrirEnonce} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.ouvrirEnonce')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.ouvrirEnonce')}</Text>
            </Appui>
          ) : null}
          {pourcent === null ? (
            <Appui onPress={joindre} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.joindreEnonce')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.joindreEnonce')}</Text>
            </Appui>
          ) : null}
          <Copies idDevoir={devoir.id} dateLimite={devoir.date_limite} copies={fiche.copies} onChange={charger} />
        </ScrollView>
      ) : null}
    </Ecran>
  );
}

export default function EcranDevoirEnseignant() {
  if (!DEVOIRS_FICHIER_ACTIFS) return <Redirect href="/" />;
  return <FicheDevoir />;
}
