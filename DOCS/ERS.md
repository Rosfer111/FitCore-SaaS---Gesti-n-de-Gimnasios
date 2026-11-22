# Especificación de Requisitos Software (ERS) — FitCore SaaS

**Proyecto:** FitCore (Plataforma web SaaS de gestión para pequeños gimnasios)  
**Autores:** Fernando Rosón de Mesa, Eamonn S. Fitzgerald Valenzuela  
**Fecha:** 20-11-2026  
**Versión:** 1.0 (Hito 2)

---

## 1. Introducción y Perspectiva del Producto

### 1.1. Propósito del Sistema
El presente documento recoge la Especificación de Requisitos Software (ERS) de **FitCore**, una plataforma web en modalidad *Software as a Service* (SaaS) B2B diseñada para centralizar y automatizar la gestión operativa diaria de pequeños gimnasios y centros deportivos.

El sistema sustituye procesos manuales y herramientas dispersas (hojas de cálculo, mensajería instantánea y cobros aislados) por un único entorno web unificado, estableciendo la base contractual y funcional previa al diseño de la arquitectura y la base de datos.

### 1.2. Alcance del Producto (MVP)
La versión 1.0 (Producto Mínimo Viable) abarca exclusivamente los flujos críticos de negocio:

- **In-Scope:** Autenticación y control de acceso basado en roles (RBAC), gestión integral (CRUD) de socios, administración de planes de membresía y control de vencimientos/pagos, calendario semanal interactivo de clases con control estricto de aforo en tiempo real y panel ejecutivo de métricas (KPIs) para administración.
- **Out-of-Scope:** Aplicaciones móviles nativas (iOS/Android), recomendaciones de entrenamiento generadas por Inteligencia Artificial e integración física con tornos de acceso NFC o lectores biométricos.

### 1.3. Perfil de Usuarios y Roles (RBAC)
El sistema implementa un modelo de control de acceso basado en roles con cuatro perfiles diferenciados:

1. **Administrador (`ADMIN`):** Propietario o gerente del gimnasio. Posee acceso total al sistema: gestión de empleados y socios, configuración de planes de membresía y tarifas, programación de clases, supervisión de cobros y acceso exclusivo al panel de métricas financieras y de ocupación.
2. **Empleado (`STAFF`):** Personal de recepción o entrenador del centro. Puede dar de alta y editar fichas de socios, asignar planes de membresía, registrar pagos presenciales y gestionar los listados de asistencia a las clases, sin acceso a las métricas financieras globales ni a la configuración crítica del sistema.
3. **Socio (`MEMBER`):** Cliente final del gimnasio. Accede mediante interfaz web para consultar el estado de su suscripción y su histórico de pagos, visualizar el calendario semanal de actividades y reservar o cancelar su plaza en clases colectivas.
4. **Invitado (`GUEST`):** Usuario no autenticado. Únicamente tiene acceso a las vistas públicas de inicio de sesión, recuperación de contraseña y textos legales obligatorios (Aviso Legal, Política de Privacidad, Política de Cookies y Términos de Servicio).

### 1.4. Restricciones Generales y Entorno Tecnológico
El desarrollo y despliegue de FitCore están sujetos a las siguientes restricciones técnicas y normativas definidas en las fases previas:

- **Arquitectura Web:** Aplicación *Single Page Application* (SPA) desarrollada con **React** en el frontend, comunicada vía API RESTful con un servidor backend en **Node.js + Express**.
- **Persistencia:** Base de datos relacional **MySQL** con soporte transaccional ACID para garantizar la integridad en reservas de aforo y registros de cuotas.
- **Entornos y Contenerización:** Desarrollo local aislado mediante **Docker** y **Docker Compose**, entorno de preproducción en Vercel/Render y despliegue en Producción sobre infraestructura *cloud* con servidores alojados obligatoriamente dentro de la Unión Europea (Vercel + Render/Supabase).
- **Marco Legal y Seguridad:** Cumplimiento estricto del **RGPD** (Reglamento General de Protección de Datos) y la **LSSI-CE** (minimización de datos, cifrado en tránsito HTTPS/TLS, contraseñas hasheadas y ausencia de almacenamiento de datos bancarios sensibles en servidores propios).

