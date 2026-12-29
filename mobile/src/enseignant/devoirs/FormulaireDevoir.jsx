// Rôle : donner un devoir avec fichier à un groupe (MOB-16, lot 5a) : titre, consigne, énoncé facultatif, thème facultatif (COU-16), date limite (jour et heure de l'école), règle de retard (COU-02), points à vérifier facultatifs, repris du dernier devoir de la classe (COU-17) ; groupe confirmé avant l'envoi ; refus et réponse perdue sans perdre la saisie.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';
import { annoncer } from '../../ui/annoncer';
import { phraseRefus } from '../../refus/phrase';
import { formaterPoids } from '../../apercu/signatures';
import { pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import { POINTS_A_VERIFIER_ACTIFS } from '../../../../shared/fonctions.js';
import { chargerDerniersPoints, chargerDevoirsClasse, creerDevoir, devoirsFermes, pointsFermes } from './api';
import ChampsPoints from './ChampsPoints';
import ChoixEcheance from './ChoixEcheance';
import ChoixRegle from './ChoixRegle';
import { ECHEANCE_VIDE, lireEcheance } from './regle';
import useEnvoiEnonce from './useEnvoiEnonce';

const CONSIGNES_MAX = 5000;

/** Réponse perdue : pas de statut (réseau, délai) ou erreur du serveur ; un 4xx est un refus sûr. */
const reponsePerdue = (erreur) => !erreur?.statut || (erreur.statut >= 500 && !devoirsFermes(erreur) && !pointsFermes(erreur)) || erreur.statut === 408;

/** Le devoir est peut-être parti : même titre et même échéance dans la liste de la classe. */
const retrouver = async ({ idCours, idGroupe, titre, instant }) => {
  const liste = await chargerDevoirsClasse(idCours, idGroupe).catch(() => []);
  return liste.find((d) => d.titre === titre && Date.parse(d.date_limite) === instant.getTime()) ?? null;
};

/** `themes` : les sections de la classe, [{ id_section, titre }]. `onPublie({ devoir, sansEnonce })` : le devoir existe ; `sansEnonce` si l'énoncé n'a pas suivi. */
export default function FormulaireDevoir({ idCours, idGroupe, nomGroupe, themes = [], onPublie, onAnnuler }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState('');
  const [consignes, setConsignes] = useState('');
  const [limite, setLimite] = useState(ECHEANCE_VIDE);
  const [suite, setSuite] = useState({ regle: 'accepter', fermeture: ECHEANCE_VIDE });
  const [enonce, setEnonce] = useState(null);
  const [theme, setTheme] = useState(null);
  const [points, setPoints] = useState([]);
  const [repris, setRepris] = useState(false);
  const [avecPoints, setAvecPoints] = useState(POINTS_A_VERIFIER_ACTIFS);
  const touches = useRef(false); // une saisie commencée ne se fait pas remplacer
  const [erreurs, setErreurs] = useState({});
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const { choisir, envoyer, pendant, pourcent, arreter } = useEnvoiEnonce();

  useEffect(() => {
    if (!POINTS_A_VERIFIER_ACTIFS) return undefined;
    let ici = true;
    chargerDerniersPoints(idCours, idGroupe).then(
      (derniers) => {
        if (!ici || touches.current || !derniers.length) return;
        setPoints(derniers);
        setRepris(true);
      },
      // Sans les anciens points, le formulaire sert quand même ; fermés sur le serveur, ils ne se proposent pas
      (erreur) => { if (ici && pointsFermes(erreur)) setAvecPoints(false); }
    );
    return () => { ici = false; };
  }, [idCours, idGroupe]);

  const verifier = () => {
    const manque = {};
    const propre = titre.trim();
    if (!propre) manque.titre = t('app.devoirsEnseignant.titreRequis');
    const echeance = lireEcheance({ limite, ...suite });
    for (const [champ, cle] of Object.entries(echeance.erreurs ?? {})) manque[champ] = t(`app.devoirsEnseignant.${cle}`);
    setErreurs(manque);
    return { propre, echeance, manque };
  };

  const publier = async () => {
    if (envoi) return undefined;
    setRefus('');
    const { propre, echeance: { instant, regle, fermeture }, manque } = verifier();
    const premier = manque.titre || manque.date || manque.fermeture;
    if (premier) return annoncer(premier);
    setEnvoi(true);
    let devoir;
    try {
      devoir = await creerDevoir({ titre: propre, consignes: consignes.trim(), idCours, idGroupe, idSection: theme, dateLimite: instant, regle, fermeture, points: avecPoints ? pointsSaisis(points) : [] });
    } catch (erreur) {
      if (reponsePerdue(erreur)) devoir = await retrouver({ idCours, idGroupe, titre: propre, instant });
      if (!devoir) {
        setEnvoi(false);
        if (devoirsFermes(erreur)) return setRefus(t('app.devoirsEnseignant.ferme'));
        if (pointsFermes(erreur)) return setRefus(t('app.devoirsEnseignant.pointsRefuses'));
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
          onPress={async () => { const choisi = await choisir(); if (choisi) setEnonce(choisi); }}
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
      {themes.length ? (
        <View className="gap-1">
          <Choix libelle={t('app.devoirsEnseignant.theme')} options={[{ id: null, nom: t('app.devoirsEnseignant.sansTheme') }, ...themes.map((s) => ({ id: s.id_section, nom: s.titre }))]} valeur={theme} onChoisir={setTheme} />
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.themeAide')}</Text>
        </View>
      ) : null}
      <ChoixEcheance libelle={t('app.devoirsEnseignant.dateLimite')} libelleHeure={t('app.devoirsEnseignant.heure')} valeur={limite} erreur={erreurs.date} onChanger={(v) => { setLimite(v); effacer('date'); }} />
      <ChoixRegle valeur={suite} erreur={erreurs.fermeture} onChanger={(v) => { setSuite(v); effacer('fermeture'); }} />
      {avecPoints ? <ChampsPoints lignes={points} aide={t(repris ? 'app.devoirsEnseignant.pointsRepris' : 'app.devoirsEnseignant.pointsAide')} onChanger={(v) => { touches.current = true; setPoints(v); }} /> : null}
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.devoirsEnseignant.confirmation', { groupe: nomGroupe || '' })}</Text>
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <ProgressionEnvoi pourcent={pourcent} onArreter={arreter} />
      <BoutonEnvoi titre={t('app.devoirsEnseignant.publier')} onPress={() => pendant(publier)} envoi={envoi} />
      {envoi ? null : (
        <Appui onPress={onAnnuler} accessibilityRole="button" accessibilityLabel={t('app.devoirsEnseignant.annuler')} className="min-h-12 items-center justify-center">
          <Text className="font-demi text-sm text-lettre-attenuee">{t('app.devoirsEnseignant.annuler')}</Text>
        </Appui>
      )}
    </View>
  );
}
