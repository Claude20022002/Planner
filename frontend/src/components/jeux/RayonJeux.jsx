/** Rôle : un rayon du catalogue des jeux : un titre et ses cartes, chacune cliquable en entier (MOB-25 lot C). */
import { Box, ButtonBase, LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import { imageDuJeu, phraseDuJeu } from './rayons';

// L'image grandit un peu au survol et au clavier ; rien ne bouge si l'ordinateur demande moins d'animations
const carte = {
  display: 'block',
  width: '100%',
  height: '100%',
  textAlign: 'start',
  borderRadius: `${ds.radius.md}px`,
  '& img': { transition: `transform ${ds.motion.normal}s ${ds.motion.ease}` },
  '&:hover img, &.Mui-focusVisible img': { transform: 'scale(1.04)' },
  '@media (prefers-reduced-motion: reduce)': {
    '& img': { transition: 'none' },
    '&:hover img, &.Mui-focusVisible img': { transform: 'none' },
  },
};

/** Une carte : l'image, le titre, puis l'accroche ou l'avancement. */
function CarteJeu({ jeu, avancement, onChoisir }) {
  const { t, i18n } = useTranslation();
  const { reussis = 0, total = 0 } = jeu.progression ?? {};
  return (
    <ButtonBase onClick={() => onChoisir(jeu)} sx={carte}>
      <Box sx={{ overflow: 'hidden', borderRadius: `${ds.radius.md}px`, aspectRatio: avancement ? '19 / 10' : '1', bgcolor: ds.board.ground }}>
        <Box component="img" src={imageDuJeu(jeu.code)} alt="" width={512} height={512} loading="lazy" sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
      </Box>
      <Typography component="span" sx={{ display: 'block', mt: 1, fontWeight: 600 }}>{libelle(jeu.titre, i18n.language)}</Typography>
      <Typography component="span" variant="body2" color="text.secondary" sx={{ display: 'block' }}>
        {avancement ? t('catalogueJeux.reussis', { count: reussis, total }) : phraseDuJeu(jeu, i18n.language)}
      </Typography>
      {avancement && <LinearProgress aria-hidden variant="determinate" value={total ? Math.round((100 * reussis) / total) : 0} sx={{ mt: 0.75, height: 6, borderRadius: 3 }} />}
    </ButtonBase>
  );
}

/** `avancement` : cartes larges avec les défis réussis (« Reprendre »). */
export default function RayonJeux({ id, titre, jeux, avancement = false, onChoisir }) {
  return (
    <Box component="section" aria-labelledby={id}>
      <Typography id={id} variant="h3" component="h3" sx={{ mb: 1.5 }}>{titre}</Typography>
      <Box component="ul" sx={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${avancement ? 260 : 170}px), 1fr))`, gap: 2.5, m: 0, p: 0, listStyle: 'none' }}>
        {jeux.map((jeu) => (
          <Box component="li" key={jeu.code} sx={{ maxWidth: avancement ? 380 : 240 }}>
            <CarteJeu jeu={jeu} avancement={avancement} onChoisir={onChoisir} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
