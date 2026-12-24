// Rôle : déclaration d'absence de l'enseignant pour la journée de la séance (MOB-16, lot 1b) : date préremplie, motif requis, portée annoncée avant l'envoi et reçu daté.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatDayLabel } from '../../../../shared/session.js';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import { declarerAbsence } from './api';
import { rappelSeance, textesSeance, titreSeance } from './textes';

const LIEN = 'min-h-12 items-center justify-center rounded-petit px-4';

/**
 * La déclaration vaut pour la journée du calendrier : la date de la séance est préremplie et reste
 * modifiable. Tous les créneaux de l'enseignant ce jour-là seront bloqués et la scolarité prévenue,
 * dits avant l'envoi. Le motif est exigé avant tout appel ; en cas d'échec, la date et le motif
 * saisis restent affichés, et le reçu reprend la date enregistrée par le serveur.
 */
export default function DeclarerAbsence({ seance, onRetour }) {
  const { i18n } = useTranslation();
  const langue = i18n.language;
  const tx = textesSeance(langue);
  const [date, setDate] = useState(seance?.date ?? '');
  const [motif, setMotif] = useState('');
  const [erreurMotif, setErreurMotif] = useState('');
  const [echec, setEchec] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState('');
  const jour = date ? formatDayLabel(date, langue) : '';

  const envoyer = async () => {
    if (envoi) return;
    const propre = motif.trim();
    if (!propre) {
      setErreurMotif(tx.motifRequis);
      annoncer(tx.motifRequis);
      return;
    }
    setEnvoi(true);
    setEchec(false);
    try {
      const reponse = await declarerAbsence(date, propre);
      setRecu(reponse?.absence?.date_debut || date);
    } catch {
      setEchec(true);
    } finally {
      setEnvoi(false);
    }
  };

  if (recu) {
    return (
      <View className="gap-4 px-4 pb-4">
        <Text className="font-demi text-base leading-6 text-lettre" accessibilityLiveRegion="polite">
          {tx.absenceEnvoyee(formatDayLabel(recu, langue))}
        </Text>
        <Appui onPress={onRetour} accessibilityRole="button" accessibilityLabel={tx.retour} exterieur="self-start" className={LIEN}>
          <Text className="font-demi text-base text-accent">{tx.retour}</Text>
        </Appui>
      </View>
    );
  }

  return (
    <View className="gap-3 px-4 pb-4">
      <View className="gap-1">
        <Text className="font-demi text-base text-lettre">{titreSeance(seance)}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{rappelSeance(seance, langue)}</Text>
      </View>
      <ChampDate
        libelle={tx.date}
        valeur={date}
        onChoisir={(iso) => {
          setDate(iso);
          setEchec(false);
        }}
      />
      <ChampTexte
        libelle={tx.motif}
        value={motif}
        multiline
        erreur={erreurMotif}
        onChangeText={(valeur) => {
          setMotif(valeur);
          if (erreurMotif) setErreurMotif('');
        }}
      />
      {jour ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.confirmationAbsence(jour)}</Text> : null}
      {echec ? <ErreurAction>{tx.erreurAbsence}</ErreurAction> : null}
      <BoutonEnvoi titre={tx.declarerAbsence} onPress={envoyer} envoi={envoi} />
      <Appui
        onPress={onRetour}
        disabled={envoi}
        accessibilityRole="button"
        accessibilityLabel={tx.retour}
        accessibilityState={{ disabled: envoi }}
        exterieur="self-start"
        className={LIEN}
      >
        <Text className="font-demi text-base text-accent">{tx.retour}</Text>
      </Appui>
    </View>
  );
}
