/**
 * La ligne commune de « Mes cours », d'un cours et d'« À faire » (COU-16, lot 3) : un rond, un titre, ses détails,
 * un état. Toute la ligne est un lien (`vers`), un bouton (`onOuvrir`) ou un simple texte.
 */
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { CheckCircleOutline, ChevronRight, Schedule } from '@mui/icons-material';
import { couleurs as charte } from '../../../../shared/charte/index.js';

const LARGE = '@media (min-width: 700px)';
const TAILLE_TETE = 44;
const TONS = { retard: { Icone: Schedule, couleur: 'warning.main' }, fait: { Icone: CheckCircleOutline, couleur: 'success.main' } };

/** Rond d'icône, décoratif ; `fort` : ce qui se rend (devoir, projet), sur le bleu pâle de la charte */
export function Rond({ Icone, fort = false }) {
  return (
    <Box aria-hidden="true" sx={{ inlineSize: TAILLE_TETE, blockSize: TAILLE_TETE, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: fort ? charte['bleu-pale'] : 'background.default', color: fort ? charte['bleu-nuit'] : 'text.secondary' }}>
      <Icone sx={{ fontSize: 22 }} />
    </Box>
  );
}

/** L'état d'un devoir ou une date : l'icône et la phrase, jamais la seule couleur (RI-20) */
function Etat({ etat }) {
  if (!etat?.texte) return null;
  const { Icone, couleur } = TONS[etat.ton] ?? {};
  return (
    <Typography component="span" variant="body2" sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, color: couleur ?? 'text.secondary', fontWeight: couleur ? 600 : 400 }}>
      {Icone && <Icone aria-hidden="true" sx={{ fontSize: '1.125rem', marginBlockStart: '0.1em', flexShrink: 0 }} />}
      <span>{etat.texte}</span>
    </Typography>
  );
}

const enveloppe = ({ vers, onOuvrir, fenetre }) => {
  if (vers) return { component: RouterLink, to: vers };
  if (onOuvrir) return { component: 'button', type: 'button', onClick: onOuvrir, 'aria-haspopup': fenetre ? 'dialog' : undefined };
  return { component: 'div' };
};

/**
 * `details` : textes sous le titre ; `etat` : { ton, texte }, à droite dès 700 px avec `etatADroite` ; `nouveau` : la
 * nouveauté écrite ; `fenetre` : la ligne ouvre une fenêtre. Sans chevron, elle ouvre un fichier ou un site.
 * `bdi` : un titre français garde son numéro devant lui sur un écran en arabe.
 */
export default function LigneCours({ tete, titre, details = [], etat, etatADroite = false, nouveau, chevron = true, vers, onOuvrir, fenetre = false }) {
  const active = Boolean(vers || onOuvrir);
  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        '&:not(:first-of-type)::before': { content: '""', position: 'absolute', insetBlockStart: 0, insetInlineStart: TAILLE_TETE + 28, insetInlineEnd: 0, borderBlockStart: '1px solid', borderColor: 'divider' },
      }}
    >
      <Box
        {...enveloppe({ vers, onOuvrir, fenetre })}
        sx={{
          display: 'flex', alignItems: 'center', gap: 1.5, inlineSize: '100%', boxSizing: 'border-box', minBlockSize: 64, paddingInline: 2, paddingBlock: 1.25,
          font: 'inherit', color: 'text.primary', textAlign: 'start', textDecoration: 'none', background: 'none', border: 0, borderRadius: '16px',
          ...(active && { cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, '&:focus-visible': { outlineOffset: '-3px' } }),
        }}
      >
        {tete}
        <Box component="span" sx={{ flex: 1, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: 0.25, overflowWrap: 'anywhere', ...(etatADroite && { [LARGE]: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 2 } }) }}>
          <Box component="span" sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, minInlineSize: 0 }}>
            <Typography component="span" variant="subtitle1" sx={{ lineHeight: 1.35 }}><bdi>{titre}</bdi></Typography>
            {details.filter(Boolean).map((ligne) => <Typography key={ligne} component="span" variant="body2" color="text.secondary"><bdi>{ligne}</bdi></Typography>)}
            {nouveau && <Typography component="span" variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>{nouveau}</Typography>}
          </Box>
          <Etat etat={etat} />
        </Box>
        {active && chevron && <ChevronRight aria-hidden="true" sx={{ flexShrink: 0, color: 'text.secondary', '[dir="rtl"] &': { transform: 'scaleX(-1)' } }} />}
      </Box>
    </Box>
  );
}