---

## 2. Requisitos Funcionales (RF)

A continuación se detallan los requisitos funcionales que definen el comportamiento del sistema **FitCore**, agrupados por áreas funcionales y trazados directamente con las Historias de Usuario del *Product Backlog*:

### Módulo A: Seguridad y Control de Acceso (RBAC)

- **RF-01: Autenticación de Usuarios y Gestión de Sesiones**
  - **Descripción:** El sistema deberá permitir a los usuarios registrados iniciar sesión mediante su correo electrónico y contraseña, generando un token de sesión seguro (JWT) con tiempo de expiración configurable y permitiendo el cierre de sesión voluntario (*logout*).
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-01

- **RF-02: Control de Acceso Basado en Roles (RBAC)**
  - **Descripción:** El sistema deberá restringir el acceso a las rutas de la interfaz y a los *endpoints* de la API REST según el rol asignado al usuario autenticado (`ADMIN`, `STAFF` o `MEMBER`), denegando con un código de estado HTTP 403 cualquier petición no autorizada.
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-01

### Módulo B: Gestión de Socios y Membresías

- **RF-03: Alta y Gestión Integral (CRUD) de Socios**
  - **Descripción:** El sistema deberá permitir a los usuarios con rol `ADMIN` o `STAFF` registrar nuevos socios (recogiendo únicamente nombre, apellidos, correo electrónico, teléfono y fecha de nacimiento), consultar el listado mediante filtros de búsqueda por nombre o estado, editar sus datos y gestionar su baja lógica (inactivación).
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-02

- **RF-04: Administración de Planes de Membresía**
  - **Descripción:** El sistema deberá permitir al perfil `ADMIN` crear, modificar y desactivar planes de suscripción (ej. mensual, trimestral, tarifa plana), definiendo su nombre, precio, duración en días y límite de sesiones semanales permitidas.
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-03

- **RF-05: Asignación de Suscripciones y Cálculo Automático de Vencimiento**
  - **Descripción:** El sistema deberá permitir vincular un plan de membresía activo a un socio, calculando automáticamente la fecha de vencimiento a partir de la fecha de alta o renovación y actualizando su estado de suscripción (`ACTIVO`, `PRÓXIMO A VENCER` o `VENCIDO`).
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-03

### Módulo C: Gestión Financiera y Cobros

- **RF-06: Registro de Pagos y Generación de Histórico de Cuotas**
  - **Descripción:** El sistema deberá permitir al personal registrar pagos asociados a la suscripción de un socio (indicando importe, fecha de cobro y método de pago), almacenando un recibo digital inmutable en el histórico accesible tanto para el gimnasio como para el socio.
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-04

- **RF-07: Detección Automática de Impagos y Bloqueo Preventivo**
  - **Descripción:** El sistema deberá evaluar diariamente la vigencia de las suscripciones, marcando automáticamente como `IMPAGADO / VENCIDO` a aquellos socios cuya fecha de renovación haya expirado sin registro de cobro y restringiendo su capacidad para realizar nuevas reservas de clases hasta regularizar su estado.
  - **Prioridad:** Media (Should-have)
  - **Origen / Trazabilidad:** HU-04

### Módulo D: Calendario de Clases y Reservas

- **RF-08: Programación de Horarios y Gestión de Clases Colectivas**
  - **Descripción:** El sistema deberá permitir a los perfiles `ADMIN` y `STAFF` crear, modificar y cancelar sesiones de clases colectivas en un calendario semanal, especificando nombre de la actividad, monitor asignado, sala, fecha, hora de inicio/fin y aforo máximo permitido.
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-05

