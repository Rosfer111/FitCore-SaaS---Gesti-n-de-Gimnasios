import React, { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from './services/api';
import { HealthStatusCard } from './components/HealthStatusCard';

/**
 * Componente contenedor (Smart Component).
 * Gestiona el ciclo de petición a la API y pasa el estado al componente presentacional.
 */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const checkConnection = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus();
      setData(result);
    } catch (err) {
      setData(null);
      setError(err.message || 'No se pudo conectar con la API de FitCore');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return (
    <main className="container">
      <header className="hero">
        <h1>FitCore SaaS</h1>
        <p>Prueba de Concepto (PoC) — Arquitectura Desacoplada en 4 Capas con Docker</p>
      </header>

      <HealthStatusCard
        loading={loading}
        data={data}
        error={error}
        onRetry={checkConnection}
      />
    </main>
  );
}
