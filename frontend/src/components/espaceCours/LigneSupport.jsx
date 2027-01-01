import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Chip, IconButton, ListItem, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Divider, Tooltip } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import { domaineDe, familleDuSupport, tailleCourte } from './iconeSupport';
import { localeEcran } from '../../utils/dates';
import { etatOuverture } from '../../utils/ouverture';
import PastilleOuverture from './PastilleOuverture';

/**
 * Un support dans sa section. Toute la ligne ouvre le support ; le menu « ⋮ » (auteur ou
 * administration seulement) modifie le titre et le descriptif, masque, déplace, publie dans la Bibliothèque ou retire.
 * Les actions suivent la ligne dans le flux, pas en `secondaryAction` : MUI place celle-ci
 * par `right`, qui ne suit pas `dir="rtl"` (le projet n'a pas de greffon rtl).
 */
export default function LigneSupport({ support, gere, sections, idSection, premier, dernier, onOuvrir, onAction }) {
  const { t, i18n } = useTranslation();
  const [ancre, setAncre] = useState(null);
  const locale = localeEcran(i18n.language);
  const { Icone, libelle } = familleDuSupport(support);
  const date = support.createdAt ? new Date(support.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : null;
  const auteur = support.auteur ? `${support.auteur.prenom ?? ''} ${support.auteur.nom ?? ''}`.trim() : null;
  const details = [
    support.type === 'lien' ? domaineDe(support.url) : t(`espaceCours.familles.${libelle}`, libelle),
    tailleCourte(support.taille, locale),
    gere && auteur ? t('espaceCours.parAuteur', { auteur }) : null,
    date,
  ].filter(Boolean).join(' · ');

  const action = (nom, valeur) => () => {
    setAncre(null);
    onAction(nom, support, valeur);
  };
  // Seule l'icône s'atténue : un texte pâli ne se lit plus assez (contraste AA), l'étiquette dit déjà l'état
  const accessible = support.visible && ['libre', 'ouvert'].includes(etatOuverture(support).etat);
  const autresSections = sections.filter((s) => s.id_section !== idSection);

  return (
    <ListItem disablePadding sx={{ textAlign: 'start' }}>
      <ListItemButton onClick={() => onOuvrir(support)} sx={{ flex: 1, borderRadius: 1, textAlign: 'start' }}>
        <ListItemIcon sx={{ minWidth: 44, color: 'primary.main', opacity: accessible ? 1 : 0.6 }}>
          <Icone aria-hidden="true" />
        </ListItemIcon>
        <ListItemText
          primary={
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Box component="span" sx={{ fontWeight: 500 }}>{support.titre}</Box>
              {!support.visible && <Chip size="small" label={t('espaceCours.masque')} variant="outlined" />}
              {gere && <PastilleOuverture element={support} />}
              {gere && support.dans_bibliotheque && (
                <Tooltip title={t('espaceCours.dansBibliothequeAide')}>
                  <Chip size="small" label={t('espaceCours.dansBibliotheque')} color="primary" variant="outlined" />
                </Tooltip>
              )}
            </Box>
          }
          secondary={support.description ? <><Box component="span" sx={{ display: 'block', color: 'text.primary', overflowWrap: 'anywhere' }}>{support.description}</Box>{details}</> : details}
        />
      </ListItemButton>
      {gere && support.modifiable ? (
        <IconButton aria-label={t('espaceCours.actionsSupport', { titre: support.titre })} onClick={(e) => setAncre(e.currentTarget)}>
          <MoreVert />
        </IconButton>
      ) : null}
      <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
        <MenuItem onClick={action('modifier')}>{t('espaceCours.modifier')}</MenuItem>
        <MenuItem onClick={action('visibilite')}>{t(support.visible ? 'espaceCours.masquer' : 'espaceCours.afficher')}</MenuItem>
        <MenuItem onClick={action('ouverture')}>{t('espaceCours.ouverture.action')}</MenuItem>
        {!premier && <MenuItem onClick={action('monter')}>{t('espaceCours.monter')}</MenuItem>}
        {!dernier && <MenuItem onClick={action('descendre')}>{t('espaceCours.descendre')}</MenuItem>}
        {autresSections.map((s) => (
          <MenuItem key={s.id_section} onClick={action('deplacer', s.id_section)}>
            {t('espaceCours.deplacerVers', { section: s.titre })}
          </MenuItem>
        ))}
        {support.type === 'document' && support.visible && !support.dans_bibliotheque && <MenuItem onClick={action('publier')}>{t('espaceCours.publier')}</MenuItem>}
        <Divider />
        <MenuItem onClick={action('retirer')} sx={{ color: 'error.main' }}>{t('espaceCours.retirer')}</MenuItem>
      </Menu>
    </ListItem>
  );
}
