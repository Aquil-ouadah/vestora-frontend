// Définit l'URL de base de notre API backend.
// C'est l'adresse sur laquelle notre serveur Node.js (npm run dev du backend) écoute.
const API_BASE_URL = 'http://localhost:3000'; // Note : On met l'URL de base ici

// --- Service d'Authentification ---

/**
 * Appelle l'API pour inscrire un nouvel utilisateur.
 * @param {string} name - Le nom de l'utilisateur.
 * @param {string} email - L'email de l'utilisateur.
 * @param {string} password - Le mot de passe en clair.
 * @returns {Promise<object>} Les données de la réponse (message + utilisateur).
 */
export async function registerUser(name, email, password) {
  // On appelle la route /auth/register du backend
  return await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

/**
 * Appelle l'API pour connecter un utilisateur (Étape 1).
 * @param {string} email - L'email de l'utilisateur.
 * @param {string} password - Le mot de passe.
 * @returns {Promise<object>} La réponse (soit un token final, soit un tempToken pour la 2FA).
 */
export async function loginUser(email, password) {
  // On appelle la route /auth/login du backend
  return await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Appelle l'API pour vérifier le code 2FA (Étape 2 de la connexion).
 * @param {string} tempToken - Le token temporaire reçu de /login.
 * @param {string} otpCode - Le code à 6 chiffres.
 * @returns {Promise<object>} La réponse (contenant le token final).
 */
export async function verify2FA(tempToken, otpCode) {
  // On appelle la route /auth/verify-2fa du backend
  return await apiFetch('/auth/verify-2fa', {
    method: 'POST',
    // On utilise le token TEMPORAIRE pour s'authentifier
    token: tempToken,
    body: JSON.stringify({ token: otpCode }), // Le backend attend 'token' pour le code OTP
  });
}

/**
 * Appelle l'API pour demander l'activation de la 2FA.
 * @param {string} finalToken - Le token JWT final de l'utilisateur connecté.
 * @returns {Promise<object>} La réponse (contenant le qrCode et le secret_manual).
 */
export async function enable2FA(finalToken) {
  // On appelle la route /auth/enable-2fa du backend
  return await apiFetch('/auth/enable-2fa', {
    method: 'POST',
    token: finalToken, // On utilise le token FINAL
  });
}

/**
 * Appelle l'API pour se déconnecter.
 * @param {string} finalToken - Le token JWT final de l'utilisateur connecté.
 * @returns {Promise<object>} La réponse (message de succès).
 */
export async function logoutUser(finalToken) {
  // On appelle la route /auth/logout du backend
  return await apiFetch('/auth/logout', {
    method: 'POST',
    token: finalToken, // On utilise le token FINAL
  });
}

// Fonction pour la demande de réinitialisation de mot de passe
export const forgotPassword = async (email) => {
  // On appelle le backend sur la nouvelle route (par exemple /auth/forgot-password)
  const response = await apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }), // On envoie juste l'email
  });

  // On renvoie la réponse (qui devrait contenir un message, ex: "Email envoyé")
  return response;
};

// Fonction pour finaliser la réinitialisation du mot de passe
export const resetPassword = async (token, newPassword) => {
  // On appelle le backend sur la route POST /auth/reset-password/:token
  // Le token est dans l'URL, le mot de passe est dans le corps
  const response = await apiFetch(`/auth/reset-password/${token}`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }), // Votre backend s'attend à 'newPassword'
  });

  // On renvoie la réponse (ex: "Mot de passe réinitialisé avec succès")
  return response;
};


// --- Fonction Générique d'Appel API ---

/**
 * Une fonction "helper" privée pour gérer tous nos appels API.
 * Elle gère la configuration, l'envoi du JSON, l'ajout du token, et la gestion des erreurs.
 * @param {string} endpoint - Le chemin de l'API (ex: '/auth/login').
 * @param {object} options - Les options de configuration (method, body, token).
 */
async function apiFetch(endpoint, { method = 'GET', body = null, token = null }) {
  // Prépare les en-têtes (headers) de la requête.
  const headers = {
    'Content-Type': 'application/json',
  };

  // Si un token est fourni (temporaire ou final), on l'ajoute à l'en-tête Authorization.
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Configure les options finales pour l'appel fetch.
  const config = {
    method: method,
    headers: headers,
  };

  // Ajoute le corps (body) uniquement si des données sont fournies (pour POST, PUT).
  if (body) {
    config.body = body;
  }

  try {
    // Exécute l'appel API avec fetch.
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Tente de lire la réponse au format JSON.
    const data = await response.json();

    // Si la réponse n'est pas "ok" (statut HTTP 200-299), on génère une erreur.
    if (!response.ok) {
      // On utilise le message d'erreur fourni par le backend, sinon un message par défaut.
      throw new Error(data.error || data.errors?.[0]?.msg || 'Une erreur API est survenue.');
    }

    // Si tout est ok, on renvoie les données (data).
    return data;

  } catch (error) {
    // Si une erreur se produit (réseau, JSON malformé, erreur levée), on l'affiche et on la relance.
    console.error(`Erreur lors de l'appel à ${endpoint}:`, error.message);
    // On relance l'erreur pour que le composant React qui a appelé la fonction puisse la gérer (ex: afficher un message).
    throw error;
  }
}
