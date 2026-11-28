// GET /:code — перехід за коротким посиланням. Стоїть поза /api, щоб адреса була короткою.
// Підключається ОСТАННІМ серед маршрутів: інакше /:code перехопив би /docs і /health.
const express = require('express');
const db = require('../db');
const { linkNotFound } = require('../errors');

const router = express.Router();

router.get('/:code', async (req, res) => {
  const { code } = req.params;

  // Express сам відповідає на HEAD тим самим обробником, що й на GET.
  // HEAD надсилають боти й перевірки посилань, а не люди, тому його як перехід не рахуємо.
  const row = req.method === 'HEAD'
    ? await db.oneOrNone('SELECT url FROM links WHERE code = $1', [code])
    // Пошук і збільшення лічильника — один атомарний запит: одночасні переходи не загубляться
    : await db.oneOrNone('UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url', [code]);

  if (!row) throw linkNotFound(code);

  // 302 Found: браузер не кешує перенаправлення, тож кожен перехід дійде до сервера
  res.redirect(302, row.url);
});

module.exports = router;
