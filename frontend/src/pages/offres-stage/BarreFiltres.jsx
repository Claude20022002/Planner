import { MenuItem, Stack, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { STATUTS_OFFRE_STAGE } from '../../../../shared/offresStage.js';

/**
 * Filtres de la liste des offres de stage (STA-01) : recherche, filière, niveau et, pour ceux qui
 * publient, le statut. Un filtre vide ne filtre rien.
 */
export default function BarreFiltres({
  filieres,
  niveaux,
  peutPublier,
  recherche,
  onRecherche,
  idFiliere,
  onFiliere,
  niveau,
  onNiveau,
  statut,
  onStatut,
}) {
  const { t } = useTranslation();

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
      <TextField
        size="small"
        value={recherche}
        onChange={(e) => onRecherche(e.target.value)}
        placeholder={t('offresStage.rechercher')}
        sx={{ flex: 1, minWidth: 220 }}
      />
      <TextField size="small" select value={idFiliere} onChange={(e) => onFiliere(e.target.value)} label={t('offresStage.filiere')} sx={{ minWidth: 200 }}>
        <MenuItem value="">{t('offresStage.toutesFilieres')}</MenuItem>
        {filieres.map((filiere) => (
          <MenuItem key={filiere.id_filiere} value={filiere.id_filiere}>
            {filiere.code_filiere ? `${filiere.code_filiere} · ${filiere.nom_filiere}` : filiere.nom_filiere}
          </MenuItem>
        ))}
      </TextField>
      <TextField size="small" select value={niveau} onChange={(e) => onNiveau(e.target.value)} label={t('offresStage.niveau')} sx={{ minWidth: 160 }}>
        <MenuItem value="">{t('offresStage.tousNiveaux')}</MenuItem>
        {niveaux.map((valeur) => (
          <MenuItem key={valeur} value={valeur}>
            {valeur}
          </MenuItem>
        ))}
      </TextField>
      {peutPublier && (
        <TextField size="small" select value={statut} onChange={(e) => onStatut(e.target.value)} label={t('offresStage.statut')} sx={{ minWidth: 160 }}>
          <MenuItem value="">{t('offresStage.tousStatuts')}</MenuItem>
          {STATUTS_OFFRE_STAGE.map((valeur) => (
            <MenuItem key={valeur} value={valeur}>
              {t(`offresStage.statuts.${valeur}`)}
            </MenuItem>
          ))}
        </TextField>
      )}
    </Stack>
  );
}
