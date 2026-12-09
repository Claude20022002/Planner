// Rôle : examens publiés de l'étudiant (EDT) — à venir d'abord ; pas de convocation individuelle.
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
import { chargerExamens } from '../../etudes/examens';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';

const CLE = 'etudes.examens';

const heureCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });
};

const dateLongue = (iso, langue) => {
  if (!iso) return '';
  return new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

function CarteExamen({ examen, tx, langue }) {
  const heures = [examen.heure_debut, examen.heure_fin].filter(Boolean).join(' – ');
  const salles = (examen.salles || []).join(', ');
  return (
    <View className="bg-cellule rounded-petit px-4 py-3 gap-1">
      <Text className="text-lettre font-demi text-base">{examen.titre || examen.cours?.nom}</Text>
      {examen.cours?.code || examen.cours?.nom ? (
        <Text className="text-lettre-attenuee font-texte text-sm">
          {[examen.cours?.code, examen.cours?.nom].filter(Boolean).join(' · ')}
        </Text>
      ) : null}
      <Text className="text-lettre font-texte text-sm mt-1">
        {[dateLongue(examen.date, langue), heures].filter(Boolean).join(' · ')}
      </Text>
      {salles ? (
        <Text className="text-lettre-attenuee font-texte text-sm">
          {(examen.salles.length > 1 ? tx.salles : tx.salle) + ' : ' + salles}
        </Text>
      ) : null}
    </View>
  );
}

function Liste({ titre, examens, tx, langue }) {
  if (!examens?.length) return null;
  return (
    <View className="gap-2">
      <Text className="text-lettre font-demi text-base">{titre}</Text>
      {examens.map((examen) => (
        <CarteExamen key={examen.id} examen={examen} tx={tx} langue={langue} />
      ))}
    </View>
  );
}

export default function EcranExamens() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).examens;
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState({ chargement: true, erreur: false, horsLigne: false, rafraichit: false });
  const cache = useRef(null);

  const charger = useCallback(async ({ silencieux = false } = {}) => {
    try {
      const lot = await chargerExamens();
      ecrireCache(CLE, lot);
      cache.current = lot;
      setDonnees(lot);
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

  const vide = Boolean(donnees && !donnees.tous?.length && !etat.chargement && !etat.erreur);

  return (
    <Ecran titre={tx.titre} droite={retour} espaces={false}>
      <ScrollView
        className="flex-1 bg-fond"
        contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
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
            {vide ? <Message>{tx.vide}</Message> : null}
            <Liste titre={tx.aVenir} examens={donnees.aVenir} tx={tx} langue={i18n.language} />
            <Liste titre={tx.passes} examens={donnees.passes} tx={tx} langue={i18n.language} />
            {!vide ? <Message discret>{tx.sansConvocation}</Message> : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
