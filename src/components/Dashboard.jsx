import React, { useState, useEffect } from 'react';
import TableCard from './TableCard';
import History from './History';
import Report from './Report';
import AdminPanel from './AdminPanel';

function Dashboard({ user, config, onLogout }) {
  const [tables, setTables] = useState([]);
  const [currentView, setCurrentView] = useState('tables');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    loadTables();
  }, [refreshTrigger]);

  const loadTables = async () => {
    try {
      const tableList = await window.electronAPI.getTables();
      setTables(tableList);
    } catch (error) {
      console.error('Error loading tables:', error);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (view === 'tables') {
      handleRefresh();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {config.appName || 'DAVINCI POOL'}
              </h1>
              <p className="text-sm text-gray-600">
                Connecté en tant que: <span className="font-semibold">{user.name}</span>{' '}
                ({user.role === 'admin' ? 'Administrateur' : 'Serveur'})
              </p>
            </div>
            <button onClick={onLogout} className="btn btn-secondary">
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-4 py-3">
            <button
              onClick={() => handleViewChange('tables')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentView === 'tables'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Tables
            </button>
            <button
              onClick={() => handleViewChange('history')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentView === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Historique
            </button>
            <button
              onClick={() => handleViewChange('report')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentView === 'report'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Rapport
            </button>
            {user.role === 'admin' && (
              <button
                onClick={() => handleViewChange('admin')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'admin'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Administration
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'tables' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Gestion des Tables</h2>
              <button onClick={handleRefresh} className="btn btn-primary">
                Rafraîchir
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {tables.map((table) => (
                <TableCard
                  key={table.id}
                  table={table}
                  user={user}
                  config={config}
                  onUpdate={handleRefresh}
                />
              ))}
            </div>

            {tables.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  Aucune table configurée. Veuillez ajouter des tables dans le fichier de
                  configuration.
                </p>
              </div>
            )}
          </div>
        )}

        {currentView === 'history' && <History user={user} config={config} />}

        {currentView === 'report' && <Report user={user} config={config} />}

        {currentView === 'admin' && user.role === 'admin' && (
          <AdminPanel user={user} config={config} />
        )}
      </main>
    </div>
  );
}

export default Dashboard;
