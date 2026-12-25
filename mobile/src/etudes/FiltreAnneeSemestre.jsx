// Rôle : deux sélecteurs, l'année scolaire puis le semestre, en puces compactes. Rien n'est gardé.
// `semestreEnCours` : bouton de retour au semestre du jour, seulement sur Absences.
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { aujourdhui } from '../../../shared/dates.js';
import { planner } from '../api/client';
import Appui from '../ui/Appui';
import { choixParDefaut, choixPourAnnee, normaliserAnnees } from './periodesFiltre';
import FeuilleChoix from './FeuilleChoix';

const puce = (filtre) => (
  filtre
    ? 'min-h-11 flex-row items-center rounded-pilule bg-accent px-3'
    : 'min-h-11 flex-row items-center rounded-pilule border border-bord bg-cellule px-3'
);

function Puce({ libelle, filtre, ouvert, onPress }) {
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityState={{ expanded: ouvert, selected: filtre }}
      className={puce(filtre)}
    >
      <Text className={filtre ? 'font-demi text-sm text-sur-accent' : 'font-texte text-sm text-lettre'}>{`${libelle} ▾`}</Text>
    </Appui>
  );
}

/**
 * Charge les années. Sans réseau, ou si la liste est vide : rien n'est affiché, `onIndisponible`.
 * `onChoix(choix, annee)` à chaque choix, y compris le défaut.
 * Une puce ouvre une feuille. Elle est remplie d'accent quand sa valeur n'est pas celle par défaut.
 */
export default function FiltreAnneeSemestre({ tx, onChoix, onIndisponible, relance = 0, semestreEnCours = false }) {
  const [annees, setAnnees] = useState(null);
  const [choix, setChoix] = useState(null);
  const [defaut, setDefaut] = useState(null);
  const [jour, setJour] = useState('');
  const [feuille, setFeuille] = useState(null);
  const [relanceOuverte, setRelanceOuverte] = useState(relance);
  const auChoix = useRef(onChoix);
  const aLEchec = useRef(onIndisponible);
  if (relance !== relanceOuverte) {
    setRelanceOuverte(relance);
    setFeuille(null);
  }
  useEffect(() => {
    auChoix.current = onChoix;
    aLEchec.current = onIndisponible;
  });

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = normaliserAnnees(await planner('/calendrier/annees'));
        if (!actif) return;
        const aujourd = aujourdhui();
        const initial = choixParDefaut(liste, aujourd);
        const annee = liste.find((candidat) => candidat.id_annee === initial.idAnnee) || null;
        if (!annee) {
          setAnnees([]);
          setChoix(null);
          setDefaut(null);
          aLEchec.current?.(null);
          return;
        }
        setAnnees(liste);
        setDefaut(initial);
        setChoix(initial);
        setJour(aujourd);
        auChoix.current?.(initial, annee);
      } catch (erreur) {
        if (!actif) return;
        setAnnees([]);
        setChoix(null);
        setDefaut(null);
        aLEchec.current?.(erreur);
      }
    })();
    return () => { actif = false; };
  }, [relance]);

  const retenir = (suivant) => {
    setChoix(suivant);
    const annee = (annees || []).find((candidat) => candidat.id_annee === suivant.idAnnee) || null;
    onChoix?.(suivant, annee);
  };
  const annee = (annees || []).find((candidat) => candidat.id_annee === choix?.idAnnee);
  if (!annee || !choix) return null;

  const periodeDefaut = choixPourAnnee(annee, jour).idPeriode;
  const choixDuJour = Boolean(defaut) && choix.idAnnee === defaut.idAnnee && choix.idPeriode === defaut.idPeriode;
  const montrerSemestre = Boolean(semestreEnCours) && Boolean(tx.semestreEnCours) && defaut?.idPeriode != null && !choixDuJour;
  const periode = (annee.periodes || []).find((candidat) => candidat.id_periode === choix.idPeriode);
  const libelleSemestre = periode ? periode.libelle : (tx.tout || tx.touteAnnee);
  const fermer = () => setFeuille(null);
  const optionsAnnee = annees.map((candidat) => ({
    cle: String(candidat.id_annee),
    libelle: candidat.libelle,
    choisi: candidat.id_annee === choix.idAnnee,
    onPress: () => {
      if (candidat.id_annee !== choix.idAnnee) retenir(choixPourAnnee(candidat, jour));
    },
  }));
  const optionsSemestre = [
    {
      cle: 'tout',
      libelle: tx.touteAnnee,
      choisi: choix.idPeriode == null,
      onPress: () => retenir({ idAnnee: choix.idAnnee, idPeriode: null }),
    },
    ...(annee.periodes || []).map((candidat) => ({
      cle: String(candidat.id_periode),
      libelle: candidat.libelle,
      choisi: candidat.id_periode === choix.idPeriode,
      onPress: () => retenir({ idAnnee: choix.idAnnee, idPeriode: candidat.id_periode }),
    })),
  ];

  return (
    <>
      <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Puce
          libelle={annee.libelle}
          filtre={Boolean(defaut) && choix.idAnnee !== defaut.idAnnee}
          ouvert={feuille === 'annee'}
          onPress={() => setFeuille((courante) => (courante === 'annee' ? null : 'annee'))}
        />
        <Puce
          libelle={libelleSemestre}
          filtre={choix.idPeriode !== periodeDefaut}
          ouvert={feuille === 'semestre'}
          onPress={() => setFeuille((courante) => (courante === 'semestre' ? null : 'semestre'))}
        />
        {montrerSemestre ? (
          <Appui
            onPress={() => { setFeuille(null); retenir(defaut); }}
            accessibilityRole="button"
            accessibilityLabel={tx.semestreEnCours}
            className="min-h-12 flex-row items-center rounded-pilule border border-bord bg-cellule px-3"
          >
            <Text className="font-texte text-sm text-lettre">{tx.semestreEnCours}</Text>
          </Appui>
        ) : null}
      </ScrollView>
      <FeuilleChoix
        visible={feuille === 'annee'}
        titre={tx.annee}
        fermer={fermer}
        options={optionsAnnee}
      />
      <FeuilleChoix
        visible={feuille === 'semestre'}
        titre={tx.semestre}
        fermer={fermer}
        options={optionsSemestre}
      />
    </>
  );
}
