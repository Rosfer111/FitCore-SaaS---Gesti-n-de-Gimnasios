import React from 'react';

/**
 * Componente presentacional (Dumb Component).
 * Renderiza el estado de la Prueba de Concepto recibido por props.
 */
export function HealthStatusCard({ loading, data, error, onRetry }) {
  const isOk = !loading && !error && data?.status === 'OK' && data?.database?.connected;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <span className="eyebrow">Walking Skeleton · Sesión 8</span>
          <h2>Verificación End-to-End (4 Capas)</h2>
        </div>
        <span className={`badge ${loading ? 'badge-loading' : isOk ? 'badge-ok' : 'badge-error'}`}>
          {loading ? 'Comprobando...' : isOk ? 'CONECTADO' : 'ERROR'}
        </span>
      </div>

      {loading && (
        <p className="status-text">Consultando endpoint <code>GET /api/health</code>...</p>
      )}

      {error && (
        <div className="alert alert-error">
          <strong>Error de conexión:</strong> {error}
        </div>
      )}

      {isOk && (
        <div className="grid">
          <div className="metric">
            <span className="label">Capa 1 · Presentación</span>
            <strong>React + Vite SPA (:5173)</strong>
          </div>
          <div className="metric">
            <span className="label">Capa 2 · Lógica de Negocio</span>
            <strong>{data.layer} (:3000)</strong>
          </div>
          <div className="metric">
            <span className="label">Capa 3 · Persistencia (MySQL 8.0)</span>
            <strong>{data.database.message}</strong>
          </div>
          <div className="metric">
            <span className="label">Servicio / Entorno BD</span>
            <strong>
              {data.database.service} ({data.database.environment})
            </strong>
          </div>
        </div>
      )}

      {data && (
        <div className="json-block">
          <span className="label">Respuesta JSON real del Backend:</span>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}

      <div className="actions">
        <button type="button" onClick={onRetry} disabled={loading}>
          {loading ? 'Verificando...' : 'Re-verificar conexión'}
        </button>
      </div>
    </section>
  );
}
