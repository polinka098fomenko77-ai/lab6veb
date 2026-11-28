// Перевірка вхідних даних. Правила тут збігаються з описаними в openapi.yaml.
const { ApiError } = require('./errors');
const { BASE_URL } = require('./config');

const MAX_URL_LENGTH = 2048;
const ALIAS_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
// Шляхи, які вже зайняті самим сервером: такий alias ніколи не спрацював би
const RESERVED_ALIASES = ['api', 'docs', 'health'];

// Тіло має бути JSON-об'єктом лише з дозволеними полями.
// Без заголовка Content-Type: application/json express.json() не спрацює і req.body буде undefined.
function requireJsonObject(body, allowedFields) {
  if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY',
      'Request body must be a JSON object sent with Content-Type: application/json');
  }
  const extra = Object.keys(body).filter((field) => !allowedFields.includes(field));
  if (extra.length > 0) {
    throw new ApiError(400, 'INVALID_BODY', `Unknown or read-only fields: ${extra.join(', ')}`);
  }
}

// Повертає нормалізовану адресу або кидає 400
function validateUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ApiError(400, 'INVALID_URL', 'Field "url" is required and must be a non-empty string');
  }

  let url;
  try {
    url = new URL(value); // вбудований у Node.js розбір адреси (стандарт WHATWG URL)
  } catch {
    throw new ApiError(400, 'INVALID_URL', 'Field "url" must be an absolute URL, e.g. https://example.com/page');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ApiError(400, 'INVALID_URL', 'Only http and https URLs are allowed');
  }
  if (url.username || url.password) {
    throw new ApiError(400, 'INVALID_URL', 'URL must not contain a username or password');
  }
  if (url.origin === new URL(BASE_URL).origin) {
    throw new ApiError(400, 'INVALID_URL', 'URL must not point to this service');
  }
  if (url.href.length > MAX_URL_LENGTH) {
    throw new ApiError(400, 'INVALID_URL', `Field "url" must be at most ${MAX_URL_LENGTH} characters`);
  }
  return url.href;
}

function validateAlias(value) {
  if (typeof value !== 'string' || !ALIAS_PATTERN.test(value)) {
    throw new ApiError(400, 'INVALID_ALIAS',
      'Field "alias" must be 3-32 characters: letters, digits, "_" or "-"');
  }
  // Express порівнює шляхи без урахування регістру: /DOCS — це теж /docs
  if (RESERVED_ALIASES.includes(value.toLowerCase())) {
    throw new ApiError(409, 'ALIAS_TAKEN', `Alias "${value}" is reserved`);
  }
  return value;
}

module.exports = { requireJsonObject, validateUrl, validateAlias };
