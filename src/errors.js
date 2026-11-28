// Єдиний формат помилки для всіх операцій: { "error": "МАШИННИЙ_КОД", "message": "Опис" }

// Помилка, яку ми кидаємо свідомо: знаємо код стану і що сказати клієнту
class ApiError extends Error {
  constructor(status, error, message) {
    super(message);
    this.status = status; // код стану HTTP: 400, 404, 409…
    this.error = error;   // машинний код: INVALID_URL, LINK_NOT_FOUND…
  }
}

function linkNotFound(code) {
  return new ApiError(404, 'LINK_NOT_FOUND', `Link "${code}" not found`);
}

// Реєструється після всіх маршрутів: жоден маршрут не збігся
function notFound(req, res) {
  res.status(404).json({ error: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` });
}

// Middleware для помилок. Express відрізняє його саме за 4 параметрами, тому next
// потрібен, хоч і не використовується. Express 5 передає сюди і throw,
// і відхилений Promise з async-обробника.
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.error, message: err.message });
  }

  // Помилки express.json(): у них є поле type, наприклад 'entity.parse.failed'
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Request body is not valid JSON' });
  }
  if (err.type && err.status >= 400 && err.status < 500) {
    return res.status(400).json({ error: 'INVALID_BODY', message: 'Request body could not be read' });
  }

  // Усе інше — непередбачена помилка (наприклад, база недоступна).
  // Подробиці — лише в журнал сервера, клієнту — загальне повідомлення.
  console.error(err);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Internal server error' });
}

module.exports = { ApiError, linkNotFound, notFound, errorHandler };
