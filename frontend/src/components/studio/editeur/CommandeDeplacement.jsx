import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import { DragIndicator, OpenWith } from '@mui/icons-material';

/**
 * Une seule commande pour déplacer une carte ou une section : poignée (glisser natif),
 * menu « Déplacer » (pointeur sans glisser) et Alt+↑/↓ au clavier.
 */
export default function CommandeDeplacement({ nom, destinations, onDestination, onAlt, onGlisserDebut, onGlisserFin, desactive }) {
  const { t } = useTranslation();
  const [menu, setMenu] = useState(null);
  const clavier = (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    onAlt(e.key === 'ArrowUp' ? -1 : 1);
  };
  return (
    <>
      <Tooltip title={t('studio.editeur.deplacerAide')}>
        <IconButton
          size="small"
          disabled={desactive}
          draggable={!desactive}
          onDragStart={(e) => {
            e.dataTransfer.setData('text/plain', nom);
            e.dataTransfer.effectAllowed = 'move';
            onGlisserDebut?.();
          }}
          onDragEnd={() => onGlisserFin?.()}
          onKeyDown={clavier}
          aria-label={`${t('studio.editeur.poignee')} : ${nom}`}
          sx={{ cursor: desactive ? 'default' : 'grab', minWidth: 44, minHeight: 44 }}
        >
          <DragIndicator />
        </IconButton>
      </Tooltip>
      <IconButton
        size="small"
        disabled={desactive}
        onClick={(e) => setMenu(e.currentTarget)}
        onKeyDown={clavier}
        aria-label={`${t('studio.editeur.deplacer')} : ${nom}`}
        aria-haspopup="menu"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <OpenWith />
      </IconButton>
      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)} MenuListProps={{ 'aria-label': `${t('studio.editeur.deplacer')} : ${nom}` }}>
        {destinations.length === 0 && (
          <MenuItem disabled>
            <ListItemText>{t('studio.editeur.aucuneDestination')}</ListItemText>
          </MenuItem>
        )}
        {destinations.map((d) => (
          <MenuItem
            key={`${d.idSectionCible ?? 's'}-${d.indexCible}`}
            onClick={() => {
              setMenu(null);
              onDestination(d);
            }}
          >
            <ListItemIcon>
              <OpenWith fontSize="small" />
            </ListItemIcon>
            <ListItemText>{d.libelle}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
