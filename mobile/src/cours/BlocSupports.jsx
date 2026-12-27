// Rôle : supports d'un cours (MOB-24, lot A) : une ligne par section, avec le nombre et les nouveaux ; au toucher, la liste de la section. Le rangement par nature (CM, TD, TP) vient au lot D.
import Partie, { LignePartie } from './Partie';
import { direSupports } from './textes';

// Au-delà, les premières sections, puis une ligne vers la liste entière
const SECTIONS_MAX = 5;

/** `sections` : listerSections(…) ; `documents` : ceux de la Bibliothèque ; `onOuvrir(section)`, ou sans section pour tout voir */
export default function BlocSupports({ sections, documents, tx, onOuvrir }) {
  if (!sections.length && !documents.length) return null;
  const montrees = sections.length > SECTIONS_MAX ? sections.slice(0, SECTIONS_MAX - 1) : sections;
  const total = (liste, champ) => liste.reduce((n, s) => n + champ(s), 0);
  const tout = montrees.length < sections.length || documents.length > 0;
  return (
    <Partie titre={tx.supports.titre}>
      {montrees.map((s) => (
        <LignePartie key={s.id} titre={s.titre} details={[s.groupe, direSupports(tx, s.supports.length, s.nouveaux)]} onPress={() => onOuvrir(s)} />
      ))}
      {tout ? (
        <LignePartie
          key="tous"
          titre={tx.supports.tous}
          details={[direSupports(tx, total(sections, (s) => s.supports.length) + documents.length, total(sections, (s) => s.nouveaux))]}
          onPress={() => onOuvrir()}
        />
      ) : null}
    </Partie>
  );
}
