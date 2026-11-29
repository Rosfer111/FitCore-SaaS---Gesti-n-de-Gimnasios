const pool = require('../config/db');

/**
 * Repositorio de verificación de salud del sistema.
 * Encapsula el acceso a la tabla system_status en MySQL.
 */
async function getSystemStatus() {
  const [rows] = await pool.query(
    'SELECT id, service_name, status_message, environment, created_at FROM system_status ORDER BY id DESC LIMIT 1'
  );
  return rows[0] || null;
}

module.exports = {
  getSystemStatus,
};
