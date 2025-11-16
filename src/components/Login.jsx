import React, { useState, useEffect } from 'react';

function Login({ onLogin, config }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const userList = await window.electronAPI.getUsers();
      setUsers(userList);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Erreur lors du chargement des utilisateurs');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!selectedUser || !pin) {
      setError('Veuillez sélectionner un utilisateur et entrer le code PIN');
      setLoading(false);
      return;
    }

    try {
      const user = await window.electronAPI.authenticateUser(selectedUser, pin);

      if (user) {
        onLogin(user);
      } else {
        setError('Code PIN incorrect');
        setPin('');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setError('Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  const handlePinInput = (value) => {
    // Accepter uniquement les chiffres et limiter à 4 caractères
    if (/^\d*$/.test(value) && value.length <= 4) {
      setPin(value);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card max-w-md w-full fade-in">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {config.appName || 'DAVINCI POOL'}
          </h1>
          <p className="text-gray-600">Gestion de salle de billard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner un utilisateur
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="input"
              required
            >
              <option value="">-- Choisir --</option>
              {users.map((user) => (
                <option key={user.id} value={user.name}>
                  {user.name} ({user.role === 'admin' ? 'Admin' : 'Serveur'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Code PIN (4 chiffres)
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => handlePinInput(e.target.value)}
              className="input text-center text-2xl tracking-widest"
              placeholder="••••"
              maxLength={4}
              required
            />
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full text-lg py-3"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Code PIN par défaut : Admin (0000) / Serveur 1 (1234)</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
