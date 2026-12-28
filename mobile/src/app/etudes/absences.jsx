// Rôle : absences de l'étudiant, lues sur le serveur, et dépôt d'un justificatif.
import { useCallback, useRef, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { ErreurApi } from '../../api/client';
import Ecran, { Message } from '../../board/Ecran';
import { mettreEnForme } from '../../etudes/absences';
import { dateCourte } from '../../etudes/format';
import Diagrammes from '../../etudes/Diagrammes';
import { diagrammesDepuisResume } from '../../etudes/diagrammesAbsences';
import FiltreAnneeSemestre from '../../etudes/FiltreAnneeSemestre';
import ListeMois from '../../etudes/ListeMois';
import SyntheseAbsences from '../../etudes/SyntheseAbsences';
import { phrasesEcran, peutReessayer } from '../../etudes/justificatifsC';
import { bornesAbsence, suivreChoix } from '../../etudes/periodesFiltre';
import { estHorsLigne } from '../../etudes/resultatsApi';
import { remplir, textesEtudes } from '../../etudes/textes';
import { mesAbsences, mesDepots, retirerDepot } from '../../justificatifs/api';
import {
  SEANCES_MAX, basculer as basculerSelection, cleErreur, cochable, fonctionFermee,
} from '../../justificatifs/regles';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EnvoiReussi from '../../ui/EnvoiReussi';
import Groupe from '../../ui/Groupe';
import PastilleStatut from '../../ui/PastilleStatut';
import { useMessageLaisse } from '../../ui/messageLaisse';
import { couleursRoue } from '../../ui/rafraichir';
import { SqueletteListe } from '../../ui/Squelette';
import { revenirVersApplications } from '../../navigation/applications';

const DEPART = { chargement: true, erreur: false, horsLigne: false, eteinte: false, rafraichit: false };

export default function EcranAbsences() {
  const router = useRouter();
  const recu = useMessageLaisse('absences');
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const empile = width < 360 || (fontScale || 1) >= 2;
  const margeBas = useSafeAreaInsets().bottom;
  const tx = phrasesEcran(t, i18n.language);
  const etudes = textesEtudes(i18n.language);
  const filtreTx = etudes.filtre;
  const absTx = etudes.absences;
  const eteinteRef = useRef(false);
  const deja = useRef(false);
  const bornesRef = useRef(null);
  const serie = useRef(suivreChoix());
  const [resume, setResume] = useState(null);
  const [bornes, setBornes] = useState(null);
  const [depots, setDepots] = useState([]);
  const [selection, setSelection] = useState([]);
  const [etat, setEtat] = useState(DEPART);
  const [retrait, setRetrait] = useState(null);
  const [message, setMessage] = useState('');
  const [essai, setEssai] = useState(0);

  const charger = useCallback(async (silencieux) => {
    const ticket = serie.current.nouveau();
    const demande = bornesRef.current;
    if (eteinteRef.current) return;
    setEtat((courant) => ({
      ...courant,
      chargement: !deja.current && !silencieux,
      rafraichit: Boolean(silencieux),
      erreur: false,
      horsLigne: false,
    }));
    try {
      const [liste, mes] = await Promise.all([
        mesAbsences(demande ? { du: demande.du, au: demande.au } : undefined),
        mesDepots(),
      ]);
      if (!serie.current.garde(ticket)) return;
      const forme = mettreEnForme(liste);
      deja.current = true;
      setResume(forme);
      setDepots(mes);
      setSelection((ids) => ids.filter((id) => forme.absences.some((absence) => absence.id === id && absence.peut_deposer)));
      setEtat({ chargement: false, erreur: false, horsLigne: false, eteinte: false, rafraichit: false });
    } catch (erreur) {
      if (!serie.current.garde(ticket)) return;
      if (fonctionFermee(erreur)) {
        eteinteRef.current = true;
        setResume(null);
        setDepots([]);
        setEtat({ chargement: false, erreur: false, horsLigne: false, eteinte: true, rafraichit: false });
        return;
      }
      const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
      setEtat({ chargement: false, erreur: !horsLigne, horsLigne, eteinte: false, rafraichit: false });
    }
  }, []);

  const auChoix = (choix, annee) => {
    const suivantes = bornesAbsence(annee, choix.idPeriode);
    const avant = bornesRef.current;
    const change = avant?.du !== suivantes?.du || avant?.au !== suivantes?.au;
    bornesRef.current = suivantes;
    setBornes(suivantes);
    if (change) {
      setResume(null);
      deja.current = false;
    }
    charger(change ? false : deja.current);
  };

  const sansFiltre = (erreur) => {
    const avait = bornesRef.current;
    bornesRef.current = null;
    setBornes(null);
    if (avait) {
      setResume(null);
      deja.current = false;
    }
    if (estHorsLigne(erreur) && !deja.current) return;
    charger(deja.current);
  };

  useFocusEffect(useCallback(() => { charger(deja.current); }, [charger]));

  const basculer = (absence) => {
    if (!cochable(absence)) return;
    if (!selection.includes(absence.id) && selection.length >= SEANCES_MAX) {
      setMessage(tx.plafond);
      return;
    }
    setMessage('');
    setSelection((ids) => basculerSelection(ids, absence.id));
  };

  const executerRetrait = async (id) => {
    setRetrait(id);
    setMessage('');
    try {
      await retirerDepot(id);
      await charger(true);
    } catch (erreur) {
      setMessage(t(`app.justificatifs.erreurs.${cleErreur(erreur)}`));
    } finally {
      setRetrait(null);
    }
  };

  const demanderRetrait = (depot) => {
    Alert.alert(tx.retirer, tx.retirerConfirme, [
      { text: tx.garder, style: 'cancel' },
      { text: tx.retirer, onPress: () => { executerRetrait(depot.id); } },
    ]);
  };

  const surTirer = () => {
    if (!peutReessayer(eteinteRef.current)) return;
    if (bornesRef.current) charger(true);
    else setEssai((n) => n + 1);
  };

  const vide = Boolean(resume && resume.totalAbsences === 0 && !etat.chargement && !etat.erreur && !etat.eteinte);
  const peutJoindre = !etat.eteinte && selection.length > 0 && selection.length <= SEANCES_MAX;

  return (
    <Ecran
      titre={tx.titre}
      espaces={false}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}
    >
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: peutJoindre ? 24 : margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
        refreshControl={(
          <RefreshControl refreshing={etat.rafraichit} onRefresh={surTirer} {...couleursRoue(couleurs)} />
        )}
      >
        {etat.eteinte ? <Message>{tx.eteinte}</Message> : (
          <>
            <FiltreAnneeSemestre
              key={essai}
              tx={{ ...filtreTx, semestreEnCours: t('app.absences.semestreEnCours') }}
              semestreEnCours
              onChoix={auChoix}
              onIndisponible={sansFiltre}
            />
            {bornes?.tronquee ? <Message>{remplir(filtreTx.periodeLongue, { date: dateCourte(bornes.au, i18n.language) })}</Message> : null}
            <EnvoiReussi classe="p-4">{recu}</EnvoiReussi>
            {etat.horsLigne && !resume ? <Message>{tx.listeHorsLigne}</Message> : null}
            {etat.chargement && !resume ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
            {etat.erreur && !resume && peutReessayer(etat.eteinte) ? (
              <View className="gap-3">
                <Message>{tx.echec}</Message>
                <Appui onPress={() => charger(false)} haptique accessibilityRole="button" accessibilityLabel={tx.reessayer} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
                  <Text className="font-demi text-base text-sur-accent">{tx.reessayer}</Text>
                </Appui>
              </View>
            ) : null}
            {message ? <Message>{message}</Message> : null}
            {resume ? (
              <>
                {vide ? <Message>{bornes ? absTx.videPeriode : tx.vide}</Message> : null}
                {resume.absences.length ? <SyntheseAbsences absences={resume.absences} tx={absTx} langue={i18n.language} /> : null}
                <Diagrammes figures={diagrammesDepuisResume(resume)} tx={absTx} langue={i18n.language} couleurs={couleurs} empile={empile} />
                {resume.absences.some(cochable) ? (
                  <Text className="font-texte text-base text-lettre">{absTx.intro}</Text>
                ) : null}
                <ListeMois
                  absences={resume.absences}
                  langue={i18n.language}
                  tx={tx}
                  moisInconnu={absTx.moisInconnu}
                  selection={selection}
                  onPress={basculer}
                />
                <Text className="font-demi text-base text-lettre">{tx.mesDepots}</Text>
                {depots.length === 0 ? <Message>{tx.aucunDepot}</Message> : (
                  <Groupe classe="">
                    {depots.map((depot) => {
                      const motif = depot.motif_refus ? String(depot.motif_refus) : '';
                      const date = dateCourte(depot.depose_le, i18n.language);
                      const nombre = t('app.justificatifs.absencesCouvertes', { count: depot.seances.length });
                      const resumeDepot = [date && t('app.justificatifs.depose', { date }), nombre].filter(Boolean).join(', ');
                      return (
                        <View key={depot.id} className="gap-2 px-4 py-3">
                          <Text className="font-texte text-base text-lettre">{resumeDepot}</Text>
                          <PastilleStatut>{depot.statut === 'en_attente' ? tx.enAttente : tx.traite}</PastilleStatut>
                          {motif ? <Text className="font-texte text-sm text-lettre">{motif}</Text> : null}
                          {depot.statut === 'en_attente' ? (
                            <Appui
                              onPress={() => demanderRetrait(depot)}
                              disabled={retrait === depot.id}
                              accessibilityRole="button"
                              accessibilityLabel={tx.retirer}
                              exterieur="self-start"
                              className="min-h-[44px] justify-center rounded-petit border border-bord px-4"
                            >
                              <Text className="font-demi text-base text-lettre">{tx.retirer}</Text>
                            </Appui>
                          ) : null}
                        </View>
                      );
                    })}
                  </Groupe>
                )}
              </>
            ) : null}
          </>
        )}
      </ScrollView>
      {peutJoindre ? (
        <View className="gap-2 border-t border-lettre/20 bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
          <Text accessibilityLiveRegion="polite" className="font-texte text-base text-lettre">
            {t('app.justificatifs.choisies', { count: selection.length })}
          </Text>
          <Appui
            onPress={() => router.push({ pathname: '/etudes/deposer', params: { seances: selection.join(',') } })}
            haptique
            accessibilityRole="button"
            accessibilityLabel={tx.joindre}
            className="min-h-[44px] items-center justify-center rounded-petit bg-accent px-4"
          >
            <Text className="font-demi text-base text-sur-accent">{tx.joindre}</Text>
          </Appui>
        </View>
      ) : null}
    </Ecran>
  );
}
