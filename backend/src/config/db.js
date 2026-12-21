const mysql = require('mysql2/promise');

// Pool: reutiliza conexiones en lugar de abrir una por cada petición
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  // MySQL 8 sin SSL: necesario para iniciar sesión (solo en red local o de Docker)
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === 'true',
  charset: 'utf8mb4',
  dateStrings: true,      // las fechas salen tal como se guardaron (sin cambiar de zona horaria)
  decimalNumbers: true    // precio_base sale como número y no como texto
});

module.exports = pool;
