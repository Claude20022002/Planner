// Rôle : demande de report d'une séance par son enseignant titulaire (MOB-16, lot 1b) : date à venir, créneaux libres lus au serveur, motif requis, reçu ou état en cours ; la séance garde son créneau jusqu'à validation.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Circle from 'lucide-react-native/icons/circle';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { dansJours } from '../../../../shared/dates.js';
import { formatDayLabel } from '../../../../shared/session.js';
import { deA } from '../../quand';
import { useTheme } from '../../theme';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte, { Libelle } from '../../formulaire/ChampTexte';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import Icone from '../../ui/Icone';
import EnvoiReussi from '../../ui/EnvoiReussi';
import { annoncer } from '../../ui/annoncer';
import { envoyerDemandeReport, propositionsReport } from './api';
import { rappelSeance, textesSeance, titreSeance } from './textes';

const LIEN = 'min-h-12 items-center justify-center rounded-petit px-4';
const CRC = 'min-h-12 flex-row items-center gap-3 rounded-petit border px-3';

/** Étiquette lue d'un créneau proposé : jour, heures, salle */
const etiquetteCreneau = (p, langue) =>
  [p?.date ? formatDayLabel(p.date, langue) : '', deA(p?.heure_debut, p?.heure_fin, langue), p?.nom_salle].filter(Boolean).join(', ');

/**
 * Seules les dates à venir sont proposées (le serveur refuse aujourd'hui et le passé). Les créneaux
 * libres de la date choisie sont relus à chaque changement de date ; une réponse arrivée après un
 * changement de date, ou après la fermeture, est ignorée. Un 409 (« demande déjà en cours ») affiche
 * cet état sans nouvelle demande ; un 422 (créneau pris entre-temps) relit la liste. En cas d'échec,
 * la date, le créneau et le motif saisis restent affichés.
 */
