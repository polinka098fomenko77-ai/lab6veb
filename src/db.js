// Підключення до PostgreSQL через pg-promise. Жодних паролів у коді — усе з .env.
const pgp = require('pg-promise')();

const db = pgp({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // якщо база недоступна — помилка через 3 с, а не очікування без кінця
  connectionTimeoutMillis: 3000,
});

module.exports = db;
