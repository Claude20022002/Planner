import { jest } from "@jest/globals";
import { COMMANDES_MAX, PartieTerminal, defisLinux, rejouerDefi } from "../../../shared/terminal/jeu.js";
import { CALCUL_MAX, COUT_ARGUMENT, Mesure, TEXTE_MAX } from "../../../shared/terminal/limites.js";
import { motifNom, motifTexte } from "../../../shared/terminal/motif.js";

/**
 * Terminal simulé : taille des textes et calcul bornés, recherche à coût linéaire. Le serveur rejoue
 * les parties : chaque ligne doit répondre vite, quoi qu'elle contienne. La borne de temps est large
 * (la CI est lente) ; les pas comptés, eux, ne dépendent pas de la machine.
 */
const DELAI_MS = 5_000;

const chrono = (action) => {
    const debut = performance.now();
    const rendu = action();
    return { rendu, duree: performance.now() - debut };
};
const partie = () => new PartieTerminal(null, { joueur: "Mintsa" });
const trouve = (motif, texte, insensible = false) => motifTexte(motif, { insensible })(texte, new Mesure());

describe("Recherche à coût borné", () => {
    test("grep : des répétitions imbriquées répondent vite, avec le bon résultat", () => {
        const p = partie();
        const { rendu, duree } = chrono(() => p.executer(`echo ${"a".repeat(40)}b | grep '^(a+)+$'`));
        expect(rendu).toEqual({ sortie: "", erreur: "", effacer: false });
        expect(p.executer(`echo ${"a".repeat(40)} | grep '^(a+)+$'`).sortie).toBe(`${"a".repeat(40)}\n`);
        expect(duree).toBeLessThan(DELAI_MS);
    });

    test("find -name : deux cents étoiles sur un nom long répondent vite", () => {
        const p = partie();
        const nom = "a".repeat(200);
        p.executer(`touch ${nom}`);
        const { rendu, duree } = chrono(() => p.executer(`find . -name '${"a*".repeat(200)}b'`));
        expect(rendu).toEqual({ sortie: "", erreur: "", effacer: false });
        expect(p.executer(`find . -type f -name '${"*".repeat(200)}a'`).sortie).toBe(`./${nom}\n`);
        expect(duree).toBeLessThan(DELAI_MS);
    });

    test("mêmes réponses que les expressions de JavaScript", () => {
        const motifs = [
            "ERROR", "^INFO", "ready$", "^$", "a.c", "a*b", "ab+c?", "(ab|cd)+e", "a|", "[a-c]+[^x]", "[]a]", "[^]", "[-a]", "[\\d.-]+",
            "\\d{2,3}", "a{2}", "a{2,}", "a{,2}", "a{", "}", "]", "\\bin\\b", "\\Bx", "\\w+@\\w+", "\\s", "(?:a|b){3}", "(?<n>a)b", "x*?y",
            "\\.txt$", "\\|", "\\x41", "\\u0041", "(^a|b$)", "a.*b.*c",
        ];
        const textes = ["", "a", "abc", "aabbcc", "INFO ready", "ERROR in x", "abcde", "a{,2}", "a{", "x]}", "12.5-7", "ana@ecole", "Ab", "notes.txt", "a|b", "aaaa", "xy", "ABC", "[]"];
        const ecarts = [];
        const comparer = (motif, insensible, reference) => {
            for (const texte of textes) if (trouve(motif, texte, insensible) !== reference.test(texte)) ecarts.push([motif, insensible, texte]);
        };
        for (const motif of motifs) {
            for (const insensible of [false, true]) comparer(motif, insensible, new RegExp(motif, insensible ? "i" : ""));
        }
        // Répétitions imbriquées : comparées à une écriture équivalente, que JavaScript lit en temps court
        comparer("(a*)*b", false, /a*b/);
        comparer("(a*)*b", true, /a*b/i);
        comparer("((a+)+)+$", false, /a+$/);
        comparer("((a+)+)+$", true, /a+$/i);
        expect(ecarts).toEqual([]);
    });

    test("un motif mal écrit se cherche comme un texte ; un motif non géré ou trop grand est refusé", () => {
        expect(trouve("*.txt", "voir *.txt ici")).toBe(true);
        expect(trouve("*.txt", "notes.txt")).toBe(false);
        expect(trouve("[abc", "x[abcx")).toBe(true);
        expect(trouve("(a", "(A", true)).toBe(true);
        expect(partie().executer("grep '(a)\\1' notes.txt").erreur).toBe("grep: unsupported pattern\n");
        expect(partie().executer("grep '(a{99}){99}' notes.txt").erreur).toBe("grep: regular expression too big\n");
    });

    test("noms de fichiers : * et ?, sans tenir compte de la casse", () => {
        const nom = (motif, valeur) => motifNom(motif, valeur, new Mesure());
        expect(["*.log", "S?RVER.*", "*", "server.log", "*v*l*"].map((m) => nom(m, "server.log"))).toEqual([true, true, true, true, true]);
        expect(["*.txt", "server", "?.log", "", "server.log?"].map((m) => nom(m, "server.log"))).toEqual([false, false, false, false, false]);
        expect(nom("a.c", "abc")).toBe(false);
    });
});

