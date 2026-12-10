// Rôle : partie « Supports » d'un cours : sections de l'enseignant (par classe quand le cours en réunit plusieurs, Q13), puis « De la Bibliothèque » par type (Q1, Q2) ; le poids avant le téléchargement.
import { Fragment } from 'react';
import { Text, View } from 'react-native';
import { Message } from '../board/Ecran';
import Etagere, { Couverture } from '../bibliotheque/Etagere';
import { dejaTelecharge, formatDe, formatTaille } from '../documents/fichiers';
import { rangerParType } from './donneesCours';

function Titre({ children, petit = false }) {
  return (
    <Text className={petit ? 'px-4 pb-2 pt-3 font-demi text-sm text-lettre-attenuee' : 'px-4 pb-2 pt-5 font-demi text-base text-lettre'} accessibilityRole="header">
      {children}
    </Text>
  );
}

/** Format, « ✓ » si le fichier est déjà sur le téléphone, et poids (N3) */
const decrire = ({ id, lien, mime, taille, tx }) => {
  const format = lien ? tx.lien : formatDe(mime).format;
  const local = !lien && Boolean(dejaTelecharge({ id, file_size: taille, mime_type: mime }));
  const poids = lien ? '' : formatTaille(taille);
  return { etiquette: local ? `${format} ✓` : format, poids, format };
};

function Support({ s, couleur, tx, onPress }) {
  const { etiquette, poids, format } = decrire({ id: `classe-${s.id_support}`, lien: s.type === 'lien', mime: s.type_mime, taille: s.taille, tx });
  return (
    <Couverture titre={s.titre} etiquette={etiquette} pied={poids} couleur={couleur} onPress={onPress} accessibilityLabel={[s.titre, format, poids].filter(Boolean).join(', ')} />
  );
}

function Document({ d, couleur, tx, onPress }) {
  const { etiquette, poids, format } = decrire({ id: `bib-${d.uid}`, lien: false, mime: d.fichier?.type_mime, taille: d.fichier?.taille, tx });
  return (
    <Couverture titre={d.titre} etiquette={etiquette} pied={poids} couleur={couleur} onPress={onPress} accessibilityLabel={[d.titre, format, poids].filter(Boolean).join(', ')} />
  );
}

/** `espaces` : [{ classe, sections }] ; `documents` : bloc de la Bibliothèque, déjà filtré */
export default function PartieSupports({ espaces, documents, couleur, tx, onOuvrirSupport, onOuvrirDocument }) {
  const plusieurs = espaces.length > 1;
  const sections = espaces.reduce((n, e) => n + e.sections.length, 0);
  const groupes = rangerParType(documents);
  if (!sections && !groupes.length) return <Message>{tx.supports.vide}</Message>;
  return (
    <View>
      {espaces.map((e) => (
        <Fragment key={e.classe.id_groupe}>
          {plusieurs && e.sections.length ? <Titre>{e.classe.nom_groupe}</Titre> : null}
          {e.sections.map((section) => (
            <Fragment key={section.id_section}>
              <Titre petit={plusieurs}>{section.titre}</Titre>
              <Etagere accessibilityLabel={section.titre}>
                {section.supports.map((s) => <Support key={s.id_support} s={s} couleur={couleur} tx={tx.supports} onPress={() => onOuvrirSupport(s)} />)}
              </Etagere>
            </Fragment>
          ))}
        </Fragment>
      ))}
      {groupes.length ? <Titre>{tx.supports.bibliotheque}</Titre> : null}
      {groupes.map((g) => (
        <Fragment key={g.cle}>
          <Titre petit>{tx.supports.types[g.cle]}</Titre>
          <Etagere accessibilityLabel={tx.supports.types[g.cle]}>
            {g.documents.map((d) => <Document key={d.uid} d={d} couleur={couleur} tx={tx.supports} onPress={() => onOuvrirDocument(d)} />)}
          </Etagere>
        </Fragment>
      ))}
    </View>
  );
}
