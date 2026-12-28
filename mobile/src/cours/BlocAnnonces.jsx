// Rôle : les deux dernières annonces d'un cours (MOB-24) : titre, auteur, date ; au toucher, l'annonce.
import { dateCourte } from '../etudes/format';
import { nomDe } from './ficheCours';
import Partie, { LignePartie } from './Partie';

const ANNONCES_MONTREES = 2;

export default function BlocAnnonces({ annonces, titre, langue, onOuvrir }) {
  if (!annonces.length) return null;
  const dernieres = [...annonces].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, ANNONCES_MONTREES);
  return (
    <Partie titre={titre}>
      {dernieres.map((a) => <LignePartie key={a.id} titre={a.titre} details={[[nomDe(a.auteur), dateCourte(a.date, langue)].filter(Boolean).join(', ')]} onPress={() => onOuvrir(a)} />)}
    </Partie>
  );
}
