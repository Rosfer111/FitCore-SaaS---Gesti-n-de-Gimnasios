# Arquitectura del Sistema y Prueba de Concepto (PoC) — FitCore SaaS

**Proyecto:** FitCore (Plataforma web SaaS de gestión para pequeños gimnasios)  
**Autores:** Fernando Rosón de Mesa, Eamonn S. Fitzgerald Valenzuela  
**Fecha:** 29-11-2026  
**Versión:** 1.0 (Sesión 8)

---

## 1. Visión General de la Arquitectura

**FitCore** adopta una **arquitectura web desacoplada en 4 capas**, alineada con las restricciones definidas en [ERS.md](./ERS.md) (`RNF-01` a `RNF-06`) y las mitigaciones de [RISK_MANAGEMENT.md](./RISK_MANAGEMENT.md). Esta separación permite evolucionar de forma independiente la interfaz de usuario, la lógica de negocio, la persistencia relacional y la infraestructura de despliegue.

### 1.1. Modelo de 4 Capas

1. **Capa 1 — Presentación (Frontend):** Aplicación *Single Page Application* (SPA) construida con **React 18** y **Vite**, encargada exclusivamente de la interfaz de usuario (UI), el estado visual y la experiencia *responsive* (`RNF-04`). Se comunica con el Backend mediante peticiones HTTP/JSON.
2. **Capa 2 — Lógica de Negocio (Backend):** Servidor API RESTful en **Node.js 20** y **Express**, responsable de la validación de entrada, autenticación JWT, control de acceso basado en roles (RBAC: `ADMIN`, `STAFF`, `MEMBER`), reglas de negocio (cálculo de vencimientos, control de aforo) y orquestación de transacciones.
3. **Capa 3 — Persistencia (Datos):** Motor relacional **MySQL 8.0** con soporte transaccional ACID (`RNF-06`) para garantizar la integridad de reservas de clases y pagos, complementado en futuras iteraciones por caché con TTL para catálogos poco cambiantes y adaptadores hacia servicios externos (pasarela de pagos).
4. **Capa 4 — Infraestructura:** Entorno contenerizado reproducible mediante **Docker** y **Docker Compose** (`RNF-05`), donde cada servicio se ejecuta en su propio contenedor aislado conectado a través de una red interna *bridge* (`fitcore_network`) y con persistencia en volumen (`mysql_data`). En producción (región UE, `RNF-03`), se sitúa detrás de un proxy inverso HTTPS/TLS.

### 1.2. Principios Arquitectónicos Aplicados

- **Separación de Responsabilidades (*Separation of Concerns*):** El cliente React no contiene reglas críticas de negocio ni credenciales de base de datos; toda autorización y validación se centraliza en Express.
- **Comunicación sin Estado (*Stateless*):** Cada petición autenticada incluirá el token en la cabecera `Authorization: Bearer <JWT>`, evitando sesiones en memoria RAM en el servidor y facilitando el escalado horizontal (`RT-03`).
- **Contratos de Interfaz Estandarizados:** Comunicación exclusivamente mediante **API REST sobre HTTP/HTTPS** con payloads **JSON** y códigos de estado HTTP semánticos (`200`, `201`, `400`, `401`, `403`, `409`, `503`).

---

## 2. Diagrama de Arquitectura del Sistema

El siguiente diagrama representa las 4 capas de **FitCore**, las tecnologías exactas, los puertos expuestos, los protocolos de comunicación y la red interna de contenedores Docker:

