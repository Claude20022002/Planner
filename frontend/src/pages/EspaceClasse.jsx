import { useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Breadcrumbs, Button, Link, Skeleton, Stack, Tab, Tabs } from '@mui/material';
import { Add, CreateNewFolder } from '@mui/icons-material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PageHeader from '../design-system/components/PageHeader';
import EmptyState from '../design-system/components/EmptyState';
import SectionCours from '../components/espaceCours/SectionCours';
import ZoneDepot from '../components/espaceCours/ZoneDepot';
import BilanDepot from '../components/espaceCours/BilanDepot';
import useLotDepot from '../components/espaceCours/useLotDepot';
import CopieSections from '../components/espaceCours/CopieSections';
import SaisieDialog from '../components/espaceCours/SaisieDialog';
import BibliothequeDialog from '../components/espaceCours/BibliothequeDialog';
import OngletAppel from '../components/espaceCours/OngletAppel';
import OngletEleves from '../components/espaceCours/OngletEleves';
import OngletSondages from '../components/espaceCours/OngletSondages';
import SondagesOuverts from '../components/espaceCours/SondagesOuverts';
import EntreeQuestions from '../components/questionsClasse/EntreeQuestions';
import useEspaceCours from '../hooks/useEspaceCours';
import useSondages from '../hooks/useSondages';
import { useAuth } from '../contexts/AuthContext';

const ONGLETS = ['supports', 'appel', 'eleves'];

/**
 * Espace de cours d'une classe (docs/archives/plans/espace-de-cours.md, § 5.2). L'enseignant y a trois
 * onglets : les supports rangés en sections, l'appel (séances et bilans) et les élèves (taux de
 * présence, export) ; l'onglet est gardé dans l'adresse. L'étudiant ne voit que les supports.
 * Quand l'école a allumé les sondages (lot EC-9), l'enseignant a un quatrième onglet, et l'étudiant
 * voit les sondages ouverts au-dessus des supports.
 */
