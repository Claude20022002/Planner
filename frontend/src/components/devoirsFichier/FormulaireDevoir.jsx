/**
 * Fenêtre « Donner un devoir » (COU-02, lot b) : classe, titre, consignes, date limite, nature du travail (COU-19),
 * règle de retard, points à vérifier facultatifs (COU-17).
 * Les quatre états portent sur la liste des classes. La saisie reste après un refus.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography } from '@mui/material';
import { NATURE_AUTRE, NATURES } from '../../../../shared/devoirs/natures.js';
import { enseignantAPI } from '../../services/api';
import { devoirsFichierAPI } from '../../services/devoirsFichier';
import { useToast } from '../../contexts/ToastContext';
import { EtatsDevoir } from './etats';
import { appliquerErreur, etatListe, lireEcheance, REGLES_RETARD } from './phrases';
import ChampsPoints from './ChampsPoints';
import { pointsFermes } from './points';
import { usePointsDevoir } from './usePointsDevoir';

const cible = { minHeight: 44 };
const cle = (c) => (c ? `${c.id_cours}:${c.id_groupe}` : '');

const dansUneSemaine = () => {
  const d = new Date(Date.now() + 7 * 24 * 3600 * 1000);
  d.setHours(23, 59, 0, 0);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const saisieVide = () => ({ titre: '', consignes: '', nature: NATURE_AUTRE, date: dansUneSemaine(), regle: 'accepter', fermeture: '', erreur: null });

export default function FormulaireDevoir({ ouvert, fermer, cree, preselection = null }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [classes, setClasses] = useState(null);
  const [echec, setEchec] = useState(false);
  const [filtre, setFiltre] = useState('');
  const [classe, setClasse] = useState(null);
  const [saisie, setSaisie] = useState(saisieVide);
  const [champs, setChamps] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const points = usePointsDevoir({ ouvert, idCours: classe?.id_cours, idGroupe: classe?.id_groupe });

  const charger = useCallback(() => {
    setEchec(false);
    setClasses(null);
    enseignantAPI.mesClasses()
      .then((liste) => setClasses(Array.isArray(liste) ? liste : []))
      .catch(() => { setClasses([]); setEchec(true); });
  }, []);

  useEffect(() => {
    if (ouvert) charger();
  }, [ouvert, charger]);

  const visibles = (classes ?? []).filter((c) => `${c.code_cours} ${c.nom_cours} ${c.nom_groupe}`.toLocaleLowerCase().includes(filtre.trim().toLocaleLowerCase()));
  const etat = etatListe({ chargement: ouvert && classes === null && !echec, erreur: echec, total: classes?.length ?? 0, visibles: visibles.length });

  useEffect(() => {
    if (classe || !classes?.length) return;
    const q = filtre.trim().toLocaleLowerCase();
    const liste = classes.filter((c) => `${c.code_cours} ${c.nom_cours} ${c.nom_groupe}`.toLocaleLowerCase().includes(q));
    if (!liste.length) return;
    const voulue = preselection ? `${preselection.id_cours}:${preselection.id_groupe}` : '';
    setClasse(liste.find((c) => cle(c) === voulue) ?? liste[0]);
  }, [classe, classes, filtre, preselection]);

  const textes = { ...t('devoirsFichier.etats.formulaire', { returnObjects: true }), reessayer: t('devoirsFichier.reessayer') };

  const changer = (champ) => (e) => {
    setSaisie((s) => ({ ...s, [champ]: e.target.value, erreur: null }));
    setChamps((c) => ({ ...c, [champ]: null }));
  };

  const valider = async () => {
    const { erreurs: suivants, donnees } = lireEcheance(saisie);
    if (!saisie.titre.trim()) suivants.titre = 'devoirsFichier.titreManquant';
    setChamps(suivants);
    if (Object.keys(suivants).length || !classe) return;
    setEnvoi(true);
    try {
      await devoirsFichierAPI.creer({
        titre: saisie.titre.trim(),
        consignes: saisie.consignes.trim(),
        id_cours: classe.id_cours,
        id_groupe: classe.id_groupe,
        ...(saisie.nature !== NATURE_AUTRE && { nature: saisie.nature }),
        ...(points.aEnvoyer.length > 0 && { points_a_verifier: points.aEnvoyer }),
        ...donnees,
      });
      toast.success(t('devoirsFichier.devoirDonne'));
      setSaisie(saisieVide());
      points.vider();
      cree();
    } catch (e) {
      if (pointsFermes(e)) points.refuser();
      else setSaisie((s) => appliquerErreur(s, e?.status));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open={ouvert} onClose={fermer} fullWidth maxWidth="sm">
      <DialogTitle>{t('devoirsFichier.donner')}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {etat !== 'contenu' && etat !== 'aucun' ? (
          <EtatsDevoir etat={etat} textes={textes} onReessayer={charger} />
        ) : (
          <>
            <TextField label={t('devoirsFichier.filtreClasse')} value={filtre} onChange={(e) => setFiltre(e.target.value)} />
            {etat === 'aucun' ? (
              <EtatsDevoir etat="aucun" textes={textes} onAction={() => setFiltre('')} />
            ) : (
              <TextField select label={t('devoirsFichier.classeLabel')} value={cle(classe)} onChange={(e) => setClasse(visibles.find((c) => cle(c) === e.target.value) ?? classe)}>
                {visibles.map((c) => (
                  <MenuItem key={cle(c)} value={cle(c)}>{c.code_cours} {c.nom_cours} · {c.nom_groupe}</MenuItem>
                ))}
              </TextField>
            )}
            <TextField label={t('devoirsFichier.titreLabel')} value={saisie.titre} onChange={changer('titre')} error={Boolean(champs.titre)} helperText={champs.titre ? t(champs.titre) : undefined} inputProps={{ maxLength: 255 }} />
            <TextField label={t('devoirsFichier.consignesLabel')} value={saisie.consignes} onChange={changer('consignes')} multiline minRows={3} inputProps={{ maxLength: 5000 }} />
            <TextField select label={t('natureDevoir.titre')} value={saisie.nature} onChange={changer('nature')} helperText={t('natureDevoir.formatsAcceptes', { formats: t(`natureDevoir.formats.${saisie.nature}`) })}>
              {NATURES.map((n) => <MenuItem key={n} value={n}>{t(`natureDevoir.natures.${n}`)}</MenuItem>)}
            </TextField>
            <TextField type="datetime-local" label={t('devoirsFichier.dateLabel')} value={saisie.date} onChange={changer('date')} error={Boolean(champs.date)} helperText={champs.date ? t(champs.date) : undefined} InputLabelProps={{ shrink: true }} />
            <TextField select label={t('devoirsFichier.apresLimite')} value={saisie.regle} onChange={changer('regle')} helperText={t(`devoirsFichier.regles.${saisie.regle}Aide`)}>
              {REGLES_RETARD.map((r) => <MenuItem key={r} value={r}>{t(`devoirsFichier.regles.${r}`)}</MenuItem>)}
            </TextField>
            {saisie.regle === 'delai' && (
              <TextField type="datetime-local" label={t('devoirsFichier.finDepots')} value={saisie.fermeture} onChange={changer('fermeture')} error={Boolean(champs.fermeture)} helperText={champs.fermeture ? t(champs.fermeture) : undefined} InputLabelProps={{ shrink: true }} />
            )}
            {points.visibles && (
              <ChampsPoints
                lignes={points.lignes}
                aide={t(points.repris ? 'pointsAVerifier.repris' : 'pointsAVerifier.aide')}
                fige={envoi}
                refus={points.refus ? t('pointsAVerifier.refuses') : ''}
                changer={points.changer}
              />
            )}
            {saisie.erreur && <Typography role="alert" color="error">{t(`devoirsFichier.${saisie.erreur}`)}</Typography>}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button sx={cible} onClick={fermer}>{t('devoirsFichier.annuler')}</Button>
        {etat === 'contenu' && (
          <Button variant="contained" sx={cible} disabled={envoi} onClick={valider}>
            {envoi ? t('devoirsFichier.enregistrement') : t('devoirsFichier.donner')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
