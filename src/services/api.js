// Définit l'URL de base de notre API backend VESTORA
const API_BASE_URL = 'http://localhost:3000';

// Configuration de l'API Gemini
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=';
// Colle ta clé API (celle qui est valide et que tu as créée)
const GEMINI_API_KEY = 'AIzaSyBiGH5tZ2uRBdiomwUFd6EFC3UZbQklE_Y'; // Remplace-moi !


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

// --- Service "Deals" (Inchangé) ---
export const publishDeal = async (token, formData) => {
  return await apiFetch(API_BASE_URL, '/api/deals', {
    method: 'POST',
    token: token,
    body: formData, 
  });
};
export const getDeals = async () => {
  return await apiFetch(API_BASE_URL, '/api/deals', {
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

/**
 * Met à jour un deal existant.
 * @param {string} dealId - L'ID du deal à modifier.
 * @param {object} dealData - Les nouvelles données (title, description, etc.)
 * @param {string} token - Le token JWT de l'utilisateur.
 */
export const updateDeal = async (dealId, dealData, token) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}`, {
    method: 'PUT',
    token: token,
    body: JSON.stringify(dealData), // On envoie du JSON
  });
};

/**
 * Supprime un deal.
 * @param {string} dealId - L'ID du deal à supprimer.
 * @param {string} token - Le token JWT de l'utilisateur.
 */
export const deleteDeal = async (dealId, token) => {
  return await apiFetch(API_BASE_URL, `/api/deals/${dealId}`, {
    method: 'DELETE',
    token: token,
  });
};


// --- NOUVEAU : Service Gemini (VERSION CORRIGÉE ET ROBUSTE) ---

/**
 * Interroge l'API Gemini avec Google Search pour obtenir le prix d'une action.
 * @param {string} ticker Le symbole de l'action (ex: "AAPL")
 * @returns {Promise<object>} Un objet ex: { price: "123.45" }
 */
export const fetchStockPriceFromGemini = async (ticker) => {
  
  // 1. Instruction Système (on lui demande gentiment le JSON)
  const systemPrompt = `
    Tu es un assistant financier expert. 
    Ton unique rôle est de trouver le prix actuel de l'action demandée, en EUR.
    Utilise l'outil Google Search pour trouver l'information la plus récente.
    Réponds UNIQUEMENT avec un objet JSON au format : 
    { "price": "..." }
    Où "price" est un nombre (utilise un point pour la décimale, pas de virgule).
    Si tu ne trouves pas l'action, réponds { "error": "Action non trouvée" }
  `;
  const userQuery = `Quel est le prix actuel de l'action ${ticker} en EUR ?`;

  // 2. Payload (CORRIGÉ : on retire 'generationConfig' qui est en conflit avec 'tools')
  const payload = {
    contents: [{
      parts: [{ text: userQuery }]
    }],
    tools: [{ "google_search": {} }],
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    }
    // ON A SUPPRIMÉ LE BLOC 'generationConfig' QUI CAUSAIT L'ERREUR 400
  };

  // 3. Appel API (avec retentatives)
  let attempt = 0;
  const maxAttempts = 3;
  let delay = 1000;

  while (attempt < maxAttempts) {
    try {
      const response = await fetch(GEMINI_API_URL + GEMINI_API_KEY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorBody = await response.json();
        console.error("Erreur API Gemini (HTTP):", errorBody);
        throw new Error(`Erreur API Gemini: ${errorBody.error?.message || response.statusText}`);
      }

      const result = await response.json();
      
      // Extraction du texte de la réponse
      if (result.candidates && result.candidates[0].content && result.candidates[0].content.parts[0].text) {
        
        const textResponse = result.candidates[0].content.parts[0].text;
        
        // L'IA peut renvoyer du texte AVANT le JSON, on l'extrait
        const jsonMatch = textResponse.match(/{[\s\S]*}/);
        if (!jsonMatch) {
          throw new Error("L'IA n'a pas retourné de JSON valide. Réponse: " + textResponse);
        }
      
        const jsonText = jsonMatch[0];
        const parsedJson = JSON.parse(jsonText); 
        
        if (parsedJson.error) {
          throw new Error(parsedJson.error);
        }
        
        // SUCCÈS !
        return parsedJson; // ex: { price: "214.50" }
      } else {
        throw new Error("Réponse de l'IA invalide ou vide.");
      }

    } catch (error) {
      console.error(`Tentative ${attempt + 1} échouée:`, error.message);
      attempt++;
      if (attempt >= maxAttempts) {
        throw new Error("Impossible de récupérer le prix de l'action après plusieurs tentatives.");
      }
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; 
    }
  }
};


// --- Fonction Générique d'Appel API (Pour ton backend VESTORA) ---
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