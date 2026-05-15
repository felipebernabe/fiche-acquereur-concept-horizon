const nodemailer = require("nodemailer");
const { getEmailTemplate } = require("./emailTemplate");

/**
 * Crée le transporteur SMTP Gmail.
 */
function creerTransporteur() {
  const appPassword = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: process.env.GMAIL_USER,
      pass: appPassword,
    },
  });
}

/**
 * Envoie l'email de notification.
 */
async function envoyerNotification(donnees, profilIA) {
  const transporter = creerTransporteur();
  const nomComplet = `${donnees.prenom || ""} ${donnees.nom || ""}`.trim();
  const dateFormatee = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
  
  const htmlEmail = getEmailTemplate(donnees, profilIA, dateFormatee);

  const messageOptions = {
    from: `"Concept Horizon — Intelligence" <${process.env.GMAIL_USER}>`,
    to: process.env.RECIPIENT_EMAIL,
    subject: `✦ Nouveau Dossier Acquéreur — ${nomComplet}`,
    html: htmlEmail,
  };

  try {
    const info = await transporter.sendMail(messageOptions);
    console.log(`[EMAIL] Notification transmise : ${info.messageId}`);
  } catch (err) {
    console.error("[EMAIL] Échec :", err.message);
    throw err;
  }
}

module.exports = { envoyerNotification };
