/** Assemble l’accueil des applications, sa recherche locale et ses deux états vides. */
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import { navigationFor } from '../components/layouts/navigation';
import { useAuth } from '../contexts/AuthContext';
import { construireApplications, filtrerApplications } from '../components/applications/catalogue';
import EnteteApplications from '../components/applications/EnteteApplications';
import GrilleApplications from '../components/applications/GrilleApplications';
import { useAccesProjets } from '../components/projets-filiere/useAccesProjets';

export default function Applications() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const champRecherche = useRef(null);
  const accesProjets = useAccesProjets(user);
  const navigation = navigationFor(user);
  if (accesProjets) navigation.push({ items: [{ key: 'projetsFiliere.titre', path: '/projets-filiere' }] });
  const catalogue = construireApplications(navigation);
  const applications = filtrerApplications(catalogue, recherche, t);
  const effacerRecherche = () => {
    setRecherche('');
    champRecherche.current?.focus();
  };

  return (
    <DashboardLayout>
      <Box sx={{ maxInlineSize: '68rem', marginInline: 'auto', paddingBlock: { xs: 2, md: 4 }, textAlign: 'center' }}>
        <EnteteApplications prenom={user?.prenom} />
        {catalogue.length === 0 ? (
          <Typography role="status">{t('applications.catalogueVide')}</Typography>
        ) : (
          <>
            <Box sx={{ maxInlineSize: '34rem', marginInline: 'auto', marginBlockEnd: { xs: 3, md: 4 } }}>
              <TextField
                type="search"
                fullWidth
                inputRef={champRecherche}
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && recherche) effacerRecherche();
                }}
                placeholder={t('applications.indiceRecherche')}
                slotProps={{
                  htmlInput: { 'aria-label': t('applications.rechercher') },
                  input: {
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        aria-hidden="true"
                        sx={{
                          justifyContent: 'center',
                          flexShrink: 0,
                          inlineSize: 34,
                          blockSize: 34,
                          maxHeight: 'none',
                          bgcolor: 'action.hover',
                          borderRadius: 1,
                          color: 'text.secondary',
                        }}
                      >
                        <Search size={19} />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', minBlockSize: 52, paddingInlineStart: 1 },
                  '& .MuiOutlinedInput-input': {
                    fontSize: '1rem',
                    textAlign: 'start',
                    '&::placeholder': { opacity: 1, color: 'text.secondary' },
                  },
                }}
              />
              <Typography role="status" variant="body2" color="text.secondary" sx={{ marginBlockStart: 1 }}>
                {t('applications.resultats', { count: applications.length })}
              </Typography>
            </Box>
            {applications.length ? (
              <GrilleApplications applications={applications} enRecherche={Boolean(recherche.trim())} />
            ) : (
              <Box sx={{ paddingBlock: 3, borderBlockStart: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ marginBlockEnd: 1 }}>{t('applications.vide')}</Typography>
                <Button onClick={effacerRecherche} sx={{ minBlockSize: 44 }}>{t('applications.effacer')}</Button>
              </Box>
            )}
          </>
        )}
      </Box>
    </DashboardLayout>
  );
}
