/**
 * ============================================================
 * CONCEPT HORIZON — Analyse IA du Profil Acquéreur
 * Module : aiAnalyzer.js
 *
 * Utilise l'API Google Gemini (gemini-1.5-flash) pour générer
 * un "Profil Acquéreur & Art de Vivre" élégant à partir du
 * commentaire libre soumis par le client.
 * ============================================================
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialisation du client Gemini avec la clé API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Vocabulaire exclu — ne doit jamais apparaître dans la réponse de l'IA
const VOCABULAIRE_EXCLU = [
  "vieux", "vieille", "ancien", "ancienne",
  "petit", "petite",
  "cher", "chère", "coûteux",
  "problème",
  "défaut", "défauts",
  "risque", "risques",
  "frais",
  "urgent", "urgence",
  "charges"
];

/**
 * Génère un profil acquéreur élégant à partir d'un commentaire libre.
 *
 * @param {string} commentaire - Le texte libre saisi par le client à l'étape 4.
 * @param {Object} donnees - Les données structurées des étapes 1-3 (contexte additionnel).
 * @returns {Promise<string>} - Le profil généré (3 à 5 phrases en français).
 */
async function genererProfil(commentaire, donnees = {}) {
  // Construction du contexte structuré pour enrichir l'analyse
  const contexte = `
Prénom : ${donnees.prenom || "Non précisé"}
Type de bien recherché : ${donnees.typeBien || "Non précisé"}
Localisation(s) souhaitée(s) : ${donnees.localisations || "Non précisées"}
Budget maximum : ${donnees.budget || "Non précisé"}
Surface habitable minimale : ${donnees.surface || "Non précisée"}
Superficie terrain : de ${donnees.surfaceTerrainMin || "0"} à ${donnees.surfaceTerrainMax || "illimité"} m²
Nombre de chambres : ${donnees.chambres || "Non précisé"}
Caractéristiques indispensables : ${donnees.caracteristiques || "Non précisées"}
Styles de construction souhaités : ${donnees.stylesConstruction || "Non précisés"}
Type de cuisine : ${donnees.typeCuisine || "Non précisé"}
Type de travaux accepté : ${donnees.typeTravaux || "Aucun"}
  `.trim();

  // Prompt système — définit le personnage et les règles de génération
  const systemPrompt = `
Tu es l'assistant IA de Concept Horizon, une agence immobilière d'excellence spécialisée dans les biens de prestige.

Ta mission : rédiger un "Profil Acquéreur & Art de Vivre" synthétique, élégant et valorisant, destiné à l'usage interne de l'équipe commerciale.

Règles impératives :
- Réponse en français, 3 à 5 phrases maximum, fluides et littéraires.
- Utilise un champ lexical valorisant, aspirationnel et raffiné (ex : "art de vivre", "recherche d'excellence", "cadre de vie d'exception", "mode de vie contemporain et soigné").
- Ne mentionne JAMAIS les termes suivants : ${VOCABULAIRE_EXCLU.join(", ")}.
- Synthétise à la fois le commentaire libre ET les données structurées fournies en contexte.
- Ne pose aucune question. Ne formule aucune recommandation commerciale. Reste factuel et élégant.
- Commence directement par le contenu du profil, sans titre ni préambule.
  `.trim();

  const userPrompt = `
DONNÉES STRUCTURÉES (contexte) :
${contexte}

COMMENTAIRE LIBRE DU CLIENT :
"${commentaire}"

Génère maintenant le Profil Acquéreur & Art de Vivre :
  `.trim();

  // Retry automatique en cas de quota temporairement dépassé (max 2 tentatives)
  const MAX_RETRIES = 2;
  for (let tentative = 1; tentative <= MAX_RETRIES; tentative++) {
    try {
      // gemini-1.5-flash-8b : quota free tier indépendant des modèles gemini-2.0
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });

      // Injection du prompt système via le contenu utilisateur (compatible tous modèles)
      const promptComplet = `${systemPrompt}\n\n${userPrompt}`;
      const result  = await model.generateContent(promptComplet);
      const texte   = result.response.text().trim();

      return texte;
    } catch (err) {
      const estQuota = err.message && err.message.includes("429");
      console.error(`[IA] Tentative ${tentative}/${MAX_RETRIES} — Erreur :`, err.message.slice(0, 120));

      if (estQuota && tentative < MAX_RETRIES) {
        // Attente de 5 secondes avant nouvelle tentative
        await new Promise(r => setTimeout(r, 5000));
        continue;
      }
      // Toutes tentatives épuisées → mode dégradé gracieux
      return "L'analyse de votre profil sera finalisée par l'équipe Concept Horizon dans les prochaines heures.";
    }
  }
}

module.exports = { genererProfil };
