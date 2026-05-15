/**
 * ============================================================
 * CONCEPT HORIZON — Logique du Formulaire Multi-Étapes
 * Module : app.js
 *
 * Gère la navigation entre étapes, les validations, les
 * composants interactifs (tags, compteur, type-cards) et
 * la soumission vers l'API backend.
 * ============================================================
 */

/* ── État global ─────────────────────────────────────────── */
const STATE = {
  etapeActuelle: 1,
  totalEtapes: 4,
  localisations: [],        // Tags de localisation
  caracteristiques: [],     // Tags de caractéristiques sélectionnées
  typeBien: [],           // Tableau des types de biens sélectionnés
  stylesConstruction: [],   // Styles de construction (Ancien/Neuf)
  typeCuisine: [],          // Types de cuisine souhaités
  surfaceTerrainMin: "",    // Surface de terrain minimale
  surfaceTerrainMax: "",    // Surface de terrain maximale
  chambres: 2,              // Valeur du compteur chambres (Défaut à 2)
};

/* ── Initialisation au chargement ────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initialiserCompteurChambres();
  initialiserTagsLocalisation();
  initialiserTypeCards();
  initialiserFeatureTags();
  initialiserCompteurCaracteres();
  initialiserCustomSelect("style-construction-select", "stylesConstruction", true);
  initialiserCustomSelect("type-cuisine-select", "typeCuisine");
  initialiserBudgetFormatting();
  initialiserEntreeClavier();
  afficherEtape(1);
});

/* ══════════════════════════════════════════════════════════
   NAVIGATION ENTRE ÉTAPES
   ══════════════════════════════════════════════════════════ */

/**
 * Affiche l'étape demandée avec animation et met à jour
 * la barre de progression ainsi que les indicateurs.
 *
 * @param {number} numero - Numéro d'étape cible (1 à 4).
 */
function afficherEtape(numero) {
  const toutesLesEtapes = document.querySelectorAll(".form-step");
  
    // Masquer toutes les étapes
    toutesLesEtapes.forEach(el => {
      el.classList.remove("active");
      // Réinitialiser les animations des enfants pour le prochain affichage
      Array.from(el.children).forEach(child => {
        child.style.opacity = "0";
        child.style.transform = "translateY(20px)";
        child.style.animation = "none";
      });
    });

  // Afficher l'étape cible
  const etapeCible = document.getElementById(`step-${numero}`);
  if (etapeCible) {
    etapeCible.classList.add("active");
    animerEntreeEtape(etapeCible);
  }

  STATE.etapeActuelle = numero;

  // Mettre à jour la barre de progression (pourcentage)
  const pct = Math.round((numero / STATE.totalEtapes) * 100);
  document.querySelector(".progress-bar").style.width = `${pct}%`;

  // Mettre à jour l'indicateur textuel
  document.getElementById("etape-courante").textContent = numero;

  // Mettre à jour les points de navigation
  document.querySelectorAll(".step-dot").forEach((dot, i) => {
    dot.classList.remove("active", "done");
    if (i + 1 === numero) dot.classList.add("active");
    if (i + 1  < numero) dot.classList.add("done");
  });

  // Afficher/masquer le bouton Retour
  const btnBack = document.getElementById("btn-back");
  btnBack.classList.toggle("hidden", numero === 1);

  // Afficher le bouton approprié (Suivant ou Envoyer)
  document.getElementById("btn-next").style.display   = numero < STATE.totalEtapes ? "flex" : "none";
  document.getElementById("btn-submit").style.display = numero === STATE.totalEtapes ? "flex" : "none";

  // Remonter en haut de la carte
  document.querySelector(".form-card").scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Applique une animation de "stagger" aux éléments enfants d'une étape.
 */
function animerEntreeEtape(container) {
  // Sélectionner tous les enfants directs pour garantir qu'aucun ne reste invisible,
  // et inclure les éléments internes (champs, items) pour un effet de cascade complet.
  const elements = container.querySelectorAll(":scope > *, .field, .metric-item, .feature-group");
  
  elements.forEach((el, index) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.animation = `fadeSlideUp 0.8s var(--ease-out) ${index * 0.08}s forwards`;
  });
}

/** Passe à l'étape suivante après validation. */
function etapeSuivante() {
  if (!validerEtape(STATE.etapeActuelle)) return;
  if (STATE.etapeActuelle === 2) {
    adapterEtape3();
  }
  if (STATE.etapeActuelle < STATE.totalEtapes) {
    afficherEtape(STATE.etapeActuelle + 1);
  }
}

