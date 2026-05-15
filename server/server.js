/**
 * ============================================================
 * CONCEPT HORIZON — Serveur Express (Optimisé)
 * ============================================================
 */

require("dotenv").config({ path: __dirname + "/.env" });
const express = require("express");
const cors = require("cors");
const path = require("path");
const rateLimit = require("express-rate-limit");

const { genererProfil } = require("./aiAnalyzer");
const { envoyerNotification } = require("./emailSender");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Sécurité & Limites ─────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limite chaque IP à 20 requêtes par fenêtre
  message: { success: false, message: "Trop de tentatives. Veuillez réessayer plus tard." }
});

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "..")));

// ── Routes ─────────────────────────────────────────────────────

// Servir l'application (SPA)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});

// Traitement du formulaire (avec limiteur)
app.post("/api/submit", limiter, async (req, res) => {
  try {
    const data = req.body;

    // Validation rapide
    if (!data.email || !data.nom) {
      return res.status(400).json({ success: false, message: "Données incomplètes." });
    }

    console.log(`[API] Nouveau dossier : ${data.prenom} ${data.nom}`);

    // 1. IA
    const profilIA = await genererProfil(data.commentaire || "", data);

    // 2. Email (asynchrone)
    envoyerNotification(data, profilIA).catch(err => 
      console.error("[EMAIL] Erreur différée :", err.message)
    );

    res.status(200).json({ success: true, profilIA });

  } catch (err) {
    console.error("[API] Erreur :", err.message);
    res.status(500).json({ success: false, message: "Une erreur est survenue lors du traitement." });
  }
});

// ── Lancement ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║     CONCEPT HORIZON — Serveur Optimisé       ║
  ║     Mode : Production / Performance          ║
  ║     URL  : http://localhost:${PORT}           ║
  ╚══════════════════════════════════════════════╝
  `);
});
