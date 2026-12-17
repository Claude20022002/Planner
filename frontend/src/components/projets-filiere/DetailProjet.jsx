// Fiche privée, commandes réservées aux gestionnaires et confirmation des effets irréversibles.
import { useState } from 'react';
import { Alert, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ConfirmDialog from '../common/ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import { projetsFiliere } from '../../services/api';
import { dateCivile, erreurDuProjet } from './modeleProjet';
import FicheImprimable from './FicheImprimable';
import FormulaireProjet from './FormulaireProjet';
import PiecesProjet from './PiecesProjet';
import useConfirmationProjet from './useConfirmationProjet';

const cible = { minBlockSize: 44 };

export default function DetailProjet({ projetInitial, retour }) {
  const { t, i18n } = useTranslation();
  const [confirmer, confirmation] = useConfirmationProjet();
  const naviguer = useNavigate();
  const emplacement = useLocation();
  const toast = useToast();
  const [projet, setProjet] = useState(projetInitial);
  const [edition, setEdition] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(emplacement.state?.cree ? 'projetCree' : null);
  const { gerable, gestion, etat } = projet;

  const agir = async (retrait) => {
    const cleAction = retrait ? 'retirerProjet' : 'publier';
    setErreur(null);
    setStatut(null);
    if (!retrait && (!gestion.groupes.length || !projet.jalons.length)) {
      setErreur('publicationIncomplete');
      return;
    }
    const accord = await confirmer({
      titre: t(`projetsFiliere.${cleAction}`), libelle: t(`projetsFiliere.${cleAction}`), destructif: retrait,
      message: t(retrait ? 'projetsFiliere.confirmerRetrait' : 'projetsFiliere.confirmerPublication', { titre: projet.titre }),
    });
    if (!accord) return;
    setOccupe(true);
    try {
      if (retrait) {
        await projetsFiliere.retirer(projet.id_projet);
        toast.success(t('projetsFiliere.projetRetire'));
        naviguer(retour, { replace: true });
      } else {
        setProjet(await projetsFiliere.modifier(projet.id_projet, { etat: 'publie' }));
        setStatut('projetPublie');
      }
    } catch (e) {
      setErreur(erreurDuProjet(e, 'modification'));
    } finally {
      setOccupe(false);
    }
  };

  return <Stack spacing={2}>
    {gerable && <Chip label={t(`projetsFiliere.${etat}`)} variant="outlined" sx={{ alignSelf: 'start' }} />}
    <FicheImprimable projet={projet} erreurImpression={() => setErreur('impressionBloquee')} />
    <Divider />
    <PiecesProjet projet={projet} surPieces={(pieces_jointes) => setProjet((p) => ({ ...p, pieces_jointes }))} occupe={occupe} surOccupation={setOccupe} confirmer={confirmer} />
    {gerable && <>
      <Divider />
      <Typography>{gestion.date_purge ? t('projetsFiliere.purge', { date: dateCivile(gestion.date_purge, i18n.language) })
        : t(gestion.garder ? 'projetsFiliere.garde' : 'projetsFiliere.purgeSansJalon')}</Typography>
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        {etat === 'brouillon' && <Button variant="contained" sx={cible} disabled={occupe} onClick={() => agir(false)}>{t('projetsFiliere.publier')}</Button>}
        <Button variant={etat === 'publie' ? 'contained' : 'outlined'} sx={cible} disabled={occupe} onClick={() => setEdition(true)}>{t('projetsFiliere.modifier')}</Button>
        <Button color="error" sx={cible} disabled={occupe} onClick={() => agir(true)}>{t('projetsFiliere.retirerProjet')}</Button>
      </Stack>
    </>}
    {erreur && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
    {statut && <Typography role="status">{t(`projetsFiliere.${statut}`)}</Typography>}
    <ConfirmDialog {...confirmation} />
    {edition && <FormulaireProjet projet={projet} fermer={() => setEdition(false)} terminer={(actualise) => {
      setProjet(actualise);
      setEdition(false);
      setErreur(null);
      setStatut('projetEnregistre');
    }} />}
  </Stack>;
}
