import React, { useState, useEffect } from 'react';
import SessionManager from './SessionManager';
import { getStatusLabel, getStatusBadgeClass, getTableTypeColor } from '../utils/helpers';

function TableCard({ table, user, config, onUpdate }) {
  const [activeSession, setActiveSession] = useState(null);
  const [showSessionManager, setShowSessionManager] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadActiveSession();
  }, [table.id]);

  const loadActiveSession = async () => {
    try {
      const session = await window.electronAPI.getActiveSession(table.id);
      setActiveSession(session);
    } catch (error) {
      console.error('Error loading active session:', error);
    }
  };

  const handleOpenSession = () => {
    setShowSessionManager(true);
  };

  const handleCloseSession = () => {
    setShowSessionManager(false);
    loadActiveSession();
    onUpdate();
  };

  const tableTypeColor = getTableTypeColor(table.type);
  const statusBadge = getStatusBadgeClass(table.status);

  return (
    <>
      <div
        className={`card ${
          table.status === 'running' ? 'table-running' : ''
        } transition-all duration-300 hover:scale-105`}
      >
        {/* En-tête de la carte */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-gray-900">{table.name}</h3>
            <span className={`badge ${statusBadge}`}>
              {getStatusLabel(table.status)}
            </span>
          </div>
          <div className={`h-1 ${tableTypeColor} rounded-full`}></div>
        </div>

        {/* Informations de session */}
        {activeSession && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Joueur 1:</span>{' '}
              {activeSession.joueur1 || 'Non spécifié'}
            </p>
            {activeSession.joueur2 && (
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Joueur 2:</span> {activeSession.joueur2}
              </p>
            )}
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Début:</span>{' '}
              {new Date(activeSession.start_time).toLocaleTimeString('fr-FR')}
            </p>
          </div>
        )}

        {/* Boutons d'action */}
        <div className="space-y-2">
          {table.status === 'available' ? (
            <button
              onClick={handleOpenSession}
              className="btn btn-success w-full"
              disabled={loading}
            >
              Démarrer une session
            </button>
          ) : table.status === 'running' ? (
            <button
              onClick={handleOpenSession}
              className="btn btn-danger w-full"
              disabled={loading}
            >
              Arrêter la session
            </button>
          ) : (
            <button className="btn btn-secondary w-full" disabled>
              Maintenance
            </button>
          )}
        </div>
      </div>

      {/* Modal de gestion de session */}
      {showSessionManager && (
        <SessionManager
          table={table}
          activeSession={activeSession}
          user={user}
          config={config}
          onClose={handleCloseSession}
        />
      )}
    </>
  );
}

export default TableCard;
