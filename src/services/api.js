// Définit l'URL de base de notre API backend.
const API_BASE_URL = 'http://localhost:3000';

// --- Service d'Authentification (Inchangé) ---
export async function registerUser(name, email, password) {
  return await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}
export async function loginUser(email, password) {
  return await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
export async function verify2FA(tempToken, otpCode) {
  return await apiFetch('/auth/verify-2fa', {
    method: 'POST',
    token: tempToken,
    body: JSON.stringify({ token: otpCode }),
  });
}
export async function enable2FA(finalToken) {
  return await apiFetch('/auth/enable-2fa', {
    method: 'POST',
    token: finalToken,
  });
}
export async function logoutUser(finalToken) {
  return await apiFetch('/auth/logout', {
    method: 'POST',
    token: finalToken,
  });
}
export const forgotPassword = async (email) => {
  return await apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};
export const resetPassword = async (token, newPassword) => {
  return await apiFetch(`/auth/reset-password/${token}`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  });
};

// --- NOUVEAU : Service "Deals" (Sprint 2) ---
export const publishDeal = async (token, formData) => {
  return await apiFetch('/api/deals', {
    method: 'POST',
    token: token,
    body: formData, // On passe l'objet FormData directement
  });
};
export const getDeals = async () => {
  return await apiFetch('/api/deals', {
    method: 'GET',
  });
};
export const getDealById = async (dealId) => {
  return await apiFetch(`/api/deals/${dealId}`, {
    method: 'GET',
  });
};

/**
 * Envoie un vote (like/dislike) pour un deal.
 * @param {string} dealId - L'ID du deal.
 * @param {number} voteType - 1 pour "like", -1 pour "dislike".
 * @param {string} token - Le token JWT de l'utilisateur.
 */
export const voteOnDeal = async (dealId, voteType, token) => {
  // Le backend attend du JSON pour cette route (on l'a précisé dans routes/deals.js)
  return await apiFetch(`/api/deals/${dealId}/vote`, {
    method: 'POST',
    token: token,
    body: JSON.stringify({ vote_type: voteType }),
  });
};

// --- Fonction Générique d'Appel API (CORRIGÉE) ---
async function apiFetch(endpoint, { method = 'GET', body = null, token = null }) {
  
  // On commence avec des en-têtes (headers) vides
  const headers = {}; 

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method: method,
    headers: headers,
    body: body 
  };

  // --- LA CORRECTION EST ICI ---
  // Si le 'body' est un FormData (pour l'upload),
  // on ne met PAS 'Content-Type'. Le navigateur le fera pour nous.
  if (body && !(body instanceof FormData)) {
    // Si ce n'est PAS FormData, c'est du JSON, on le précise.
    headers['Content-Type'] = 'application/json';
  }
  // --- FIN DE LA CORRECTION ---

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.errors?.[0]?.msg || 'Une erreur API est survenue.');
    }
    return data;

  } catch (error) {
    console.error(`Erreur lors de l'appel à ${endpoint}:`, error.message);
    throw error;
  }
}