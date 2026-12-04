CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  repo_url TEXT NOT NULL,
  install_cmd TEXT NOT NULL,
  version TEXT NOT NULL,
  tags TEXT NOT NULL,
  readme_snippet TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_skills_created_at ON skills(created_at DESC);
