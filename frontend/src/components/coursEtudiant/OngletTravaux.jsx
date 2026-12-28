/** Onglet « Travaux et devoirs » d'un cours (COU-16) : un bloc par thème du prof, ses devoirs puis ses supports ; ensuite les devoirs sans thème et les projets. */
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import { Checklist } from '@mui/icons-material';
import { estNouveau, rangerParTheme } from '../../../../shared/cours/flux.js';
import LigneCours, { Rond } from './LigneCours';
import { LigneDevoir, LigneSupport } from './lignesTravail';
import Partie from './Partie';
import { direJour, jour } from './phrases';

const NATURES = ['CM', 'TD', 'TP', 'Projet'];

export default function OngletTravaux({ donnees, vuLe, onOuvrirSupport }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language;
  const { themes, autres } = rangerParTheme(donnees);
  const { projets } = donnees;
  const jalon = (j) => (j ? t('coursEtudiant.travaux.jalon', { titre: j.titre, date: jour(j.date_jalon, langue) }) : t('coursEtudiant.travaux.sansJalon'));
  const ligneDevoir = (d) => <LigneDevoir key={`devoir-${d.id}`} devoir={d} etatADroite />;

  if (!themes.length && !autres.length && !projets.length) return <Typography>{t('coursEtudiant.travaux.vide')}</Typography>;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
      {themes.map((theme) => (
        <Partie key={theme.id} titre={theme.titre} precisions={[NATURES.includes(theme.nature) && t(`coursEtudiant.natures.${theme.nature}`), theme.groupe].filter(Boolean).join(', ')} texte={theme.objectif}>
          {theme.devoirs.map(ligneDevoir)}
          {theme.supports.map((s) => (
            <LigneSupport key={`support-${s.id_support}`} support={s} date={direJour(s.createdAt, t, langue)} nouveau={estNouveau(s.createdAt, vuLe) && t('coursEtudiant.nouveau')} onOuvrir={onOuvrirSupport} />
          ))}
        </Partie>
      ))}
      {autres.length > 0 && <Partie titre={t(themes.length ? 'coursEtudiant.travaux.autres' : 'coursEtudiant.travaux.devoirs')}>{autres.map(ligneDevoir)}</Partie>}
      {projets.length > 0 && (
        <Partie titre={t('coursEtudiant.travaux.projet', { count: projets.length })}>
          {projets.map((p) => <LigneCours key={p.id_projet} tete={<Rond Icone={Checklist} fort />} titre={p.titre} details={[jalon(p.prochain_jalon)]} vers={`/projets-filiere/${p.id_projet}`} />)}
        </Partie>
      )}
    </Box>
  );
}
