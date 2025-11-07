import React, { useState } from 'react';
import { publishDeal } from '../services/api.js';

/**
 * Page contenant le formulaire pour publier un nouveau deal.
 */
function PublishDealPage({ authToken, onBack, onPublishSuccess }) {
  // États pour chaque champ du formulaire
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [valeurInitiale, setValeurInitiale] = useState('');
  const [valeurActuelle, setValeurActuelle] = useState('');
  const [valeurFinale, setValeurFinale] = useState('');
  const [files, setFiles] = useState(null); // Pour stocker les fichiers
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    // 1. Créer un objet FormData
    // C'est obligatoire pour envoyer des fichiers
    const formData = new FormData();

    // 2. Ajouter les champs texte au FormData
    formData.append('title', title);
    formData.append('description', description);
    formData.append('valeur_initiale', valeurInitiale);
    formData.append('valeur_actuelle', valeurActuelle);
    formData.append('valeur_finale_prevue', valeurFinale);

    // 3. Ajouter les fichiers (s'il y en a)
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        // 'documents' DOIT correspondre au nom attendu par multer dans le backend
        formData.append('documents', files[i]);
      }
    }

    try {
      // 4. Envoyer le FormData à l'API
      await publishDeal(authToken, formData);
      
      // Si succès, naviguer vers l'accueil
      onPublishSuccess();

    } catch (err) {
      setError("Échec de la publication : " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour à l'accueil
      </button>
      
      <h2>Publier une nouvelle opportunité</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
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
          <label htmlFor="description">Description</label>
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
            <label htmlFor="valeurInitiale">Valeur Initiale *</label>
            <input
              id="valeurInitiale"
              type="number"
              step="0.01"
              value={valeurInitiale}
              onChange={(e) => setValeurInitiale(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="valeurActuelle">Valeur Actuelle *</label>
            <input
              id="valeurActuelle"
              type="number"
              step="0.01"
              value={valeurActuelle}
              onChange={(e) => setValeurActuelle(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="valeurFinale">Valeur Finale Prévue</label>
            <input
              id="valeurFinale"
              type="number"
              step="0.01"
              value={valeurFinale}
              onChange={(e) => setValeurFinale(e.target.value)}
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
        </div>

        <div>
          <label htmlFor="documents">Documents (PDF, Images...)</label>
          <input
            id="documents"
            type="file"
            multiple // Permet de sélectionner plusieurs fichiers
            onChange={(e) => setFiles(e.target.files)}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
          />
        </div>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading} style={{ padding: '12px', background: 'blue', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {isLoading ? 'Publication...' : 'Publier le Deal'}
        </button>
      </form>
    </div>
  );
}

export default PublishDealPage;