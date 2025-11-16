import React, { useState, useEffect } from 'react';
import {
  formatDate,
  formatDuration,
  formatCurrency,
  getTodayDate,
  generateFilename,
} from '../utils/helpers';

function History({ user, config }) {
  const [sessions, setSessions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(false);
  const [filterServer, setFilterServer] = useState('');
  const [servers, setServers] = useState([]);

  useEffect(() => {
    loadServers();
    loadSessions();
  }, [selectedDate, filterServer]);

  const loadServers = async () => {
    try {
      const userList = await window.electronAPI.getUsers();
      setServers(userList);
    } catch (error) {
      console.error('Error loading servers:', error);
    }
  };

  const loadSessions = async () => {
    setLoading(true);
    try {
      const filters = { date: selectedDate };
      if (filterServer) {
        filters.serverId = filterServer;
      }

      const sessionList = await window.electronAPI.getSessions(filters);
      setSessions(sessionList);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const filename = generateFilename('historique', 'csv');
      const data = sessions.map((session) => ({
        Date: formatDate(session.start_time, 'DD/MM/YYYY'),
        Heure_Debut: formatDate(session.start_time, 'HH:mm'),
        Heure_Fin: session.end_time ? formatDate(session.end_time, 'HH:mm') : '-',
        Table: session.table_name,
        Joueur1: session.joueur1 || '-',
        Joueur2: session.joueur2 || '-',
        Serveur: session.server_name || '-',
        Duree_min: session.duration_min || 0,
        Prix: session.price || 0,
        Offert: session.offered ? 'Oui' : 'Non',
      }));

      const result = await window.electronAPI.exportCSV(data, filename);
      if (result.success) {
        alert(`Fichier exporté avec succès:\n${result.path}`);
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Erreur lors de l\'export CSV');
    }
  };

  const calculateTotals = () => {
    return sessions.reduce(
      (totals, session) => {
        if (session.end_time) {
          totals.count += 1;
          totals.revenue += session.offered ? 0 : session.price || 0;
          totals.duration += session.duration_min || 0;
          totals.offered += session.offered ? 1 : 0;
        }
        return totals;
      },
      { count: 0, revenue: 0, duration: 0, offered: 0 }
    );
  };

  const totals = calculateTotals();

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Historique des Sessions</h2>

        {/* Filtres */}
        <div className="card mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serveur
              </label>
              <select
                value={filterServer}
                onChange={(e) => setFilterServer(e.target.value)}
                className="input"
              >
                <option value="">Tous les serveurs</option>
                {servers.map((server) => (
                  <option key={server.id} value={server.id}>
                    {server.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button onClick={handleExportCSV} className="btn btn-primary w-full">
                Exporter CSV
              </button>
            </div>
          </div>
        </div>

        {/* Résumé */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card bg-blue-50 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600">Sessions totales</p>
            <p className="text-3xl font-bold text-blue-600">{totals.count}</p>
          </div>

          <div className="card bg-green-50 border-l-4 border-green-500">
            <p className="text-sm text-gray-600">Chiffre d'affaires</p>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(totals.revenue, config.currency)}
            </p>
          </div>

          <div className="card bg-purple-50 border-l-4 border-purple-500">
            <p className="text-sm text-gray-600">Temps total</p>
            <p className="text-3xl font-bold text-purple-600">
              {formatDuration(totals.duration)}
            </p>
          </div>

          <div className="card bg-yellow-50 border-l-4 border-yellow-500">
            <p className="text-sm text-gray-600">Sessions offertes</p>
            <p className="text-3xl font-bold text-yellow-600">{totals.offered}</p>
          </div>
        </div>
      </div>

      {/* Liste des sessions */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Chargement...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Aucune session trouvée pour cette date</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Table
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joueurs
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Serveur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Début
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durée
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prix
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {session.table_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {session.joueur1 || '-'}
                      {session.joueur2 && ` / ${session.joueur2}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {session.server_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(session.start_time, 'HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {session.end_time ? formatDate(session.end_time, 'HH:mm') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {session.duration_min ? formatDuration(session.duration_min) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                      {session.end_time
                        ? formatCurrency(session.price, config.currency)
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {session.end_time ? (
                        session.offered ? (
                          <span className="badge badge-warning">Offert</span>
                        ) : (
                          <span className="badge badge-success">Payé</span>
                        )
                      ) : (
                        <span className="badge badge-info">En cours</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
