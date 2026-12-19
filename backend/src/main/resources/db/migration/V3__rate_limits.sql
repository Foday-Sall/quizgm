-- Bucket4j rate-limit buckets, shared by every app instance. Expired rows are removed on a schedule.
CREATE TABLE bucket (
    id         TEXT PRIMARY KEY,
    state      BYTEA,
    expires_at BIGINT
);
