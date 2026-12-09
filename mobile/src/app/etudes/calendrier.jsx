// Rôle : calendrier de l'année — vacances, fériés, périodes d'examens et semestres.
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { localeEcran } from '../../../../shared/dates.js';
import { ErreurApi } from '../../api/client';
import { ecrireCache, lireCache } from '../../cache';
import Ecran, { Message } from '../../board/Ecran';
import { chargerCalendrierAnnee } from '../../etudes/calendrierAnnee';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';

const CLE = 'etudes.calendrier';

const heureCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });
};

const plage = (debut, fin, langue) => {
  const fmt = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
    day: 'numeric',
    month: 'short',
  });
  if (!debut) return '';
  if (!fin || fin === debut) return fmt(debut);
  return `${fmt(debut)} – ${fmt(fin)}`;
};

function Section({ titre, lignes, langue }) {
  if (!lignes?.length) return null;
  return (
    <View className="gap-2">
      <Text className="text-lettre font-demi text-base">{titre}</Text>
      {lignes.map((e) => (
        <View key={e.id || `${e.code}-${e.date_debut}`} className="bg-cellule rounded-petit px-4 py-3">
          <Text className="text-lettre font-demi text-base">{e.titre || e.libelle || e.code}</Text>
          <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">
            {plage(e.date_debut, e.date_fin, langue)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function EcranCalendrier() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).calendrier;
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState({ chargement: true, erreur: false, horsLigne: false, rafraichit: false });
  const cache = useRef(null);

  const charger = useCallback(async ({ silencieux = false } = {}) => {
    try {
      const cal = await chargerCalendrierAnnee();
      ecrireCache(CLE, cal);
      cache.current = cal;
      setDonnees(cal);
      setEtat({ chargement: false, erreur: false, horsLigne: false, rafraichit: false });
    } catch (erreur) {
      const reseau = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
      if (!cache.current && reseau) {
        const stocke = await lireCache(CLE);
        if (stocke?.donnees) {
          cache.current = { ...stocke.donnees, misAJour: stocke.le };
          setDonnees(cache.current);
        }
      }
      const visible = Boolean(cache.current);
      setEtat({
        chargement: false,
        erreur: !visible && !silencieux,
        horsLigne: visible && reseau,
        rafraichit: false,
      });
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const retour = (
    <Appui
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/etudes'))}
      accessibilityRole="button"
      accessibilityLabel={t('app.commun.retour')}
      className="w-11 h-11 items-center justify-center"
    >
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
    </Appui>
  );

  const vide = Boolean(
    donnees
    && !donnees.evenements?.length
    && !donnees.periodes?.length
    && !etat.chargement
    && !etat.erreur
  );

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 16 }}
        refreshControl={(
          <RefreshControl
            refreshing={etat.rafraichit}
            onRefresh={() => {
              setEtat((e) => ({ ...e, rafraichit: true }));
              charger({ silencieux: true }).finally(() => setEtat((e) => ({ ...e, rafraichit: false })));
            }}
            tintColor={couleurs.lettre}
            colors={[couleurs.cadre]}
          />
        )}
      >
        {etat.horsLigne && donnees?.misAJour ? (
          <Message discret>{remplir(tx.horsLigne, { heure: heureCourte(donnees.misAJour, i18n.language) })}</Message>
        ) : null}
        {etat.chargement && !donnees ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
        {etat.erreur && !donnees ? (
          <View className="gap-3">
            <Message>{tx.echec}</Message>
            <Appui
              onPress={() => {
                setEtat({ chargement: true, erreur: false, horsLigne: false, rafraichit: false });
                charger();
              }}
              haptique
              accessibilityRole="button"
              accessibilityLabel={tx.reessayer}
              className="self-start bg-accent rounded-pilule px-5 py-3"
            >
              <Text className="text-sur-accent font-demi text-base">{tx.reessayer}</Text>
            </Appui>
          </View>
        ) : null}
        {donnees && !etat.erreur ? (
          <>
            {donnees.annee?.libelle ? (
              <Text className="text-lettre-attenuee font-texte text-sm">{donnees.annee.libelle}</Text>
            ) : null}
            {vide ? <Message>{tx.vide}</Message> : null}
            <Section titre={tx.semestres} lignes={donnees.periodes} langue={i18n.language} />
            <Section titre={tx.vacances} lignes={donnees.vacances} langue={i18n.language} />
            <Section titre={tx.feries} lignes={donnees.feries} langue={i18n.language} />
            <Section titre={tx.examens} lignes={donnees.periodesExamens} langue={i18n.language} />
            <Section titre={tx.autres} lignes={donnees.autres} langue={i18n.language} />
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
