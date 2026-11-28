// Налаштування з process.env (їх заповнює dotenv з файлу .env або Docker з env_file)
const PORT = Number(process.env.NODE_DOCKER_PORT) || 8080;

// Початок коротких адрес, без «/» у кінці: http://localhost:8080
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');

module.exports = { PORT, BASE_URL };