/** Revient à l'étape précédente. */
function etapePrecedente() {
  if (STATE.etapeActuelle > 1) {
    afficherEtape(STATE.etapeActuelle - 1);
  }
}

/* ══════════════════════════════════════════════════════════
   VALIDATION PAR ÉTAPE
   ══════════════════════════════════════════════════════════ */

/**
 * Valide les champs de l'étape en cours.
 * Affiche des indicateurs visuels sans vocabulaire interdit.
 *
 * @param {number} etape
 * @returns {boolean} - true si l'étape est valide.
 */
function validerEtape(etape) {
  let valide = true;

  // Réinitialiser les états d'erreur
  document.querySelectorAll(".field").forEach(f => f.classList.remove("has-error"));
  document.querySelectorAll(".field-input, .field-select").forEach(i => i.classList.remove("invalid"));

  if (etape === 1) {
    valide = validerChamp("prenom")     && valide;
    valide = validerChamp("nom")        && valide;
    valide = validerChamp("telephone", "telephone") && valide;
    valide = validerChamp("email", "email")         && valide;
  }

  // Écouter les changements pour retirer l'erreur en temps réel
  document.querySelectorAll(".field-input, .field-select").forEach(input => {
    input.addEventListener("input", () => {
      const field = input.closest(".field");
      if (field) field.classList.remove("has-error");
      input.classList.remove("invalid");
    }, { once: true });
  });

  if (etape === 2) {
    // Type de bien — au moins une sélection requise
    if (STATE.typeBien.length === 0) {
      document.getElementById("type-hint").style.display = "block";
      valide = false;
    } else {
      document.getElementById("type-hint").style.display = "none";
    }

    // Validation du budget
    valide = validerChamp("budget") && valide;

    // Validation des localisations (au moins une obligatoire)
    if (STATE.localisations.length === 0) {
      document.getElementById("location-hint").style.display = "block";
      document.getElementById("localisation-wrapper").closest(".field").classList.add("has-error");
      valide = false;
    } else {
      document.getElementById("location-hint").style.display = "none";
      document.getElementById("localisation-wrapper").closest(".field").classList.remove("has-error");
    }
  }

  if (etape === 3) {
    const aTerrain = STATE.typeBien.includes("Terrain");
    const aMaisonOuAppart = STATE.typeBien.includes("Maison") || STATE.typeBien.includes("Appartement");
    
    // Si Maison/Appartement sélectionné (seul ou avec terrain), la surface habitable est obligatoire
    if (aMaisonOuAppart) {
      valide = validerChamp("surface") && valide;
    }
    // Si Terrain sélectionné, la superficie est obligatoire
    if (aTerrain) {
      valide = validerChamp("surface-terrain-min") && valide;
    }
  }

  return valide;
}

/**
 * Valide un champ par son id.
 *
 * @param {string} id   - Id du champ HTML.
 * @param {string} type - "email" | "telephone" | vide.
 * @returns {boolean}
 */
function validerChamp(id, type) {
  const el = document.getElementById(id);
  if (!el) return true;

  const valeur = el.value.trim();
  const field  = el.closest(".field");
  const hint   = field?.querySelector(".field-hint");
  
  let ok = valeur !== "";
  let message = "Ce champ est indispensable.";

  if (!ok) {
    // Cas : Vide
    if (hint) hint.textContent = message;
  } else {
    // Cas : Format
    if (type === "email") {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur);
      message = "Veuillez indiquer une adresse email valide.";
    } else if (type === "telephone") {
      ok = /^[\d\s\+\-\(\)\.]{7,}$/.test(valeur);
      message = "Veuillez indiquer un numéro de téléphone valide.";
    } else if (id === "budget") {
      ok = parseFloat(valeur.replace(/\s/g, "")) > 0;
      message = "Le montant doit être supérieur à zéro.";
    }
    
    if (!ok && hint) hint.textContent = message;
  }

  if (!ok) {
    if (field) field.classList.add("has-error");
    el.classList.add("invalid");
  }
  return ok;
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : TYPE DE BIEN (cartes cliquables)
   ══════════════════════════════════════════════════════════ */
function initialiserTypeCards() {
  document.querySelectorAll(".type-card").forEach(card => {
    card.addEventListener("click", () => selectionnerTypeCard(card));
    
    // Support clavier (Accessibilité)
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectionnerTypeCard(card);
      }
    });
  });
}

