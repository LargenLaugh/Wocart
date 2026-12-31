-- Append market settings and destinations without rewriting existing orders or rates.
ALTER TABLE stores ADD COLUMN country TEXT NOT NULL DEFAULT 'DZ';
--> statement-breakpoint
ALTER TABLE stores ADD COLUMN timezone TEXT NOT NULL DEFAULT 'Africa/Algiers';
--> statement-breakpoint
ALTER TABLE stores ADD COLUMN intl_checkout_json TEXT;
--> statement-breakpoint
ALTER TABLE shipping_profiles ADD COLUMN flat_home_price REAL;
--> statement-breakpoint
ALTER TABLE shipping_profiles ADD COLUMN flat_home_enabled INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
ALTER TABLE shipping_profiles ADD COLUMN flat_pickup_price REAL;
--> statement-breakpoint
ALTER TABLE shipping_profiles ADD COLUMN flat_pickup_enabled INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN country_code TEXT;
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN postal_code TEXT;
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN region TEXT;
--> statement-breakpoint
ALTER TABLE customers ADD COLUMN country_code TEXT;
--> statement-breakpoint
ALTER TABLE customers ADD COLUMN postal_code TEXT;
--> statement-breakpoint
ALTER TABLE customers ADD COLUMN city TEXT;
--> statement-breakpoint
ALTER TABLE customers ADD COLUMN region TEXT;
