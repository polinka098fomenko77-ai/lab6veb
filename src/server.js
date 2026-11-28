// Точка входу: створює застосунок Express, реєструє middleware і маршрути, запускає сервер.
// dotenv — найпершим: решта модулів уже читає process.env
require('dotenv').config({ quiet: true });

const fs = require('fs');
const path = require('path');
const express = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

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

// 3. Документація: Swagger UI будується з того самого openapi.yaml під час запуску
const spec = YAML.parse(fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

// 4. Маршрути
app.use('/health', healthRouter);

// 5. В кінці: жоден маршрут не збігся — 404
app.use((req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` });
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}  Docs: http://localhost:${PORT}/docs`);
});
