CREATE TABLE IF NOT EXISTS cfs_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  profile_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'declined', 'scheduled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cfs_status ON cfs_submissions (status, created_at);
