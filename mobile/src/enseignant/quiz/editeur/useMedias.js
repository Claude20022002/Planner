// Rôle : ce qu'on sait des médias d'un quiz (MOB-29) : une question ne porte que leur numéro ; leur nature, leur nom et leur description viennent d'une seule lecture.
import { useCallback, useEffect, useRef, useState } from 'react';
import { listerMedias } from '../medias';

/** Rend `[parId, connaitre]` ; `connaitre(media)` ajoute celui qu'on vient d'envoyer ou de choisir. Une lecture ratée laisse la question lisible. */
export default function useMedias(questions) {
  const [parId, setParId] = useState({});
  const lu = useRef(false);
  const monte = useRef(true);
  const connaitre = useCallback((media) => setParId((avant) => ({ ...avant, [media.id_media]: media })), []);
  const utile = questions.some((q) => q.id_media);

  useEffect(() => {
    monte.current = true;
    return () => { monte.current = false; };
  }, []);

  useEffect(() => {
    if (!utile || lu.current) return;
    lu.current = true;
    listerMedias()
      .then((medias) => monte.current && setParId((avant) => ({ ...Object.fromEntries(medias.map((m) => [m.id_media, m])), ...avant })))
      .catch(() => { lu.current = false; });
  }, [utile]);

  return [parId, connaitre];
}