export default function EspaceClasse() {
  const { idCours, idGroupe } = useParams();
  const [parametres, setParametres] = useSearchParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  // Fenêtre de saisie partagée par toutes les actions : une promesse résolue à la validation
  const [saisie, setSaisie] = useState(null);
  const resoudre = useRef(null);
  const saisir = (options) =>
    new Promise((resolve) => {
      resoudre.current = resolve;
      setSaisie(options);
    });
  const fermerSaisie = (valeurs) => {
    resoudre.current?.(valeurs);
    resoudre.current = null;
    setSaisie(null);
  };

  const { espace, erreur, charger, ouvrir, actionSupport, actionSection, nouvelleSection } = useEspaceCours(idCours, idGroupe, saisir);
  const depot = useLotDepot({ idCours, idGroupe, onRecharger: charger });
  const sondages = useSondages(idCours, idGroupe);
  // Section où épingler un document de la Bibliothèque (lot E-9) ; null : fenêtre fermée
  const [epinglerDans, setEpinglerDans] = useState(null);
  const agirSurSection = (nom, section) => (nom === 'bibliotheque' ? setEpinglerDans(section) : actionSection(nom, section));
  const gere = Boolean(espace?.gere);
  const sections = espace?.sections ?? [];
  const onglets = sondages.actif ? [...ONGLETS, 'sondages'] : ONGLETS;
  const panneauQuestions = ['questions', 'signalements'].includes(parametres.get('onglet'));
  const onglet = gere && onglets.includes(parametres.get('onglet')) ? parametres.get('onglet') : 'supports';
  const retour = user?.role === 'etudiant' ? { libelle: t('espaceCours.mesCours'), chemin: '/mes-cours' } : { libelle: t('classes.page.titre'), chemin: '/mes-classes' };
  const nomFichier = espace ? `presences-${espace.classe.code_cours}-${espace.classe.nom_groupe}.csv` : 'presences.csv';

  const deposer = (fichiers, options) => depot.demarrer({ fichiers, ...options });

  const supports = (
    <>
      {!gere && sondages.actif && <SondagesOuverts sondages={sondages.sondages} onRecharger={sondages.charger} />}
      {gere && (
        <BilanDepot lot={depot.lot} peutArreter={depot.peutArreter} onArreter={depot.arreter} onReprendre={depot.reprendre} onAbandonner={depot.abandonner} />
      )}
      {espace && sections.length === 0 && (
        <EmptyState
          title={t(gere ? 'espaceCours.videEnseignant' : 'espaceCours.videEtudiant')}
          description={gere ? t('espaceCours.videEnseignantAide') : undefined}
          icon={<Add />}
        />
      )}
      {gere && espace && sections.length === 0 && (
        <Box sx={{ mt: 2 }}>
          <ZoneDepot titreVide={t('espaceCours.general')} desactive={depot.occupe} onDeposer={deposer} />
        </Box>
      )}
      <Stack spacing={2}>
        {sections.map((s, i) => (
          <SectionCours
            key={s.id_section}
            section={s}
            sections={sections}
            gere={gere}
            premiere={i === 0}
            derniere={i === sections.length - 1}
            onOuvrir={ouvrir}
            onActionSupport={actionSupport}
            onActionSection={agirSurSection}
            onDeposer={deposer}
            depotOccupe={depot.occupe}
          />
        ))}
      </Stack>
      {/* « Nouvelle section » reste en classe vide, pour un lien ou un rangement avant le premier fichier. */}
      {gere && espace && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button startIcon={<CreateNewFolder />} onClick={nouvelleSection} sx={{ textTransform: 'none' }}>
            {t('espaceCours.nouvelleSection')}
          </Button>
          {sections.length > 0 && user?.role === 'enseignant' && <CopieSections idCours={idCours} idGroupe={idGroupe} />}
        </Box>
      )}
    </>
  );

  return (
    <DashboardLayout>
      <Breadcrumbs sx={{ mb: 1 }}>
        <Link component="button" underline="hover" color="inherit" onClick={() => navigate(retour.chemin)}>
          {retour.libelle}
        </Link>
        <span>{espace ? `${espace.classe.nom_cours} · ${espace.classe.nom_groupe}` : '…'}</span>
      </Breadcrumbs>
      <PageHeader title={espace?.classe.nom_cours ?? t('espaceCours.titrePage')} subtitle={espace ? `${espace.classe.code_cours} · ${espace.classe.nom_groupe}` : undefined} />

      {erreur && (
        <Alert severity={erreur.status === 404 ? 'info' : 'warning'} sx={{ mb: 2 }} action={erreur.status === 404 ? null : <Button onClick={charger}>{t('common.retry')}</Button>}>
          {erreur.status === 404 ? t('espaceCours.introuvable') : t('common.errorLoad')}
        </Alert>
      )}
      {!espace && !erreur && <Skeleton variant="rounded" height={180} />}

      <EntreeQuestions key={`${idCours}:${idGroupe}:${user?.id_user}`} idCours={idCours} idGroupe={idGroupe}
        groupe={espace?.classe.nom_groupe} role={user?.role} parametres={parametres} setParametres={setParametres} />

      {!panneauQuestions && gere && (
        <Tabs
          value={onglet}
          onChange={(_, valeur) => setParametres(valeur === 'supports' ? {} : { onglet: valeur }, { replace: true })}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          {onglets.map((o) => (
            <Tab key={o} value={o} label={t(`espaceCours.onglets.${o}`)} sx={{ textTransform: 'none', fontSize: '0.9375rem' }} />
          ))}
        </Tabs>
      )}

      {!panneauQuestions && espace && onglet === 'supports' && supports}
      {!panneauQuestions && gere && onglet === 'appel' && <OngletAppel idCours={idCours} idGroupe={idGroupe} />}
      {!panneauQuestions && gere && onglet === 'eleves' && <OngletEleves idCours={idCours} idGroupe={idGroupe} nomFichier={nomFichier} />}
      {!panneauQuestions && gere && onglet === 'sondages' && <OngletSondages idCours={idCours} idGroupe={idGroupe} sondages={sondages.sondages} onRecharger={sondages.charger} />}

      <SaisieDialog
        ouvert={Boolean(saisie)}
        titre={saisie?.titre}
        champs={saisie?.champs}
        libelleValider={saisie?.libelleValider}
        onFermer={() => fermerSaisie(null)}
        onValider={async (v) => fermerSaisie(v)}
      />
      <BibliothequeDialog idCours={idCours} idGroupe={idGroupe} section={epinglerDans} onFermer={() => setEpinglerDans(null)} onEpingle={charger} />
    </DashboardLayout>
  );
}
