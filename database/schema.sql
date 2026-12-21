SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS vuelos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vuelos_db;

DROP TABLE IF EXISTS vuelos;

CREATE TABLE vuelos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  numero_vuelo  VARCHAR(6)    NOT NULL UNIQUE,
  aerolinea     VARCHAR(60)   NOT NULL,
  origen        CHAR(3)       NOT NULL,
  destino       CHAR(3)       NOT NULL,
  fecha_salida  DATETIME      NOT NULL,
  fecha_llegada DATETIME      NOT NULL,
  estado        ENUM('programado','en_vuelo','aterrizado','cancelado') NOT NULL DEFAULT 'programado',
  capacidad     INT           NOT NULL,
  precio_base   DECIMAL(10,2) NOT NULL,
  creado_en     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_numero    CHECK (REGEXP_LIKE(numero_vuelo, '^[A-Z]{2}[0-9]{4}$')),
  CONSTRAINT chk_ruta      CHECK (origen <> destino),
  CONSTRAINT chk_fechas    CHECK (fecha_llegada > fecha_salida),
  CONSTRAINT chk_capacidad CHECK (capacidad > 0),
  CONSTRAINT chk_precio    CHECK (precio_base >= 0),
  INDEX idx_salida (fecha_salida)
);

INSERT INTO vuelos (numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base) VALUES
('LA1401', 'LATAM Airlines', 'UIO', 'GYE', '2026-12-18 06:30:00', '2026-12-18 07:20:00', 'aterrizado', 174, 65.00),
('LA1402', 'LATAM Airlines', 'GYE', 'UIO', '2026-12-18 08:10:00', '2026-12-18 09:00:00', 'aterrizado', 174, 68.50),
('AV1630', 'Avianca',        'UIO', 'BOG', '2026-12-19 11:00:00', '2026-12-19 12:35:00', 'aterrizado', 180, 189.90),
('EQ0311', 'Equair',         'UIO', 'CUE', '2026-12-20 07:00:00', '2026-12-20 07:55:00', 'cancelado',   78, 54.00),
('AV8375', 'Avianca',        'GYE', 'BOG', '2026-12-21 05:45:00', '2026-12-21 07:40:00', 'en_vuelo',   150, 172.25),
('CM0208', 'Copa Airlines',  'UIO', 'PTY', '2026-12-21 14:15:00', '2026-12-21 16:20:00', 'programado', 160, 245.00),
('LA1415', 'LATAM Airlines', 'UIO', 'CUE', '2026-12-22 09:20:00', '2026-12-22 10:15:00', 'programado', 144, 59.99),
('AA0952', 'American',       'UIO', 'MIA', '2026-12-22 23:50:00', '2026-12-23 04:10:00', 'programado', 190, 398.00),
('LA2450', 'LATAM Airlines', 'GYE', 'LIM', '2026-12-23 13:05:00', '2026-12-23 15:05:00', 'programado', 168, 156.40),
('IB6454', 'Iberia',         'UIO', 'MAD', '2026-12-24 18:30:00', '2026-12-25 11:45:00', 'programado', 290, 780.00),
('EQ0502', 'Equair',         'GYE', 'GPS', '2026-12-26 10:00:00', '2026-12-26 11:50:00', 'programado',  90, 210.00),
('AV1632', 'Avianca',        'BOG', 'UIO', '2026-12-28 17:40:00', '2026-12-28 19:15:00', 'programado', 180, 182.00);
