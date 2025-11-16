// helpers.js - Fonctions utilitaires

/**
 * Formate une date en français
 */
export function formatDate(date, format = 'DD/MM/YYYY HH:mm') {
  if (!date) return '-';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';

  const pad = (num) => String(num).padStart(2, '0');

  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return format
    .replace('DD', day)
    .replace('MM', month)
    .replace('YYYY', year)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * Formate une durée en minutes en format lisible
 */
export function formatDuration(minutes) {
  if (!minutes || minutes < 0) return '0 min';

  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);

  if (hours > 0) {
    return `${hours}h ${mins > 0 ? mins + ' min' : ''}`.trim();
  }

  return `${mins} min`;
}

/**
 * Calcule la durée entre deux dates en minutes
 */
export function calculateDuration(startTime, endTime) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;

  const diffMs = end - start;
  const diffMin = Math.floor(diffMs / 60000);

  return diffMin > 0 ? diffMin : 0;
}

/**
 * Calcule le prix en fonction de la durée et du tarif
 */
export function calculatePrice(durationMin, pricing, tableType) {
  if (!pricing || !pricing[tableType]) return 0;

  const rate = pricing[tableType].rate;
  const price = durationMin * rate;

  return Math.round(price * 100) / 100; // Arrondi à 2 décimales
}

/**
 * Formate un montant en devise
 */
export function formatCurrency(amount, currency = 'DH') {
  if (amount === null || amount === undefined) return `0 ${currency}`;

  const formatted = Number(amount).toFixed(2);
  return `${formatted} ${currency}`;
}

/**
 * Obtient la date d'aujourd'hui au format ISO (YYYY-MM-DD)
 */
export function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Vérifie si une table peut démarrer une session
 */
export function canStartSession(table) {
  return table.status === 'available';
}

/**
 * Génère un nom de fichier avec timestamp
 */
export function generateFilename(prefix, extension) {
  const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
  return `${prefix}_${timestamp}.${extension}`;
}

/**
 * Valide un PIN (4 chiffres)
 */
export function validatePin(pin) {
  return /^\d{4}$/.test(pin);
}

/**
 * Obtient le statut en français
 */
export function getStatusLabel(status) {
  const labels = {
    available: 'Disponible',
    running: 'En cours',
    maintenance: 'Maintenance',
  };

  return labels[status] || status;
}

/**
 * Obtient la classe de badge pour un statut
 */
export function getStatusBadgeClass(status) {
  const classes = {
    available: 'badge-success',
    running: 'badge-warning',
    maintenance: 'badge-danger',
  };

  return classes[status] || 'badge-info';
}

/**
 * Convertit les données en format CSV
 */
export function convertToCSV(data, headers) {
  if (!data || data.length === 0) return '';

  const csvHeaders = headers.join(',');
  const csvRows = data.map(row =>
    headers.map(header => {
      const value = row[header] || '';
      // Échapper les guillemets et ajouter des guillemets si nécessaire
      return typeof value === 'string' && value.includes(',')
        ? `"${value.replace(/"/g, '""')}"`
        : value;
    }).join(',')
  );

  return [csvHeaders, ...csvRows].join('\n');
}

/**
 * Calcule le temps écoulé depuis le début de la session
 */
export function getElapsedTime(startTime) {
  const start = new Date(startTime);
  const now = new Date();

  if (isNaN(start.getTime())) return '0 min';

  const diffMs = now - start;
  const diffMin = Math.floor(diffMs / 60000);

  return formatDuration(diffMin);
}

/**
 * Groupe les sessions par date
 */
export function groupSessionsByDate(sessions) {
  return sessions.reduce((groups, session) => {
    const date = session.session_date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(session);
    return groups;
  }, {});
}

/**
 * Calcule les totaux d'un groupe de sessions
 */
export function calculateSessionTotals(sessions) {
  return sessions.reduce(
    (totals, session) => {
      totals.count += 1;
      totals.revenue += session.offered ? 0 : (session.price || 0);
      totals.duration += session.duration_min || 0;
      totals.offered += session.offered ? 1 : 0;
      return totals;
    },
    { count: 0, revenue: 0, duration: 0, offered: 0 }
  );
}

/**
 * Génère une couleur pour un type de table
 */
export function getTableTypeColor(type) {
  const colors = {
    snooker_grand: 'bg-blue-500',
    snooker_mini: 'bg-purple-500',
    billard: 'bg-green-500',
  };

  return colors[type] || 'bg-gray-500';
}

/**
 * Exporte des données en CSV et télécharge
 */
export async function exportToCSV(data, filename) {
  try {
    const result = await window.electronAPI.exportCSV(data, filename);
    return result;
  } catch (error) {
    console.error('Error exporting CSV:', error);
    throw error;
  }
}

/**
 * Exporte un rapport en PDF
 */
export async function exportToPDF(data, filename) {
  try {
    const result = await window.electronAPI.exportPDF(data, filename);
    return result;
  } catch (error) {
    console.error('Error exporting PDF:', error);
    throw error;
  }
}