```mermaid
flowchart TB
    subgraph L1 ["1. Capa de Presentación (Cliente Web)"]
        SPA["Frontend SPA<br/>React 18 + Vite<br/>Puerto :5173 (Dev) / HTTPS (Prod)"]
    end

    subgraph L4 ["4. Capa de Infraestructura (Docker Compose · Red interna: fitcore_network)"]
        PROXY["Proxy Inverso / TLS (Producción UE)<br/>Nginx / Edge Proxy :80 / :443"]

        subgraph L2 ["2. Capa de Lógica de Negocio (Contenedor: fitcore_backend_api · :3000)"]
            MW["Middlewares<br/>CORS · express.json() · Rate Limit · JWT/RBAC"]
            CTRL["Controllers<br/>Endpoints REST (/api/*)"]
            SVC["Services<br/>Reglas de Negocio (Membresías, Aforo, KPIs)"]
            REPO["Repositories<br/>Acceso a Datos (mysql2 Pool / SQL)"]
        end

        subgraph L3 ["3. Capa de Persistencia (Contenedor: fitcore_mysql_db · :3306)"]
            DB[("MySQL 8.0<br/>Base de datos: fitcore_dev_db<br/>Transacciones ACID")]
            VOL[("Volumen Docker<br/>mysql_data")]
            CACHE[("Caché TTL (Prevista)<br/>Planes y Horarios")]
        end
    end

    EXT["Servicios Externos (Futuro)<br/>Pasarela de Pagos / Email"]

    SPA -- "HTTP/HTTPS · REST JSON · Bearer JWT" --> PROXY
    PROXY -- "HTTP :5173 (SPA Estática)" --> SPA
    PROXY -- "HTTP :3000 (/api/*)" --> MW
    SPA -. "Dev directo: http://localhost:3000/api" .-> MW

    MW --> CTRL --> SVC --> REPO
    REPO -- "TCP :3306 (Protocolo MySQL)" --> DB
    DB --- VOL
    SVC -. "Lectura rápida (TTL)" .-> CACHE
    SVC -. "HTTPS · Patrón Adapter" .-> EXT
```

---

## 3. Patrones de Diseño Aplicados

Para resolver problemas reales identificados en la ERS y la matriz de riesgos de **FitCore**, se aplican los siguientes patrones de diseño en Backend y Frontend:

### 3.1. Arquitectura en 3 Capas (`Controller → Service → Repository`) — Backend
- **Problema que resuelve:** Evitar que las rutas HTTP de Express mezclen validación de parámetros, lógica de negocio y sentencias SQL en un único archivo monolítico.
- **Aplicación en FitCore:**
  - **Controllers (`src/controllers/`):** Reciben `req`/`res`, validan la entrada y devuelven el código HTTP adecuado (ej. `healthController.js` en la PoC; futuros `bookingController.js` y `memberController.js`).
  - **Services (`src/services/`):** Implementan las reglas de negocio puras, como el cálculo automático de fechas de vencimiento (`RF-05`) o la validación de antelación mínima de 2 horas para cancelar una reserva (`RF-09`).
  - **Repositories (`src/repositories/`):** Encapsulan las consultas SQL contra MySQL mediante el pool de `mysql2` (ej. `healthRepository.js`).

### 3.2. Patrón DTO (*Data Transfer Object*) — Backend
- **Problema que resuelve:** Prevenir la exposición accidental de campos internos o sensibles (como `password_hash`, tokens internos o metadatos de auditoría) en las respuestas JSON, cumpliendo con el principio de minimización del **RGPD** (`RNF-03`).
- **Aplicación en FitCore:** Los controladores validan la entrada mediante objetos/esquemas de transferencia (ej. `CreateMemberDTO` en `RF-03` recogiendo únicamente nombre, apellidos, email, teléfono y fecha de nacimiento) y los servicios devuelven respuestas filtradas (ej. `MemberResponseDTO`, `HealthStatusDTO` en la PoC).

### 3.3. Patrón Middleware / Cadena de Responsabilidad — Backend
- **Problema que resuelve:** Centralizar tareas transversales antes de alcanzar la lógica de negocio sin duplicar código en cada endpoint, mitigando además el riesgo de sobrecarga bajo picos de concurrencia (`RT-03`).
- **Aplicación en FitCore:** Tubería secuencial en Express:
  1. `cors`: Restringe orígenes permitidos (`CORS_ORIGIN`).
  2. `express.json()`: Parseo seguro de cuerpos JSON.
  3. `express-rate-limit` (planificado en `RT-03`): Limita peticiones por IP en login (`RF-01`) y reservas (`RF-09`).
  4. `authMiddleware` + `requireRole(['ADMIN', 'STAFF'])`: Verifica el JWT (`RF-01`) y aplica RBAC devolviendo `403 Forbidden` si el rol no tiene permiso (`RF-02`).

