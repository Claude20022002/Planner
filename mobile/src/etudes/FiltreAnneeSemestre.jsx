// Rôle : deux sélecteurs, l'année scolaire puis le semestre (ou toute l'année). Rien n'est gardé.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { aujourdhui } from '../../../shared/dates.js';
import { planner } from '../api/client';
import Appui from '../ui/Appui';
import { choixParDefaut, choixPourAnnee, normaliserAnnees } from './periodesFiltre';

const puce = (choisi) => (
  choisi
    ? 'min-h-12 justify-center rounded-pilule border-2 border-lettre bg-cellule px-4 py-2'
    : 'min-h-12 justify-center rounded-pilule border border-lettre/40 px-4 py-2'
);

function Option({ libelle, choisi, onPress }) {
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: choisi }}
      accessibilityLabel={libelle}
      className={puce(choisi)}
    >
      <Text className={choisi ? 'font-demi text-base text-lettre' : 'font-texte text-base text-lettre'}>{libelle}</Text>
    </Appui>
  );
}

/**
 * Charge les années. Sans réseau, ou si la liste est vide : rien n'est affiché, `onIndisponible`.
 * `onChoix(choix, annee)` à chaque choix, y compris le défaut.
 */
export default function FiltreAnneeSemestre({ tx, onChoix, onIndisponible, relance = 0 }) {
  const [annees, setAnnees] = useState(null);
  const [choix, setChoix] = useState(null);
  const [jour, setJour] = useState('');
  const auChoix = useRef(onChoix);
  const aLEchec = useRef(onIndisponible);
  auChoix.current = onChoix;
  aLEchec.current = onIndisponible;

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const liste = normaliserAnnees(await planner('/calendrier/annees'));
        if (!actif) return;
        const aujourd = aujourdhui();
        const defaut = choixParDefaut(liste, aujourd);
        const annee = liste.find((candidat) => candidat.id_annee === defaut.idAnnee) || null;
        if (!annee) {
          setAnnees([]);
          setChoix(null);
          aLEchec.current?.(null);
          return;
        }
        setAnnees(liste);
        setChoix(defaut);
        setJour(aujourd);
        auChoix.current?.(defaut, annee);
      } catch (erreur) {
        if (!actif) return;
        setAnnees([]);
        setChoix(null);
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
  return (
    <View className="gap-3">
      <View accessibilityRole="radiogroup" accessibilityLabel={tx.annee} className="gap-2">
        <Text className="font-demi text-base text-lettre">{tx.annee}</Text>
        <View className="flex-row flex-wrap gap-2">
          {annees.map((candidat) => (
            <Option
              key={String(candidat.id_annee)}
              libelle={candidat.libelle}
              choisi={candidat.id_annee === choix.idAnnee}
              onPress={() => {
                if (candidat.id_annee !== choix.idAnnee) retenir(choixPourAnnee(candidat, jour));
              }}
            />
          ))}
        </View>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel={tx.semestre} className="gap-2">
        <Text className="font-demi text-base text-lettre">{tx.semestre}</Text>
        <View className="flex-row flex-wrap gap-2">
          <Option
            libelle={tx.touteAnnee}
            choisi={choix.idPeriode == null}
            onPress={() => retenir({ idAnnee: choix.idAnnee, idPeriode: null })}
          />
          {(annee.periodes || []).map((periode) => (
            <Option
              key={String(periode.id_periode)}
              libelle={periode.libelle}
              choisi={periode.id_periode === choix.idPeriode}
              onPress={() => retenir({ idAnnee: choix.idAnnee, idPeriode: periode.id_periode })}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