function selectionnerTypeCard(card) {
  const valeur = card.dataset.value;
  if (card.classList.contains("selected")) {
    card.classList.remove("selected");
    STATE.typeBien = STATE.typeBien.filter(v => v !== valeur);
    card.setAttribute("aria-checked", "false");
  } else {
    card.classList.add("selected");
    STATE.typeBien.push(valeur);
    card.setAttribute("aria-checked", "true");
  }
  document.getElementById("type-hint").style.display = STATE.typeBien.length > 0 ? "none" : "block";
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : TAGS DE LOCALISATION
   ══════════════════════════════════════════════════════════ */
function initialiserTagsLocalisation() {
  const input   = document.getElementById("localisation-input");
  const wrapper = document.getElementById("localisation-wrapper");
  const btnAdd  = document.getElementById("btn-add-location");

  if (!input || !wrapper) return;

  // Cliquer sur le wrapper active l'input
  wrapper.addEventListener("click", (e) => {
    if (e.target === wrapper) input.focus();
  });

  const handleAdd = () => {
    if (input.value.trim()) {
      ajouterLocalisation(input.value.trim().replace(/,$/, ""));
      input.value = "";
    }
  };

  btnAdd?.addEventListener("click", (e) => {
    e.stopPropagation();
    handleAdd();
  });

  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
    // Supprimer le dernier tag avec Backspace si input vide
    if (e.key === "Backspace" && input.value === "" && STATE.localisations.length > 0) {
      STATE.localisations.pop();
      rendreTagsLocalisation();
    }
  });
}

function ajouterLocalisation(valeur) {
  if (!valeur || STATE.localisations.includes(valeur)) return;
  STATE.localisations.push(valeur);
  rendreTagsLocalisation();
  
  // Retirer l'erreur si on ajoute une localisation
  const hint = document.getElementById("location-hint");
  const wrapper = document.getElementById("localisation-wrapper");
  if (hint) hint.style.display = "none";
  if (wrapper) {
    const field = wrapper.closest(".field");
    if (field) field.classList.remove("has-error");
  }
}

function supprimerLocalisation(valeur) {
  STATE.localisations = STATE.localisations.filter(l => l !== valeur);
  rendreTagsLocalisation();
}

function rendreTagsLocalisation() {
  const wrapper = document.getElementById("localisation-wrapper");
  const input   = document.getElementById("localisation-input");
  // Supprimer les tags existants (pas l'input)
  wrapper.querySelectorAll(".location-tag").forEach(t => t.remove());
  // Réinsérer les tags avant l'input
  STATE.localisations.forEach(loc => {
    const tag = document.createElement("span");
    tag.className = "location-tag";
    tag.innerHTML = `${loc}<button class="location-tag-remove" aria-label="Retirer ${loc}" onclick="supprimerLocalisation('${loc.replace(/'/g,"\\'")}')">×</button>`;
    wrapper.insertBefore(tag, input);
  });
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : COMPTEUR DE CHAMBRES
   ══════════════════════════════════════════════════════════ */
function initialiserCompteurChambres() {
  mettreAJourCompteur();
}

function modifierChambres(delta) {
  STATE.chambres = Math.max(1, Math.min(20, STATE.chambres + delta));
  mettreAJourCompteur();
}

function mettreAJourCompteur() {
  const el = document.getElementById("chambres-value");
  if (el) el.textContent = STATE.chambres === 20 ? "20 +" : STATE.chambres;
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : TAGS DE CARACTÉRISTIQUES
   ══════════════════════════════════════════════════════════ */
function initialiserFeatureTags() {
  document.querySelectorAll(".feature-tag").forEach(tag => {
    tag.addEventListener("click", () => selectionnerFeatureTag(tag));
    
    // Support clavier
    tag.setAttribute("tabindex", "0");
    tag.setAttribute("role", "checkbox");
    tag.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectionnerFeatureTag(tag);
      }
    });
  });
}

function selectionnerFeatureTag(tag) {
  const valeur = tag.dataset.value;
  if (tag.classList.contains("selected")) {
    tag.classList.remove("selected");
    STATE.caracteristiques = STATE.caracteristiques.filter(c => c !== valeur);
    tag.setAttribute("aria-checked", "false");
  } else {
    tag.classList.add("selected");
    STATE.caracteristiques.push(valeur);
    tag.setAttribute("aria-checked", "true");
  }
  // Gérer l'affichage conditionnel du terrain
  toggleSurfaceTerrain();
}

function toggleSurfaceTerrain() {
  const fieldMin = document.getElementById("field-surface-terrain-min");
  const fieldMax = document.getElementById("field-surface-terrain-max");
  if (!fieldMin || !fieldMax) return;
  
  const aTerrainSelectionne = STATE.typeBien.includes("Terrain");
  const aBesoinJardin = STATE.caracteristiques.includes("Jardin privatif");
  
  const visible = aTerrainSelectionne || aBesoinJardin;
  
  fieldMin.style.display = visible ? "block" : "none";
  fieldMax.style.display = visible ? "block" : "none";
  
  if (visible) {
    setTimeout(() => {
      fieldMin.classList.add("visible");
      fieldMax.classList.add("visible");
    }, 10);
  } else {
    fieldMin.classList.remove("visible");
    fieldMax.classList.remove("visible");
  }
}

