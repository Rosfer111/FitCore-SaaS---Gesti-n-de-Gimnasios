const healthService = require('../services/healthService');

/**
 * Controlador REST para el endpoint GET /api/health.
 */
async function checkHealth(req, res) {
  try {
    const healthData = await healthService.getHealthStatus();
    return res.status(200).json(healthData);
  } catch (error) {
    console.error('Error en healthcheck contra MySQL:', error.message);
    return res.status(503).json({
      status: 'ERROR',
      project: 'FitCore SaaS API',
      database: {
        connected: false,
        message: 'No se pudo conectar con la base de datos MySQL',
      },
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = {
  checkHealth,
};
