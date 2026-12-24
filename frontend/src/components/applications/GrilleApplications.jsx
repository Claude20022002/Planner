/** Centre les tuiles et gère la navigation entre leurs liens. */
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { useTranslation } from 'react-i18next';
import TuileApplication from './TuileApplication';
import { destinationFleche } from './navigationTuiles';

export default function GrilleApplications({ applications, enRecherche }) {
  const { t } = useTranslation();
  const [derniereActive, choisirApplication] = useState(null);
  const active = applications.find((app) => app.id === derniereActive) ?? applications[0];

  const deplacerFocus = (event) => {
    if (!event.key.startsWith('Arrow') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!event.target.matches('[data-lien-application]')) return;

    const liste = event.currentTarget;
    const liens = [...liste.querySelectorAll('[data-lien-application]')];
    const style = getComputedStyle(liste);
    const colonnes = Number(style.getPropertyValue('--colonnes-applications'));
    const destination = destinationFleche(event.key, liens.indexOf(event.target), liens.length, colonnes, style.direction);
    event.preventDefault();
    liens[destination]?.focus();
  };

  return (
    <Box component="nav" aria-label={t('applications.navigation')}>
      <Box
        component="ul"
        role="list"
        onKeyDown={deplacerFocus}
        sx={(theme) => ({
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'start',
          '--colonnes-applications': 1,
          '--ecart-applications': theme.spacing(3),
          [`@media (700px <= width < ${theme.breakpoints.values.lg}px)`]: { '--colonnes-applications': 3 },
          [theme.breakpoints.up('md')]: { '--ecart-applications': theme.spacing(4) },
          [theme.breakpoints.up('lg')]: { '--colonnes-applications': 6 },
          gap: 'var(--ecart-applications)',
          padding: 0,
          margin: 0,
          listStyle: 'none',
        })}
      >
        {applications.map((app) => (
          <Box
            key={app.id}
            component="li"
            onFocus={() => choisirApplication(app.id)}
            sx={{
              flexBasis: 'calc((100% + var(--ecart-applications)) / var(--colonnes-applications) - var(--ecart-applications))',
              minInlineSize: 0,
              textAlign: 'center',
            }}
          >
            <TuileApplication
              application={app}
              chemin={enRecherche ? app.rubriques[0].path : app.chemin}
              tabIndex={app === active ? 0 : -1}
            />
            {enRecherche && <Raccourcis application={app} active={app === active} />}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function Raccourcis({ application, active }) {
  const { t } = useTranslation();
  // La Bibliothèque (StudyLib) est une autre application sur la même origine : un lien complet, pas le routeur
  const externe = (chemin) => chemin.startsWith('/biblio/');
  return (
    <Box component="ul" role="list" sx={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {application.rubriques.map((rubrique) => (
        <Box component="li" key={rubrique.path}>
          <Link
            {...(externe(rubrique.path) ? { href: rubrique.path } : { component: RouterLink, to: rubrique.path })}
            tabIndex={active ? undefined : -1}
            underline="hover"
            color="text.secondary"
            sx={{
              display: 'grid',
              placeItems: 'center',
              minBlockSize: 44,
              overflowWrap: 'anywhere',
              fontSize: '0.8125rem',
            }}
          >
            {t(rubrique.key)}
          </Link>
        </Box>
      ))}
    </Box>
  );
}
