import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import webAPI from './utils/webAPI';

// Détecter si on est dans Electron ou navigateur
const isElectron = () => {
  return window.electronAPI !== undefined;
};

// Utiliser l'API appropriée
const getAPI = () => {
  if (isElectron()) {
    return window.electronAPI;
  } else {
    return webAPI;
  }
};

// Exposer l'API globalement pour que les autres composants puissent l'utiliser
if (!isElectron()) {
  window.electronAPI = webAPI;
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [config, setConfig] = useState(null);
  const [mode, setMode] = useState(isElectron() ? 'electron' : 'web');

  useEffect(() => {
    // Charger la configuration au démarrage
    loadConfig();

    // Initialiser les tables depuis la config en mode web
    if (!isElectron()) {
      initTablesInWebMode();
    }
  }, []);

  const loadConfig = async () => {
    try {
      const api = getAPI();
      const appConfig = await api.loadAppConfig();
      setConfig(appConfig);
    } catch (error) {
      console.error('Error loading config:', error);
    }
  };

  const initTablesInWebMode = async () => {
    try {
      const api = getAPI();
      const appConfig = await api.loadAppConfig();

      // Vérifier si les tables existent déjà
      const existingTables = await api.getTables();

      // Si pas de tables, initialiser depuis la config
      if (existingTables.length === 0 && appConfig.tables) {
        for (const table of appConfig.tables) {
          await api.createTable(table.name, table.type);
        }
      }
    } catch (error) {
      console.error('Error initializing tables:', error);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Indicateur de mode */}
      {mode === 'web' && (
        <div className="fixed top-2 right-2 z-50 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
          Mode Web (localStorage)
        </div>
      )}

      {!currentUser ? (
        <Login onLogin={handleLogin} config={config} />
      ) : (
        <Dashboard user={currentUser} config={config} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
