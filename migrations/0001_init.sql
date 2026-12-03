-- Initial D1 schema for ComfyUI Share
CREATE TABLE IF NOT EXISTS workflows (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  principle TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  category TEXT NOT NULL,
  tags TEXT NOT NULL,
  workflow_json TEXT NOT NULL,
  node_count INTEGER NOT NULL,
  required_nodes TEXT NOT NULL,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nodes (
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

CREATE TABLE IF NOT EXISTS news_items (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  summary TEXT NOT NULL,
  author TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  published_at TEXT NOT NULL,
  fetched_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tutorials (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  slogan TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  highlights TEXT NOT NULL,
  toc TEXT NOT NULL DEFAULT '[]',
  body_html TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id TEXT PRIMARY KEY,
  inserted_or_updated INTEGER NOT NULL DEFAULT 0,
  sources_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workflows_created_at ON workflows(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_nodes_created_at ON nodes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_published_at ON news_items(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_tutorials_created_at ON tutorials(created_at DESC);
