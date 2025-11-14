import React, { useState } from 'react';
import { voteOnDeal } from '../services/api.js'; 

/**
 * Affiche un aperçu d'un deal dans une carte cliquable.
 * (Mis à jour pour afficher la DEVISE)
 */
function DealCard({ deal, authToken, onVoteSuccess, onClick }) {
  
  const [isVoting, setIsVoting] = useState(false);
  const [voteError, setVoteError] = useState(null);
  
  // On récupère la devise, ou on met "€" par défaut si c'est un ancien deal
  const currency = deal.currency || '€'; 

  // --- Calcul du pourcentage de gain ---
  let gainPercentage = null;
  const va = parseFloat(deal.valeur_actuelle);
  const vf = parseFloat(deal.valeur_finale_prevue);
  if (vf && va > 0) { 
    gainPercentage = ((vf - va) / va) * 100;
  }
  // --- FIN ---

  // --- Formatage des dates ---
  const formattedCreatedAt = new Date(deal.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const formattedTargetDate = new Date(deal.target_date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  // --- FIN ---

  // --- Logique de vote (inchangée) ---
  const handleVote = async (e, voteType) => {
    e.stopPropagation(); 
    if (isVoting || !authToken) {
      if (!authToken) {
        setVoteError("Vous devez être connecté pour voter.");
      }
      return;
    }
    setIsVoting(true);
    setVoteError(null);
    try {
      const response = await voteOnDeal(deal.id, voteType, authToken);
      if (onVoteSuccess) {
        onVoteSuccess(deal.id, response.like_count, response.dislike_count);
      }
    } catch (err) {
      console.error("Erreur lors du vote:", err);
      setVoteError(err.message || "Erreur de vote.");
    } finally {
      setIsVoting(false);
    }
  };
  // --- FIN ---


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
          {deal.ticker && (
            <span style={{ fontWeight: 'normal', color: '#555', marginLeft: '8px', fontSize: '16px' }}>
              ({deal.ticker.toUpperCase()})
            </span>
          )}
        </h3>
        
        <p style={{ fontSize: '14px', color: '#666', height: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {deal.description || "Pas de description"}
        </p>

        {/* VA (Actuelle) et Gain/Perte */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '16px' }}>
          {/* --- MODIFICATION : Ajout de la devise --- */}
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'green' }}>
            {deal.valeur_actuelle} {currency}
          </span>
          {/* --- FIN MODIFICATION --- */}
          
          {gainPercentage !== null && (
            <span style={{ 
              fontSize: '16px', 
              fontWeight: 'bold', 
              color: gainPercentage >= 0 ? '#006400' : '#990000' 
            }}>
              (Gain: {gainPercentage.toFixed(1)}%)
            </span>
          )}
        </div>
        
        {/* VI (Initiale) et VF (Finale Prévue) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px', fontSize: '14px', color: '#888' }}>
          {/* --- MODIFICATION : Ajout de la devise --- */}
          <span>
            VI: {deal.valeur_initiale} {currency}
          </span>
          {deal.valeur_finale_prevue && (
            <span style={{ color: '#333', fontWeight: '500' }}>
              Objectif VF: {deal.valeur_finale_prevue} {currency}
            </span>
          )}
          {/* --- FIN MODIFICATION --- */}
        </div>
      </div>

      {/* Partie Basse (Footer) */}
      <div>
        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '12px 0' }} />
        {voteError && <p style={{ color: 'red', fontSize: '12px', textAlign: 'center' }}>{voteError}</p>}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#777' }}>
          <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Par : <strong>{deal.author_name}</strong>
            <br />
            Objectif : <strong>{formattedTargetDate}</strong>
          </div>

          {/* Section de vote */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              onClick={(e) => handleVote(e, 1)}
              disabled={isVoting} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}
            >
              👍
            </button>
            <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>
              {deal.like_count || 0}
            </span>
            <button 
              onClick={(e) => handleVote(e, -1)}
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