// Rôle : donner un devoir avec fichier à un groupe (MOB-16, lot 5a) : titre, consigne, énoncé facultatif, date limite (jour et heure de l'école) ; groupe confirmé avant l'envoi ; refus et réponse perdue sans perdre la saisie.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import ChampTexte from '../../formulaire/ChampTexte';
import ChampDate from '../../formulaire/ChampDate';
import Choix from '../../formulaire/Choix';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';
import { annoncer } from '../../ui/annoncer';
import { phraseRefus } from '../../refus/phrase';
import { formaterPoids } from '../../apercu/signatures';
import { HEURES, HEURE_PAR_DEFAUT, verifierEcheance } from '../choixDate';
import { chargerDevoirsClasse, creerDevoir, devoirsFermes } from './api';
import useEnvoiEnonce, { choisirEnonce } from './useEnvoiEnonce';

const CONSIGNES_MAX = 5000;
const HEURES_CHOIX = HEURES.map((h) => ({ id: h, nom: h }));

/** Réponse perdue : pas de statut (réseau, délai) ou erreur du serveur ; un 4xx est un refus sûr. */
const reponsePerdue = (erreur) => !erreur?.statut || (erreur.statut >= 500 && !devoirsFermes(erreur)) || erreur.statut === 408;

/** Le devoir est peut-être parti : même titre et même échéance dans la liste de la classe. */
const retrouver = async ({ idCours, idGroupe, titre, instant }) => {
  const liste = await chargerDevoirsClasse(idCours, idGroupe).catch(() => []);
  return liste.find((d) => d.titre === titre && Date.parse(d.date_limite) === instant.getTime()) ?? null;
};

/** `onPublie({ devoir, sansEnonce })` : le devoir existe ; `sansEnonce` si l'énoncé n'a pas suivi. */
export default function FormulaireDevoir({ idCours, idGroupe, nomGroupe, onPublie, onAnnuler }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState('');
  const [consignes, setConsignes] = useState('');
  const [jour, setJour] = useState('');
  const [heure, setHeure] = useState(HEURE_PAR_DEFAUT);
  const [enonce, setEnonce] = useState(null);
  const [erreurs, setErreurs] = useState({});
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const { envoyer, pourcent, arreter } = useEnvoiEnonce();

  const verifier = () => {
    const manque = {};
    const propre = titre.trim();
    if (!propre) manque.titre = t('app.devoirsEnseignant.titreRequis');
    const echeance = verifierEcheance({ jour, heure });
    if (echeance.erreur) manque.date = t(`app.devoirsEnseignant.${echeance.erreur}`);
    setErreurs(manque);
    return { propre, instant: echeance.instant, manque };
  };

  const publier = async () => {
    if (envoi) return undefined;
    setRefus('');
    const { propre, instant, manque } = verifier();
    if (manque.titre || manque.date) return annoncer(manque.titre || manque.date);
    setEnvoi(true);
    let devoir;
    try {
      devoir = await creerDevoir({ titre: propre, consignes: consignes.trim(), idCours, idGroupe, dateLimite: instant });
    } catch (erreur) {
      if (reponsePerdue(erreur)) devoir = await retrouver({ idCours, idGroupe, titre: propre, instant });
      if (!devoir) {
        setEnvoi(false);
        if (devoirsFermes(erreur)) return setRefus(t('app.devoirsEnseignant.ferme'));
        return setRefus(reponsePerdue(erreur) ? t('app.devoirsEnseignant.nonConfirme') : phraseRefus(t, erreur, 'app.devoirsEnseignant.nonConfirme'));
      }
    }
    let sansEnonce = false;
    if (enonce && devoir?.id) {
      try {
        await envoyer(devoir.id, enonce);
      } catch {
        sansEnonce = true;
      }
    }
    setEnvoi(false);
    return onPublie?.({ devoir, sansEnonce });
  };

  const effacer = (cle) => erreurs[cle] && setErreurs((e) => ({ ...e, [cle]: '' }));

  return (
    <View className="gap-3">
      <ChampTexte libelle={t('app.devoirsEnseignant.titre')} value={titre} maxLength={255} erreur={erreurs.titre} onChangeText={(v) => { setTitre(v); effacer('titre'); }} />
      <ChampTexte libelle={t('app.devoirsEnseignant.consigne')} value={consignes} multiline maxLength={CONSIGNES_MAX} compteur onChangeText={setConsignes} />
      <View className="gap-1">
        <Text className="font-texte text-sm text-lettre-attenuee">{t('app.devoirsEnseignant.enonce')}</Text>
        <Appui
          onPress={async () => { const choisi = await choisirEnonce(); if (choisi) setEnonce(choisi); }}
          accessibilityRole="button"
          accessibilityLabel={enonce ? `${t('app.devoirsEnseignant.joindreEnonce')}, ${enonce.nom}` : t('app.devoirsEnseignant.joindreEnonce')}
          className="min-h-12 justify-center rounded-commande border border-filet px-3"
        >
          <Text className="font-texte text-base text-lettre">{enonce ? `${enonce.nom} ${formaterPoids(enonce.octets) ? `(${formaterPoids(enonce.octets)})` : ''}`.trim() : t('app.devoirsEnseignant.joindreEnonce')}</Text>
        </Appui>
        {enonce ? (
          <Appui onPress={() => setEnonce(null)} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.retirerEnonce')} className="min-h-12 justify-center">
            <Text className="font-texte text-sm text-lettre underline">{t('app.devoirsEnseignant.retirerEnonce')}</Text>
          </Appui>
        ) : <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.enonceAide')}</Text>}
      </View>
      <ChampDate libelle={t('app.devoirsEnseignant.dateLimite')} valeur={jour} min={aujourdhui()} erreur={erreurs.date} onChoisir={(iso) => { setJour(iso); effacer('date'); }} />
      <Choix libelle={t('app.devoirsEnseignant.heure')} options={HEURES_CHOIX} valeur={heure} onChoisir={(h) => { setHeure(h); effacer('date'); }} defilant />
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.confirmation', { groupe: nomGroupe || '' })}</Text>
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <ProgressionEnvoi pourcent={pourcent} onArreter={arreter} />
      <BoutonEnvoi titre={t('app.devoirsEnseignant.publier')} onPress={publier} envoi={envoi} />
      {envoi ? null : (
        <Appui onPress={onAnnuler} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
          <Text className="font-demi text-sm text-lettre-attenuee">{t('app.devoirsEnseignant.annuler')}</Text>
        </Appui>
      )}
    </View>
  );
}
