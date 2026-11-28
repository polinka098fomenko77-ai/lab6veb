-- Скрипт ініціалізації бази. Postgres виконує його ЛИШЕ ОДИН РАЗ —
-- коли том db-data порожній і база створюється вперше.

CREATE TABLE links (
    -- короткий код: частина короткої адреси http://localhost:8080/<code>
    code        VARCHAR(32)  PRIMARY KEY
                             CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),
    -- оригінальна (довга) адреса, на яку перенаправляємо
    url         TEXT         NOT NULL
                             CHECK (char_length(url) BETWEEN 1 AND 2048),
    -- кількість переходів за коротким посиланням
    clicks      INTEGER      NOT NULL DEFAULT 0
                             CHECK (clicks >= 0),
    -- дата і час створення (з часовим поясом)
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
