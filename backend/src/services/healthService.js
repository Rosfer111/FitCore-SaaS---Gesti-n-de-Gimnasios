const healthRepository = require('../repositories/healthRepository');

/**
 * Servicio de verificación de estado.
 * Coordina la consulta a persistencia y construye el DTO de respuesta.
 */
async function getHealthStatus() {
  const dbRecord = await healthRepository.getSystemStatus();

  return {
    status: 'OK',
    project: 'FitCore SaaS API',
    layer: 'Backend (Node.js + Express)',
    database: dbRecord
      ? {
          connected: true,
          service: dbRecord.service_name,
          message: dbRecord.status_message,
          environment: dbRecord.environment,
          checkedAt: dbRecord.created_at,
        }
      : {
          connected: true,
          message: 'Conexión MySQL activa (sin registros en system_status)',
        },
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  getHealthStatus,
};
