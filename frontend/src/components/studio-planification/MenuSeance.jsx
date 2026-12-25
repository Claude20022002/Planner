/** Menu contextuel de la séance, ancré à la carte ou au point du clic droit. */
import { Menu, MenuItem } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function MenuSeance({ menu, onFermer, onDeplacer, onSalle }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.menuSeance' });

  return (
    <Menu
      open={Boolean(menu)} onClose={onFermer}
      anchorEl={menu?.ancre}
      anchorReference={menu?.position ? 'anchorPosition' : 'anchorEl'}
      anchorPosition={menu?.position}
      transitionDuration={0}
      slotProps={{ list: { 'aria-label': t('titre') } }}
    >
      <MenuItem onClick={() => onDeplacer(menu.seance)} sx={{ minBlockSize: 44 }}>{t('deplacer')}</MenuItem>
      {onSalle && <MenuItem onClick={() => onSalle(menu.seance)} sx={{ minBlockSize: 44 }}>{t('salle')}</MenuItem>}
    </Menu>
  );
}
