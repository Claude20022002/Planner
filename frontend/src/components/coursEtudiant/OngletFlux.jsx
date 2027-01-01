/**
 * Onglet « Flux » d'un cours (COU-16) : prochaine séance, profs, questions, questionnaires et sondages ouverts,
 * devoirs à venir, puis les publications, les plus récentes d'abord. Deux colonnes, une seule sous 700 px. Une partie vide ne s'affiche pas.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import { AssignmentOutlined, CalendarToday, CampaignOutlined } from '@mui/icons-material';
import { devoirsAVenir, estNouveau, listerPublications, PUBLICATIONS_PAR_PAGE } from '../../../../shared/cours/flux.js';
import { familleDuSupport } from '../espaceCours/iconeSupport';
import SondagesOuverts from '../espaceCours/SondagesOuverts';
import { adresseDevoir, nomDe } from './donneesCours';
import FicheProf, { PhotoProf } from './FicheProf';
import LigneCours, { Rond } from './LigneCours';
import { LigneDevoir, LigneQuestionnaire } from './lignesTravail';
import Partie, { Groupe } from './Partie';
import { direJour, direSeance } from './phrases';

const COLONNE = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', gap: 3 };

function LignePublication({ publication, onOuvrirSupport }) {
  const { t, i18n } = useTranslation();
  const { genre, objet, titre, auteur, groupe, date, nouveau } = publication;
  const commun = {
    titre: t(`coursEtudiant.flux.${genre}`, { titre }),
    details: [(genre === 'support' || genre === 'lien') && objet.description, [nomDe(auteur), groupe, direJour(date, t, i18n.language)].filter(Boolean).join(', ')],
    nouveau: nouveau && t('coursEtudiant.nouveau'),
    chevron: false,
  };
  if (genre === 'devoir') return <LigneCours {...commun} tete={<Rond Icone={AssignmentOutlined} fort />} vers={adresseDevoir(objet)} />;
  if (genre === 'annonce') return <LigneCours {...commun} tete={<Rond Icone={CampaignOutlined} />} vers={`/annonces/${objet.id}`} />;
  return <LigneCours {...commun} tete={<Rond Icone={familleDuSupport(objet).Icone} />} onOuvrir={() => onOuvrirSupport(objet)} />;
}

/** `aVenir` : des devoirs sont écrits à côté, le cours n'est pas vide */
function Publications({ publications, aVenir, onOuvrirSupport }) {
  const { t } = useTranslation();
  const [montrees, setMontrees] = useState(PUBLICATIONS_PAR_PAGE);
  if (!publications.length) return aVenir ? null : <Typography>{t('coursEtudiant.cours.vide')}</Typography>;
  return (
    <Box>
      <Partie titre={t('coursEtudiant.flux.publications')}>
        {publications.slice(0, montrees).map((p) => <LignePublication key={p.cle} publication={p} onOuvrirSupport={onOuvrirSupport} />)}
      </Partie>
      {publications.length > montrees && (
        <Button onClick={() => setMontrees((n) => n + PUBLICATIONS_PAR_PAGE)} sx={{ minBlockSize: 44, marginBlockStart: 1 }}>{t('coursEtudiant.flux.plusAnciennes')}</Button>
      )}
    </Box>
  );
}

/**
 * `prochaine` : la prochaine séance ou null ; `questions` : les entrées des questions de la classe (COU-04) ;
 * `questionsOuvertes` : leur panneau est ouvert, il prend alors toute la place.
 */
export default function OngletFlux({ donnees, prochaine, sondages, onRechargerSondages, questionnaires = [], vuLe, onOuvrirSupport, questions, questionsOuvertes }) {
  const { t, i18n } = useTranslation();
  // La fiche reste écrite pendant que sa fenêtre se ferme
  const [fiche, setFiche] = useState({ prof: null, ouverte: false });
  const { cours, enseignants } = donnees;
  const aVenir = devoirsAVenir(donnees.devoirs);
  const montrer = !questionsOuvertes;
  const cote = Boolean(prochaine || enseignants.length || questions || questionnaires.length || sondages.length || aVenir.length);
  return (
    <Box sx={{ ...COLONNE, ...(montrer && cote && { '@media (min-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)' } }) }}>
      {cote && (
        <Box sx={COLONNE}>
          {montrer && (prochaine || enseignants.length > 0) && (
            <Groupe>
              {prochaine && (
                <LigneCours
                  tete={<Rond Icone={CalendarToday} />}
                  titre={direSeance(prochaine, i18n.language)}
                  details={[prochaine.salle ? t('coursEtudiant.prochaineEtSalle', { salle: prochaine.salle }) : t('coursEtudiant.prochaine')]}
                  vers={`/emploi-du-temps/etudiant?date=${prochaine.date}`}
                />
              )}
              {enseignants.map((e) => (
                <LigneCours key={e.id_user} tete={<PhotoProf prof={e} />} titre={nomDe(e)} details={[t('coursEtudiant.prof.titre')]} onOuvrir={() => setFiche({ prof: e, ouverte: true })} fenetre />
              ))}
            </Groupe>
          )}
          {questions}
          {montrer && questionnaires.length > 0 && <Partie titre={t('questionnaires.aRemplir')}>{questionnaires.map((q) => <LigneQuestionnaire key={q.id_session} questionnaire={q} />)}</Partie>}
          {/* SondagesOuverts porte déjà sa marge du bas : elle ne s'ajoute pas à l'espace de la colonne */}
          {montrer && sondages.length > 0 && <Box sx={{ marginBlockEnd: -3 }}><SondagesOuverts sondages={sondages} onRecharger={onRechargerSondages} /></Box>}
          {montrer && aVenir.length > 0 && <Partie titre={t('coursEtudiant.flux.aVenir')}>{aVenir.map((d) => <LigneDevoir key={d.id} devoir={d} nouveau={estNouveau(d.donne_le, vuLe) && t('coursEtudiant.nouveau')} />)}</Partie>}
        </Box>
      )}
      {montrer && <Publications publications={listerPublications({ ...donnees, vuLe })} aVenir={aVenir.length > 0} onOuvrirSupport={onOuvrirSupport} />}
      {fiche.prof && <FicheProf {...fiche} idCours={cours.id_cours} onFermer={() => setFiche((f) => ({ ...f, ouverte: false }))} />}
    </Box>
  );
}
