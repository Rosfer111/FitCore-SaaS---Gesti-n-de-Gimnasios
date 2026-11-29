-- Script de inicialización para la Prueba de Concepto (PoC) de FitCore SaaS
CREATE DATABASE IF NOT EXISTS fitcore_dev_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fitcore_dev_db;

-- Tabla de verificación de estado del sistema (Walking Skeleton)
CREATE TABLE IF NOT EXISTS system_status (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_name VARCHAR(100) NOT NULL,
  status_message VARCHAR(255) NOT NULL,
  environment VARCHAR(50) NOT NULL DEFAULT 'development',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Semilla inicial de prueba (idempotente)
INSERT INTO system_status (service_name, status_message, environment)
SELECT 'fitcore-database', 'Conexión MySQL 8.0 operativa', 'docker-poc'
WHERE NOT EXISTS (
  SELECT 1 FROM system_status WHERE service_name = 'fitcore-database'
);