/**
 * Permet de passer à l'étape suivante en appuyant sur Entrée
 * dans les champs de l'étape 1.
 */
function initialiserEntreeClavier() {
  const inputsEtape1 = ["prenom", "nom", "telephone", "email"];
  inputsEtape1.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          etapeSuivante();
        }
      });
    }
  });
}

/**
 * Adapte dynamiquement l'étape 3 selon les types de biens choisis à l'étape 2.
 */
function adapterEtape3() {
  const aTerrain = STATE.typeBien.includes("Terrain");
  const estTerrainSeul = aTerrain && STATE.typeBien.length === 1;

  // 1. Gestion de la surface terrain (d'office si Terrain sélectionné)
  toggleSurfaceTerrain();

  // 2. Gestion des blocs Foncier vs Résidentiel
  const groupTerrain = document.getElementById("group-terrain");
  const groupExterieur = document.getElementById("group-exterieur");
  const groupConfort = document.getElementById("group-confort");
  const containerHabitable = document.getElementById("container-surface-habitable");
  const containerChambres = document.getElementById("container-chambres");
  const containerStyleTravaux = document.getElementById("container-style-travaux");

  if (estTerrainSeul) {
    // Mode Foncier Pur
    if (groupTerrain) groupTerrain.style.display = "block";
    if (groupExterieur) groupExterieur.style.display = "none";
    if (groupConfort) groupConfort.style.display = "none";
    if (containerHabitable) containerHabitable.style.display = "none";
    if (containerChambres) containerChambres.style.display = "none";
    if (containerStyleTravaux) containerStyleTravaux.style.display = "none";
  } else {
    // Mode Maison/Appartement ou Mixte
    if (groupTerrain) groupTerrain.style.display = aTerrain ? "block" : "none";
    if (groupExterieur) groupExterieur.style.display = "block";
    if (groupConfort) groupConfort.style.display = "block";
    if (containerHabitable) containerHabitable.style.display = "block";
    if (containerChambres) containerChambres.style.display = "block";
    if (containerStyleTravaux) containerStyleTravaux.style.display = "block";
  }
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : COMPTEUR DE CARACTÈRES (commentaire)
   ══════════════════════════════════════════════════════════ */
function initialiserCompteurCaracteres() {
  const textarea = document.getElementById("commentaire");
  const counter  = document.getElementById("char-count");
  const MAX = 1000;

  if (!textarea || !counter) return;

  textarea.addEventListener("input", () => {
    const n = textarea.value.length;
    counter.textContent = `${n} / ${MAX}`;
    counter.classList.toggle("near-limit", n > MAX * 0.8);
    if (n > MAX) textarea.value = textarea.value.slice(0, MAX);
  });
}

/* ══════════════════════════════════════════════════════════
   COMPOSANT : MENU MULTI-SÉLECTION (Custom Select)
   ══════════════════════════════════════════════════════════ */
function initialiserCustomSelect(id, stateKey, triggerTravaux = false) {
  const customSelect = document.getElementById(id);
  if (!customSelect) return;

  const trigger = customSelect.querySelector(".select-trigger");
  const options = customSelect.querySelectorAll(".select-option input");
  const placeholder = customSelect.querySelector(".select-placeholder");

  // Toggle dropdown
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    // Fermer les autres menus avant d'ouvrir celui-ci
    document.querySelectorAll(".custom-select").forEach(s => {
      if (s !== customSelect) {
        s.classList.remove("active");
        s.style.zIndex = "";
        const parentField = s.closest(".field");
        if (parentField) parentField.style.zIndex = "";
      }
    });
    
    customSelect.classList.toggle("active");
    const isActive = customSelect.classList.contains("active");
    customSelect.style.zIndex = isActive ? "1000" : "";
    
    const parentField = customSelect.closest(".field");
    if (parentField) parentField.style.zIndex = isActive ? "1000" : "";
    
    const expanded = isActive;
    trigger.setAttribute("aria-expanded", expanded);
  });

  // Gérer le changement d'options
  options.forEach(opt => {
    opt.addEventListener("change", () => {
      const selected = Array.from(options)
        .filter(i => i.checked)
        .map(i => i.value);
      
      STATE[stateKey] = selected;
      
      if (selected.length > 0) {
        customSelect.classList.add("has-value");
        placeholder.textContent = selected.length > 2 
          ? `${selected.length} sélectionnés` 
          : selected.join(", ");
      } else {
        customSelect.classList.remove("has-value");
        placeholder.textContent = id === "style-construction-select" ? "Sélectionnez le(s) style(s)" : "Ouverte, séparée...";
      }
      // Gérer l'affichage conditionnel des travaux si demandé
      if (triggerTravaux) toggleTypeTravaux();
    });
  });

  // Fermer si on clique ailleurs
  document.addEventListener("click", () => {
    customSelect.classList.remove("active");
    customSelect.style.zIndex = "";
    const parentField = customSelect.closest(".field");
    if (parentField) parentField.style.zIndex = "";
    trigger.setAttribute("aria-expanded", "false");
  });

  // Empêcher la fermeture quand on clique dans le dropdown
  customSelect.querySelector(".select-dropdown").addEventListener("click", (e) => {
    e.stopPropagation();
  });
}