### 3.4. Patrón Adapter (Adaptador) — Backend
- **Problema que resuelve:** Aislar el núcleo de negocio de cambios rompientes o indisponibilidad de proveedores externos (`RT-05`: pasarela de pagos o envío de correos).
- **Aplicación en FitCore:** El módulo de cobros (`RF-06`) interactuará con una interfaz interna `PaymentGatewayPort` implementada por un adaptador concreto, permitiendo sustituir el proveedor de cobros sin modificar los servicios de suscripciones.

### 3.5. Patrón Contenedor / Presentacional y Capa de Servicios — Frontend (React)
- **Problema que resuelve:** Evitar acoplar las llamadas `fetch` y el manejo de errores HTTP dentro de componentes visuales complejos como el calendario semanal (`RT-04`, `RF-08`, `RF-09`).
- **Aplicación en FitCore:**
  - **Capa de Servicios (`frontend/src/services/api.js`):** Centraliza la URL base (`VITE_API_URL`), cabeceras y manejo de errores HTTP.
  - **Componentes Contenedores (*Smart*, ej. `App.jsx`):** Gestionan estado (`loading`, `data`, `error`) y efectos de carga.
  - **Componentes Presentacionales (*Dumb*, ej. `HealthStatusCard.jsx`):** Reciben datos y callbacks únicamente por `props` para renderizar la UI.

---

## 4. Estrategia de Rendimiento y Escalabilidad

Las siguientes medidas técnicas concretas garantizan el cumplimiento de `RNF-01` (latencia API < 500 ms en p95 y carga inicial < 2 s) y `RNF-06` (0 *overbooking*):

| Área | Medida Técnica Concreta | Objetivo / Métrica en FitCore |
| :--- | :--- | :--- |
| **Base de Datos (MySQL 8.0)** | **Indexación selectiva (`INDEX` / `UNIQUE`)** en `members(email)`, `subscriptions(member_id, end_date)` y `bookings(class_session_id, member_id)`. | Evitar *full table scans* en búsquedas de socios (`RF-03`) y detección diaria de impagos (`RF-07`). |
| **Base de Datos (Concurrencia)** | **Transacciones ACID con bloqueo pesimista (`SELECT ... FOR UPDATE`)** al reservar la última plaza de una clase colectiva (`RF-09`). | Garantizar **0 reservas excedidas** (*overbooking*) ante peticiones simultáneas (`RNF-06`). |
| **Base de Datos (Consultas)** | **Consultas con `JOIN` (*Eager Loading*)** al listar el calendario semanal con ocupación actual y monitor asignado. | Eliminar el problema de consultas $N+1$ y mantener tiempos SQL < 50 ms. |
| **Backend (API REST)** | **Paginación obligatoria (`?page=1&limit=20`)** en listados de socios y pagos (`RF-03`, `RF-06`) y **caché TTL** (60–300 s) para planes de membresía (`RF-04`). | Mantener payloads JSON < 50 KB y latencia p95 < 500 ms (`RNF-01`). |
| **Frontend (React + Vite)** | ***Code Splitting* y *Lazy Loading*** (`React.lazy` + `Suspense`) por rutas/roles, más ***Debouncing* (300 ms)** en buscadores de socios. | Reducir el *bundle* inicial (< 2 s carga, `RNF-01`) y evitar peticiones redundantes al teclear. |
| **Infraestructura** | **Diseño *Stateless* (JWT)** que permite **escalado horizontal** de réplicas del contenedor `fitcore_backend_api` detrás de un balanceador. | Soportar picos de reservas sin pérdida de sesión (`RT-03`, `RNF-02`). |

