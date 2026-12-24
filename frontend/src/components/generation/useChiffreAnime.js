import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { ds } from '../../design-system/tokens';

// Sortie rapide, proche de la courbe de la charte [0.22, 1, 0.36, 1]
const sortie = (t) => 1 - (1 - t) ** 5;

/**
 * Nombre qui défile de l'ancienne valeur à la nouvelle en `ds.motion.slow` (EDT-11).
 * Sous le mouvement réduit, la valeur est posée d'un coup.
 */
export default function useChiffreAnime(valeur) {
    const reduit = useMediaQuery('(prefers-reduced-motion: reduce)');
    const [affiche, setAffiche] = useState(valeur);
    const depart = useRef(valeur);

    useEffect(() => {
        if (reduit || !Number.isFinite(valeur) || !Number.isFinite(depart.current)) {
            depart.current = valeur;
            setAffiche(valeur);
            return undefined;
        }
        const de = depart.current;
        const debut = performance.now();
        const ms = ds.motion.slow * 1000;
        let image;
        const pas = (maintenant) => {
            const t = Math.min(1, (maintenant - debut) / ms);
            const courant = Math.round(de + (valeur - de) * sortie(t));
            depart.current = courant;
            setAffiche(courant);
            if (t < 1) image = requestAnimationFrame(pas);
        };
        image = requestAnimationFrame(pas);
        return () => cancelAnimationFrame(image);
    }, [valeur, reduit]);

    return affiche;
}
