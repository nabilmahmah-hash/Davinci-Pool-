import React, { useState, useEffect } from 'react';
import { formatDate, validatePin } from '../utils/helpers';

function AdminPanel({ user, config }) {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [tables, setTables] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formulaire utilisateur
  const [userForm, setUserForm] = useState({
    name: '',
    role: 'server',
    pin: '',
  });

  // Formulaire table
  const [tableForm, setTableForm] = useState({
    name: '',
    type: 'snooker_grand',
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const userList = await window.electronAPI.getUsers();
        setUsers(userList);
      } else if (activeTab === 'tables') {
        const tableList = await window.electronAPI.getTables();
        setTables(tableList);
      } else if (activeTab === 'audit') {
        const logs = await window.electronAPI.getAuditLogs({});
        setAuditLogs(logs);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // ===== GESTION DES UTILISATEURS =====

  const handleUserFormChange = (e) => {
    const { name, value } = e.target;
    setUserForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    if (!validatePin(userForm.pin)) {
      alert('Le PIN doit contenir exactement 4 chiffres');
      return;
    }

    try {
      await window.electronAPI.createUser(userForm.name, userForm.role, userForm.pin);
      alert('Utilisateur créé avec succès');
      setUserForm({ name: '', role: 'server', pin: '' });
      loadData();
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Erreur lors de la création de l\'utilisateur');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await window.electronAPI.deleteUser(userId);
      alert('Utilisateur supprimé avec succès');
      loadData();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Erreur lors de la suppression');
    }
  };

  // ===== GESTION DES TABLES =====

  const handleTableFormChange = (e) => {
    const { name, value } = e.target;
    setTableForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();

    try {
      await window.electronAPI.createTable(tableForm.name, tableForm.type);
      alert('Table créée avec succès');
      setTableForm({ name: '', type: 'snooker_grand' });
      loadData();
    } catch (error) {
      console.error('Error creating table:', error);
      alert('Erreur lors de la création de la table');
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette table ?')) {
      return;
    }

    try {
      await window.electronAPI.deleteTable(tableId);
      alert('Table supprimée avec succès');
      loadData();
    } catch (error) {
      console.error('Error deleting table:', error);
      alert('Erreur lors de la suppression');
    }
  };

  // ===== SAUVEGARDE =====

  const handleBackup = async () => {
    try {
      const result = await window.electronAPI.backupDatabase();
      if (result.success) {
        alert(`Sauvegarde créée avec succès:\n${result.path}`);
      }
    } catch (error) {
      console.error('Error creating backup:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Panneau d'Administration
        </h2>

        {/* Navigation des onglets */}
        <div className="card mb-6">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'users'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Utilisateurs
            </button>
            <button
              onClick={() => setActiveTab('tables')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'tables'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Tables
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'audit'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Logs d'Audit
            </button>
            <button
              onClick={() => setActiveTab('system')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'system'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Système
            </button>
          </div>
        </div>
      </div>

      {/* Contenu des onglets */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Chargement...</p>
        </div>
      ) : (
        <>
          {/* ONGLET UTILISATEURS */}
          {activeTab === 'users' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Formulaire de création */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Créer un utilisateur
                </h3>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={userForm.name}
                      onChange={handleUserFormChange}
                      className="input"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rôle
                    </label>
                    <select
                      name="role"
                      value={userForm.role}
                      onChange={handleUserFormChange}
                      className="input"
                      required
                    >
                      <option value="server">Serveur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Code PIN (4 chiffres)
                    </label>
                    <input
                      type="text"
                      name="pin"
                      value={userForm.pin}
                      onChange={handleUserFormChange}
                      className="input"
                      placeholder="1234"
                      maxLength={4}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary w-full">
                    Créer l'utilisateur
                  </button>
                </form>
              </div>

              {/* Liste des utilisateurs */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Liste des utilisateurs
                </h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {users.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">{u.name}</p>
                        <p className="text-sm text-gray-600">
                          {u.role === 'admin' ? 'Administrateur' : 'Serveur'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="btn btn-danger btn-sm"
                        disabled={u.id === user.id}
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ONGLET TABLES */}
          {activeTab === 'tables' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Formulaire de création */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Créer une table
                </h3>
                <form onSubmit={handleCreateTable} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={tableForm.name}
                      onChange={handleTableFormChange}
                      className="input"
                      placeholder="Ex: Snooker Grand 3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <select
                      name="type"
                      value={tableForm.type}
                      onChange={handleTableFormChange}
                      className="input"
                      required
                    >
                      <option value="snooker_grand">Snooker Grand</option>
                      <option value="snooker_mini">Snooker Mini</option>
                      <option value="billard">Billard</option>
                    </select>
                  </div>

                  <button type="submit" className="btn btn-primary w-full">
                    Créer la table
                  </button>
                </form>
              </div>

              {/* Liste des tables */}
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Liste des tables
                </h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {tables.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">{t.name}</p>
                        <p className="text-sm text-gray-600">Type: {t.type}</p>
                        <p className="text-sm text-gray-600">Statut: {t.status}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteTable(t.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ONGLET AUDIT */}
          {activeTab === 'audit' && (
            <div className="card">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Logs d'Audit (1000 derniers)
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date/Heure
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Utilisateur
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Détails
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(log.timestamp)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.user_name || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {log.action}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {log.details}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ONGLET SYSTÈME */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Sauvegarde de la base de données
                </h3>
                <p className="text-gray-600 mb-4">
                  Créer une sauvegarde manuelle de la base de données. Les sauvegardes
                  automatiques sont configurées dans le fichier config.json.
                </p>
                <button onClick={handleBackup} className="btn btn-primary">
                  Créer une sauvegarde
                </button>
              </div>

              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Informations de configuration
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <pre className="text-sm text-gray-700 overflow-auto">
                    {JSON.stringify(config, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPanel;
