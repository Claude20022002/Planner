// Rôle : demander une fois le code de l'application à Expo, comme un iPhone, pour qu'il soit assemblé avant les testeurs (MOB-14).
// Lancé dans le conteneur demo_expo par remise-a-zero.sh.
const EXPO = "http://localhost:8081";
const DELAI_MS = 5 * 60_000;
const entetes = { "expo-platform": "ios", "expo-protocol-version": "1", Accept: "application/expo+json,application/json" };

/** Expo met quelques secondes à répondre après son démarrage. */
const lireManifeste = async (essais = 40) => {
    try {
        const reponse = await fetch(EXPO, { headers: entetes });
        if (reponse.ok) return await reponse.json();
    } catch {
        // pas encore démarré
    }
    if (essais <= 1) throw new Error("Expo ne répond pas");
    await new Promise((suite) => setTimeout(suite, 3000));
    return lireManifeste(essais - 1);
};

const { pathname, search } = new URL((await lireManifeste()).launchAsset.url);
const code = await fetch(`${EXPO}${pathname}${search}`, { signal: AbortSignal.timeout(DELAI_MS) });
const taille = (await code.arrayBuffer()).byteLength;
if (!code.ok) throw new Error(`Assemblage refusé : ${code.status}`);
console.log(`Code de l'application prêt : ${Math.round(taille / 1024)} Ko.`);
