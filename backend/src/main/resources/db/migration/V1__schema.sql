CREATE TABLE users (
    id             BIGSERIAL PRIMARY KEY,
    email          TEXT        NOT NULL UNIQUE,
    password_hash  TEXT        NOT NULL,
    name           TEXT        NOT NULL,
    role           TEXT        NOT NULL DEFAULT 'FREE' CHECK (role IN ('FREE', 'PRO', 'ADMIN')),
    email_verified BOOLEAN     NOT NULL DEFAULT FALSE,
    auth_method    TEXT        NOT NULL DEFAULT 'email',
    google_sub     TEXT,
    avatar_file    TEXT,
    avatar_version BIGINT,
    failed_logins  INT         NOT NULL DEFAULT 0,
    failed_at      TIMESTAMPTZ,
    locked_until   TIMESTAMPTZ,
    last_sign_in   TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX users_last_sign_in ON users (last_sign_in DESC NULLS LAST);

-- Six-digit emailed codes: 'otp' verifies a sign-up, 'reset' resets a password.
CREATE TABLE auth_codes (
    user_id        BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    purpose        TEXT   NOT NULL,
    hash           TEXT,
    expires_at     TIMESTAMPTZ,
    attempts       INT    NOT NULL DEFAULT 0,
    sent_at        TIMESTAMPTZ,
    window_started TIMESTAMPTZ,
    send_count     INT    NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, purpose)
);

CREATE TABLE quizzes (
    id             BIGSERIAL PRIMARY KEY,
    subject        TEXT NOT NULL,
    topic_id       TEXT NOT NULL UNIQUE,
    title          TEXT NOT NULL,
    description    TEXT,
    sort_order     INT  NOT NULL DEFAULT 0,
    difficulty     TEXT NOT NULL DEFAULT '',
    question_count INT  NOT NULL DEFAULT 0,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX quizzes_subject ON quizzes (subject, sort_order);

CREATE TABLE questions (
    id          BIGSERIAL PRIMARY KEY,
    quiz_id     BIGINT   NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
    position    INT      NOT NULL DEFAULT 0,
    question    TEXT     NOT NULL,
    options     JSONB    NOT NULL DEFAULT '[]',
    answer      SMALLINT NOT NULL,
    explanation TEXT     NOT NULL DEFAULT ''
);
CREATE INDEX questions_quiz ON questions (quiz_id);

CREATE TABLE papers (
    id             BIGSERIAL PRIMARY KEY,
    source_key     TEXT NOT NULL UNIQUE,
    subject        TEXT NOT NULL,
    year           INT  NOT NULL,
    title          TEXT NOT NULL,
    question_count INT  NOT NULL DEFAULT 0
);
CREATE INDEX papers_subject_year ON papers (subject, year DESC);

CREATE TABLE paper_questions (
    id              BIGSERIAL PRIMARY KEY,
    paper_id        BIGINT NOT NULL REFERENCES papers (id) ON DELETE CASCADE,
    position        INT    NOT NULL DEFAULT 0,
    number          INT,
    section         TEXT,
    instruction     TEXT,
    question        TEXT   NOT NULL,
    options         JSONB  NOT NULL DEFAULT '[]',
    answer          SMALLINT,
    explanation     TEXT,
    passage_id      INT,
    passage_section TEXT,
    passage_text    TEXT,
    image           TEXT
);
CREATE INDEX paper_questions_paper ON paper_questions (paper_id, position);

CREATE TABLE attempts (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    quiz_id         BIGINT,
    subject         TEXT   NOT NULL,
    topic_id        TEXT   NOT NULL DEFAULT '',
    title           TEXT   NOT NULL,
    mode            TEXT   NOT NULL DEFAULT 'topic',
    score           INT    NOT NULL DEFAULT 0,
    total_questions INT    NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX attempts_user_created ON attempts (user_id, created_at DESC, id DESC);

CREATE TABLE progress (
    user_id            BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    hearts             SMALLINT NOT NULL DEFAULT 5,
    hearts_refill_from TIMESTAMPTZ,
    xp                 INT      NOT NULL DEFAULT 0,
    streak             INT      NOT NULL DEFAULT 0,
    last_played        DATE,
    exam_system        TEXT     NOT NULL DEFAULT 'gabece',
    completed          JSONB    NOT NULL DEFAULT '{}',
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Questions served to a player: their locked first choice and 50:50 pair.
CREATE TABLE served (
    user_id     BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    kind        TEXT   NOT NULL,
    question_id BIGINT NOT NULL,
    choice      SMALLINT,
    hint        TEXT,
    served_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, kind, question_id)
);
CREATE INDEX served_user_time ON served (user_id, served_at DESC);

-- Bundled paper files already imported, by content hash.
CREATE TABLE seed_files (
    name TEXT PRIMARY KEY,
    hash TEXT NOT NULL
);
