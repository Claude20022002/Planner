/**
 * Carte d'une séance dans le tableau du jour (EDT-09 P1, pas 2) : module sur deux lignes au plus, détails selon le
 * regroupement, effectif sur capacité, filet de la filière, et un signe d'état avec son mot (RI-20). Les textes sont
 * calculés une fois par modèle (`textesDuJour`) ; la carte ne traduit rien elle-même. Le nom complet est lu par les
 * lecteurs d'écran ; les morceaux visibles leur sont cachés pour ne pas être lus deux fois.
 */
import { IconeAttention, IconeCadenas, IconeCoche, IconeCrayon, IconeCroix, IconeInterdit, IconeSablier } from './iconesTableau.jsx';

const ICONES = {
  modifiee: IconeCrayon, conflit: IconeCroix, verrouillee: IconeCadenas, a_verifier: IconeAttention, reporte: IconeSablier, realise: IconeCoche,
};

export default function CarteTableau({ seance, texte, marque, mots }) {
  const Icone = marque ? ICONES[marque] : null;
  const motMarque = marque ? mots.marques[marque] : null;
  return (
    <div
      className="tdj-carte"
      data-seance={seance.id_affectation}
      data-marque={marque || undefined}
      data-hors-portee={seance.horsPortee ? '' : undefined}
      style={{ '--tdj-filet': texte.filet }}
    >
      <span className="tdj-cache">{[texte.nom, motMarque].filter(Boolean).join(', ')}</span>
      <span className="tdj-module" aria-hidden="true">{texte.module}</span>
      {texte.details && <span className="tdj-details" aria-hidden="true">{texte.details}</span>}
      {texte.effectif && <span className="tdj-effectif" aria-hidden="true">{texte.effectif}</span>}
      {Icone && <span className="tdj-marque" aria-hidden="true"><Icone />{motMarque}</span>}
      {seance.horsPortee && <span className="tdj-marque" aria-hidden="true"><IconeInterdit />{mots.horsPortee}</span>}
    </div>
  );
}