describe("Tailles limitées", () => {
    test("un fichier que l'on double sans cesse s'arrête à la limite, avec un refus lisible", () => {
        const p = partie();
        p.executer(`echo ${"x".repeat(900)} > a`);
        const erreurs = Array.from({ length: 8 }, () => p.executer("cat a >> a").erreur);
        expect(erreurs[0]).toBe("");
        expect(erreurs).toContain("a: File too large\n");
        expect(p.moteur.fs.get("a", p.moteur.cwd).content.length).toBeLessThanOrEqual(TEXTE_MAX);
        // Un seul fichier relu plusieurs fois dans la même ligne
        expect(partie().executer("cat notes.txt notes.txt").sortie).toHaveLength(2 * partie().executer("cat notes.txt").sortie.length);
    });

    test("une variable que l'on double sans cesse s'arrête à la limite", () => {
        const p = partie();
        p.executer("export A=xxxxxxxxxx");
        const erreurs = Array.from({ length: 30 }, () => p.executer("export A=$A$A").erreur);
        expect(erreurs).toContain("export: output too large\n");
        expect(p.moteur.baseEnv.A.length).toBeLessThanOrEqual(TEXTE_MAX);
    });

    test.each([
        ["tubes", () => Array(300).fill(Array(200).fill("help").join("|"))],
        ["tris", () => ["cat notes.txt > a", ...Array(15).fill("cat a >> a"), ...Array(284).fill(`cat a${"|sort".repeat(150)}`)]],
        ["dossier copié dans lui-même", () => ["mkdir d", ...Array(299).fill("cp -r d d/x")]],
        ["dossiers imbriqués", () => Array(300).fill(null).flatMap(() => [`mkdir -p ${"d/".repeat(450)}`, `cd ${"d/".repeat(450)}`]).slice(0, 300)],
        ["archives", () => ["cat notes.txt > a", ...Array(15).fill("cat a >> a"), ...Array(284).fill("tar -cf b.tar a a a a a a a a")]],
        ["grands ensembles, casse ignorée", () => [`echo ${"z".repeat(900)} > a`, ...Array(5).fill("cat a >> a"), ...Array(294).fill(`grep -i '[${"bcdefghijk".repeat(80)}]' a`)]],
        ["noms très longs, listés sans cesse", () => [`export A=${"x".repeat(900)}`, "export A=$A$A$A$A", "export A=$A$A$A$A", ...Array.from({ length: 12 }, (_, i) => `touch \${A}${i}`), ...Array(285).fill(`ls ${". ".repeat(400)}`)]],
        ["recherches", () => [`echo ${"a".repeat(900)} > a`, ...Array(299).fill("grep -r '(a?){200}b' .")]],
    ])("une partie très lourde s'arrête vite : %s", (_nom, lignes) => {
        const commandes = lignes();
        const { rendu, duree } = chrono(() => rejouerDefi("redirect-03", commandes));
        expect(rendu).toBe(false);
        expect(duree).toBeLessThan(DELAI_MS);
    });
});

