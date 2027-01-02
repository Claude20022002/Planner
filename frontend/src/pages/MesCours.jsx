/**
 * « Mes cours » de l'étudiant (COU-16, lot 3) : « À faire » en première ligne, puis une ligne par cours, dans
 * l'ordre des prochaines séances. La Bibliothèque reste le lieu des documents de toute l'école.
 */
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton } from '@mui/material';
import { Checklist } from '@mui/icons-material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PageHeader from '../design-system/components/PageHeader';
import EmptyState from '../design-system/components/EmptyState';
import LigneCours, { Rond } from '../components/coursEtudiant/LigneCours';
import Partie, { Groupe } from '../components/coursEtudiant/Partie';
import Pastille from '../components/coursEtudiant/Pastille';
import { adresseCours, classerParSeance, nomDe, prochaineEcheance } from '../components/coursEtudiant/donneesCours';
import { direAFaire, direSeance, jour } from '../components/coursEtudiant/phrases';
import { useListeCours } from '../hooks/useCoursEtudiant';
import { classerAFaire, nomsDeMesClasses } from '../../../shared/cours/flux.js';
import { aujourdhui } from '../../../shared/dates.js';

/** Le prof et le groupe, la prochaine séance, puis une nouveauté au plus : l'échéance passe avant les supports. */
function LigneDuCours({ cours, seance, echeance, nouveaux }) {
  const { t, i18n } = useTranslation();
  const qui = [...cours.enseignants.map(nomDe), ...nomsDeMesClasses(cours.classes)].filter(Boolean).join(', ');
  const nouveaute = echeance
    ? t('coursEtudiant.devoir.avant', { date: jour(echeance, i18n.language) })
    : nouveaux > 0 && t('coursEtudiant.nouveauxSupports', { count: nouveaux });
  return <LigneCours tete={<Pastille cours={cours} />} titre={cours.nom_cours} details={[qui, seance && direSeance(seance, i18n.language, { court: true })]} nouveau={nouveaute} vers={adresseCours(cours)} />;
}

export default function MesCours() {
  const { t } = useTranslation();
  const { donnees, erreur, charger, nouveaux } = useListeCours();
  const { cours = [], aFaire } = donnees ?? {};
  const { avec, sans } = classerParSeance(cours, aujourdhui());
  const lignes = (liste, avecSeance) => liste.map((c) => (
    <LigneDuCours key={c.id_cours} cours={c} seance={avecSeance ? c.prochaine_seance : null} echeance={prochaineEcheance(aFaire?.devoirs, c.id_cours)} nouveaux={nouveaux[c.id_cours]} />
  ));

  return (
    <DashboardLayout>
      <PageHeader title={t('coursEtudiant.titre')} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
        {erreur && (
          <Alert severity="warning" action={<Button color="inherit" onClick={charger}>{t('coursEtudiant.reessayer')}</Button>}>
            {t('coursEtudiant.echec')}
          </Alert>
        )}
        {!donnees && !erreur && <Skeleton role="status" aria-label={t('coursEtudiant.chargement')} variant="rounded" height={120} />}
        {donnees && (aFaire.actif && (cours.length > 0 || aFaire.devoirs?.length > 0)) && (
          <Groupe>
            <LigneCours tete={<Rond Icone={Checklist} fort />} titre={t('coursEtudiant.aFaire.titre')} details={[aFaire.devoirs && direAFaire(classerAFaire(aFaire.devoirs), t)]} vers="/mes-cours/a-faire" />
          </Groupe>
        )}
        {donnees && cours.length === 0 && <EmptyState title={t('coursEtudiant.vide')} description={t('coursEtudiant.videAide')} />}
        {avec.length > 0 && <Groupe>{lignes(avec, true)}</Groupe>}
        {sans.length > 0 && <Partie titre={t('coursEtudiant.sansSeance')}>{lignes(sans, false)}</Partie>}
      </Box>
    </DashboardLayout>
  );
}