---

## 5. Validación mediante Prueba de Concepto (PoC / Walking Skeleton)

La PoC verifica la comunicación real de extremo a extremo entre las 4 capas sin datos simulados (*mocks*).

### 5.1. Estructura de Carpetas del Repositorio

```text
FitCore-SaaS---Gesti-n-de-Gimnasios/
├── DOCS/
│   ├── ARCHITECTURE.md          # Documentación técnica de arquitectura y PoC
│   ├── ERS.md                   # Especificación de Requisitos Software
│   └── RISK_MANAGEMENT.md       # Matriz de riesgos y PRL
├── database/
│   └── init.sql                 # Script DDL + semilla de prueba (tabla system_status)
├── backend/
│   ├── Dockerfile
│   ├── package.json             # express, mysql2, cors
│   └── src/
│       ├── index.js             # Punto de entrada y middlewares (CORS, JSON)
│       ├── config/db.js         # Pool de conexiones MySQL 8.0
│       ├── routes/healthRoutes.js
│       ├── controllers/healthController.js
│       ├── services/healthService.js
│       └── repositories/healthRepository.js
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json             # react, react-dom, vite
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # Componente Contenedor
│       ├── styles.css
│       ├── services/api.js      # Cliente HTTP hacia VITE_API_URL
│       └── components/HealthStatusCard.jsx  # Componente Presentacional
├── .env.example
└── docker-compose.yml           # Orquestación de database, backend y frontend
```

### 5.2. Flujo Vertical Implementado

1. **Base de Datos (`database/init.sql`):** Al inicializar el contenedor `fitcore_mysql_db`, MySQL ejecuta automáticamente `init.sql`, creando la tabla `system_status` e insertando el registro semilla `"Conexión MySQL 8.0 operativa"`.
2. **Backend (`GET /api/health`):** `healthRepository.js` consulta `SELECT ... FROM system_status ORDER BY id DESC LIMIT 1` en MySQL usando `mysql2/promise`. `healthService.js` y `healthController.js` devuelven un JSON real con código HTTP `200` (o `503` si falla la BD), con cabeceras CORS habilitadas para `http://localhost:5173`.
3. **Frontend (`http://localhost:5173`):** La SPA en React invoca `GET ${VITE_API_URL}/health` al cargar la página mediante `services/api.js` y renderiza en pantalla el indicador verde `CONECTADO` junto con los datos reales devueltos por MySQL.

### 5.3. Instrucciones de Arranque con Docker

```bash
# 1. Situarse en la raíz del repositorio
cd FitCore-SaaS---Gesti-n-de-Gimnasios

# 2. Copiar las variables de entorno locales (si no existe .env)
cp .env.example .env

# 3. Construir imágenes y levantar los 3 contenedores (database, backend, frontend)
docker compose up -d --build

# 4. Verificar que los 3 servicios están activos y saludables
docker compose ps

# 5. Probar el endpoint del Backend directamente
curl http://localhost:3000/api/health
```

Accesos de verificación:
- **Frontend SPA:** `http://localhost:5173`
- **Backend Healthcheck:** `http://localhost:3000/api/health`
- **MySQL 8.0:** `localhost:3306`

Para detener el entorno:
```bash
docker compose down
```

### 5.4. Evidencias Visuales de Funcionamiento (Capturas)

> **Nota para la entrega en PDF:** Ejecutar `docker compose up -d --build` con Docker Desktop iniciado y adjuntar aquí las capturas de:
> 1. Salida de `docker compose ps` mostrando `fitcore_mysql_db` (healthy), `fitcore_backend_api` y `fitcore_frontend_web` en ejecución.
> 2. Respuesta JSON real de `http://localhost:3000/api/health`.
> 3. Vista del navegador en `http://localhost:5173` mostrando el estado `CONECTADO` y el mensaje `"Conexión MySQL 8.0 operativa"` sin errores de CORS en la consola de DevTools.
