const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Servicio centralizado de acceso a datos (API Client).
 * Encapsula las llamadas HTTP al backend Express.
 */
export async function fetchHealthStatus() {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.database?.message || `Error HTTP ${response.status}`);
  }

  return payload;
}
