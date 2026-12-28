// Rôle : donner plus de temps pour un devoir publié (COU-02, lot 2) : à toute la classe (date limite et règle, jamais resserrées) ou à un seul étudiant (sa propre date limite). L'effet est écrit avant le bouton ; refus et réponse perdue gardent la saisie.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import { phraseRefus } from '../../refus/phrase';
import { verifierEcheance } from '../choixDate';
import { accorderDelai, changerEcheance } from './api';
import ChoixEcheance from './ChoixEcheance';
import ChoixRegle from './ChoixRegle';
import { ECHEANCE_VIDE, enSaisie, lirePlusDeTemps, reglesPossibles } from './regle';

/** Envoi commun aux deux saisies : `lire()` rend `{ erreurs }` ou ce que `envoyer` attend. */
function useEnvoi({ lire, envoyer, onFait }) {
  const { t } = useTranslation();
  const [erreurs, setErreurs] = useState({});
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const valider = async () => {
    if (envoi) return;
    setRefus('');
    const lu = lire();
    const dites = Object.fromEntries(Object.entries(lu.erreurs ?? {}).map(([champ, cle]) => [champ, t(`app.devoirsEnseignant.${cle}`)]));
    setErreurs(dites);
    if (lu.erreurs) {
      annoncer(Object.values(dites)[0]);
      return;
    }
    setEnvoi(true);
    try {
      await envoyer(lu);
      setEnvoi(false);
      onFait();
    } catch (e) {
      setEnvoi(false);
      setRefus(e?.code === 'DELAI_REDUIT' ? t('app.devoirsEnseignant.plusTard') : phraseRefus(t, e, 'app.devoirsEnseignant.tempsNonConfirme'));
    }
  };
  return { erreurs, refus, envoi, valider, effacer: () => setErreurs({}) };
}

function Pied({ effet, titre, saisie, onAnnuler }) {
  const { t } = useTranslation();
  return (
    <>
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{effet}</Text>
      {saisie.refus ? <ErreurAction>{saisie.refus}</ErreurAction> : null}
      <BoutonEnvoi titre={titre} onPress={saisie.valider} envoi={saisie.envoi} />
      {saisie.envoi ? null : (
        <Appui onPress={onAnnuler} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
          <Text className="font-demi text-base text-lettre">{t('app.devoirsEnseignant.annuler')}</Text>
        </Appui>
      )}
    </>
  );
}

/** Pour toute la classe. `onFait` : la nouvelle échéance est enregistrée. */
export function PlusDeTempsClasse({ devoir, onFait, onAnnuler }) {
  const { t } = useTranslation();
  const [limite, setLimite] = useState(() => enSaisie(devoir.date_limite));
  const [suite, setSuite] = useState(() => ({ regle: devoir.regle_retard, fermeture: devoir.regle_retard === 'delai' ? enSaisie(devoir.date_fermeture) : ECHEANCE_VIDE }));
  const saisie = useEnvoi({ lire: () => lirePlusDeTemps(devoir, { limite, ...suite }), envoyer: ({ change }) => changerEcheance(devoir.id, change), onFait });
  return (
    <View className="gap-3">
      <ChoixEcheance libelle={t('app.devoirsEnseignant.dateLimite')} libelleHeure={t('app.devoirsEnseignant.heure')} valeur={limite} erreur={saisie.erreurs.date} onChanger={(v) => { setLimite(v); saisie.effacer(); }} />
      <ChoixRegle valeur={suite} regles={reglesPossibles(devoir.regle_retard)} erreur={saisie.erreurs.fermeture} onChanger={(v) => { setSuite(v); saisie.effacer(); }} />
      <Pied effet={t('app.devoirsEnseignant.effetTemps')} titre={t('app.devoirsEnseignant.enregistrerDate')} saisie={saisie} onAnnuler={onAnnuler} />
    </View>
  );
}

/** Pour un étudiant. `actuelle` : la date limite qui vaut aujourd'hui pour lui. */
export function DelaiEtudiant({ idDevoir, copie, actuelle, onFait, onAnnuler }) {
  const { t } = useTranslation();
  const [jusquAu, setJusquAu] = useState(ECHEANCE_VIDE);
  const lire = () => {
    const lu = verifierEcheance(jusquAu);
    if (lu.erreur) return { erreurs: { date: lu.erreur } };
    return lu.instant <= new Date(actuelle) ? { erreurs: { date: 'plusTard' } } : lu;
  };
  const saisie = useEnvoi({ lire, envoyer: ({ instant }) => accorderDelai(idDevoir, copie.id_user, instant), onFait });
  return (
    <View className="gap-3">
      <ChoixEcheance libelle={t('app.devoirsEnseignant.nouvelleDate')} libelleHeure={t('app.devoirsEnseignant.heure')} valeur={jusquAu} erreur={saisie.erreurs.date} onChanger={(v) => { setJusquAu(v); saisie.effacer(); }} />
      <Pied effet={t('app.devoirsEnseignant.effetDelai')} titre={t('app.devoirsEnseignant.accorder')} saisie={saisie} onAnnuler={onAnnuler} />
    </View>
  );
}
