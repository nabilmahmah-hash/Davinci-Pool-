import React, { useState, useEffect } from 'react';
import {
  formatDate,
  calculateDuration,
  calculatePrice,
  formatCurrency,
  getTodayDate,
} from '../utils/helpers';

function SessionManager({ table, activeSession, user, config, onClose }) {
  const [servers, setServers] = useState([]);
  const [formData, setFormData] = useState({
    joueur1: '',
    joueur2: '',
    serverId: user.id,
    offered: false,
    offerReason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadServers();

    if (activeSession) {
      // Pré-remplir le formulaire avec les données de la session active
      setFormData({
        joueur1: activeSession.joueur1 || '',
        joueur2: activeSession.joueur2 || '',
        serverId: activeSession.server_id || user.id,
        offered: activeSession.offered || false,
        offerReason: activeSession.offer_reason || '',
      });
    }
  }, [activeSession]);

  const loadServers = async () => {
    try {
      const userList = await window.electronAPI.getUsers();
      const serverList = userList.filter((u) => u.role === 'server');
      setServers(serverList);
    } catch (error) {
      console.error('Error loading servers:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleStartSession = async () => {
    setError('');
    setLoading(true);

    try {
      const startTime = new Date().toISOString();
      const sessionDate = getTodayDate();

      const sessionId = await window.electronAPI.createSession({
        tableId: table.id,
        joueur1: formData.joueur1 || null,
        joueur2: formData.joueur2 || null,
        serverId: formData.serverId || user.id,
        startTime,
        sessionDate,
        userId: user.id,
      });

      // Mettre à jour le statut de la table
      await window.electronAPI.updateTableStatus(table.id, 'running', sessionId);

      onClose();
    } catch (error) {
      console.error('Error starting session:', error);
      setError('Erreur lors du démarrage de la session');
    } finally {
      setLoading(false);
    }
  };

  const handleEndSession = async () => {
    setError('');
    setLoading(true);

    try {
      const endTime = new Date().toISOString();
      const duration = calculateDuration(activeSession.start_time, endTime);
      const price = formData.offered
        ? 0
        : calculatePrice(duration, config.pricing, table.type);

      await window.electronAPI.endSession(
        activeSession.id,
        endTime,
        duration,
        price,
        user.id,
        formData.offered ? 1 : 0,
        formData.offerReason || null
      );

      // Mettre à jour le statut de la table
      await window.electronAPI.updateTableStatus(table.id, 'available', null);

      onClose();
    } catch (error) {
      console.error('Error ending session:', error);
      setError('Erreur lors de l\'arrêt de la session');
    } finally {
      setLoading(false);
    }
  };

  const calculateCurrentPrice = () => {
    if (!activeSession) return 0;
    if (formData.offered) return 0;

    const now = new Date().toISOString();
    const duration = calculateDuration(activeSession.start_time, now);
    return calculatePrice(duration, config.pricing, table.type);
  };

  const isStartMode = !activeSession;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* En-tête */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {isStartMode ? 'Démarrer une session' : 'Arrêter la session'}
            </h2>
            <p className="text-gray-600">Table: {table.name}</p>
          </div>

          {/* Formulaire */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Joueur 1
              </label>
              <input
                type="text"
                name="joueur1"
                value={formData.joueur1}
                onChange={handleChange}
                className="input"
                placeholder="Nom du joueur 1 (optionnel)"
                disabled={!isStartMode}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Joueur 2
              </label>
              <input
                type="text"
                name="joueur2"
                value={formData.joueur2}
                onChange={handleChange}
                className="input"
                placeholder="Nom du joueur 2 (optionnel)"
                disabled={!isStartMode}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serveur
              </label>
              <select
                name="serverId"
                value={formData.serverId}
                onChange={handleChange}
                className="input"
                disabled={!isStartMode}
              >
                <option value="">-- Sélectionner --</option>
                {servers.map((server) => (
                  <option key={server.id} value={server.id}>
                    {server.name}
                  </option>
                ))}
              </select>
            </div>

            {!isStartMode && (
              <>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Début:</span>{' '}
                    {formatDate(activeSession.start_time)}
                  </p>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Durée estimée:</span>{' '}
                    {calculateDuration(
                      activeSession.start_time,
                      new Date().toISOString()
                    )}{' '}
                    min
                  </p>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Prix estimé:</span>{' '}
                    {formatCurrency(calculateCurrentPrice(), config.currency)}
                  </p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="offered"
                    name="offered"
                    checked={formData.offered}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="offered" className="ml-2 block text-sm text-gray-900">
                    Session offerte (gratuite)
                  </label>
                </div>

                {formData.offered && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Raison (optionnel)
                    </label>
                    <input
                      type="text"
                      name="offerReason"
                      value={formData.offerReason}
                      onChange={handleChange}
                      className="input"
                      placeholder="Ex: Client fidèle, promotion, etc."
                    />
                  </div>
                )}
              </>
            )}

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}
          </div>

          {/* Boutons d'action */}
          <div className="mt-6 flex space-x-3">
            <button
              onClick={onClose}
              className="btn btn-secondary flex-1"
              disabled={loading}
            >
              Annuler
            </button>
            {isStartMode ? (
              <button
                onClick={handleStartSession}
                className="btn btn-success flex-1"
                disabled={loading}
              >
                {loading ? 'Démarrage...' : 'Démarrer'}
              </button>
            ) : (
              <button
                onClick={handleEndSession}
                className="btn btn-danger flex-1"
                disabled={loading}
              >
                {loading ? 'Arrêt...' : 'Arrêter'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SessionManager;
