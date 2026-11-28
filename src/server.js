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
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const { notFound, errorHandler } = require('./errors');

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
app.use('/api/links', linksRouter);
app.use('/', redirectRouter); // останнім: /:code збігається з будь-яким однорівневим шляхом

// 5. В кінці: 404 для невідомих шляхів, потім обробник помилок
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}  Docs: http://localhost:${PORT}/docs`);
});
