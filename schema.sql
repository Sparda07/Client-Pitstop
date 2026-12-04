-- FRESH install only. (Existing database? Use upgrade-variants-suppliers.sql instead.)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, category TEXT NOT NULL DEFAULT '', price TEXT NOT NULL DEFAULT '',
  qty INTEGER NOT NULL DEFAULT 0, img TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
  cost INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL,
  color TEXT NOT NULL DEFAULT '', version TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL DEFAULT '',   -- empty = same price as the product
  cost INTEGER,                     -- NULL = same cost as the product
  qty INTEGER NOT NULL DEFAULT 0, img TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS variants_product ON variants(product_id);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, phone TEXT NOT NULL,
  area TEXT NOT NULL, district TEXT NOT NULL, address TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
  items TEXT NOT NULL,              -- JSON: [{id,variantId,name,variant,price,cost,qty}]
  delivery INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0,
  pay TEXT NOT NULL, trx TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL DEFAULT '', supplier_id INTEGER NOT NULL,
  date TEXT NOT NULL,               -- YYYY-MM-DD
  items TEXT NOT NULL,              -- JSON: [{productId,variantId,name,variant,qty,cost}]
  total INTEGER NOT NULL DEFAULT 0, paid INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '', stocked INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS purchases_supplier ON purchases(supplier_id);
