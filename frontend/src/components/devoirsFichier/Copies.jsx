/**
 * Copies d'un devoir fichier (COU-02, lot b) : filtre, téléchargement avec le poids,
 * note y compris sans fichier, facultative (COU-18). Le retard est un mot.
 * En bas de la liste, valider sans note toutes les copies restantes.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { devoirsFichierAPI, ouvrirLien } from '../../services/devoirsFichier';
import { useConfirmation } from '../../contexts/ConfirmationContext';
import { useToast } from '../../contexts/ToastContext';
import { EtatsDevoir } from './etats';
import { appliquerErreur, aTraiter, estTraite, etatListe, lireNote, poidsLisible, trierCopies } from './phrases';

const cible = { minHeight: 44 };

export default function Copies({ idDevoir, copies, onNote }) {
  const { t } = useTranslation();
  const toast = useToast();
  const confirmer = useConfirmation();
  const unites = { ko: t('devoirsFichier.ko'), mo: t('devoirsFichier.mo') };
  const [filtre, setFiltre] = useState('');
  const [noteDe, setNoteDe] = useState(null);
  const [formulaire, setFormulaire] = useState({ valeur: '', commentaire: '', erreur: null });
  const [envoi, setEnvoi] = useState(false);

  const visibles = trierCopies(copies ?? []).filter((c) => `${c.prenom} ${c.nom}`.toLocaleLowerCase().includes(filtre.trim().toLocaleLowerCase()));
  const etat = etatListe({ chargement: copies === null, erreur: false, total: copies?.length ?? 0, visibles: visibles.length });
  const textes = { ...t('devoirsFichier.etats.copies', { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };

  const restantes = (copies ?? []).filter(aTraiter).map((c) => c.id_user);
  const dejaNotee = (noteDe?.rendu?.note ?? null) !== null;
  const sansNote = !dejaNotee && String(formulaire.valeur).trim() === '';

  const ouvrirNote = (copie) => {
    setNoteDe(copie);
    setFormulaire({ valeur: copie.rendu?.note ?? '', commentaire: copie.rendu?.commentaire ?? '', erreur: null });
  };

  const enregistrer = async () => {
    const { note, erreur } = lireNote(formulaire.valeur, dejaNotee);
    if (erreur) {
      setFormulaire((f) => appliquerErreur(f, 400, erreur));
      return;
    }
    setEnvoi(true);
    try {
      await devoirsFichierAPI.noter(idDevoir, noteDe.id_user, { note, commentaire: formulaire.commentaire });
      toast.success(t(note === null ? 'devoirsFichier.copieValidee' : 'devoirsFichier.noteEnregistree'));
      setNoteDe(null);
      onNote?.();
    } catch (e) {
      const refusee = e?.status === 400 && note !== null ? 'noteIncorrecte' : 'nonConfirme';
      setFormulaire((f) => appliquerErreur(f, e?.status, e?.code === 'NOTE_DEJA_PUBLIEE' ? 'noteDejaPubliee' : refusee));
    } finally {
      setEnvoi(false);
    }
  };

  const validerRestantes = async () => {
    const count = restantes.length;
    const oui = await confirmer({
      titre: t('devoirsFichier.confirmerRestantes', { count }),
      message: t('devoirsFichier.effetRestantes'),
      libelle: t('devoirsFichier.validerSansNote'),
    });
    if (!oui) return;
    setEnvoi(true);
    try {
      const { valides } = await devoirsFichierAPI.validerCopies(idDevoir, restantes);
      toast.success(t('devoirsFichier.restantesValidees', { count: valides }));
      onNote?.();
    } catch {
      toast.error(t('devoirsFichier.nonConfirme'));
    } finally {
      setEnvoi(false);
    }
  };

  const telecharger = async (idUser) => {
    try {
      ouvrirLien((await devoirsFichierAPI.lienCopie(idDevoir, idUser)).url);
    } catch (e) {
      toast.error(t(`devoirsFichier.${e?.status === 404 ? 'introuvable' : 'echecEnvoi'}`));
    }
  };

  const ligne = (c) => {
    const morceaux = [c.fichier ? `${c.fichier.nom} (${poidsLisible(c.fichier.taille, unites)})` : t('devoirsFichier.aucunFichier')];
    if (c.rendu?.en_retard) morceaux.push(t('devoirsFichier.enRetard'));
    if (c.rendu?.mode_rendu === 'papier') morceaux.push(t('devoirsFichier.papier'));
    if (c.rendu?.note !== null && c.rendu?.note !== undefined) morceaux.push(t('devoirsFichier.note', { note: c.rendu.note }));
    else if (estTraite(c.rendu)) morceaux.push(t('devoirsFichier.sansNote'));
    return morceaux.join(' · ');
  };

  return (
    <Box component="section" aria-labelledby="copies-titre" sx={{ display: 'grid', gap: 1 }}>
      <Typography id="copies-titre" variant="h6" component="h2">{t('devoirsFichier.copiesTitre')}</Typography>
      {(etat === 'contenu' || etat === 'aucun') && (
        <TextField label={t('devoirsFichier.filtreNom')} value={filtre} onChange={(e) => setFiltre(e.target.value)} />
      )}
      {etat !== 'contenu' && <EtatsDevoir etat={etat} textes={textes} onAction={() => setFiltre('')} />}
      {etat === 'contenu' && visibles.map((c) => (
        <Box key={c.id_user} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', paddingBlock: 1, borderBlockEnd: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ flex: '1 1 16rem' }}>
            <Typography component="h3" variant="subtitle1">{c.prenom} {c.nom}</Typography>
            <Typography variant="body2">{ligne(c)}</Typography>
            {c.rendu?.commentaire && <Typography variant="body2">{c.rendu.commentaire}</Typography>}
          </Box>
          {c.fichier && (
            <Button variant="outlined" sx={cible} onClick={() => telecharger(c.id_user)}>
              {t('devoirsFichier.telecharger', { poids: poidsLisible(c.fichier.taille, unites) })}
            </Button>
          )}
          <Button variant="outlined" sx={cible} onClick={() => ouvrirNote(c)}>{t('devoirsFichier.noter')}</Button>
        </Box>
      ))}
      {etat === 'contenu' && restantes.length > 1 && !filtre.trim() && (
        <Button variant="outlined" sx={{ ...cible, justifySelf: 'start' }} disabled={envoi} onClick={validerRestantes}>
          {t('devoirsFichier.validerRestantes', { count: restantes.length })}
        </Button>
      )}
      <Dialog open={Boolean(noteDe)} onClose={() => setNoteDe(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('devoirsFichier.noter')} · {noteDe?.prenom} {noteDe?.nom}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label={t(dejaNotee ? 'devoirsFichier.noteLabel' : 'devoirsFichier.noteFacultative')}
            value={formulaire.valeur}
            onChange={(e) => setFormulaire((f) => ({ ...f, valeur: e.target.value, erreur: null }))}
            error={Boolean(formulaire.erreur)}
            helperText={formulaire.erreur ? t(`devoirsFichier.${formulaire.erreur}`) : t('devoirsFichier.noteAide')}
            inputProps={{ inputMode: 'decimal' }}
          />
          <TextField label={t('devoirsFichier.commentaire')} value={formulaire.commentaire} onChange={(e) => setFormulaire((f) => ({ ...f, commentaire: e.target.value }))} multiline minRows={2} inputProps={{ maxLength: 2000 }} />
          {sansNote && <Typography variant="body2">{t('devoirsFichier.effetSansNote')}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button sx={cible} onClick={() => setNoteDe(null)}>{t('devoirsFichier.annuler')}</Button>
          <Button variant="contained" sx={cible} disabled={envoi} onClick={enregistrer}>{t(sansNote ? 'devoirsFichier.validerSansNote' : 'devoirsFichier.enregistrerNote')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
