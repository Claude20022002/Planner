import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import BlocSeances from '../../components/dashboard/BlocSeances';
import FileATraiter from '../../components/dashboard/FileATraiter';
import BlocSemaine from '../../components/dashboard/BlocSemaine';
import BlocSuivi from '../../components/dashboard/BlocSuivi';
import BlocAVenir from '../../components/dashboard/BlocAVenir';
import BlocUsage from '../../components/dashboard/BlocUsage';
import VoletLignes from '../../components/dashboard/VoletLignes';
import FiltresTableau from '../../components/dashboard/FiltresTableau';
import { moisEnCours } from '../../components/dashboard/periodes';

/** La file des décisions précède les indicateurs. Le panneau passe à côté sur grand écran. */
const grille = {
  display: 'grid',
  gap: { xs: 2, md: 3 },
  alignItems: 'start',
  gridTemplateColumns: {
    xs: 'minmax(0, 1fr)',
    md: 'repeat(2, minmax(0, 1fr))',
    lg: 'minmax(260px, 1fr) minmax(576px, 2fr)',
  },
  gridTemplateAreas: {
    xs: '"b" "c" "d" "e" "f" "a"',
    md: '"b b" "c d" "e f" "a a"',
    lg: '"b a" "c d" "e f"',
  },
};

/**
 * Tableau de bord de l'administration (UIX-11) : six blocs indépendants, chacun avec sa période ;
 * un clic sur un chiffre ouvre le volet de ses lignes. La page ne charge plus rien elle-même.
 */
export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Le chiffre dont le volet est ouvert : { chiffre, titre, periode, periodeTexte }, ou null
  const [volet, setVolet] = useState(null);
  const [moisChoisi, choisirMois] = useState('');
  const [campus, choisirCampus] = useState(null);
  const moisCourant = moisEnCours();
  const mois = moisChoisi || moisCourant;
  const ouvrir = useCallback((v) => setVolet(v), []);
  const fermer = useCallback(() => setVolet(null), []);

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: 2, mb: { xs: 2, md: 3 } }}>
        <FiltresTableau mois={mois} moisCourant={moisCourant} choisirMois={choisirMois} campus={campus} choisirCampus={choisirCampus} />
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/gestion/affectations')}>
          {t('tableauDeBord.planifierSeance')}
        </Button>
      </Box>

      <Box sx={grille}>
        <Box sx={{ gridArea: 'b', minWidth: 0 }}>
          <FileATraiter />
        </Box>
        <Box sx={{ gridArea: 'c', minWidth: 0 }}>
          <BlocSemaine ouvrir={ouvrir} />
        </Box>
        <Box sx={{ gridArea: 'd', minWidth: 0 }}>
          <BlocSuivi key={mois} ouvrir={ouvrir} mois={mois} moisCourant={moisCourant} />
        </Box>
        <Box sx={{ gridArea: 'e', minWidth: 0 }}>
          <BlocAVenir ouvrir={ouvrir} />
        </Box>
        <Box sx={{ gridArea: 'f', minWidth: 0 }}>
          <BlocUsage key={mois} ouvrir={ouvrir} mois={mois} moisCourant={moisCourant} />
        </Box>
        <Box sx={{ gridArea: 'a', minWidth: 0 }}>
          <BlocSeances key={campus?.id_campus ?? 'tous'} campus={campus} />
        </Box>
      </Box>

      <VoletLignes chiffre={volet?.chiffre ?? null} titre={volet?.titre} periode={volet?.periode} periodeTexte={volet?.periodeTexte} onFermer={fermer} />
    </DashboardLayout>
  );
}
