// Rôle : quitter un écran avec une saisie commencée demande une confirmation : bouton de retour, geste de l'iPhone et bouton d'Android.
import { useState } from 'react';
import { usePreventRemove } from 'expo-router';
import { useTranslation } from 'react-i18next';
import confirmer from './confirmer';

/** `enCours` : il y a quelque chose à perdre. À mettre à faux avant de quitter après un envoi réussi, et pendant l'envoi. `question` nomme ce qui serait perdu. */
export default function useSaisieEnCours(enCours, question) {
  const { t } = useTranslation();
  const [abandonnee, setAbandonnee] = useState(false);
  usePreventRemove(enCours && !abandonnee, ({ repeat }) => confirmer({
    titre: question,
    message: t('app.commun.saisiePerdue'),
    annuler: t('app.commun.rester'),
    action: t('app.commun.quitter'),
    surAction: () => {
      setAbandonnee(true);
      repeat();
    },
  }));
}
