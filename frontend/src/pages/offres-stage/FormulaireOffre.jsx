import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { DEVISES, OFFRE_STAGE, manquesPourPublier } from '../../../../shared/offresStage.js';

/**
 * Formulaire d'une offre de stage (STA-01) : le contenu, la filière et le niveau, les dates, le
 * prix et son moyen de postuler. Le bouton publier n'est ouvert qu'à une offre complète.
 *
 * Le prix et la devise vont ensemble : la devise se choisit dès qu'une gratification est saisie, et
 * s'efface quand le montant l'est (décision du chef du 26 nov.).
 */
export default function FormulaireOffre({ champ, filieres, user, controle, publiabe, envoi, onModifierChamp, onFermer, onEnregistrer }) {
  const { t } = useTranslation();
  const champVide = !champ.titre && !champ.entreprise && !champ.ville && !champ.description;
  const montantSaisi = String(champ.gratification ?? '').trim() !== '';
  const motifPrix = ['dates', 'gratification', 'devise', 'lien', 'email'].includes(controle.motif);
  const sansCandidature = manquesPourPublier({ lien_candidature: champ.lien_candidature, contact_email: champ.contact_email }).length > 0;

  return (
    <Dialog open onClose={onFermer} maxWidth="md" fullWidth>
      <DialogTitle>{champ.id ? t('offresStage.modifier') : t('offresStage.nouvelle')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {t('offresStage.form.titreSection')}
          </Typography>
          <TextField
            label={`${t('offresStage.champTitre')} *`}
            value={champ.titre}
            onChange={(e) => onModifierChamp('titre', e.target.value)}
            inputProps={{ maxLength: OFFRE_STAGE.titreMax }}
            autoFocus
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label={`${t('offresStage.entreprise')} *`}
              value={champ.entreprise}
              onChange={(e) => onModifierChamp('entreprise', e.target.value)}
              inputProps={{ maxLength: OFFRE_STAGE.entrepriseMax }}
              sx={{ flex: 1 }}
            />
            <TextField
              label={`${t('offresStage.ville')} *`}
              value={champ.ville}
              onChange={(e) => onModifierChamp('ville', e.target.value)}
              inputProps={{ maxLength: OFFRE_STAGE.villeMax }}
              sx={{ flex: 1 }}
            />
          </Stack>
          <TextField
            label={`${t('offresStage.description')} *`}
            value={champ.description}
            onChange={(e) => onModifierChamp('description', e.target.value)}
            multiline
            minRows={4}
            inputProps={{ maxLength: OFFRE_STAGE.descriptionMax }}
            helperText={`${champ.description.trim().length} / ${OFFRE_STAGE.descriptionMax}`}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField select label={t('offresStage.filiere')} value={champ.id_filiere} onChange={(e) => onModifierChamp('id_filiere', e.target.value)} sx={{ flex: 1 }}>
              {user?.role === 'admin' && <MenuItem value="">{t('offresStage.toutesFilieres')}</MenuItem>}
              {filieres.map((filiere) => (
                <MenuItem key={filiere.id_filiere} value={filiere.id_filiere}>
                  {filiere.code_filiere ? `${filiere.code_filiere} · ${filiere.nom_filiere}` : filiere.nom_filiere}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('offresStage.niveau')}
              value={champ.niveau}
              onChange={(e) => onModifierChamp('niveau', e.target.value)}
              inputProps={{ maxLength: OFFRE_STAGE.niveauMax }}
              placeholder="2A, 3A…"
              sx={{ flex: 1 }}
            />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              type="date"
              label={t('offresStage.debut')}
              value={champ.debut}
              onChange={(e) => onModifierChamp('debut', e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="date"
              label={t('offresStage.fin')}
              value={champ.fin}
              onChange={(e) => onModifierChamp('fin', e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label={t('offresStage.gratification')}
              value={champ.gratification}
              onChange={(e) => onModifierChamp('gratification', e.target.value)}
              inputProps={{ inputMode: 'decimal' }}
              helperText={t('offresStage.gratificationAide')}
              sx={{ flex: 2 }}
            />
            <TextField
              select
              label={t('offresStage.devise')}
              value={montantSaisi ? champ.devise : ''}
              onChange={(e) => onModifierChamp('devise', e.target.value)}
              disabled={!montantSaisi}
              helperText={montantSaisi ? undefined : t('offresStage.form.deviseAide')}
              sx={{ flex: 1 }}
            >
              <MenuItem value="">{t('offresStage.deviseChoisir')}</MenuItem>
              {DEVISES.map((devise) => (
                <MenuItem key={devise} value={devise}>
                  {devise}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6, pt: 1 }}>
            {t('offresStage.form.contactSection')}
          </Typography>
          <TextField
            label={t('offresStage.lien')}
            value={champ.lien_candidature}
            onChange={(e) => onModifierChamp('lien_candidature', e.target.value)}
            inputProps={{ maxLength: OFFRE_STAGE.lienMax }}
            placeholder="https://"
          />
          <TextField
            label={t('offresStage.courriel')}
            value={champ.contact_email}
            onChange={(e) => onModifierChamp('contact_email', e.target.value)}
            inputProps={{ maxLength: OFFRE_STAGE.emailMax }}
            type="email"
          />
          {!champVide && motifPrix && <Alert severity="warning">{t('offresStage.form.invalide')}</Alert>}
          {sansCandidature && <Alert severity="info">{t('offresStage.form.sansCandidature')}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onFermer}>{t('common.cancel')}</Button>
        <Button variant="outlined" onClick={() => onEnregistrer(false)} disabled={Boolean(controle.motif) || envoi}>
          {t('offresStage.enregistrer')}
        </Button>
        {champ.statut !== 'publiee' && (
          <Button variant="contained" onClick={() => onEnregistrer(true)} disabled={!publiabe || envoi}>
            {t('offresStage.enregistrerPublier')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
