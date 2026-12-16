import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Ecran, { Message } from '../../board/Ecran';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../../theme';
import { JUSTIFICATIFS_ACTIFS } from '../../../../shared/fonctions.js';
import { mesAbsences, mesDepots, retirerDepot } from '../../justificatifs/api';
import { basculer, cleErreur, cochable, dansLOrdre, etatDe, fonctionFermee, jourAffiche } from '../../justificatifs/regles';
import { deA } from '../../quand';

/** Mes absences ; fonction éteinte (JUSTIFICATIFS_ACTIFS) : retour à l'accueil, aucun appel au serveur. */
export default function AbsencesSiActif() {
  return JUSTIFICATIFS_ACTIFS ? <Absences /> : <Redirect href="/" />;
}

/**
 * Écran de référence des justificatifs d'absence (VSC-03a, lot 2) : la liste des absences rendue par le
 * serveur avec leur état, une sélection de 1 à 30 absences, puis l'écran du dépôt. Les versions A, B et C
 * de l'application habillent cet écran à leur façon ; la logique reste dans `justificatifs/`.
 */
function Absences() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs, statuts } = useTheme();
  const styles = useStyles();
  const { envoye } = useLocalSearchParams();
  const [absences, setAbsences] = useState(null);
  const [depots, setDepots] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [selection, setSelection] = useState([]);
  const [message, setMessage] = useState(null);

  const charger = useCallback(async () => {
    setErreur(null);
    try {
      const [liste, mes] = await Promise.all([mesAbsences(), mesDepots()]);
      setAbsences(liste);
      setDepots(mes);
      setSelection((s) => s.filter((id) => liste.some((a) => a.id_affectation === id && cochable(a))));
    } catch (e) {
      setAbsences(null);
      setErreur(fonctionFermee(e) ? 'fermee' : cleErreur(e));
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger]),
  );

  const choisies = useMemo(() => dansLOrdre(absences ?? [], selection), [absences, selection]);
  const teinte = { reporte: couleurs.reporte, enCours: couleurs.enCours, confirme: statuts.confirme, annule: couleurs.annule, attenuee: couleurs.lettreAttenuee };

  const joindre = () => router.push({ pathname: '/absences/deposer', params: { seances: choisies.join(',') } });
  const retirer = (id) =>
    Alert.alert(t('app.justificatifs.retirer'), t('app.justificatifs.confirmerRetrait'), [
      { text: t('app.justificatifs.garder'), style: 'cancel' },
      {
        text: t('app.justificatifs.retirer'),
        style: 'destructive',
        onPress: async () => {
          try {
            await retirerDepot(id);
            setMessage(t('app.justificatifs.retire'));
          } catch (e) {
            setMessage(t(`app.justificatifs.erreurs.${cleErreur(e)}`));
          }
          charger();
        },
      },
    ]);

  const retour = (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.icone} accessibilityRole="button" accessibilityLabel={t('app.justificatifs.retour')}>
      <MaterialCommunityIcons name="arrow-left" size={24} color={couleurs.surCadre} />
    </Pressable>
  );

  return (
    <Ecran titre={t('app.justificatifs.titre')} droite={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.intro}>{t('app.justificatifs.intro')}</Text>
        {envoye ? <Text style={styles.succes} accessibilityRole="alert">{t('app.justificatifs.envoye')}</Text> : null}
        {message ? <Text style={styles.succes} accessibilityRole="alert">{message}</Text> : null}

        {erreur === 'fermee' && <Message>{t('app.justificatifs.fermee')}</Message>}
        {erreur && erreur !== 'fermee' && (
          <View>
            <Message>{`${t('app.justificatifs.erreur')} ${t(`app.justificatifs.erreurs.${erreur}`)}`}</Message>
            <Pressable onPress={charger} style={styles.secondaire} accessibilityRole="button">
              <Text style={styles.secondaireTexte}>{t('app.justificatifs.reessayer')}</Text>
            </Pressable>
          </View>
        )}
        {!erreur && absences === null && <ActivityIndicator color={couleurs.accent} style={{ margin: 24 }} accessibilityLabel={t('app.justificatifs.chargement')} />}
        {absences && absences.length === 0 && <Message>{t('app.justificatifs.vide')}</Message>}

        {absences?.map((a) => {
          const etat = etatDe(a);
          const date = jourAffiche(a.date, i18n.language);
          const coche = selection.includes(a.id_affectation);
          const libelle = `${a.cours}, ${date}, ${t(`app.justificatifs.etats.${etat.cle}`)}`;
          return (
            <Pressable
              key={a.id_affectation}
              onPress={() => setSelection((s) => basculer(s, a.id_affectation))}
              disabled={!cochable(a)}
              style={styles.ligne}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: coche, disabled: !cochable(a) }}
              accessibilityLabel={libelle}
            >
              <MaterialCommunityIcons name={coche ? 'checkbox-marked' : 'checkbox-blank-outline'} size={24} color={cochable(a) ? couleurs.accent : couleurs.filet} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cours}>{a.cours}</Text>
                <Text style={styles.detail}>{`${date}, ${deA(a.heure_debut, a.heure_fin, i18n.language)}`}</Text>
                <View style={styles.etat}>
                  <MaterialCommunityIcons name={etat.icone} size={16} color={teinte[etat.teinte]} />
                  <Text style={[styles.etatTexte, { color: teinte[etat.teinte] }]}>{t(`app.justificatifs.etats.${etat.cle}`)}</Text>
                </View>
                {a.etat === 'refusee' && a.motif_refus ? <Text style={styles.detail}>{t('app.justificatifs.motif', { motif: a.motif_refus })}</Text> : null}
                {cochable(a) && a.peut_deposer_jusqu_au ? <Text style={styles.detail}>{t('app.justificatifs.jusquau', { date: jourAffiche(a.peut_deposer_jusqu_au, i18n.language) })}</Text> : null}
                {a.etat === 'delai_depasse' ? <Text style={styles.detail}>{t('app.justificatifs.delaiDepasse')}</Text> : null}
              </View>
            </Pressable>
          );
        })}

        {absences && absences.length > 0 && (
          <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
            <Text style={styles.detail} accessibilityRole="text">
              {choisies.length ? t('app.justificatifs.choisies', { count: choisies.length }) : t('app.justificatifs.aucuneChoisie')}
            </Text>
            <Pressable onPress={joindre} disabled={!choisies.length} style={[styles.bouton, !choisies.length && { opacity: 0.4 }]} accessibilityRole="button" accessibilityState={{ disabled: !choisies.length }}>
              <Text style={styles.boutonTexte}>{t('app.justificatifs.joindre')}</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.section}>{t('app.justificatifs.mesJustificatifs')}</Text>
        {depots.length === 0 && !erreur && absences !== null && <Message discret>{t('app.justificatifs.aucunDepot')}</Message>}
        {depots.map((d) => (
          <View key={d.id} style={styles.depot}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cours}>{`${t('app.justificatifs.depose', { date: jourAffiche(d.depose_le, i18n.language) })}, ${t('app.justificatifs.absencesCouvertes', { count: d.seances.length })}`}</Text>
              {d.statut === 'en_attente' ? (
                <Text style={styles.detail}>{t('app.justificatifs.etats.enAttente')}</Text>
              ) : (
                d.seances.map((s) => (
                  <Text key={s.id_affectation} style={styles.detail}>{`${s.cours}, ${jourAffiche(s.date, i18n.language)} : ${t(s.accepte ? 'app.justificatifs.etats.justifiee' : 'app.justificatifs.etats.refusee')}`}</Text>
                ))
              )}
            </View>
            {d.statut === 'en_attente' && (
              <Pressable onPress={() => retirer(d.id)} style={styles.secondaire} accessibilityRole="button">
                <Text style={styles.secondaireTexte}>{t('app.justificatifs.retirer')}</Text>
              </Pressable>
            )}
          </View>
        ))}
      </ScrollView>
    </Ecran>
  );
}

const useStyles = creerStyles((t) => ({
  icone: { width: CIBLE_TACTILE, height: CIBLE_TACTILE, alignItems: 'center', justifyContent: 'center' },
  intro: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 14, lineHeight: 20, padding: 16 },
  succes: { color: t.couleurs.enCours, fontFamily: t.polices.texteGras, fontSize: 14, paddingHorizontal: 16, paddingBottom: 8 },
  ligne: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: CIBLE_TACTILE, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.couleurs.filet },
  cours: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 15 },
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, lineHeight: 18 },
  etat: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  etatTexte: { fontFamily: t.polices.texteGras, fontSize: 13 },
  section: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 16, padding: 16, paddingBottom: 6, marginTop: 8 },
  depot: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.couleurs.filet },
  bouton: { marginTop: 10, minHeight: CIBLE_TACTILE + 4, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.md, backgroundColor: t.couleurs.accent },
  boutonTexte: { color: t.couleurs.surAccent, fontFamily: t.polices.panneauGras, fontSize: 16 },
  secondaire: { minHeight: CIBLE_TACTILE, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: t.rayons.md, borderWidth: 1, borderColor: t.couleurs.filet },
  secondaireTexte: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 14 },
}));