export default function DemanderReport({ seance, onRetour, onEnvoyee }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const langue = i18n.language;
  const tx = textesSeance(langue);
  const [date, setDate] = useState(() => dansJours(1));
  const [propositions, setPropositions] = useState([]);
  const [choix, setChoix] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreurCreneaux, setErreurCreneaux] = useState('');
  const [motif, setMotif] = useState('');
  const [erreurMotif, setErreurMotif] = useState('');
  const [erreurEnvoi, setErreurEnvoi] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState('');
  const numero = useRef(0);

  // Les états ne changent qu'à la réponse : une réponse d'une date quittée (ou arrivée après la fermeture) est ignorée
  const charger = useCallback(
    (jour) => {
      const n = ++numero.current;
      return propositionsReport(seance.id, jour).then(
        (resultat) => {
          if (n !== numero.current) return;
          const liste = Array.isArray(resultat?.propositions) ? resultat.propositions : [];
          setPropositions(liste);
          setChoix(liste[0]?.id_creneau ?? null);
          setErreurCreneaux('');
          setChargement(false);
        },
        (erreur) => {
          if (n !== numero.current) return;
          setPropositions([]);
          setChoix(null);
          setErreurCreneaux(erreur?.code === 'RESEAU' ? tx.horsLigne : tx.erreurCreneaux);
          setChargement(false);
        }
      );
    },
    [seance.id, tx]
  );

  useEffect(() => {
    charger(date);
    return () => {
      numero.current += 1;
    };
  }, [charger, date]);

  const relire = () => {
    setChargement(true);
    setErreurCreneaux('');
    charger(date);
  };

  const changerDate = (iso) => {
    if (!iso || iso === date) return;
    setDate(iso);
    setPropositions([]);
    setChoix(null);
    setErreurCreneaux('');
    setErreurEnvoi('');
    setChargement(true);
  };

  const choisir = (idCreneau) => {
    setChoix(idCreneau);
    setErreurEnvoi('');
  };

  const envoyer = async () => {
    if (envoi) return;
    const propre = motif.trim();
    if (!propre) {
      setErreurMotif(tx.motifRequis);
      annoncer(tx.motifRequis);
      return;
    }
    if (choix == null) return;
    setEnvoi(true);
    setErreurEnvoi('');
    try {
      const creee = await envoyerDemandeReport({ idAffectation: seance.id, date, idCreneau: choix, motif: propre });
      onEnvoyee?.(creee && typeof creee === 'object' && creee.id_affectation != null ? creee : { id_affectation: seance.id, statut_demande: 'en_attente' });
      setRecu('envoyee');
    } catch (erreur) {
      if (erreur?.statut === 409) {
        onEnvoyee?.({ id_affectation: seance.id, statut_demande: 'en_attente' });
        setRecu('en_cours');
      } else {
        setErreurEnvoi(tx.erreurReport);
        if (erreur?.statut === 422) relire();
      }
    } finally {
      setEnvoi(false);
    }
  };

  if (recu) {
    return (
      <View className="gap-4 px-4 pb-4">
        {recu === 'en_cours' ? (
          <Text className="font-demi text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{tx.etats.en_attente}</Text>
        ) : <EnvoiReussi>{tx.reportEnvoyee}</EnvoiReussi>}
        <Appui onPress={onRetour} accessibilityRole="button" accessibilityLabel={tx.retour} exterieur="self-start" className={LIEN}>
          <Text className="font-demi text-base text-accent">{tx.retour}</Text>
        </Appui>
      </View>
    );
  }

  const raison = chargement ? tx.chargement : erreurCreneaux || (choix == null ? tx.aucunCreneau : '');

  return (
    <View className="gap-3 px-4 pb-4">
      <View className="gap-1">
        <Text className="font-demi text-base text-lettre">{titreSeance(seance)}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{rappelSeance(seance, langue)}</Text>
      </View>
      <ChampDate libelle={tx.date} valeur={date} min={dansJours(1)} depart={date} onChoisir={changerDate} />
      <View className="gap-2">
        <Libelle>{tx.nouveauCreneau}</Libelle>
        {chargement ? (
          <View className="flex-row items-center gap-2" accessibilityRole="progressbar">
            <ActivityIndicator color={couleurs.accent} />
            <Text className="font-texte text-sm text-lettre-attenuee" accessibilityLiveRegion="polite">{tx.chargement}</Text>
          </View>
        ) : erreurCreneaux ? (
          <View className="gap-2">
            <ErreurAction>{erreurCreneaux}</ErreurAction>
            <Appui onPress={relire} accessibilityRole="button" accessibilityLabel={tx.reessayer} exterieur="self-start" className={LIEN}>
              <Text className="font-demi text-base text-accent">{tx.reessayer}</Text>
            </Appui>
          </View>
        ) : propositions.length === 0 ? (
          <Text className="font-texte text-base text-lettre-attenuee">{tx.aucunCreneau}</Text>
        ) : (
          <View accessibilityRole="radiogroup" accessibilityLabel={tx.nouveauCreneau} className="gap-2">
            {propositions.map((p) => {
              const actif = choix === p.id_creneau;
              return (
                <Appui
                  key={p.id_creneau}
                  onPress={() => choisir(p.id_creneau)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  accessibilityLabel={etiquetteCreneau(p, langue)}
                  className={`${CRC} ${actif ? 'border-accent bg-accent/10' : 'border-filet bg-cellule'}`}
                >
                  <Icone de={actif ? CircleCheck : Circle} taille={20} couleur={actif ? couleurs.accent : couleurs.lettreAttenuee} />
                  <View className="flex-1 gap-1">
                    <Text className="font-demi text-base text-lettre">{deA(p.heure_debut, p.heure_fin, langue)}</Text>
                    {p.nom_salle ? <Text className="font-texte text-sm text-lettre-attenuee">{p.nom_salle}</Text> : null}
                  </View>
                </Appui>
              );
            })}
          </View>
        )}
      </View>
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
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.confirmationReport}</Text>
      {erreurEnvoi ? <ErreurAction>{erreurEnvoi}</ErreurAction> : null}
      <BoutonEnvoi titre={tx.envoyerDemande} onPress={envoyer} envoi={envoi} raison={raison} />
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
