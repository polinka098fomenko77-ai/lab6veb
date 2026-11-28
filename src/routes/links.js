// Ресурс «посилання»: колекція /api/links і окреме посилання /api/links/:code
const crypto = require('crypto');
const express = require('express');
const db = require('../db');
const { BASE_URL } = require('../config');
const { ApiError, linkNotFound } = require('../errors');
const { requireJsonObject, validateUrl, validateAlias } = require('../validation');

const router = express.Router();

const COLUMNS = 'code, url, clicks, created_at';
const UNIQUE_VIOLATION = '23505'; // код помилки PostgreSQL: порушено унікальність (PRIMARY KEY)

// Генерація коду: 7 випадкових символів з 62 (A–Z, a–z, 0–9) → 62^7 ≈ 3,5 трлн варіантів
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 7;
const MAX_ATTEMPTS = 5;

function generateCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)]; // криптостійкий генератор
  }
  return code;
}

// Рядок таблиці → об'єкт Link зі специфікації (поля в camelCase, плюс shortUrl)
function toLink(row) {
  return {
    code: row.code,
    url: row.url,
    shortUrl: `${BASE_URL}/${row.code}`,
    createdAt: row.created_at.toISOString(),
    clicks: row.clicks,
  };
}

router.route('/')
  // GET /api/links — перелік усіх посилань
  .get(async (req, res) => {
    const rows = await db.any(`SELECT ${COLUMNS} FROM links ORDER BY created_at DESC`);
    res.json(rows.map(toLink));
  })

  // POST /api/links — створити посилання
  .post(async (req, res) => {
    requireJsonObject(req.body, ['url', 'alias']);
    const url = validateUrl(req.body.url);
    const alias = req.body.alias === undefined ? null : validateAlias(req.body.alias);

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const code = alias ?? generateCode();
      try {
        // Унікальність гарантує PRIMARY KEY: перевірка і вставка — одна атомарна дія
        const row = await db.one(
          `INSERT INTO links (code, url) VALUES ($1, $2) RETURNING ${COLUMNS}`,
          [code, url],
        );
        return res.status(201).location(`/api/links/${row.code}`).json(toLink(row));
      } catch (err) {
        if (err.code !== UNIQUE_VIOLATION) throw err;
        if (alias) throw new ApiError(409, 'ALIAS_TAKEN', `Alias "${alias}" is already in use`);
        // згенерований код випадково збігся з існуючим — пробуємо інший
      }
    }
    throw new Error(`Could not generate a unique code in ${MAX_ATTEMPTS} attempts`);
  });

router.route('/:code')
  // GET /api/links/:code — інформація про посилання (лічильник не змінюється)
  .get(async (req, res) => {
    const row = await db.oneOrNone(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [req.params.code]);
    if (!row) throw linkNotFound(req.params.code);
    res.json(toLink(row));
  })

  // PATCH /api/links/:code — змінити лише оригінальну адресу
  .patch(async (req, res) => {
    requireJsonObject(req.body, ['url']);
    const url = validateUrl(req.body.url);
    const row = await db.oneOrNone(
      `UPDATE links SET url = $2 WHERE code = $1 RETURNING ${COLUMNS}`,
      [req.params.code, url],
    );
    if (!row) throw linkNotFound(req.params.code);
    res.json(toLink(row));
  })

  // DELETE /api/links/:code — видалити посилання
  .delete(async (req, res) => {
    const result = await db.result('DELETE FROM links WHERE code = $1', [req.params.code]);
    if (result.rowCount === 0) throw linkNotFound(req.params.code);
    res.sendStatus(204);
  });

module.exports = router;