/**
 * Formate le budget avec des espaces pour les milliers.
 */
function initialiserBudgetFormatting() {
  const input = document.getElementById("budget");
  if (!input) return;

  input.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, ""); // Garde seulement les chiffres
    if (value) {
      // Formate avec espaces
      e.target.value = new Intl.NumberFormat("fr-FR").format(value);
    } else {
      e.target.value = "";
    }
  });
}


function toggleTypeTravaux() {
  const field = document.getElementById("field-type-travaux");
  if (!field) return;
  // On affiche si au moins un style est sélectionné ET que "Neuf" n'en fait pas partie
  const aBesoinTravaux = STATE.stylesConstruction.length > 0 && !STATE.stylesConstruction.includes("Neuf");
  field.style.display = aBesoinTravaux ? "flex" : "none";
  setTimeout(() => field.classList.toggle("visible", aBesoinTravaux), 10);
}

/* ══════════════════════════════════════════════════════════
   SOUMISSION DU FORMULAIRE
   ══════════════════════════════════════════════════════════ */

/**
 * Collecte toutes les données du formulaire et les envoie
 * à l'API backend. Gère les états de chargement et d'erreur.
 */
async function soumettre() {
  if (!validerEtape(STATE.etapeActuelle)) return;

  const btnSubmit = document.getElementById("btn-submit");
  btnSubmit.classList.add("loading");
  btnSubmit.disabled = true;

  const donnees = {
    prenom:           document.getElementById("prenom")?.value.trim()    || "",
    nom:              document.getElementById("nom")?.value.trim()        || "",
    telephone:        document.getElementById("telephone")?.value.trim()  || "",
    email:            document.getElementById("email")?.value.trim()      || "",
    typeBien:         STATE.typeBien                                       || "",
    budget:           document.getElementById("budget")?.value.replace(/\s/g, "") || "",
    localisations:    STATE.localisations,
    surface:          document.getElementById("surface")?.value           || "",
    surfaceTerrainMin: document.getElementById("surface-terrain-min")?.value || "",
    surfaceTerrainMax: document.getElementById("surface-terrain-max")?.value || "",
    chambres:         STATE.chambres,
    caracteristiques: STATE.caracteristiques,
    stylesConstruction: STATE.stylesConstruction,
    typeCuisine:      STATE.typeCuisine,
    typeTravaux:      document.getElementById("type-travaux")?.value.trim() || "",
    commentaire:      document.getElementById("commentaire")?.value.trim() || "",
  };

  try {
    const reponse = await fetch("/api/submit", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(donnees),
    });

    const resultat = await reponse.json();

    if (resultat.success) {
      afficherConfirmation(resultat.profilIA);
    } else {
      afficherErreurSoumission(resultat.message);
    }
  } catch (err) {
    afficherErreurSoumission("La connexion au serveur est momentanément indisponible. Veuillez réessayer.");
  } finally {
    btnSubmit.classList.remove("loading");
    btnSubmit.disabled = false;
  }
}

/** Affiche l'overlay de confirmation avec le profil IA. */
function afficherConfirmation(profilIA) {
  const overlay = document.getElementById("overlay-confirmation");
  const profileEl = document.getElementById("overlay-profile");

  if (profilIA && profileEl) {
    profileEl.textContent = profilIA;
    document.getElementById("overlay-profile-section").style.display = "block";
  }

  if (overlay) overlay.classList.add("visible");
}

/** Affiche un message d'erreur discret sans vocabulaire interdit. */
function afficherErreurSoumission(message) {
  const el = document.getElementById("erreur-soumission");
  if (el) {
    el.textContent = message || "Une situation inattendue s'est produite. Veuillez réessayer.";
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 6000);
  }
}
