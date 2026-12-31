-- Track the storefront of a new order without changing existing orders or customer records.
ALTER TABLE orders ADD COLUMN source_domain TEXT;
ALTER TABLE orders ADD COLUMN marketing_opt_in INTEGER NOT NULL DEFAULT 0;
CREATE INDEX orders_source_domain ON orders(source_domain, created_at);
CREATE TABLE storefront_domains (
  host TEXT PRIMARY KEY NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  last_seen_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE order_analytics (
  order_id TEXT PRIMARY KEY NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  session_id TEXT
);
