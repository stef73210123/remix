-- =============================================================================
-- Reader polls (OpenNorthCastle): one row per device per poll.
--
-- voter_hash  sha256 of the random per-device cookie id (never the raw id)
-- ip_hash     salted sha256 of the client IP — used only to cap how many
--             devices one connection can vote from; the raw IP is never stored
-- vote        'support' | 'oppose'; a device may change its vote (upsert)
--
-- The API also runs this CREATE TABLE IF NOT EXISTS on first use, so the
-- feature works before the migration runner has been pointed at a database.
-- =============================================================================

CREATE TABLE IF NOT EXISTS reader_poll_vote (
  poll_key    text        NOT NULL,
  voter_hash  text        NOT NULL,
  ip_hash     text        NOT NULL,
  vote        text        NOT NULL CHECK (vote IN ('support', 'oppose')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_key, voter_hash)
);
CREATE INDEX IF NOT EXISTS reader_poll_vote_ip_idx ON reader_poll_vote (poll_key, ip_hash);
