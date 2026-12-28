// Rôle : un jour et une heure pour un devoir (COU-02) : date limite, fin des dépôts en retard, délai d'un étudiant. Quatre heures courantes en un appui, ou une heure libre tapée en chiffres. Mêmes règles partout : à venir, moins d'un an, à l'heure de l'école.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { heure as ecrireHeure } from '../../quand';
import { HEURES_COURANTES, heureLisible, heureTapee } from '../choixDate';

const AUTRE = 'autre';

/**
 * `valeur` : `{ jour, heure }` ; `onChanger` reçoit la valeur entière. `erreur` : une seule phrase, déjà traduite.
 * Le jour est contrôlé d'abord : jour rempli et heure illisible, elle parle de l'heure ; sinon, de la date.
 */
export default function ChoixEcheance({ libelle, libelleHeure, valeur, erreur, onChanger }) {
  const { t, i18n } = useTranslation();
  // Une heure posée depuis le site (14:20) ouvre « Autre heure ». Ensuite, seul un appui l'ouvre ou la ferme : « 18:00 » tapé ne retire pas le champ des doigts.
  const [libre, setLibre] = useState(() => !HEURES_COURANTES.includes(valeur.heure));
  const surHeure = Boolean(valeur.jour) && !heureLisible(valeur.heure);
  const changerHeure = (heure) => onChanger({ ...valeur, heure });
  const choisir = (id) => {
    if (id === AUTRE && libre) return;
    setLibre(id === AUTRE);
    changerHeure(id === AUTRE ? '' : id);
  };
  const options = [...HEURES_COURANTES.map((h) => ({ id: h, nom: ecrireHeure(h, i18n.language) })), { id: AUTRE, nom: t('app.devoirsEnseignant.autreHeure') }];
  return (
    <>
      <ChampDate libelle={libelle} valeur={valeur.jour} min={aujourdhui()} erreur={surHeure ? '' : erreur} onChoisir={(jour) => onChanger({ ...valeur, jour })} />
      <Choix libelle={libelleHeure} options={options} valeur={libre ? AUTRE : valeur.heure} onChoisir={choisir} />
      {libre ? (
        <ChampTexte
          libelle={t('app.devoirsEnseignant.autreHeure')}
          value={valeur.heure}
          onChangeText={(texte) => changerHeure(heureTapee(texte))}
          erreur={surHeure ? erreur : ''}
          keyboardType="number-pad"
          maxLength={5}
          autoFocus={!valeur.heure}
        />
      ) : null}
    </>
  );
}
