// Rôle : formulaire d'une annonce au groupe (MOB-16, lot 2), commun à l'onglet Annonces et à l'avis de retard : public confirmé avant l'envoi, champs requis, refus et réponse perdue sans perdre la saisie.
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { chargerAnnoncesClasse, ecrireAnnonceClasse, joindrePieceAnnonce, phrasePlafond } from './annonces';
import { retrouverPublication } from './cibles';
import { choisirPieceAnnonce } from './choix';
import ChampTexte from '../formulaire/ChampTexte';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import Appui from '../ui/Appui';
import ErreurAction from '../ui/ErreurAction';
import { annoncer } from '../ui/annoncer';
import { phraseRefus } from '../refus/phrase';

/** Réponse perdue : pas de statut (réseau, délai) ou erreur du serveur. Le refus d'un 4xx, lui, est sûr. */
const reponsePerdue = (erreur) => !erreur?.statut || erreur.statut >= 500 || erreur.statut === 408;

/**
 * `nomGroupe` : le nom confirmé par le serveur (ou celui de la fiche si les cibles n'ont pas pu être lues) ;
 * `options` : e-mail et pièce jointe (l'onglet), absents de l'avis de retard ; `verifier` : contrôle propre
 * à l'appelant, lu avant les champs (l'heure du retard) ; `onPubliee` : l'annonce est partie.
 */
export default function FormulaireAnnonce({ idGroupe, nomGroupe, titreInitial = '', corpsInitial = '', options = true, verifier, onPubliee }) {
  const { t, i18n } = useTranslation();
  const [titre, setTitre] = useState(titreInitial);
  const [corps, setCorps] = useState(corpsInitial);
  const [courriel, setCourriel] = useState(false);
  const [piece, setPiece] = useState(null);
  const [erreurs, setErreurs] = useState({});
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const champsManquants = () => {
    const propres = { titre: titre.trim(), corps: corps.trim() };
    const manque = {};
    if (!propres.titre) manque.titre = t('app.classes.titreRequis');
    if (!propres.corps) manque.corps = t('app.classes.messageRequis');
    return { propres, manque };
  };

  // ErreurAction annonce le refus elle-même ; les erreurs de champ sont muettes : annoncées ici
  const echouer = (phrase) => setRefus(phrase);

  const publier = async () => {
    if (envoi) return;
    setRefus('');
    const avantTout = verifier?.() || '';
    if (avantTout) return echouer(avantTout);
    const { propres, manque } = champsManquants();
    setErreurs(manque);
    if (manque.titre || manque.corps) return annoncer(manque.titre || manque.corps);
    setEnvoi(true);
    let creee;
    try {
      creee = await ecrireAnnonceClasse({ idGroupe, titre: propres.titre, corps: propres.corps, envoyerEmail: options && courriel });
    } catch (erreur) {
      if (erreur?.code === 'ANNONCES_EMAIL_QUOTA' || erreur?.statut === 429) echouer(phrasePlafond(i18n.language));
      else if (erreur?.statut === 403) echouer(t('app.classes.refusGroupe'));
      else if (reponsePerdue(erreur)) {
        // Avant toute nouvelle tentative : l'annonce est peut-être partie
        const retrouvee = await chargerAnnoncesClasse(nomGroupe).then((liste) => retrouverPublication(liste, { titre: propres.titre, nomGroupe }), () => null);
        if (retrouvee) {
          setEnvoi(false);
          return onPubliee?.();
        }
        echouer(t('app.classes.publicationNonConfirmee'));
      } else echouer(phraseRefus(t, erreur, 'app.classes.publicationNonConfirmee'));
      setEnvoi(false);
      return undefined;
    }
    try {
      if (options && piece && creee?.id) await joindrePieceAnnonce({ id: creee.id, uri: piece.uri, nom: piece.nom, type: piece.type, octets: piece.octets });
    } catch (erreur) {
      setEnvoi(false);
      return echouer(phraseRefus(t, erreur, 'app.classes.publicationNonConfirmee'));
    }
    setEnvoi(false);
    return onPubliee?.();
  };

  return (
    <View className="gap-3">
      <ChampTexte
        libelle={t('app.classes.titreAnnonce')}
        value={titre}
        erreur={erreurs.titre}
        onChangeText={(v) => {
          setTitre(v);
          if (erreurs.titre) setErreurs((e) => ({ ...e, titre: '' }));
        }}
      />
      <ChampTexte
        libelle={t('app.classes.texteAnnonce')}
        value={corps}
        multiline
        erreur={erreurs.corps}
        onChangeText={(v) => {
          setCorps(v);
          if (erreurs.corps) setErreurs((e) => ({ ...e, corps: '' }));
        }}
      />
      {options ? (
        <>
          <View className="min-h-12 flex-row items-center justify-between">
            <Text className="font-texte text-base text-lettre">{t('app.classes.courriel')}</Text>
            <Switch value={courriel} onValueChange={setCourriel} accessibilityLabel={t('app.classes.courriel')} />
          </View>
          <Appui onPress={async () => setPiece(await choisirPieceAnnonce())} accessibilityRole="button" accessibilityLabel={t('app.classes.piece')} className="min-h-12 justify-center">
            <Text className="font-texte text-base text-lettre">{piece?.nom || t('app.classes.piece')}</Text>
          </Appui>
        </>
      ) : null}
      {nomGroupe ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.classes.publicAnnonce', { groupe: nomGroupe })}</Text> : null}
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <BoutonEnvoi titre={t('app.classes.publierAnnonce')} onPress={publier} envoi={envoi} />
    </View>
  );
}