describe("Toute lecture d'un dossier se compte", () => {
    const REFUS = "resource limit reached";
    // Des lignes « touch » bien remplies, jusqu'à `nombre` fichiers dans le dossier courant
    const remplir = (nombre) => {
        const lignes = [];
        let ligne = "touch";
        for (let i = 0; i < nombre; i += 1) {
            const nom = ` f${i.toString(36)}`;
            if (ligne.length + nom.length > 1000) { lignes.push(ligne); ligne = "touch"; }
            ligne += nom;
        }
        return [...lignes, ligne];
    };
    const repeter = (morceau, separateur, place = 1000) => {
        const fois = Math.floor((place + separateur.length) / (morceau.length + separateur.length));
        return Array(fois).fill(morceau).join(separateur);
    };
    const dossierPlein = (nombre) => ["cd ~", "mkdir -p e/d", "cd e/d", ...remplir(nombre), "cd ~"];
    /** Une partie déjà avancée : ces lignes passent hors du compte, puis la limite ordinaire reprend de zéro. */
    const partiePreparee = (lignes) => {
        const p = partie();
        p.moteur.mesure.max = Infinity;
        for (const ligne of lignes) expect(p.executer(ligne).erreur).toBe("");
        Object.assign(p.moteur.mesure, { max: CALCUL_MAX, total: 0 });
        return p;
    };
    const pas = (p, ligne) => {
        const avant = p.moteur.mesure.total;
        const rendu = p.executer(ligne);
        return { rendu, pas: p.moteur.mesure.total - avant };
    };

    test.each([
        ["rmdir, un dossier par argument", `rmdir ${repeter("e/d", " ", 994)}`],
        ["ls -l, une commande par tube", repeter("ls -l e", "|")],
    ])("9 000 fichiers, puis des lignes pleines : arrêt sur la limite, vite (%s)", (_nom, ligne) => {
        expect(ligne.length).toBeLessThanOrEqual(1000);
        // Remplir un tel dossier dépasse déjà la limite : il est préparé hors du compte
        const comptee = partie();
        for (const preparation of dossierPlein(9000)) comptee.executer(preparation);
        expect(comptee.executer("pwd").erreur).toContain(REFUS);
        const p = partiePreparee(dossierPlein(9000));
        expect(Object.keys(p.moteur.fs.get("e/d", p.moteur.cwd).children)).toHaveLength(9000);
        const { rendu, duree } = chrono(() => Array.from({ length: 240 }, () => p.executer(ligne).erreur));
        expect(rendu.at(-1)).toContain(REFUS);
        // Chaque lecture coûte au moins 9 000 pas : la limite tombe après 56 lectures au plus
        const lectures = ligne.match(/e\/d|ls -l e/g).length;
        expect(rendu.findIndex((erreur) => erreur.includes(REFUS))).toBeLessThanOrEqual(Math.ceil(CALCUL_MAX / 9000 / lectures));
        expect(p.moteur.mesure.total).toBeGreaterThan(CALCUL_MAX);
        expect(p.executer("pwd").erreur).toContain(REFUS);
        expect(duree).toBeLessThan(DELAI_MS);
    });

    test.each([
        "ls e/d", "ls -l e", "ls -la e/d", "rmdir e/d", "cp -r e copie", "mv e/d ailleurs", "find e", "grep -r z e", "du e", "df",
        "tar -cf t.tar e", "zip -r t.zip e", "tar -tf pret.tar", "tar -xf pret.tar", "unzip pret.zip -d sortie", "scp e ana@distante:.",
    ])("%s : au moins un pas par fichier", (ligne) => {
        const p = partiePreparee([...dossierPlein(1000), "tar -cf pret.tar e", "zip -r pret.zip e"]);
        p.moteur.mesure.max = Infinity; // le compte seul est vérifié ici, pas l'arrêt
        const { rendu, pas: compte } = pas(p, ligne);
        expect(rendu.erreur.replace(/^rmdir: .*Directory not empty\n$/, "")).toBe("");
        expect(compte).toBeGreaterThan(1000);
    });

    test("la complétion d'un nom se compte aussi", () => {
        const p = partiePreparee(dossierPlein(1000));
        const avant = p.moteur.mesure.total;
        expect(p.completer("cat e/d/").suggestions).toHaveLength(1000);
        expect(p.moteur.mesure.total - avant).toBeGreaterThan(1000);
    });

    test("rm et rmdir gardent leur réponse : dossier vide enlevé, dossier plein refusé", () => {
        const p = partie();
        p.executer("mkdir -p vide plein/dedans");
        expect(p.executer("rmdir vide plein").erreur).toBe("rmdir: failed to remove 'plein': Directory not empty\n");
        expect(p.executer("rm plein").erreur).toBe("rm: plein: Is a directory\n");
        expect(p.executer("rm -r plein").erreur).toBe("");
        expect(p.executer("ls").sortie).not.toMatch(/vide|plein/);
    });
});

