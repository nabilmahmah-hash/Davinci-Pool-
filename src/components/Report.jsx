import React, { useState, useEffect } from 'react';
import {
  formatDate,
  formatDuration,
  formatCurrency,
  getTodayDate,
  generateFilename,
} from '../utils/helpers';

function Report({ user, config }) {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [dailyStats, setDailyStats] = useState(null);
  const [serverStats, setServerStats] = useState([]);
  const [tableStats, setTableStats] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReport();
  }, [selectedDate]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const [stats, servers, tables] = await Promise.all([
        window.electronAPI.getDailyStats(selectedDate),
        window.electronAPI.getRevenueByServer(selectedDate),
        window.electronAPI.getTableStats(selectedDate),
      ]);

      setDailyStats(stats);
      setServerStats(servers);
      setTableStats(tables);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDailyReport = async () => {
    if (
      !window.confirm(
        'Êtes-vous sûr de vouloir clôturer le rapport de la journée ? Cette action archivera les données.'
      )
    ) {
      return;
    }

    try {
      await window.electronAPI.closeDailyReport(selectedDate, user.id);
      alert('Rapport de la journée clôturé avec succès');
      loadReport();
    } catch (error) {
      console.error('Error closing daily report:', error);
      alert('Erreur lors de la clôture du rapport');
    }
  };

  const handleExportPDF = async () => {
    try {
      const filename = generateFilename('rapport', 'pdf');
      const data = {
        date: selectedDate,
        totalRevenue: dailyStats?.total_revenue || 0,
        totalSessions: dailyStats?.total_sessions || 0,
        totalOffered: dailyStats?.total_offered || 0,
        totalDuration: dailyStats?.total_duration || 0,
        serverStats,
        tableStats,
      };

      const result = await window.electronAPI.exportPDF(data, filename);
      if (result.success) {
        alert(`Rapport PDF exporté avec succès:\n${result.path}`);
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Erreur lors de l\'export PDF');
    }
  };

  const handleExportCSV = async () => {
    try {
      const filename = generateFilename('rapport', 'csv');
      const data = [
        {
          Type: 'RESUME',
          Date: selectedDate,
          Sessions_Totales: dailyStats?.total_sessions || 0,
          Chiffre_Affaires: dailyStats?.total_revenue || 0,
          Sessions_Offertes: dailyStats?.total_offered || 0,
          Duree_Totale_min: dailyStats?.total_duration || 0,
        },
        ...serverStats.map((s) => ({
          Type: 'SERVEUR',
          Nom: s.server_name,
          Sessions: s.sessions_count,
          Chiffre_Affaires: s.revenue,
        })),
        ...tableStats.map((t) => ({
          Type: 'TABLE',
          Nom: t.table_name,
          Type_Table: t.type,
          Sessions: t.sessions_count,
          Duree_min: t.total_duration,
          Chiffre_Affaires: t.revenue,
        })),
      ];

      const result = await window.electronAPI.exportCSV(data, filename);
      if (result.success) {
        alert(`Rapport CSV exporté avec succès:\n${result.path}`);
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Erreur lors de l\'export CSV');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Rapport de Fin de Journée
        </h2>

        {/* Filtres et actions */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input"
              />
            </div>

            <div className="flex items-end">
              <button onClick={handleExportCSV} className="btn btn-primary w-full">
                Export CSV
              </button>
            </div>

            <div className="flex items-end">
              <button onClick={handleExportPDF} className="btn btn-primary w-full">
                Export PDF
              </button>
            </div>

            {user.role === 'admin' && selectedDate === getTodayDate() && (
              <div className="flex items-end">
                <button
                  onClick={handleCloseDailyReport}
                  className="btn btn-warning w-full"
                >
                  Clôturer la journée
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Chargement du rapport...</p>
        </div>
      ) : (
        <>
          {/* Résumé global */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card bg-blue-50 border-l-4 border-blue-500">
              <p className="text-sm text-gray-600 mb-1">Sessions totales</p>
              <p className="text-4xl font-bold text-blue-600">
                {dailyStats?.total_sessions || 0}
              </p>
            </div>

            <div className="card bg-green-50 border-l-4 border-green-500">
              <p className="text-sm text-gray-600 mb-1">Chiffre d'affaires</p>
              <p className="text-4xl font-bold text-green-600">
                {formatCurrency(dailyStats?.total_revenue || 0, config.currency)}
              </p>
            </div>

            <div className="card bg-purple-50 border-l-4 border-purple-500">
              <p className="text-sm text-gray-600 mb-1">Temps total joué</p>
              <p className="text-4xl font-bold text-purple-600">
                {formatDuration(dailyStats?.total_duration || 0)}
              </p>
            </div>

            <div className="card bg-yellow-50 border-l-4 border-yellow-500">
              <p className="text-sm text-gray-600 mb-1">Sessions offertes</p>
              <p className="text-4xl font-bold text-yellow-600">
                {dailyStats?.total_offered || 0}
              </p>
            </div>
          </div>

          {/* Revenus par serveur */}
          <div className="card mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Revenus par Serveur
            </h3>

            {serverStats.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Aucune donnée disponible
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Serveur
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre de sessions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chiffre d'affaires
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {serverStats.map((server, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {server.server_name || 'Non assigné'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {server.sessions_count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                          {formatCurrency(server.revenue, config.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Statistiques par table */}
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Statistiques par Table
            </h3>

            {tableStats.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Aucune donnée disponible
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Table
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sessions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Temps total
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chiffre d'affaires
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {tableStats.map((table, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {table.table_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {table.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {table.sessions_count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDuration(table.total_duration)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                          {formatCurrency(table.revenue, config.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Report;