- **RF-09: Reserva y Cancelación de Plazas en Tiempo Real**
  - **Descripción:** El sistema deberá permitir a los socios con suscripción activa consultar el calendario semanal con el número de plazas disponibles en tiempo real, reservar plaza con validación transaccional para evitar sobreventa (*overbooking*) y cancelar su reserva con al menos 2 horas de antelación para liberar la plaza automáticamente.
  - **Prioridad:** Alta (Must-have)
  - **Origen / Trazabilidad:** HU-06, HU-07

### Módulo E: Analítica y Panel de Control

- **RF-10: Panel Ejecutivo de Métricas y KPIs del Gimnasio**
  - **Descripción:** El sistema deberá proporcionar al usuario `ADMIN` un *dashboard* visual con indicadores clave en tiempo real: número total de socios activos frente a inactivos, ingresos mensuales acumulados, tasa de morosidad y porcentaje de ocupación media por franja horaria y actividad.
  - **Prioridad:** Media (Should-have)
  - **Origen / Trazabilidad:** HU-08

---

## 3. Requisitos No Funcionales (RNF)

Los requisitos no funcionales establecen las métricas de calidad, rendimiento, seguridad, disponibilidad y cumplimiento normativo que debe satisfacer **FitCore**:

- **RNF-01: Rendimiento y Tiempo de Respuesta**
  - **Categoría:** Rendimiento / Eficiencia
  - **Criterio de Aceptación:** El tiempo de respuesta de los *endpoints* REST de lectura y reserva en la API de Node.js/Express deberá ser inferior a 500 ms en el percentil 95 (p95) bajo carga normal, y la carga inicial de las vistas principales en React no deberá superar los 2 segundos en conexión de banda ancha estándar.
  - **Verificación:** Pruebas de carga y rendimiento en entorno de *Staging* midiendo tiempos de respuesta HTTP y métricas de carga en navegador.

- **RNF-02: Disponibilidad y Resiliencia Operativa**
  - **Categoría:** Fiabilidad / Disponibilidad
  - **Criterio de Aceptación:** El servicio en producción deberá mantener una disponibilidad mensual mínima del 99,5% (excluyendo ventanas de mantenimiento programadas y notificadas con antelación), con recuperación automatizada ante fallos de contenedor mediante reinicio o réplica en la plataforma *cloud*.
  - **Verificación:** Monitorización continua del estado del servicio y pruebas de reinicio de contenedores Docker.

- **RNF-03: Seguridad, Cifrado y Protección de Datos (RGPD / LSSI-CE)**
  - **Categoría:** Seguridad / Cumplimiento Normativo
  - **Criterio de Aceptación:** Todas las comunicaciones deberán realizarse exclusivamente mediante HTTPS/TLS; las contraseñas y credenciales sensibles deberán almacenarse aplicadas funciones criptográficas robustas (nunca en texto plano); los datos de socios deberán regirse por minimización y retención limitada conforme al RGPD y la LSSI-CE; y la plataforma no almacenará datos completos de tarjetas bancarias en sus propios servidores.
  - **Verificación:** Auditoría de configuración TLS, revisión del esquema de base de datos y comprobación de textos legales (Aviso Legal, Política de Privacidad y Cookies).

- **RNF-04: Usabilidad y Diseño *Responsive***
  - **Categoría:** Usabilidad / Experiencia de Usuario
  - **Criterio de Aceptación:** La interfaz web en React deberá adaptarse sin solapamientos ni pérdida de funcionalidad a resoluciones de escritorio (desde 1280×720 px en adelante) y dispositivos móviles (desde 360×640 px), permitiendo que un socio complete la reserva de una clase en 3 clics o menos desde la vista del calendario semanal.
  - **Verificación:** Pruebas de interfaz en distintos tamaños de pantalla y recorridos guiados con los flujos clave de usuario.