describe("Ce qui se répète dans une ligne se compte", () => {
    const compte = (p, ligne) => {
        const avant = p.moteur.mesure.total;
        p.executer(ligne);
        return p.moteur.mesure.total - avant;
    };

    test("chaque argument a un coût fixe, quelle que soit la commande", () => {
        for (const commande of ["rmdir", "rm", "which", "touch", "ping", "uptime"]) {
            const ecart = compte(partie(), `${commande}${" x".repeat(101)}`) - compte(partie(), `${commande} x`);
            expect(ecart).toBeGreaterThanOrEqual(100 * COUT_ARGUMENT);
        }
    });

    test("find : les étoiles en fin de motif et un long chemin de départ se comptent à chaque fichier", () => {
        const p = partie();
        p.executer("mkdir -p a b c d");
        p.executer("touch a/x b/x c/x d/x");
        expect(compte(p, `find . -name 'x${"*".repeat(800)}'`)).toBeGreaterThan(4 * 800);
        expect(compte(p, `find ${"./".repeat(400)}a -name 'x'`)).toBeGreaterThan(800);
        const mesure = new Mesure();
        expect(motifNom(`x${"*".repeat(500)}`, "x", mesure)).toBe(true);
        expect(mesure.total).toBeGreaterThanOrEqual(500);
    });

    test("grep : préparer un grand motif se compte, même sans texte à lire", () => {
        const mesure = new Mesure();
        motifTexte("a{900}", { mesure });
        expect(mesure.total).toBeGreaterThan(900);
    });

    test("une machine distante compte dans la partie, même si sa création s'arrête en route", () => {
        const p = partie();
        p.executer(`export A=${"a/".repeat(450)}`);
        p.executer("export A=$A$A$A$A$A$A$A$A");
        p.executer("export A=$A$A$A$A$A$A$A$A");
        expect(p.executer("ssh $A$A@distante").erreur).toContain("resource limit reached");
        expect(p.moteur.mesure.total).toBeGreaterThan(CALCUL_MAX);
    });

    test("ce qu'une commande affiche se compte", () => {
        const p = partie();
        for (let i = 0; i < 20; i += 1) p.executer(`echo ${"x".repeat(900)}`);
        expect(compte(p, "history")).toBeGreaterThan(20 * 900);
    });

    test("beaucoup de variables : une fois la limite atteinte, l'environnement n'est plus relu", () => {
        const p = partie();
        for (let i = 0; i < 20; i += 1) p.executer(`export ${Array.from({ length: 100 }, (_, j) => `v${i * 100 + j}=1`).join(" ")}`);
        expect(compte(p, "pwd")).toBeGreaterThan(5 * 2000);
        const lire = jest.spyOn(p.moteur, "env", "get");
        expect(p.executer("pwd").erreur).toBe("");
        expect(lire).toHaveBeenCalledTimes(1);
        p.moteur.mesure.total = CALCUL_MAX;
        lire.mockClear();
        expect(p.executer("pwd").erreur).toContain("resource limit reached");
        expect(lire).not.toHaveBeenCalled();
    });

    test("un compte qui n'est pas un nombre arrête la partie", () => {
        expect(() => new Mesure().ajouter(NaN)).toThrow("resource limit reached");
    });
});

describe("Une partie normale reste loin des limites", () => {
    test("les 66 défis du catalogue sont vérifiés ci-dessous", () => {
        expect(defisLinux("fr")).toHaveLength(66);
    });

    test.each([
        ["ls, cd, cat et grep", (i, dossiers, fichiers) => [`cd ${dossiers[i % dossiers.length]}`, "ls", `cat ${fichiers[i % fichiers.length]}`, `grep e ${fichiers[i % fichiers.length]}`][i % 4]],
        ["avec les options -la et -in", (i, _dossiers, fichiers) => ["cd ~", "ls -la", `cat ${fichiers[i % fichiers.length]}`, `grep -in error ${fichiers[i % fichiers.length]}`][i % 4]],
    ])("300 commandes ordinaires dans chaque défi : moins de la moitié du calcul permis (%s)", (_nom, commande) => {
        for (const { id } of defisLinux("fr")) {
            const depart = new PartieTerminal(id, { joueur: "Mintsa" }).moteur.fs;
            const contenu = depart.collectFiles(depart.home, "/", true);
            const [dossiers, fichiers] = ["dir", "file"].map((type) => contenu.filter((e) => e.node.type === type).map((e) => e.abs));
            const p = new PartieTerminal(id, { joueur: "Mintsa" });
            const erreurs = Array.from({ length: COMMANDES_MAX }, (_, i) => p.executer(commande(i, dossiers, fichiers)).erreur);
            expect(erreurs.filter((e) => e.includes("resource limit reached"))).toEqual([]);
            expect(p.moteur.mesure.total).toBeLessThan(CALCUL_MAX / 2);
        }
    });

    test.each(defisLinux("fr").map((d) => [d.id, d]))("%s : résolu avec moins d'un cinquantième du calcul permis", (_id, defi) => {
        const p = new PartieTerminal(defi.id, { joueur: "Mintsa" });
        for (const ligne of defi.solution.split("\n")) p.executer(ligne);
        expect(p.verifier().ok).toBe(true);
        expect(p.moteur.mesure.total).toBeLessThan(CALCUL_MAX / 50);
    });
});
