/**
 * ============================================================
 * CONCEPT HORIZON — Template Email
 * ============================================================
 */

function getEmailTemplate(donnees, profilIA, dateFormatee) {
  const formater = (valeur) => {
    if (!valeur) return "—";
    if (Array.isArray(valeur)) return valeur.length > 0 ? valeur.join(", ") : "—";
    return String(valeur);
  };

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <style>
    body { margin: 0; padding: 0; background-color: #F5F0E8; font-family: 'Georgia', serif; color: #1A1A1A; }
    .wrapper { max-width: 680px; margin: 32px auto; background: #FFFFFF; border: 1px solid #E0D8CC; border-radius: 2px; overflow: hidden; }
    .header { background-color: #0A0A0A; padding: 36px 48px; text-align: center; }
    .header-brand { font-size: 11px; letter-spacing: 4px; color: #C9A84C; text-transform: uppercase; margin-bottom: 8px; }
    .header-title { font-size: 24px; font-weight: normal; color: #F5F0E8; margin: 0; letter-spacing: 1px; }
    .gold-line { height: 1px; background: linear-gradient(to right, transparent, #C9A84C, transparent); }
    .body { padding: 40px 48px; }
    .section-title { font-family: Arial, sans-serif; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #C9A84C; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #E0D8CC; }
    .data-table { width: 100%; border-collapse: collapse; margin-bottom: 36px; }
    .data-table tr { border-bottom: 1px solid #F0EBE2; }
    .data-table td { padding: 12px 4px; font-family: Arial, sans-serif; font-size: 13px; vertical-align: top; }
    .data-table td:first-child { color: #8A8278; width: 45%; font-size: 11px; letter-spacing: 0.5px; padding-right: 16px; }
    .data-table td:last-child { color: #1A1A1A; font-weight: 500; }
    .profile-block { background: #0A0A0A; border-left: 3px solid #C9A84C; padding: 28px 32px; border-radius: 2px; margin-bottom: 36px; }
    .profile-block p { font-size: 15px; line-height: 1.8; color: #F5F0E8; margin: 0; font-style: italic; }
    .comment-block { background: #FAFAF8; border: 1px solid #E0D8CC; padding: 24px 28px; border-radius: 2px; margin-bottom: 36px; }
    .comment-block p { font-size: 14px; line-height: 1.7; color: #3A3A3A; margin: 0; }
    .footer { background: #0A0A0A; padding: 24px 48px; text-align: center; }
    .footer p { font-family: Arial, sans-serif; font-size: 11px; color: #5A5A5A; margin: 4px 0; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="header-brand">Concept Horizon</div>
      <h1 class="header-title">Nouveau Dossier Acquéreur</h1>
    </div>
    <div class="gold-line"></div>
    <div class="body">
      <div class="section-title">Identité du Contact</div>
      <table class="data-table">
        <tr><td>Prénom / Nom</td><td>${formater(donnees.prenom)} ${formater(donnees.nom)}</td></tr>
        <tr><td>Téléphone</td><td>${formater(donnees.telephone)}</td></tr>
        <tr><td>Email</td><td>${formater(donnees.email)}</td></tr>
      </table>
      <div class="section-title">Le Projet</div>
      <table class="data-table">
        <tr><td>Nature du bien</td><td>${formater(donnees.typeBien)}</td></tr>
        <tr><td>Budget (Frais inclus)</td><td>${formater(donnees.budget)}</td></tr>
        <tr><td>Localisations</td><td>${formater(donnees.localisations)}</td></tr>
      </table>
      <div class="section-title">Les Besoins</div>
      <table class="data-table">
        <tr><td>Habitable / Terrain</td><td>${formater(donnees.surface)} m² / ${formater(donnees.surfaceTerrainMin)} à ${formater(donnees.surfaceTerrainMax) || "illimité"} m²</td></tr>
        <tr><td>Nombre de chambres</td><td>${formater(donnees.chambres)} ch.</td></tr>
        <tr><td>Styles / Cuisine</td><td>${formater(donnees.stylesConstruction)} / ${formater(donnees.typeCuisine)}</td></tr>
        <tr><td>Type de travaux accepté</td><td>${formater(donnees.typeTravaux)}</td></tr>
        <tr><td>Caractéristiques</td><td>${formater(donnees.caracteristiques)}</td></tr>
      </table>
      <div class="section-title">Commentaires complémentaires</div>
      <div class="comment-block"><p>${formater(donnees.commentaire)}</p></div>
      <div class="section-title">Analyse IA Concept Horizon</div>
      <div class="profile-block"><p>${profilIA}</p></div>
    </div>
    <div class="footer">
      <p>Usage interne exclusif Concept Horizon · ${dateFormatee}</p>
    </div>
  </div>
</body>
</html>
  `;
}

module.exports = { getEmailTemplate };
