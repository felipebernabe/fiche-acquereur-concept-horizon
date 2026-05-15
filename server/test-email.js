/**
 * test-email.js — Test isolé de la connexion Gmail SMTP
 * Exécuter avec : node server/test-email.js
 */
require("dotenv").config({ path: __dirname + "/.env" });
const nodemailer = require("nodemailer");

const appPassword = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("  TEST CONNEXION GMAIL SMTP");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("GMAIL_USER        :", process.env.GMAIL_USER);
console.log("GMAIL_APP_PASSWORD:", appPassword ? `${appPassword.slice(0,4)}...${appPassword.slice(-4)} (${appPassword.length} chars)` : "⚠️  VIDE");
console.log("RECIPIENT_EMAIL   :", process.env.RECIPIENT_EMAIL);
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

async function tester() {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: { user: process.env.GMAIL_USER, pass: appPassword },
    tls: { rejectUnauthorized: true },
  });

  try {
    console.log("1️⃣  Vérification de la connexion SMTP...");
    await transporter.verify();
    console.log("✅  Connexion Gmail SMTP : OK\n");

    console.log("2️⃣  Envoi d'un email de test...");
    const info = await transporter.sendMail({
      from: `"Test Concept Horizon" <${process.env.GMAIL_USER}>`,
      to: process.env.RECIPIENT_EMAIL,
      subject: "✦ Test SMTP — Concept Horizon",
      text: "Test de connexion Gmail SMTP réussi.",
    });
    console.log("✅  Email envoyé ! MessageId :", info.messageId);
  } catch (err) {
    console.error("❌  Erreur :", err.message);
    if (err.message.includes("535")) {
      console.error("\n⚠️  CAUSE : L'App Password est incorrect ou la vérification en 2 étapes n'est pas activée.");
      console.error("    → Allez sur : https://myaccount.google.com/apppasswords");
      console.error("    → Créez un NOUVEAU mot de passe d'application et mettez à jour .env");
    }
  }
}

tester();
