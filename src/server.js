// Точка входу: створює застосунок Express, реєструє middleware і маршрути, запускає сервер.
// dotenv — найпершим: решта модулів уже читає process.env
require('dotenv').config({ quiet: true });

const express = require('express');
const { PORT } = require('./config');
const healthRouter = require('./routes/health');

const app = express();

// 1. Загальні middleware: журнал запитів «метод адреса код час»
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(req.method, req.originalUrl, res.statusCode, `${Date.now() - start}ms`);
  });
  next();
});

// 2. Розбір тіла запиту у форматі JSON → req.body
app.use(express.json());

// 3. Маршрути
app.use('/health', healthRouter);

// 4. В кінці: жоден маршрут не збігся — 404
app.use((req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` });
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
