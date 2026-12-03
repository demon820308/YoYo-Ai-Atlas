CREATE TABLE IF NOT EXISTS workflow_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO workflow_categories (id, name, sort_order, created_at) VALUES
  ('cat-txt2img', '文生图', 1, '2026-01-01T00:00:00.000Z'),
  ('cat-img2img', '图生图', 2, '2026-01-01T00:00:00.000Z'),
  ('cat-video', '视频生成', 3, '2026-01-01T00:00:00.000Z'),
  ('cat-other', '其他', 99, '2026-01-01T00:00:00.000Z');

UPDATE workflows SET category = '其他' WHERE category IN ('Flux', 'ControlNet');
