// Rôle : carte « Demande en cours » de l’accueil (A5). Un appui ouvre la demande. Absente si close ou si la route est éteinte.
import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { heureCourte } from '../etudes/format';
import { motifDe, textesDemandes, titreDemande } from '../documents/demandes';
import { etapeDite } from '../ui/etapesDemande';
import Appui from '../ui/Appui';
import FriseDemande from '../ui/FriseDemande';
import useRafraichissement from '../hooks/useRafraichissement';
import { lireDemandeAccueil } from './demande';

export default function CarteDemande() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const tx = textesDemandes(i18n.language);
  const [demande, setDemande] = useState(null);
  const [heure, setHeure] = useState('');

  const charger = useCallback(() => {
    lireDemandeAccueil().then((lu) => {
      setDemande(lu.fermee ? null : lu.demande);
      setHeure(lu.heure ? heureCourte(lu.heure, i18n.language) : '');
    });
  }, [i18n.language]);

  useFocusEffect(useCallback(() => {
    charger();
  }, [charger]));
  useRafraichissement(charger);

  if (!demande) return null;
  const titre = titreDemande(demande, i18n.language, tx.titre);
  const motif = motifDe(i18n.language, demande.etat, demande);
  const dite = etapeDite(i18n.language, demande.etat);
  const detail = [dite, motif?.libelle, motif?.texte].filter(Boolean).join('. ');
  return (
    <Appui
      onPress={() => router.push(`/demandes/${demande.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${tx.carte}. ${titre}. ${detail}`}
      className="mx-4 mt-4 gap-2 rounded-petit bg-cellule px-4 py-3"
    >
      <Text className="font-demi text-sm text-lettre-attenuee">{tx.carte}</Text>
      <Text className="font-demi text-base text-lettre">{titre}</Text>
      <FriseDemande etat={demande.etat} tx={tx} langue={i18n.language} />
      {demande.etat === 'bloquee' || demande.etat === 'refusee' || demande.etat === 'retiree' ? (
        <Text className="font-demi text-sm text-lettre">{tx.etats[demande.etat]}</Text>
      ) : null}
      {motif ? <Text className="font-texte text-sm text-lettre">{[motif.libelle, motif.texte].filter(Boolean).join(', ')}</Text> : null}
      {heure ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.copieA(heure)}</Text> : null}
    </Appui>
  );
}
