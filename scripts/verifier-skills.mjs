#!/usr/bin/env node
/**
 * Contrôle des skills (AGENTS.md, « Les skills, à chaque session ») : les fichiers touchés disent
 * quels skills sont attendus, et la fiche de session dit ce que chacun a changé.
 *
 *   node scripts/verifier-skills.mjs --rappel            avant un commit : affiche les skills attendus, ne bloque pas
 *   node scripts/verifier-skills.mjs <base> <tête>       dans la CI d'une PR : échoue si la fiche n'en parle pas
 *
 * Les fiches datées d'avant le 30 décembre 2026 ne sont pas contrôlées. Une PR sans fiche reçoit un
 * avertissement : la relecture tranche.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEPUIS = '2026-12-30';
const SECTION = '## Skills appliqués';
const DOSSIERS_DE_TESTS = new Set(['test', 'tests', '__tests__']);
const estTest = (f) => f.split('/').some((d) => DOSSIERS_DE_TESTS.has(d)) || /\.(test|spec)\.[cm]?jsx?$/.test(f);

/** Travail reconnu au chemin du fichier, et skills attendus. */
const REGLES = [
    { motif: /^mobile\/src\/.*\.jsx$/, skills: ['conception-mobile', 'impeccable'] },
    { motif: /^frontend\/src\/.*\.(jsx|css)$/, skills: ['modern-web-guidance', 'impeccable'] },
    { motif: /^vitrine\/src\//, skills: ['audit-vitrine', 'modern-web-guidance'] },
    { motif: /^backend\/(routes|controllers|middleware)\//, skills: ['securite-droits'] },
    { motif: /^backend\/(models|migrations)\//, skills: ['protection-donnees'] },
    { motif: /^(frontend|vitrine)\/(src|public)\/.*(mentions-?legales|confidentialite|cgu|cgv)/i, skills: ['juridique'] },
    { motif: /^(frontend|vitrine|mobile)\/.*\.(png|jpe?g|webp|svg|mp3|mp4|webm|woff2?|ttf|otf)$/i, skills: ['juridique'] },
];

/** Skills attendus pour ces fichiers ; unslop vaut pour tout ce qu'on écrit, code compris. */
export const skillsAttendus = (fichiers) => {
    if (!fichiers.length) return [];
    const utiles = fichiers.filter((f) => !estTest(f));
    const trouves = REGLES.filter(({ motif }) => utiles.some((f) => motif.test(f))).flatMap(({ skills }) => skills);
    return [...new Set(['unslop', ...trouves])];
};

/** Retire les commentaires HTML ; un commentaire jamais refermé cache toute la suite. */
const sansCommentaires = (texte) => texte.split('<!--').map((bout, i) => (i ? bout.split('-->').slice(1).join('-->') : bout)).join('');

/** Texte de la section « Skills appliqués », commentaires retirés ; null si elle manque. */
export const lireSection = (fiche) => {
    const lignes = sansCommentaires(fiche.replaceAll('\r\n', '\n')).split('\n');
    const debut = lignes.findIndex((l) => l.trim() === SECTION);
    if (debut < 0) return null;
    const suite = lignes.slice(debut + 1);
    const fin = suite.findIndex((l) => l.startsWith('## '));
    return (fin < 0 ? suite : suite.slice(0, fin)).join('\n').trim();
};

const datee = (chemin) => /^docs\/sessions\/(\d{4}-\d{2}-\d{2})-.*\.md$/.exec(chemin)?.[1];

/**
 * @param {string[]} fichiers fichiers touchés par la PR
 * @param {(chemin: string) => string} lire contenu d'une fiche à la tête de la PR
 * @returns {{ attendus: string[], erreurs: string[], avertissement: string | null }}
 */
export const controler = (fichiers, lire) => {
    const attendus = skillsAttendus(fichiers);
    const fiches = fichiers.filter(datee);
    const soumises = fiches.filter((f) => datee(f) >= DEPUIS);
    if (!soumises.length) {
        const avertissement = fiches.length || !attendus.length ? null : 'aucune fiche de session dans cette PR';
        return { attendus, erreurs: [], avertissement };
    }
    const sections = soumises.map((f) => ({ f, texte: lireSection(lire(f)) }));
    const erreurs = sections.filter(({ texte }) => !texte).map(({ f }) => `${f} : section « Skills appliqués » absente ou vide`);
    const cites = new Set(sections.flatMap(({ texte }) => (texte ?? '').match(/[a-z0-9]+(-[a-z0-9]+)*/g) ?? []));
    const manquants = attendus.filter((s) => !cites.has(s));
    if (manquants.length) erreurs.push(`skills attendus et absents de la fiche : ${manquants.join(', ')}`);
    return { attendus, erreurs, avertissement: null };
};

const git = (...args) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const liste = (texte) => texte.split('\n').filter(Boolean);

const principal = ([premier, tete]) => {
    if (premier === '--rappel') {
        const attendus = skillsAttendus(liste(git('diff', '--cached', '--name-only', '--diff-filter=d')));
        if (attendus.length) console.log(`Skills attendus pour ce commit : ${attendus.join(', ')}. La fiche de session dit ce que chacun a changé.`);
        return 0;
    }
    if (!premier || !tete) {
        console.error('Usage : node scripts/verifier-skills.mjs --rappel | <base> <tête>');
        return 2;
    }
    const fichiers = liste(git('diff', '--name-only', '--diff-filter=d', `${premier}...${tete}`));
    const { attendus, erreurs, avertissement } = controler(fichiers, (f) => git('show', `${tete}:${f}`));
    console.log(`Skills attendus : ${attendus.join(', ') || 'aucun'}.`);
    if (avertissement) console.log(`::warning::${avertissement}`);
    if (!erreurs.length) return 0;
    for (const e of erreurs) console.error(`::error::${e}`);
    console.error('Appliquer le skill, puis écrire dans la fiche son nom et ce qu’il a changé, ou pourquoi il ne servait pas. Règle : AGENTS.md, « Les skills, à chaque session ».');
    return 1;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(principal(process.argv.slice(2)));
