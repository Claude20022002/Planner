/**
 * Grille du tableau du jour (EDT-09 P1, pas 2), en lecture : rôle `grid`, une rangée d'en-têtes collante (les
 * créneaux du jour et leur compte), puis les rangées des ressources, avec les lignes de titre des sections. Tous les
 * textes sont calculés une fois par modèle et par langue ; les rangées mémorisées ne se rendent pas à nouveau
 * pour un changement qui ne les touche pas. Le zoom passe par la variable `--tdj-zoom` de la racine.
 */
import { useMemo } from 'react';
import RangeeTableau, { SectionTableau } from './RangeeTableau.jsx';
import { enteteDeColonne, motsDuTableau, rangeesDe, textesDuJour } from './phrasesTableau.js';
import { gabaritColonnes } from './styleTableau.js';

export default function GrilleTableau({ modele, marques, t, langue, idTitre }) {
  const textes = useMemo(() => textesDuJour(modele, { t }), [modele, t]);
  const rangees = useMemo(() => rangeesDe(modele, t), [modele, t]);
  const mots = useMemo(() => motsDuTableau(t), [t]);
  const colonnes = modele.colonnes;
  return (
    <div className="tdj-defile" tabIndex={-1}>
      <div
        role="grid"
        aria-labelledby={idTitre}
        aria-readonly="true"
        aria-rowcount={rangees.length + 1}
        aria-colcount={colonnes.length + 1}
        style={{ '--tdj-colonnes': gabaritColonnes(colonnes.length) }}
      >
        <div role="row" className="tdj-entetes">
          <div role="columnheader" className="tdj-coin">{t('entetes.ressource')}</div>
          {colonnes.map((col) => {
            const entete = enteteDeColonne(col, t, langue);
            return (
              <div key={col.cle} role="columnheader" className="tdj-entete-colonne" data-bande={col.cle}>
                <span aria-hidden="true">{entete.visible}</span>
                <span className="tdj-cache">{entete.nom}</span>
              </div>
            );
          })}
        </div>
        {rangees.map((r) => (r.type === 'section'
          ? <SectionTableau key={r.cle} texte={r.texte} colonnes={colonnes.length} />
          : <RangeeTableau key={r.cle} ligne={r.ligne} entete={r.entete} cases={r.cases} textes={textes} marques={marques} mots={mots} />))}
      </div>
    </div>
  );
}
