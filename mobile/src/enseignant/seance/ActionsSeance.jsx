// Rôle : feuille des actions d'une séance pour l'enseignant (MOB-16, lots 1b et 2) : faire l'appel (MOB-02), écrire au groupe, prévenir d'un retard, déclarer une absence pour la journée, demander un report ; chaque action n'a que ses propres conditions.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import CalendarClock from 'lucide-react-native/icons/calendar-clock';
import CalendarOff from 'lucide-react-native/icons/calendar-off';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import Clock from 'lucide-react-native/icons/clock';
import Megaphone from 'lucide-react-native/icons/megaphone';
import { aujourdhui } from '../../../../shared/dates.js';
import { useAuth } from '../../auth/AuthContext';
import { peutFaireLAppel } from '../../appel/statuts';
import useMaintenant from '../../hooks/useMaintenant';
import { classeDeLaSeance } from '../../seance/donnees';
import { textesEnseignant } from '../textes';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import Feuille from '../../verre/Feuille';
import { chargerDemandesReport, demandeDeLaSeance, STATUTS_REPORT_EN_COURS } from './api';
import DeclarerAbsence from './DeclarerAbsence';
import DemanderReport from './DemanderReport';
import PrevenirRetard from './PrevenirRetard';
import { peutPrevenirRetard } from './retard';
import { rappelSeance, textesSeance, titreSeance } from './textes';

const BOUTON = 'min-h-12 flex-row items-center justify-center gap-2 rounded-petit px-4';

/**
 * Montée seulement quand elle est ouverte, comme la feuille d'une date.
 * L'appel suit `peut_appeler` et le jour de la séance (MOB-02) ; le report n'est proposé qu'au
 * titulaire, pour une séance à venir qui n'est pas annulée et sans demande en cours ; l'absence
 * vaut pour la journée du calendrier, quel que soit l'enseignant de la séance.
 */
export default function ActionsSeance({ seance, fermer }) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const { utilisateur } = useAuth() ?? {};
  const langue = i18n.language;
  const tx = textesSeance(langue);
  const txEnseignant = textesEnseignant(langue);
  const [mode, setMode] = useState('actions');
  const [demandes, setDemandes] = useState([]);
  const idUtilisateur = utilisateur?.id_user ?? null;
  const titulaire = idUtilisateur != null && String(seance.teacherId) === String(idUtilisateur);
  const maintenant = useMaintenant([seance]);

  // Les demandes de l'enseignant disent si un report est déjà en cours sur cette séance (le serveur refuse un doublon, 409)
  useEffect(() => {
    if (!titulaire) return undefined;
    let fini = false;
    chargerDemandesReport(idUtilisateur).then(
      (liste) => !fini && setDemandes(liste),
      () => {}
    );
    return () => {
      fini = true;
    };
  }, [titulaire, idUtilisateur]);

  const demande = demandeDeLaSeance(demandes, seance.id);
  const etat = demande?.statut_demande && tx.etats[demande.statut_demande] ? demande.statut_demande : null;
  const reportEnCours = Boolean(demande && STATUTS_REPORT_EN_COURS.includes(demande.statut_demande));
  const appel = peutFaireLAppel(seance);
  const report = titulaire && seance.status !== 'annule' && Boolean(seance.date) && seance.date >= aujourdhui() && !reportEnCours;
  const absence = Boolean(seance.date);
  const classe = classeDeLaSeance(seance);
  const retard = peutPrevenirRetard(seance, idUtilisateur, maintenant);
  const TITRES = { absence: tx.titreAbsence, report: tx.demanderReport, retard: tx.prevenirRetard };
  const titre = TITRES[mode] ?? tx.actions;
  const retour = () => setMode('actions');

  return (
    <Feuille titre={titre} fermer={fermer} clavier={mode !== 'actions'}>
      {mode === 'absence' ? <DeclarerAbsence seance={seance} onRetour={retour} /> : null}
      {mode === 'retard' ? <PrevenirRetard seance={seance} onRetour={retour} /> : null}
      {mode === 'report' ? (
        <DemanderReport
          seance={seance}
          onRetour={retour}
          onEnvoyee={(nouvelle) => setDemandes((liste) => [nouvelle, ...(Array.isArray(liste) ? liste : [])])}
        />
      ) : null}
      {mode === 'actions' ? (
        <View className="gap-3 px-4 pb-4">
          <View className="gap-1">
            <Text className="font-demi text-base text-lettre">{titreSeance(seance)}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{rappelSeance(seance, langue)}</Text>
          </View>
          {appel ? (
            <Appui
              haptique
              onPress={() => {
                fermer?.();
                router.push(`/appel/${seance.id}`);
              }}
              accessibilityRole="button"
              accessibilityLabel={txEnseignant.appel.faire}
              className={`${BOUTON} bg-accent`}
            >
              <Icone de={ClipboardCheck} taille={20} couleur={couleurs.surAccent} />
              <Text className="font-gras text-base text-sur-accent">{txEnseignant.appel.faire}</Text>
            </Appui>
          ) : null}
          {classe ? (
            <Appui
              onPress={() => {
                fermer?.();
                router.push(`/classes/${classe.idCours}-${classe.idGroupe}?partie=annonces&ecrire=1`);
              }}
              accessibilityRole="button"
              accessibilityLabel={tx.ecrireGroupe}
              className={`${BOUTON} border border-filet`}
            >
              <Icone de={Megaphone} taille={20} couleur={couleurs.accent} />
              <Text className="font-demi text-base text-accent">{tx.ecrireGroupe}</Text>
            </Appui>
          ) : null}
          {retard ? (
            <Appui onPress={() => setMode('retard')} accessibilityRole="button" accessibilityLabel={tx.prevenirRetard} className={`${BOUTON} border border-filet`}>
              <Icone de={Clock} taille={20} couleur={couleurs.accent} />
              <Text className="font-demi text-base text-accent">{tx.prevenirRetard}</Text>
            </Appui>
          ) : null}
          {etat ? (
            <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{tx.etats[etat]}</Text>
          ) : null}
          {report ? (
            <Appui onPress={() => setMode('report')} accessibilityRole="button" accessibilityLabel={tx.demanderReport} className={`${BOUTON} border border-filet`}>
              <Icone de={CalendarClock} taille={20} couleur={couleurs.accent} />
              <Text className="font-demi text-base text-accent">{tx.demanderReport}</Text>
            </Appui>
          ) : null}
          {absence ? (
            <Appui onPress={() => setMode('absence')} accessibilityRole="button" accessibilityLabel={tx.declarerAbsence} className={`${BOUTON} border border-filet`}>
              <Icone de={CalendarOff} taille={20} couleur={couleurs.accent} />
              <Text className="font-demi text-base text-accent">{tx.declarerAbsence}</Text>
            </Appui>
          ) : null}
        </View>
      ) : null}
    </Feuille>
  );
}
