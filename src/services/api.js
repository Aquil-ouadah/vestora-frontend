// Définit l'URL de base de notre API backend VESTORA.
const API_BASE_URL = 'http://localhost:3000';

// Il n'y a PLUS de clé API ici. C'est plus sécurisé.

// --- Service d'Authentification (Inchangé) ---
export async function registerUser(name, email, password) {
  return await apiFetch(API_BASE_URL, '/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}
export async function loginUser(email, password) {
  return await apiFetch(API_BASE_URL, '/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
export async function verify2FA(tempToken, otpCode) {
  return await apiFetch(API_BASE_URL, '/auth/verify-2fa', {
    method: 'POST',
    token: tempToken,
    body: JSON.stringify({ token: otpCode }),
  });
}
export async function enable2FA(finalToken) {
  return await apiFetch(API_BASE_URL, '/auth/enable-2fa', {
    method: 'POST',
    token: finalToken,
  });
}
export async function logoutUser(finalToken) {
  return await apiFetch(API_BASE_URL, '/auth/logout', {
    method: 'POST',
    token: finalToken,
  });
}
export const forgotPassword = async (email) => {
  return await apiFetch(API_BASE_URL, '/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};
export const resetPassword = async (token, newPassword) => {
  return await apiFetch(API_BASE_URL, `/auth/reset-password/${token}`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  });
};

// --- Service "Deals" (Complet) ---
export const publishDeal = async (token, formData) => {
  return await apiFetch(API_BASE_URL, '/api/deals', {
    method: 'POST',
    token: token,
    body: formData, 
  });
};
export const getDeals = async (searchTerm = '') => {
  let endpoint = '/api/deals';
  if (searchTerm) {
    endpoint += `?search=${encodeURIComponent(searchTerm)}`;
  }
  return await apiFetch(API_BASE_URL, endpoint, {
    method: 'GET',
  });
};
export const getDealById = async (dealId) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}`, {
    method: 'GET',
  });
};
export const voteOnDeal = async (dealId, voteType, token) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}/vote`, {
    method: 'POST',
    token: token,
    body: JSON.stringify({ vote_type: voteType }),
  });
};
export const deleteDeal = async (dealId, token) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}`, {
    method: 'DELETE',
    token: token,
  });
};
// (On garde updateDeal ici au cas où, même si on ne l'utilise pas)
export const updateDeal = async (dealId, dealData, token) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}`, {
    method: 'PUT',
    token: token,
    body: JSON.stringify(dealData),
  });
};


// --- Service de Prix (Corrigé) ---
/**
 * Interroge NOTRE backend pour obtenir le prix d'une action.
 */
export const fetchStockPrice = async (ticker, token) => {
  // On appelle notre propre API (qui appellera Finnhub)
  return await apiFetch(API_BASE_URL, `/api/price/${ticker}`, {
    method: 'GET',
    token: token, // On passe le token car la route est protégée
  });
};


// --- Fonction Générique d'Appel API (Inchangée) ---
async function apiFetch(baseUrl, endpoint, { method = 'GET', body = null, token = null }) {
  
  const headers = {}; 
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const config = {
    method: method,
    headers: headers,
    body: body 
  };
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  try {
    const response = await fetch(baseUrl + endpoint, config);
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