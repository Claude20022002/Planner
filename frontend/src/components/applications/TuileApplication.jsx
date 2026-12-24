/** Affiche le logo décoratif et le nom traduit d’une application autorisée. */
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ds } from '../../design-system/tokens';
import { logosApplications } from './logosApplications';

export default function TuileApplication({ application, chemin, tabIndex }) {
  const { t } = useTranslation();
  const { id } = application;
  // La Bibliothèque (StudyLib) est une autre application sur la même origine : un lien complet, pas le routeur
  const lien = chemin?.startsWith('/biblio/') ? { component: 'a', href: chemin } : { component: RouterLink, to: chemin };
  return (
    <Typography component="h3" sx={{ margin: 0, fontSize: '1rem', fontWeight: 400, lineHeight: 1.4 }}>
      <Box
        {...lien}
        data-lien-application=""
        tabIndex={tabIndex}
        sx={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxInlineSize: '100%',
          minInlineSize: 44,
          minBlockSize: 44,
          gap: 1,
          color: 'text.primary',
          textDecoration: 'none',
          borderRadius: `${ds.radius.md}px`,
          overflowWrap: 'anywhere',
          '&:hover .nom-application, &:focus-visible .nom-application': {
            textDecoration: 'underline',
            textUnderlineOffset: '0.16em',
          },
        }}
      >
        <Box
          component="span"
          data-tuile-application=""
          sx={(theme) => ({
            display: 'grid',
            placeItems: 'center',
            inlineSize: theme.spacing(14),
            maxInlineSize: '100%',
            aspectRatio: '1',
            borderRadius: `${ds.radius.dialogue}px`,
            bgcolor: 'background.paper',
            boxShadow: ds.shadow.card,
          })}
        >
          <Box
            component="img"
            src={logosApplications[id]}
            alt=""
            sx={{ inlineSize: '64%', blockSize: 'auto', aspectRatio: '1', objectFit: 'contain' }}
          />
        </Box>
        <Box component="span" className="nom-application">
          {t('applications.' + id + '.titre')}
        </Box>
      </Box>
    </Typography>
  );
}
