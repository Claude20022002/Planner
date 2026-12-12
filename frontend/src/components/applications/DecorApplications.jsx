/** Place les deux images décoratives sous le lanceur Applications. */
import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { fichierMarque } from '../common/choixMarque.js';
import fondApplications from './fond-applications.webp';

export default function DecorApplications() {
  const sombre = useTheme().palette.mode === 'dark';

  return (
    <Box
      dir="ltr"
      aria-hidden="true"
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 1,
        paddingInline: { xs: 2, md: 4 },
        paddingBlockEnd: { xs: 2, md: 3 },
        pointerEvents: 'none',
      }}
    >
      <Box
        component="img"
        src={fichierMarque(true, sombre)}
        alt=""
        width={989}
        height={256}
        fetchPriority="low"
        decoding="async"
        data-planner-fond=""
        sx={{ inlineSize: 'clamp(120px, 34vw, 176px)', blockSize: 'auto', flexShrink: 0, opacity: 0.09 }}
      />
      <Box
        component="img"
        src={fondApplications}
        alt=""
        width={640}
        height={427}
        fetchPriority="low"
        decoding="async"
        data-illustration-applications=""
        sx={{
          inlineSize: { xs: 'min(48vw, 12rem)', sm: 'min(36vw, 25rem)', lg: 'min(35vw, 31rem)' },
          blockSize: 'auto',
          minInlineSize: 0,
          opacity: sombre ? 0.32 : 0.72,
        }}
      />
    </Box>
  );
}
