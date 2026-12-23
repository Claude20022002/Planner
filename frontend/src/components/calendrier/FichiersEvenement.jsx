// Choix des fichiers et actions par rang, dans le formulaire d'événement.
import { useRef, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { evenementAPI } from '../../services/api';
import ConfirmDialog from '../common/ConfirmDialog';
import { RANGS_PIECES, TYPES_IMAGES, TYPES_PIECES } from './useFichiersEvenement';

const cible = { minHeight: 44 };
const FORMAT = { 'application/pdf': 'PDF', 'image/png': 'PNG', 'image/jpeg': 'JPEG', 'image/webp': 'WebP' };

function ChoisirFichier({ libelle, types, changer }) {
  const entree = useRef(null);
  return (
    <>
      <Button type="button" variant="outlined" sx={cible} onClick={() => entree.current.click()}>{libelle}</Button>
      <input ref={entree} type="file" accept={types.join(',')} hidden onChange={(e) => {
        const fichier = e.target.files[0];
        if (fichier) changer(fichier);
        e.target.value = '';
      }} />
    </>
  );
}

function NomFichier({ nom, type, taille }) {
  const { t, i18n } = useTranslation();
  const grand = taille >= 1024 * 1024;
  const poids = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: grand ? 1 : 0 })
    .format(grand ? taille / (1024 * 1024) : Math.max(1, taille / 1024));
  return (
    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
      <bdi>{nom}</bdi>{' · '}{FORMAT[type]}{' · '}{t(grand ? 'fichiersEvenement.mio' : 'fichiersEvenement.kio', { poids })}
    </Typography>
  );
}

function LigneFichier({ rang, id, modele, confirmer }) {
  const { t } = useTranslation();
  const tf = (cle, params) => t(`fichiersEvenement.${cle}`, params);
  const fichier = modele.fichiers[rang];
  const choix = modele.choix[rang];
  const erreur = modele.erreurs[rang];
  return (
    <Stack spacing={0.5}>
      {fichier && <NomFichier {...fichier} />}
      {choix && (
        <>
          <Typography variant="caption">{tf('enAttente')}</Typography>
          <NomFichier nom={choix.name} type={choix.type} taille={choix.size} />
        </>
      )}
      {erreur && <Typography color="error" role="alert" variant="body2">{tf(erreur.cle)}</Typography>}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {!choix && (
          <ChoisirFichier
            libelle={fichier ? tf('remplacer', { nom: fichier.nom }) : tf(rang === 0 ? 'choisirAffiche' : 'ajouterPiece')}
            types={rang === 0 ? TYPES_IMAGES : TYPES_PIECES}
            changer={(nouveau) => modele.choisir(rang, nouveau)}
          />
        )}
        {choix && <Button type="button" sx={cible} onClick={() => modele.annuler(rang)}>{tf('annulerChoix', { nom: choix.name })}</Button>}
        {fichier && (
          <>
            <Button component="a" href={evenementAPI.lienFichier(id, rang)} download sx={cible}>{tf('telecharger', { nom: fichier.nom })}</Button>
            {!choix && <Button type="button" sx={cible} onClick={() => confirmer(fichier)}>{tf('retirer', { nom: fichier.nom })}</Button>}
          </>
        )}
      </Box>
    </Stack>
  );
}

export default function FichiersEvenement({ id, modele, retirer }) {
  const { t } = useTranslation();
  const [aRetirer, setARetirer] = useState(null);
  const tf = (cle, params) => t(`fichiersEvenement.${cle}`, params);
  if (modele.lecture === 'charge') return <Typography role="status">{tf('chargement')}</Typography>;
  if (modele.lecture === 'echec') {
    return (
      <Stack alignItems="start">
        <Typography role="alert">{tf('listeEchec')}</Typography>
        <Button type="button" sx={cible} onClick={modele.relire}>{tf('reessayer')}</Button>
      </Stack>
    );
  }
  const libre = RANGS_PIECES.find((rang) => !modele.fichiers[rang] && !modele.choix[rang]);
  const pieces = RANGS_PIECES.filter((rang) => modele.fichiers[rang] || modele.choix[rang] || rang === libre);
  return (
    <Stack spacing={2}>
      <Stack component="fieldset" spacing={1} sx={{ minInlineSize: 0, border: 0, p: 0, m: 0 }}>
        <Typography component="legend" fontWeight={600}>{tf('affiche')}</Typography>
        <Typography variant="body2" color="text.secondary">{tf('aideAffiche')}</Typography>
        <LigneFichier rang={0} id={id} modele={modele} confirmer={setARetirer} />
      </Stack>
      <Stack component="fieldset" spacing={1} sx={{ minInlineSize: 0, border: 0, p: 0, m: 0 }}>
        <Typography component="legend" fontWeight={600}>{tf('pieces')}</Typography>
        <Typography variant="body2" color="text.secondary">{tf('aidePieces')}</Typography>
        {pieces.map((rang) => <LigneFichier key={rang} rang={rang} id={id} modele={modele} confirmer={setARetirer} />)}
      </Stack>
      {modele.retire !== null && <Typography role="status">{tf('retire')}</Typography>}
      <ConfirmDialog
        open={Boolean(aRetirer)}
        title={tf('titreRetrait')}
        message={tf('confirmerRetrait', { nom: aRetirer?.nom })}
        confirmLabel={tf('confirmer')}
        cancelLabel={tf('annuler')}
        onCancel={() => setARetirer(null)}
        onConfirm={() => {
          retirer(aRetirer.rang);
          setARetirer(null);
        }}
      />
    </Stack>
  );
}
