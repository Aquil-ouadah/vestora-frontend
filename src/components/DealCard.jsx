import React from 'react';

/**
 * Affiche un aperçu d'un deal dans une carte cliquable.
 */
function DealCard({ deal, onClick }) {
  // Formatage simple de la date
  const formattedDate = new Date(deal.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div 
      onClick={onClick} // Rend la carte cliquable
      style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '16px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'all 0.2s ease',
      }}
      // Ajoute un effet au survol
      onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'}
      onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'}
    >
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
        <span style={{ fontSize: '14px', color: '#888', textDecoration: 'line-through' }}>
          {deal.valeur_initiale} €
        </span>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '12px 0' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#777' }}>
        <span>Par : <strong>{deal.author_name}</strong></span>
        <span>Le : {formattedDate}</span>
      </div>
    </div>
  );
}

export default DealCard;