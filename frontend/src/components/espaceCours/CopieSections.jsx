import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, FormControlLabel, FormGroup, FormLabel } from '@mui/material';
import { ContentCopy } from '@mui/icons-material';
import { autresGroupes, GROUPES_COPIE_MAX, phraseCopie } from '../../../../shared/cours/section.js';
import { enseignantAPI } from '../../services/api';
import { espaceCoursAPI } from '../../services/espaceCours';
import { useToast } from '../../contexts/ToastContext';

const cible = { minHeight: 44 };
// Le bilan prend une phrase de plus quand des sections sont laissées telles quelles : 4 s ne suffisent pas pour le lire
const LECTURE_LONGUE = 12_000;

/** Fenêtre de la copie : les groupes à cocher. `onCopier(ids)` rend une promesse ; un échec se lit ici et garde les choix. */
export function FenetreCopie({ ouvert, groupes, onFermer, onCopier }) {
  const { t } = useTranslation();
  const [choisis, setChoisis] = useState([]);
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    if (!ouvert) return;
    setChoisis([]);
    setErreur('');
  }, [ouvert]);

  const basculer = (id) => setChoisis((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const valider = async (e) => {
    e.preventDefault();
    if (!choisis.length || enCours) return;
    setEnCours(true);
    setErreur('');
    try {
      await onCopier(choisis);
    } catch (echec) {
      // Un refus se lit tel quel ; sinon la réponse s'est perdue, et recommencer ne double rien
      const refusee = echec.status >= 400 && echec.status < 500;
      setErreur(refusee ? echec.message : t('espaceCours.copie.nonConfirmee'));
    } finally {
      setEnCours(false);
    }
  };

  return (
    <Dialog open={ouvert} onClose={onFermer} fullWidth maxWidth="xs" component="form" onSubmit={valider}>
      <DialogTitle>{t('espaceCours.copie.titre')}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>{t('espaceCours.copie.aide')}</DialogContentText>
        <FormControl component="fieldset" variant="standard">
          <FormLabel component="legend">{t('espaceCours.copie.groupes')}</FormLabel>
          <FormGroup>
            {groupes.map((g) => (
              <FormControlLabel
                key={g.id}
                label={g.nom}
                sx={cible}
                disabled={!choisis.includes(g.id) && choisis.length >= GROUPES_COPIE_MAX}
                control={<Checkbox checked={choisis.includes(g.id)} onChange={() => basculer(g.id)} />}
              />
            ))}
          </FormGroup>
        </FormControl>
        {erreur && <Alert severity="warning" sx={{ mt: 2 }}>{erreur}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button sx={cible} onClick={onFermer}>{t('common.cancel')}</Button>
        <Button type="submit" variant="contained" sx={cible} disabled={!choisis.length || enCours}>{t(enCours ? 'espaceCours.copie.enCours' : 'espaceCours.copie.copier')}</Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Copier les sections de la classe vers les autres groupes du prof dans ce module (MOB-24) : un bouton,
 * à côté de « Nouvelle section ». Rien ne s'affiche si le prof n'a pas d'autre groupe, ou si ses classes ne se lisent pas.
 */
export default function CopieSections({ idCours, idGroupe }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [classes, setClasses] = useState(null);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    let actif = true;
    enseignantAPI
      .mesClasses()
      .then((lues) => actif && setClasses(lues))
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, []);

  const groupes = autresGroupes(classes, idCours, idGroupe);
  if (!groupes.length) return null;

  const copier = async (ids) => {
    const bilan = await espaceCoursAPI.copierSections(idCours, idGroupe, ids);
    toast.success(phraseCopie((cle, valeurs) => t(`espaceCours.copie.${cle}`, valeurs), bilan), { duration: bilan.laissees ? LECTURE_LONGUE : undefined });
    setOuvert(false);
  };

  return (
    <>
      <Button startIcon={<ContentCopy />} onClick={() => setOuvert(true)} sx={{ ...cible, textTransform: 'none' }}>
        {t('espaceCours.copie.titre')}
      </Button>
      <FenetreCopie ouvert={ouvert} groupes={groupes} onFermer={() => setOuvert(false)} onCopier={copier} />
    </>
  );
}
