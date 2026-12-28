// Rôle : partie « Devoirs » d'une classe de l'enseignant (MOB-16, lot 5a), derrière DEVOIRS_FICHIER_ACTIFS : devoirs donnés au groupe avec le nombre d'étudiants qui ont rendu, « Donner un devoir », reçu ; serveur fermé, échec et liste vide lisibles.
import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { jourEtHeure } from '../../quand';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Groupe from '../../ui/Groupe';
import Appui from '../../ui/Appui';
import { annoncer } from '../../ui/annoncer';
import { chargerEleves } from '../../classes/api';
import { chargerDevoirsClasse, devoirsFermes } from './api';
import { direBilan } from './etats';
import FormulaireDevoir from './FormulaireDevoir';

/** « 12 janv., 23 h 59 », écrit par quand.js comme partout dans l'application. */
export const echeanceEcrite = (iso, langue) => jourEtHeure(iso, langue);

/** `themes` : les sections de la classe, où le prof peut ranger un devoir */
export default function PartieDevoirs({ idCours, idGroupe, nomGroupe, themes }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [devoirs, setDevoirs] = useState([]);
  const [attendus, setAttendus] = useState(0);
  const [lecture, setLecture] = useState('chargement');
  const [ouvert, setOuvert] = useState(false);
  const [recu, setRecu] = useState('');
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    setLecture((l) => (l === 'chargement' ? l : null));
    try {
      // Sans l'effectif, les lignes perdent seulement « sur 22 »
      const [liste, effectif] = await Promise.all([
        chargerDevoirsClasse(idCours, idGroupe),
        chargerEleves(idCours, idGroupe).then((r) => (r?.etudiants ?? []).length, () => 0),
      ]);
      if (ici !== numero.current) return;
      setDevoirs(liste);
      setAttendus(effectif);
      setLecture(null);
    } catch (erreur) {
      if (ici === numero.current) setLecture(devoirsFermes(erreur) ? 'ferme' : classerLecture(erreur));
    }
  }, [idCours, idGroupe]);
  // Relue au retour de la fiche d'un devoir : le nombre de copies rendues a pu changer
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const publie = ({ sansEnonce }) => {
    const phrase = t(sansEnonce ? 'app.devoirsEnseignant.publieSansEnonce' : 'app.devoirsEnseignant.publie', { groupe: nomGroupe || '' });
    setOuvert(false);
    setRecu(phrase);
    annoncer(phrase);
    charger();
  };

  if (lecture === 'chargement') return <EtatLecture etat="chargement" />;
  if (lecture === 'ferme') return <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.ferme')} />;
  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.devoirsEnseignant.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />;

  return (
    <View className="gap-3 pb-6">
      {recu ? <Text className="px-4 font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {!ouvert ? (
        <Appui
          onPress={() => { setRecu(''); setOuvert(true); }}
          accessibilityRole="button"
          accessibilityLabel={t('app.devoirsEnseignant.donner')}
          className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4"
        >
          <Text className="font-demi text-base text-sur-accent">{t('app.devoirsEnseignant.donner')}</Text>
        </Appui>
      ) : (
        <View className="px-4">
          <FormulaireDevoir idCours={idCours} idGroupe={idGroupe} nomGroupe={nomGroupe} themes={themes} onPublie={publie} onAnnuler={() => setOuvert(false)} />
        </View>
      )}
      {!devoirs.length && !ouvert ? <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.vide')} /> : null}
      <Groupe>
        {devoirs.map((d) => (
          <Appui
            key={d.id}
            onPress={() => router.push(`/classe-enseignant/devoir/${d.id}`)}
            accessibilityRole="button"
            accessibilityLabel={d.titre}
            accessibilityHint={t('app.devoirsEnseignant.ouvrir')}
            className="min-h-12 gap-1 px-4 py-3"
          >
            <Text className="font-demi text-base text-lettre">{d.titre}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.devoirsEnseignant.aRendre', { date: echeanceEcrite(d.date_limite, i18n.language) })}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{direBilan({ rendus: d.rendus, attendus, retards: d.retards }, t)}</Text>
          </Appui>
        ))}
      </Groupe>
    </View>
  );
}
