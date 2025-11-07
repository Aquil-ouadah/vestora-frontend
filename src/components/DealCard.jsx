import React, { useState } from 'react';
// On importe la nouvelle fonction d'API
import { voteOnDeal } from '../services/api.js'; 

/**
 * Affiche un aperçu d'un deal dans une carte cliquable.
 * (Mis à jour pour gérer la logique de vote)
 */
function DealCard({ deal, authToken, onVoteSuccess, onClick }) {
  
  // --- NOUVEAU : États pour le vote ---
  const [isVoting, setIsVoting] = useState(false);
  const [voteError, setVoteError] = useState(null);
  // --- FIN NOUVEAUTÉ ---

  // Calcul du pourcentage de gain (inchangé)
  let gainPercentage = null;
  const va = parseFloat(deal.valeur_actuelle);
  const vf = parseFloat(deal.valeur_finale_prevue);
  if (vf && va > 0 && vf > va) {
    gainPercentage = ((vf - va) / va) * 100;
  }

  // Formatage de la date (inchangé)
  const formattedDate = new Date(deal.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  // --- MIS À JOUR : Logique de vote ---
  const handleVote = async (e, voteType) => {
    // 1. Empêche le clic de se propager à la carte (très important)
    e.stopPropagation(); 
    
    // 2. Vérifie si on est déjà en train de voter ou si l'utilisateur n'est pas connecté
    if (isVoting || !authToken) {
      if (!authToken) {
        setVoteError("Vous devez être connecté pour voter.");
      }
      return;
    }

    // 3. Début du chargement
    setIsVoting(true);
    setVoteError(null);

    try {
      // 4. Appel à l'API
      const response = await voteOnDeal(deal.id, voteType, authToken);
      
      // 5. Si succès, on prévient la page parente (HomePage) des nouveaux totaux
      if (onVoteSuccess) {
        onVoteSuccess(deal.id, response.like_count, response.dislike_count);
      }

    } catch (err) {
      console.error("Erreur lors du vote:", err);
      setVoteError(err.message || "Erreur de vote.");
    } finally {
      // 6. Fin du chargement
      setIsVoting(false);
    }
  };
  // --- FIN MIS À JOUR ---


  return (
    <div 
      onClick={onClick} 
      style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '16px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'all 0.2s ease',
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'space-between' 
      }}
      onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'}
      onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'}
    >
      {/* Partie Haute */}
      <div>
        <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#333', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {deal.title}
        </h3>
        
        <p style={{ fontSize: '14px', color: '#666', height: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {deal.description || "Pas de description"}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '16px' }}>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'green' }}>
            {deal.valeur_actuelle} €
          </span>
          {gainPercentage && (
            <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#006400' }}>
              (Gain: {gainPercentage.toFixed(1)}%)
            </span>
          )}
          <span style={{ fontSize: '14px', color: '#888', textDecoration: 'line-through' }}>
            {deal.valeur_initiale} €
          </span>
        </div>
      </div>

      {/* Partie Basse (Footer) */}
      <div>
        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '12px 0' }} />

        {/* Affichage de l'erreur de vote si elle existe */}
        {voteError && <p style={{ color: 'red', fontSize: '12px', textAlign: 'center' }}>{voteError}</p>}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#777' }}>
          {/* Infos auteur */}
          <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Par : <strong>{deal.author_name}</strong>
            <br />
            Le : {formattedDate}
          </div>

          {/* Section de vote (mise à jour) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              onClick={(e) => handleVote(e, 1)} // 1 pour "like"
              disabled={isVoting} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}
            >
              👍
            </button>
            <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>
              {deal.like_count || 0}
            </span>
            
            <button 
              onClick={(e) => handleVote(e, -1)} // -1 pour "dislike"
              disabled={isVoting} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}
            >
              👎
            </button>
            <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>
              {deal.dislike_count || 0}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}

export default DealCard;