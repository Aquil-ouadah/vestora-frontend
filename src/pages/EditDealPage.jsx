import React, { useState, useEffect } from 'react';
// On a besoin de getDealById (pour remplir) et updateDeal (pour soumettre)
import { getDealById, updateDeal } from '../services/api.js';

/**
 * Page contenant le formulaire pour MODIFIER un deal existant.
 */
function EditDealPage({ dealId, authToken, onBack, onEditSuccess }) {
  
  // États pour les champs (seulement les champs modifiables)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [valeurFinale, setValeurFinale] = useState('');
  const [targetDate, setTargetDate] = useState('');
  
  // États pour les champs non-modifiables (juste pour affichage)
  const [ticker, setTicker] = useState('');
  const [valeurInitiale, setValeurInitiale] = useState('');

  // États de chargement et d'erreur
  const [isLoading, setIsLoading] = useState(true); // Chargement du deal
  const [isSubmitting, setIsSubmitting] = useState(false); // Soumission du formulaire
  const [error, setError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  // Étape 1 : Charger les données du deal au montage
  useEffect(() => {
    if (!dealId) {
      setError("Aucun deal sélectionné.");
      setIsLoading(false);
      return;
    }

    const fetchDeal = async () => {
      try {
        setIsLoading(true);
        const deal = await getDealById(dealId);
        
        // Remplir les champs modifiables
        setTitle(deal.title);
        setDescription(deal.description || '');
        setValeurFinale(deal.valeur_finale_prevue || '');
        // Formater la date YYYY-MM-DD pour le <input type="date">
        setTargetDate(new Date(deal.target_date).toISOString().split('T')[0]);
        
        // Remplir les champs non-modifiables (pour affichage)
        setTicker(deal.ticker || 'N/A');
        setValeurInitiale(deal.valeur_initiale);

      } catch (err) {
        setError(err.message || "Impossible de charger les données du deal.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDeal();
  }, [dealId]); // Se déclenche si dealId change

  // Étape 2 : Gérer la soumission (la modification)
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!authToken) {
      setError("Vous devez être connecté pour modifier.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSubmitSuccess(null);

    // Prépare l'objet des données mises à jour
    // (Uniquement les champs que le backend autorise)
    const updatedData = {
      title,
      description,
      valeur_finale_prevue: valeurFinale || null, // Envoyer null si c'est vide
      target_date: targetDate,
    };

    try {
      // Appelle la nouvelle fonction 'updateDeal'
      await updateDeal(dealId, updatedData, authToken);
      setSubmitSuccess("Deal mis à jour avec succès !");

      // Redirige vers la page détail après 2 secondes
      setTimeout(() => {
        onEditSuccess();
      }, 2000);

    } catch (err) {
      setError(err.message || "Erreur lors de la mise à jour.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
        <p>Chargement de l'éditeur...</p>
      </div>
    );
  }

  // Affichage du formulaire (très similaire à PublishDealPage)
  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour au deal
      </button>
      
      <h2>Modifier le Deal</h2>
      
      {/* Champs non-modifiables */}
      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', background: '#f9f9f9', marginBottom: '20px' }}>
        <h4 style={{marginTop: 0}}>Informations Fixes</h4>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <label>Ticker</label>
            <p style={{margin: '5px 0', fontWeight: 'bold'}}>{ticker}</p>
          </div>
          <div style={{ flex: 1 }}>
            <label>Valeur Initiale (VI)</label>
            <p style={{margin: '5px 0', fontWeight: 'bold'}}>{valeurInitiale} €</p>
          </div>
        </div>
      </div>
      
      {/* Formulaire des champs modifiables */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <h4 style={{marginTop: 0}}>Informations Modifiables</h4>
        
        <div>
          <label htmlFor="title">Titre *</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
          />
        </div>
        
        <div>
          <label htmlFor="description">Description (Votre analyse)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <label htmlFor="valeurFinale">Valeur Finale Prévue</label>
            <input
              id="valeurFinale"
              type="number"
              step="0.01"
              placeholder="Votre objectif de prix"
              value={valeurFinale}
              onChange={(e) => setValeurFinale(e.target.value)}
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="targetDate">Date d'objectif *</label>
            <input
              id="targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
        </div>

        {/* Note: La modification des fichiers uploadés n'est pas gérée dans ce MVP */}

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {submitSuccess && <p style={{ color: 'green' }}>{submitSuccess}</p>}

        <button type
="submit" disabled={isSubmitting || !authToken} style={{ padding: '12px', background: 'blue', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {isSubmitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
        </button>
      </form>
    </div>
  );
}

export default EditDealPage;