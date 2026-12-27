// Rôle : supports d'un cours rangés par section, « Nouveau » compris (MOB-24), et documents de la Bibliothèque.
import { Fragment } from 'react';
import { Text, View } from 'react-native';
import ArrowDownToLine from 'lucide-react-native/icons/arrow-down-to-line';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import { dejaTelecharge, formatDe, formatTaille } from '../documents/fichiers';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import Vignette from '../apercu/Vignette';
import { useTheme } from '../theme';
import { rangerParType, typeSupport } from './donneesCours';

function Video(props) {
  const Pictogramme = require('lucide-react-native/icons/video').default;
  return <Pictogramme {...props} />;
}

const ICONES = { documents: FileText, liens: Link, videos: Video };

function Titre({ children, petit = false }) {
  return (
    <Text className={petit ? 'pb-2 pt-3 font-demi text-sm text-lettre-attenuee' : 'pb-2 pt-4 font-demi text-base text-lettre'} accessibilityRole="header">
      {children}
    </Text>
  );
}

function LigneSupport({ titre, id, mime, taille, lien, type, nouveau, tx, onPress }) {
  const { couleurs } = useTheme();
  const formatFichier = formatDe(mime).format;
  const format = type === 'videos' ? tx.video : lien ? tx.lien : formatFichier === 'FICHIER' ? tx.document : formatFichier;
  const local = !lien && Boolean(dejaTelecharge({ id, file_size: taille, mime_type: mime }));
  const poids = lien ? '' : formatTaille(taille);
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[titre, format, local ? tx.surTelephone : null, poids, nouveau].filter(Boolean).join(', ')}
      className="min-h-12 flex-row items-center gap-3 rounded-petit px-3 py-3"
    >
      <Icone de={ICONES[type]} couleur={couleurs.accent} taille={22} />
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{format}</Text>
        {local ? (
          <View className="flex-row items-center gap-1">
            <Icone de={ArrowDownToLine} taille={14} />
            <Text className="shrink font-texte text-sm text-lettre-attenuee">{tx.surTelephone}</Text>
          </View>
        ) : null}
        {nouveau ? <Text className="font-demi text-sm text-accent">{nouveau}</Text> : null}
      </View>
      {poids ? <Text className="shrink font-texte text-sm text-lettre-attenuee">{poids}</Text> : null}
    </Appui>
  );
}

function ListeSupports({ elements, cle, rendre }) {
  return (
    <View className="rounded-petit bg-cellule">
      {elements.map((element, index) => (
        <Fragment key={cle(element)}>
          {index > 0 ? <View className="mx-3 border-t border-filet" /> : null}
          {rendre(element)}
        </Fragment>
      ))}
    </View>
  );
}

/** `sections` : listerSections(…) ; `titres` : faux quand l'écran porte déjà le titre de la seule section */
export default function PartieSupports({ sections, titres = true, documents, tx, onOuvrirSupport, onOuvrirDocument }) {
  const bibliotheque = rangerParType(documents);
  const textes = tx.supports;
  const nouveau = (s) => (s.nouveau ? tx.nouveau : null);
  return (
    <View className="px-4">
      {sections.map((section) => (
        <Fragment key={section.id}>
          {titres ? <Titre>{section.titre}</Titre> : null}
          {section.groupe ? <Titre petit>{section.groupe}</Titre> : null}
          <ListeSupports elements={section.supports} cle={(s) => s.id_support} rendre={(s) => {
            const type = typeSupport(s);
            const lien = s.type === 'lien';
            return (
              <Vignette
                source="support"
                id={String(s.id_support)}
                mime={s.type_mime}
                taille={s.taille}
                titre={s.titre}
                poids={[lien ? '' : formatTaille(s.taille), nouveau(s)].filter(Boolean).join(', ')}
                icone={ICONES[type]}
                onOuvrir={() => onOuvrirSupport(s)}
              >
                <LigneSupport titre={s.titre} id={`classe-${s.id_support}`} mime={s.type_mime} taille={s.taille} lien={lien} type={type} nouveau={nouveau(s)} tx={textes} onPress={() => onOuvrirSupport(s)} />
              </Vignette>
            );
          }} />
        </Fragment>
      ))}
      {bibliotheque.length ? <Titre>{textes.bibliotheque}</Titre> : null}
      {bibliotheque.map((groupe) => (
        <Fragment key={groupe.cle}>
          <Titre petit>{textes.types[groupe.cle]}</Titre>
          <ListeSupports elements={groupe.documents} cle={(d) => d.uid} rendre={(d) => (
            <Vignette
              source="bibliotheque"
              id={String(d.uid)}
              mime={d.fichier?.type_mime}
              taille={d.fichier?.taille}
              titre={d.titre}
              poids={formatTaille(d.fichier?.taille)}
              icone={FileText}
              onOuvrir={() => onOuvrirDocument(d)}
            >
              <LigneSupport titre={d.titre} id={`bib-${d.uid}`} mime={d.fichier?.type_mime} taille={d.fichier?.taille} type="documents" tx={textes} onPress={() => onOuvrirDocument(d)} />
            </Vignette>
          )} />
        </Fragment>
      ))}
    </View>
  );
}
