// Rôle : onglet « Flux » d'un cours (COU-16) : prochaine séance, profs, questions et sondages ouverts, devoirs à venir, puis les publications, les plus récentes d'abord. Une partie vide ne s'affiche pas.
import { Fragment, useState } from 'react';
import { Text } from 'react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import Megaphone from 'lucide-react-native/icons/megaphone';
import { devoirsAVenir, estNouveau, listerPublications, PUBLICATIONS_PAR_PAGE } from '../../../shared/cours/flux.js';
import { remplir } from '../etudes/textes';
import { heure, jour } from '../quand';
import Appui from '../ui/Appui';
import Groupe from '../ui/Groupe';
import { nomDe } from './ficheCours';
import LigneCours, { Rond } from './LigneCours';
import { EchecSupport, iconeSupport, LigneDevoir } from './lignesTravail';
import Partie from './Partie';
import PartieQuestions, { classesAvecQuestions } from './PartieQuestions';
import PhotoEnseignant from './PhotoEnseignant';
import SondagesOuverts from './SondagesOuverts';
import { direJour } from './textes';

const LONG = { weekday: 'long', day: 'numeric', month: 'short' };
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);
const TETE_PHOTO = 44;

function LigneSeance({ prochaine, tx, langue, onPress }) {
  const quand = majuscule([jour(prochaine.date, langue, LONG), heure(prochaine.heure, langue)].filter(Boolean).join(', '));
  const detail = prochaine.salle ? remplir(tx.titreEtSalle, { salle: prochaine.salle }) : tx.titre;
  return <LigneCours tete={<Rond icone={CalendarDays} />} titre={quand} details={[detail]} aide={onPress && tx.aide} onPress={onPress} />;
}

function LignePublication({ publication, tx, langue, onPress }) {
  const { genre, objet } = publication;
  const tete = genre === 'devoir' ? <Rond icone={ClipboardList} fort /> : <Rond icone={genre === 'annonce' ? Megaphone : iconeSupport(objet)} />;
  const detail = [nomDe(publication.auteur), publication.groupe, direJour(publication.date, tx, langue)].filter(Boolean).join(', ');
  return <LigneCours tete={tete} titre={remplir(tx.flux[genre], { titre: publication.titre })} details={[(genre === 'support' || genre === 'lien') && objet.description, detail]} nouveau={publication.nouveau ? tx.nouveau : ''} chevron={false} onPress={onPress} />;
}

/** `ouvrir` : { seance, enseignant, questions, devoir, support, annonce, bibliotheque } ; `rate` : { support, etat } du dernier support qui ne s'est pas ouvert */
export default function OngletFlux({ cours, prochaine, enseignants, sondages, donnees, vuLe, tx, langue, ouvrir, rate, onRechargerSondages }) {
  const [montrees, setMontrees] = useState(PUBLICATIONS_PAR_PAGE);
  const aVenir = devoirsAVenir(donnees?.devoirs);
  const publications = listerPublications({ espaces: donnees?.espaces, devoirs: donnees?.devoirs, annonces: donnees?.annonces, vuLe });
  const publier = (p) => (p.genre === 'devoir' ? ouvrir.devoir : p.genre === 'annonce' ? ouvrir.annonce : ouvrir.support)(p.objet);
  const enEchec = (p) => (p.genre === 'support' || p.genre === 'lien') && rate?.support.id_support === p.objet.id_support;
  return (
    <>
      <Groupe classe="mx-4 mt-4">
        {prochaine ? <LigneSeance key="seance" prochaine={prochaine} tx={tx.prochaine} langue={langue} onPress={prochaine.seance ? () => ouvrir.seance(prochaine.seance) : undefined} /> : null}
        {enseignants.map((e) => (
          <LigneCours key={`prof-${e.id_user}`} tete={<PhotoEnseignant enseignant={e} taille={TETE_PHOTO} />} titre={nomDe(e)} details={[tx.aPropos.titre]} aide={tx.aPropos.voirFiche} onPress={() => ouvrir.enseignant(e)} />
        ))}
      </Groupe>
      {classesAvecQuestions(cours).length ? <PartieQuestions cours={cours} tx={tx} onOuvrir={ouvrir.questions} /> : null}
      <SondagesOuverts sondages={sondages} onRecharger={onRechargerSondages} />
      {aVenir.length ? (
        <Partie titre={tx.flux.aVenir}>
          {aVenir.map((d) => <LigneDevoir key={d.id} devoir={d} nouveau={estNouveau(d.donne_le, vuLe) ? tx.nouveau : ''} tx={tx} langue={langue} onPress={() => ouvrir.devoir(d)} />)}
        </Partie>
      ) : null}
      {publications.length ? (
        <Partie titre={tx.flux.publications}>
          {publications.slice(0, montrees).map((p) => (
            <Fragment key={p.cle}>
              <LignePublication publication={p} tx={tx} langue={langue} onPress={() => publier(p)} />
              {enEchec(p) ? <EchecSupport rate={rate.etat} tx={tx} onReessayer={() => ouvrir.support(p.objet)} onBibliotheque={ouvrir.bibliotheque} /> : null}
            </Fragment>
          ))}
        </Partie>
      ) : null}
      {publications.length > montrees ? (
        <Appui onPress={() => setMontrees((n) => n + PUBLICATIONS_PAR_PAGE)} accessibilityRole="button" accessibilityLabel={tx.flux.plusAnciennes} exterieur="mx-4 mt-2 self-start" className="min-h-12 justify-center">
          <Text className="font-demi text-base text-accent">{tx.flux.plusAnciennes}</Text>
        </Appui>
      ) : null}
    </>
  );
}
