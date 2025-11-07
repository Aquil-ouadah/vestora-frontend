import React, { useState, useEffect } from 'react';
import { getDealById } from '../services/api.js';

/**
 * Affiche les détails complets d'un seul deal.
 */
function DealDetailPage({ dealId, onBack }) {
  const [deal, setDeal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Si l'ID est manquant, on ne fait rien
    if (!dealId) {
      setError("Aucun deal sélectionné.");
      setIsLoading(false);
      return;
    }

    const fetchDeal = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getDealById(dealId);
        setDeal(data);
      } catch (err) {
        setError("Impossible de charger ce deal. " + err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDeal();
  }, [dealId]); // Se redéclenche si l'ID du deal change

  // --- Affichages conditionnels ---
  if (isLoading) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        <p>Chargement du deal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        <p style={{ color: 'red' }}>{error}</p>
      </div>
    );
  }

  if (!deal) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        <p>Deal non trouvé.</p>
      </div>
    );
  }

  // --- Affichage principal ---
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour à l'accueil
      </button>

      {/* Titre et Auteur */}
      <h1 style={{ marginTop: 0 }}>{deal.title}</h1>
      <p style={{ fontSize: '14px', color: '#555', marginTop: '-10px' }}>
        Publié par <strong>{deal.author_name}</strong> le {new Date(deal.created_at).toLocaleDateString('fr-FR')}
      </p>

      {/* Valeurs */}
      <div style={{ display: 'flex', gap: '20px', background: '#f9f9f9', padding: '16px', borderRadius: '8px' }}>
        <div>
          <span style={{ fontSize: '12px', color: '#777' }}>Initiale</span>
          <p style={{ margin: 0, fontSize: '18px', textDecoration: 'line-through' }}>{deal.valeur_initiale} €</p>
        </div>
        <div>
          <span style={{ fontSize: '12px', color: '#777' }}>Actuelle</span>
          <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: 'green' }}>{deal.valeur_actuelle} €</p>
        </div>
        {deal.valeur_finale_prevue && (
          <div>
            <span style={{ fontSize: '12px', color: '#777' }}>Prévue</span>
            <p style={{ margin: 0, fontSize: '18px' }}>{deal.valeur_finale_prevue} €</p>
          </div>
        )}
      </div>

      {/* Description */}
      <div style={{ marginTop: '20px' }}>
        <h3>Description</h3>
        <p style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
          {deal.description || "Aucune description fournie."}
        </p>
      </div>

      {/* Documents */}
      {deal.documents && deal.documents.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Documents associés</h3>
          <ul style={{ listStyleType: 'none', paddingLeft: 0 }}>
            {deal.documents.map((doc, index) => (
              <li key={index} style={{ background: '#f0f0f0', padding: '8px 12px', borderRadius: '4px', marginBottom: '5px' }}>
                <a 
                  href={doc.file_url} // L'URL complète fournie par le backend
                  target="_blank"     // Ouvre dans un nouvel onglet
                  rel="noopener noreferrer"
                >
                  {doc.file_name} (Ouvrir)
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default DealDetailPage;