- **RNF-05: Mantenibilidad, Portabilidad y Entornos (Docker / UE)**
  - **Categoría:** Mantenibilidad / Portabilidad
  - **Criterio de Aceptación:** El entorno de desarrollo local deberá levantarse de forma reproducible mediante Docker y Docker Compose en un único comando en menos de 3 minutos en máquinas limpias, y los servicios en producción deberán residir en regiones dentro de la Unión Europea con código estructurado y tipado/documentado para facilitar su evolución.
  - **Verificación:** Ejecución en limpio de `docker compose up` y revisión de la región de despliegue de los servicios *cloud*.

- **RNF-06: Integridad Transaccional y Concurrencia**
  - **Categoría:** Integridad de Datos / Concurrencia
  - **Criterio de Aceptación:** Ante solicitudes simultáneas sobre la última plaza disponible de una clase colectiva, el sistema en MySQL deberá garantizar mediante transacciones/control de concurrencia que nunca se supere el aforo máximo configurado (0 reservas excedidas), evitando duplicidades o inconsistencias de estado.
  - **Verificación:** Pruebas de concurrencia simulando múltiples peticiones simultáneas a la misma clase con aforo limitado.

---

## 4. Matriz de Trazabilidad

| ID Requisito | Nombre del Requisito | Historias de Usuario Vinculadas | Referencia / Módulo de FitCore |
| :--- | :--- | :--- | :--- |
| **RF-01** | Autenticación de Usuarios y Gestión de Sesiones | HU-01 | Módulo A: Seguridad y Acceso (JWT) |
| **RF-02** | Control de Acceso Basado en Roles (RBAC) | HU-01 | Módulo A: Roles (`ADMIN`, `STAFF`, `MEMBER`) |
| **RF-03** | Alta y Gestión Integral (CRUD) de Socios | HU-02 | Módulo B: Socios y Membresías |
| **RF-04** | Administración de Planes de Membresía | HU-03 | Módulo B: Planes y Tarifas |
| **RF-05** | Asignación de Suscripciones y Cálculo Automático de Vencimiento | HU-03 | Módulo B: Vigencia y Estados de Suscripción |
| **RF-06** | Registro de Pagos y Generación de Histórico de Cuotas | HU-04 | Módulo C: Pagos e Histórico de Socios |
| **RF-07** | Detección Automática de Impagos y Bloqueo Preventivo | HU-04 | Módulo C: Control de Morosidad / Reservas |
| **RF-08** | Programación de Horarios y Gestión de Clases Colectivas | HU-05 | Módulo D: Calendario y Aforo de Clases |
| **RF-09** | Reserva y Cancelación de Plazas en Tiempo Real | HU-06, HU-07 | Módulo D: Reservas y Cancelaciones |
| **RF-10** | Panel Ejecutivo de Métricas y KPIs del Gimnasio | HU-08 | Módulo E: Dashboard de Administración |
| **RNF-01** | Rendimiento y Tiempo de Respuesta | HU-01 a HU-08 | API Node.js/Express y Frontend React |
| **RNF-02** | Disponibilidad y Resiliencia Operativa | HU-01 a HU-08 | Despliegue en Staging y Producción |
| **RNF-03** | Seguridad, Cifrado y Protección de Datos (RGPD / LSSI-CE) | HU-01, HU-02, HU-04 | HTTPS/TLS y Viabilidad Legal (Hito 1) |
| **RNF-04** | Usabilidad y Diseño *Responsive* | HU-01 a HU-08 | Interfaz Web Escritorio y Móvil |
| **RNF-05** | Mantenibilidad, Portabilidad y Entornos (Docker / UE) | HU-01 a HU-08 | Entorno Local Docker y Regiones UE |
| **RNF-06** | Integridad Transaccional y Concurrencia | HU-06, HU-07 | Base de Datos MySQL (Control de Aforo) |
