// Rôle : absences de l'étudiant (Q30) — taux, par cours et par mois ; borné par la limite de 100 présences.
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
import { chargerAbsences } from '../../etudes/absences';
import { remplir, textesEtudes } from '../../etudes/textes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { SqueletteListe } from '../../ui/Squelette';

const CLE = 'etudes.absences';

const heureCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });
};

const dateCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
    day: 'numeric',
    month: 'short',
  });
};

export default function EcranAbsences() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesEtudes(i18n.language).absences;
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState({ chargement: true, erreur: false, horsLigne: false, rafraichit: false });
  const cache = useRef(null);

  const charger = useCallback(async ({ silencieux = false } = {}) => {
    try {
      const resume = await chargerAbsences();
      ecrireCache(CLE, resume);
      cache.current = resume;
      setDonnees(resume);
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

  const vide = Boolean(donnees && donnees.totalAbsences === 0 && !etat.chargement && !etat.erreur);
  const taux = donnees?.taux == null ? null : `${Math.round(donnees.taux * 100)} %`;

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
            {donnees.depuis ? (
              <Text className="text-lettre-attenuee font-texte text-sm">
                {remplir(tx.depuis, { date: dateCourte(donnees.depuis, i18n.language) })}
              </Text>
            ) : null}

            {taux != null ? (
              <View className="bg-cellule rounded-petit px-4 py-3">
                <Text className="text-lettre-attenuee font-texte text-sm">{tx.taux}</Text>
                <Text className="text-lettre font-gras text-2xl mt-1">{taux}</Text>
              </View>
            ) : null}

            {vide ? <Message>{tx.vide}</Message> : null}

            {!vide && donnees.parCours?.length ? (
              <View className="gap-2">
                <Text className="text-lettre font-demi text-base">{tx.parCours}</Text>
                {donnees.parCours.map((c) => (
                  <View key={c.code || c.nom} className="bg-cellule rounded-petit px-4 py-3 flex-row items-center justify-between">
                    <View className="flex-1 pr-3">
                      <Text className="text-lettre font-demi text-base">{c.nom || c.code}</Text>
                      {c.code ? <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">{c.code}</Text> : null}
                    </View>
                    <Text className="text-annule font-gras text-lg">{c.nombre}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {!vide && donnees.parMois?.length ? (
              <View className="gap-2 mt-2">
                <Text className="text-lettre font-demi text-base">{tx.parMois}</Text>
                {donnees.parMois.map((m) => (
                  <View key={m.mois} className="bg-cellule rounded-petit px-4 py-3 flex-row items-center justify-between">
                    <Text className="text-lettre font-texte text-base">{m.mois}</Text>
                    <Text className="text-lettre font-demi text-base">{m.nombre}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
