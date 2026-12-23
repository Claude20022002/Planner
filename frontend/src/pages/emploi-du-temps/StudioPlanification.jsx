/**
 * Studio de planification, écrans en lecture (EDT-09 E2). La page assemble : la vue, l'entité et la semaine vivent
 * dans l'adresse (`?vue=groupe&id=12&semaine=2035-01-08`), la lecture dans `useSemaineStudio`, le reste dans les
 * composants de `components/studio-planification`. Rien ne s'écrit depuis cette page.
 */
import { useMemo } from 'react';
import { Stack, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ZonesStudio from '../../components/studio-planification/ZonesStudio.jsx';
import BandeauStudio from '../../components/studio-planification/BandeauStudio.jsx';
import EtatSemaine from '../../components/studio-planification/EtatSemaine.jsx';
import GrilleSemaine from '../../components/studio-planification/GrilleSemaine.jsx';
import useSemaineStudio from '../../components/studio-planification/useSemaineStudio.js';
import useGroupesStudio from '../../components/studio-planification/useGroupesStudio.js';
import { aujourdhuiIso, dateValide, formaterDate } from '../../components/studio-planification/formats.js';
import { dateDuJour, lundiDe, modeleGrille } from '../../components/studio-planification/modeleGrille.js';

const TYPES = ['groupe', 'enseignant', 'salle'];

export default function StudioPlanification() {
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

  const aller = (suite) => setParams({ vue: type, ...(id ? { id: String(id) } : {}), semaine, ...suite });
  const message = ['pret', 'vide'].includes(lecture.etat)
    ? t('annonce.chargee', { date: formaterDate(semaine, i18n.language), nombre: lecture.nombre })
    : ['erreur', 'introuvable', 'interdit'].includes(lecture.etat) ? t(`etats.${lecture.etat}`) : '';

  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">{t('titre')}</Typography>
      <ZonesStudio
        occupe={lecture.etat === 'chargement'}
        message={message}
        bandeau={(idTitre) => (
          <BandeauStudio
            idTitre={idTitre} type={type} id={id} semaine={semaine} libelles={lecture.donnees?.libelles} groupes={groupes}
            onChoisir={(v, nouvelId) => setParams({ vue: v, ...(nouvelId ? { id: String(nouvelId) } : {}), semaine })}
            onSemaine={(jours) => aller({ semaine: dateDuJour(semaine, jours) })}
          />
        )}
        grille={(idTitre) => (montrerGrille
          ? <GrilleSemaine modele={modele} libelles={donnees.libelles} vue={donnees.vue} idTitre={idTitre} />
          : <EtatSemaine etat={lecture.etat} onReessayer={lecture.recharger} />)}
      />
    </Stack>
  );
}
