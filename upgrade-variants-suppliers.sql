-- EXISTING database: run this ONCE, BEFORE deploying the new version.
-- If the first line says "duplicate column name: cost", the upgrade was already run – ignore it and run the rest.
ALTER TABLE products ADD COLUMN cost INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL,
  color TEXT NOT NULL DEFAULT '', version TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL DEFAULT '', cost INTEGER,
  qty INTEGER NOT NULL DEFAULT 0, img TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS variants_product ON variants(product_id);
CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL DEFAULT '', supplier_id INTEGER NOT NULL,
  date TEXT NOT NULL, items TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0, paid INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '', stocked INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS purchases_supplier ON purchases(supplier_id);
