/**
 * Studio de planification (EDT-09 E2, E3b). La page assemble : vue, entité et semaine dans l'adresse, lecture,
 * lot local, glisser et « Appliquer ». Rien n'est écrit avant « Appliquer ». Direction et observateur lisent
 * sans glisser ni commande d'écriture. Le `main` est celui de `DashboardLayout`.
 */
import { useCallback, useMemo, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import ZonesStudio from '../../components/studio-planification/ZonesStudio.jsx';
import BandeauStudio from '../../components/studio-planification/BandeauStudio.jsx';
import EtatSemaine from '../../components/studio-planification/EtatSemaine.jsx';
import VueSemaine from '../../components/studio-planification/VueSemaine.jsx';
import BarreSuivi from '../../components/studio-planification/BarreSuivi.jsx';
import VoletLot from '../../components/studio-planification/VoletLot.jsx';
import RangeeIndicateurs from '../../components/studio-planification/RangeeIndicateurs.jsx';
import useSemaineStudio from '../../components/studio-planification/useSemaineStudio.js';
import useGroupesStudio from '../../components/studio-planification/useGroupesStudio.js';
import useVerdictsGrille from '../../components/studio-planification/useVerdictsGrille.js';
import useRaisons from '../../components/studio-planification/useRaisons.js';
import useZonesStudio from '../../components/studio-planification/useZonesStudio.js';
import useGlisser from '../../components/studio-planification/useGlisser.js';
import { creneauDeLaPose } from '../../components/studio-planification/verdictsGrille.js';
import { messageDeLaBarre } from '../../components/studio-planification/messagesStudio.js';
import { messageDuPas } from '../../components/studio-planification/resumeIndicateurs.js';
import { aujourdhuiIso, dateValide } from '../../components/studio-planification/formats.js';
import { dateDuJour, lundiDe, modeleGrille } from '../../components/studio-planification/modeleGrille.js';
import { useAuth } from '../../contexts/AuthContext';
import { aDroit } from '../../utils/droits.js';

const TYPES = ['groupe', 'enseignant', 'salle'];

function ContenuStudio() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const { user } = useAuth();
  const peutEcrire = aDroit(user, 'planning.ecrire');
  const peutForcer = aDroit(user, 'planning.forcer');
  const [params, setParams] = useSearchParams();
  const type = TYPES.includes(params.get('vue')) ? params.get('vue') : 'groupe';
  const id = Number.parseInt(params.get('id'), 10) || null;
  const semaine = lundiDe(dateValide(params.get('semaine')) ? params.get('semaine') : aujourdhuiIso());
  const lecture = useSemaineStudio({ type, id, semaine });
  const groupes = useGroupesStudio();
  const { donnees } = lecture;
  const studio = useGlisser({
    donnees, type, id, semaine: donnees?.jeu?.semaine?.lundi ?? semaine,
    user, peutEcrire, peutForcer, onRecharger: lecture.recharger,
  });
  const jeuAffiche = studio.jeuLot ?? donnees?.jeu;
  const modele = useMemo(() => (donnees && jeuAffiche ? modeleGrille(jeuAffiche, donnees.vue) : null), [donnees, jeuAffiche]);
  const montrerGrille = modele && (lecture.etat === 'pret' || (lecture.etat === 'chargement' && lecture.nombre > 0));
  const [choix, setChoix] = useState({ pour: null, seance: null, caseAtteinte: null });
  const ici = choix.pour === donnees ? choix : { seance: null, caseAtteinte: null };
  const choisie = studio.saisie ?? ici.seance;
  const { verdicts, lent } = useVerdictsGrille({ donnees, modele, choisie, premiere: null, jeu: jeuAffiche });
  const raisons = useRaisons({ donnees: donnees && jeuAffiche ? { ...donnees, jeu: jeuAffiche } : donnees, choisie });
  const { setMessage } = studio;
  const choisir = useCallback((seance) => {
    if (seance) setMessage('');
    setChoix({ pour: donnees, seance, caseAtteinte: null });
  }, [donnees, setMessage]);
  const annoncer = useCallback((laCase) => {
    setMessage('');
    setChoix((c) => ({ ...c, caseAtteinte: laCase }));
  }, [setMessage]);
  const changerVue = useCallback((v, nouvelId) => setParams({ vue: v, ...(nouvelId ? { id: String(nouvelId) } : {}), semaine }), [setParams, semaine]);
  const changerSemaine = useCallback((jours) => setParams({ vue: type, ...(id ? { id: String(id) } : {}), semaine: dateDuJour(semaine, jours) }), [
    setParams, type, id, semaine]);
  const surToucheStudio = useZonesStudio(changerSemaine);

  const deposer = useCallback((seance, laCase, verdict, salle = seance.id_salle) => {
    const origine = donnees?.jeu.seances.find((s) => s.id_affectation === seance.id_affectation) ?? seance;
    const idCreneau = creneauDeLaPose(jeuAffiche, seance, laCase);
    const decision = studio.deposer(origine, { ...laCase, id_creneau: idCreneau, id_salle: salle ?? null }, verdict);
    if (decision.action === 'refuser') {
      const raison = verdict ? raisons.courte(verdict) : '';
      studio.setMessage([t('glisser.refuse'), raison].filter(Boolean).join(' '));
    }
    studio.setSaisie(null);
    return decision;
  }, [donnees, jeuAffiche, studio, raisons, t]);

  const message = studio.message || messageDuPas(t, i18n.language, studio.pas, studio.chiffres, type) || messageDeLaBarre(t, i18n.language, {
    lecture, semaine, choisie, caseAtteinte: ici.caseAtteinte, verdicts, lent, raisonCourte: raisons.courte,
  });

  return (
    <Stack
      spacing={2} onKeyDown={surToucheStudio} aria-keyshortcuts="F6 Shift+F6"
      sx={{
        containerType: 'inline-size', containerName: 'studio',
        '& [data-zone-studio]:focus-visible, & [data-zone-studio] section:focus-visible, & [data-zone-studio] [role="region"]:focus-visible': {
          outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2,
        },
      }}
    >
      <Typography component="h1" variant="h5">{t('titre')}</Typography>
      {montrerGrille && studio.chiffres && (
        <Box data-zone-studio="indicateurs"><RangeeIndicateurs chiffres={studio.chiffres} vue={type} /></Box>
      )}
      <ZonesStudio
        occupe={lecture.etat === 'chargement'}
        message={message}
        bandeau={(idTitre) => (
          <BandeauStudio
            idTitre={idTitre} type={type} id={id} semaine={semaine} libelles={lecture.donnees?.libelles} groupes={groupes}
            onChoisir={changerVue} onSemaine={changerSemaine} peutEcrire={peutEcrire}
            peutAnnuler={studio.peutAnnuler} peutRefaire={studio.peutRefaire}
            onAnnuler={studio.annuler} onRefaire={studio.refaire}
          />
        )}
        grille={(idTitre) => (montrerGrille
          ? (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'minmax(0, 1fr)',
              '@container studio (min-width: 66rem)': { gridTemplateColumns: 'minmax(0, 1fr) minmax(14rem, 18rem)' },
            }}>
              <Box data-zone-studio="grille" role="group" aria-labelledby={idTitre} sx={{ minInlineSize: 0 }}>
                <VueSemaine
                  modele={modele} jeu={jeuAffiche} libelles={donnees.libelles} vue={donnees.vue} idTitre={idTitre}
                  choisie={choisie} verdicts={verdicts} lent={lent} raisons={raisons}
                  onChoisir={choisir} onAnnonce={annoncer} peutEcrire={peutEcrire} saisie={studio.saisie}
                  onSaisir={studio.setSaisie} onDeposer={deposer} forcage={studio.forcage}
                  onForcer={studio.confirmerForcage} onRenoncerForcage={() => studio.setForcage(null)}
                />
              </Box>
              <Box data-zone-studio="volet" sx={{ minInlineSize: 0 }}>
                <VoletLot lot={studio.lot} jeu={donnees.jeu} libelles={donnees.libelles} peutEcrire={peutEcrire} onRetirer={studio.retirer} />
              </Box>
            </Box>
          )
          : <Box data-zone-studio="grille" aria-labelledby={idTitre}><EtatSemaine etat={lecture.etat} onReessayer={lecture.recharger} /></Box>)}
      />
      {peutEcrire && studio.lot.cartes.length > 0 && (
        <Box data-zone-studio="suivi">
          <BarreSuivi
            nombre={studio.lot.cartes.length} peutAnnuler={studio.peutAnnuler} occupe={studio.envoi}
            onAnnuler={studio.annuler} onVider={studio.vider} onAppliquer={() => studio.appliquer(t, i18n.language)}
          />
        </Box>
      )}
    </Stack>
  );
}

export default function StudioPlanification() {
  return <DashboardLayout><ContenuStudio /></DashboardLayout>;
}
