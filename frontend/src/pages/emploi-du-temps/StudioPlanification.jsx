/**
 * Studio de planification, écrans en lecture (EDT-09 E2). La page assemble : la vue, l'entité et la semaine vivent
 * dans l'adresse (`?vue=groupe&id=12&semaine=2035-01-08`), la lecture dans `useSemaineStudio`, le reste dans les
 * composants de `components/studio-planification`. Rien ne s'écrit depuis cette page. Le `main` et le menu sont ceux de
 * `DashboardLayout`, hors du contenu : choisir une séance ou bouger le focus ne rend que le studio, pas toute la page.
 */
import { useCallback, useMemo, useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import ZonesStudio from '../../components/studio-planification/ZonesStudio.jsx';
import BandeauStudio from '../../components/studio-planification/BandeauStudio.jsx';
import EtatSemaine from '../../components/studio-planification/EtatSemaine.jsx';
import VueSemaine from '../../components/studio-planification/VueSemaine.jsx';
import useSemaineStudio from '../../components/studio-planification/useSemaineStudio.js';
import useGroupesStudio from '../../components/studio-planification/useGroupesStudio.js';
import useVerdictsGrille from '../../components/studio-planification/useVerdictsGrille.js';
import useRaisons from '../../components/studio-planification/useRaisons.js';
import { messageDeLaBarre } from '../../components/studio-planification/messagesStudio.js';
import { aujourdhuiIso, dateValide } from '../../components/studio-planification/formats.js';
import { dateDuJour, lundiDe, modeleGrille } from '../../components/studio-planification/modeleGrille.js';

const TYPES = ['groupe', 'enseignant', 'salle'];

function ContenuStudio() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const [params, setParams] = useSearchParams();
  const type = TYPES.includes(params.get('vue')) ? params.get('vue') : 'groupe';
  const id = Number.parseInt(params.get('id'), 10) || null;
  const semaine = lundiDe(dateValide(params.get('semaine')) ? params.get('semaine') : aujourdhuiIso());
  const lecture = useSemaineStudio({ type, id, semaine });
  const groupes = useGroupesStudio();
  const { donnees } = lecture;
  const modele = useMemo(() => (donnees ? modeleGrille(donnees.jeu, donnees.vue) : null), [donnees]);
  // Pendant une nouvelle lecture, la semaine affichée reste (la zone porte aria-busy) ; le squelette, seulement au début
  const montrerGrille = modele && (lecture.etat === 'pret' || (lecture.etat === 'chargement' && lecture.nombre > 0));
  // Le choix d'une séance et la case atteinte valent pour la semaine lue : une nouvelle lecture les efface
  const [choix, setChoix] = useState({ pour: null, seance: null, caseAtteinte: null });
  const ici = choix.pour === donnees ? choix : { seance: null, caseAtteinte: null };
  const { verdicts, lent } = useVerdictsGrille({ donnees, modele, choisie: ici.seance, premiere: null });
  const raisons = useRaisons({ donnees, choisie: ici.seance });
  // Rappels stables : les cases de la grille et le bandeau sont mémorisés
  const choisir = useCallback((seance) => setChoix({ pour: donnees, seance, caseAtteinte: null }), [donnees]);
  const annoncer = useCallback((laCase) => setChoix((c) => ({ ...c, caseAtteinte: laCase })), []);
  const changerVue = useCallback((v, nouvelId) => setParams({ vue: v, ...(nouvelId ? { id: String(nouvelId) } : {}), semaine }), [setParams, semaine]);
  const changerSemaine = useCallback((jours) => setParams({ vue: type, ...(id ? { id: String(id) } : {}), semaine: dateDuJour(semaine, jours) }), [
    setParams, type, id, semaine]);

  const message = messageDeLaBarre(t, i18n.language, {
    lecture, semaine, choisie: ici.seance, caseAtteinte: ici.caseAtteinte, verdicts, lent, raisonCourte: raisons.courte,
  });

  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">{t('titre')}</Typography>
      <ZonesStudio
        occupe={lecture.etat === 'chargement'}
        message={message}
        bandeau={(idTitre) => (
          <BandeauStudio
            idTitre={idTitre} type={type} id={id} semaine={semaine} libelles={lecture.donnees?.libelles} groupes={groupes}
            onChoisir={changerVue} onSemaine={changerSemaine}
          />
        )}
        grille={(idTitre) => (montrerGrille
          ? <VueSemaine
            modele={modele} libelles={donnees.libelles} vue={donnees.vue} idTitre={idTitre}
            choisie={ici.seance} verdicts={verdicts} lent={lent} raisons={raisons}
            onChoisir={choisir} onAnnonce={annoncer}
          />
          : <EtatSemaine etat={lecture.etat} onReessayer={lecture.recharger} />)}
      />
    </Stack>
  );
}

export default function StudioPlanification() {
  return <DashboardLayout><ContenuStudio /></DashboardLayout>;
}
