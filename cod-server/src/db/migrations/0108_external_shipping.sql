-- Existing carriers keep a null template. External carriers can use an empty template for tracking numbers without links.
ALTER TABLE delivery_companies ADD COLUMN external_tracking_template TEXT;
ALTER TABLE delivery_companies ADD COLUMN external_priority INTEGER NOT NULL DEFAULT 0;
ALTER TABLE delivery_companies ADD COLUMN external_default INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX delivery_companies_one_external_default ON delivery_companies(external_default) WHERE external_default = 1;
