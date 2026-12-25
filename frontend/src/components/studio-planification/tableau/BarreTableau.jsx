/**
 * Barre du tableau du jour (EDT-09 P1, pas 5 ; question 10) : « Chercher une séance » (locale : met en avant les
 * cartes qui répondent, dit leur nombre, Entrée va à la première), « Regrouper par », le campus (en Salles, s'il y en
 * a plusieurs), le zoom en trois crans et le plein écran (présent seulement si la piste S le gère). « Période » et
 * les filtres de filière et de niveau ne sont pas dans P1. Le nombre trouvé est la seule annonce de la barre
 * (`role="status"` à elle, rien de global).
 */
import { useId } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { REGROUPEMENTS } from './regroupements.js';
import { motsCherches } from './rechercheTableau.js';

const CRANS = [0.75, 1, 1.25];
const TOUS = '';

/**
 * @param {object} props t, recherche, onRecherche(texte), trouvees (nombre), onAllerPremiere(), regroupement,
 *   onRegroupement(r), campusListe ([{ id, nom }]), campus (id ou null), onCampus(id | null), zoom, onZoom(z),
 *   pleinEcran, onPleinEcran (facultatif)
 */
export default function BarreTableau({
  t, recherche, onRecherche, trouvees, onAllerPremiere, regroupement, onRegroupement, campusListe = [], campus,
  onCampus, zoom, onZoom, pleinEcran = false, onPleinEcran,
}) {
  const idResultat = useId();
  const cherche = motsCherches(recherche).length > 0;
  const resultat = !cherche ? '' : trouvees > 0 ? t('barre.resultats', { count: trouvees }) : t('barre.aucunResultat');
  const avecCampus = regroupement === 'salles' && campusListe.length > 1;
  return (
    <Box className="tdj-barre" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', mb: 1 }}>
      <TextField
        type="search" size="small" label={t('barre.chercher')} value={recherche}
        onChange={(e) => onRecherche(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || !trouvees) return;
          e.preventDefault();
          onAllerPremiere();
        }}
        slotProps={{ htmlInput: { 'aria-describedby': idResultat, autoComplete: 'off' } }}
        sx={{ minWidth: 220 }}
      />
      <Box component="span" id={idResultat} role="status" sx={{ fontSize: '0.875rem', minWidth: '10ch' }}>{resultat}</Box>
      <TextField
        select size="small" label={t('regrouper.titre')} value={regroupement}
        onChange={(e) => onRegroupement(e.target.value)} sx={{ minWidth: 170 }}
      >
        {REGROUPEMENTS.map((r) => <MenuItem key={r} value={r}>{t(`regrouper.${r}`)}</MenuItem>)}
      </TextField>
      {avecCampus && (
        <TextField
          select size="small" label={t('barre.campus')} value={campus ?? TOUS}
          onChange={(e) => onCampus(e.target.value === TOUS ? null : Number(e.target.value))} sx={{ minWidth: 170 }}
        >
          <MenuItem value={TOUS}>{t('barre.tousCampus')}</MenuItem>
          {campusListe.map((c) => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
        </TextField>
      )}
      <ToggleButtonGroup
        exclusive size="small" value={zoom} aria-label={t('barre.zoom')}
        onChange={(_, z) => { if (z != null) onZoom(z); }}
      >
        {CRANS.map((z) => (
          <ToggleButton key={z} value={z}>{t('barre.zoomValeur', { valeur: Math.round(z * 100) })}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      {onPleinEcran && (
        <Button variant="outlined" size="small" onClick={() => onPleinEcran(!pleinEcran)}>
          {t(pleinEcran ? 'barre.quitterPleinEcran' : 'barre.pleinEcran')}
        </Button>
      )}
    </Box>
  );
}
