-- Menu ids are catalog slugs (e.g. 'gyu-tataki'), not UUIDs.
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_id_menus_id_fk;
ALTER TABLE order_items ALTER COLUMN menu_id TYPE varchar(80) USING menu_id::text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method varchar(80);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_type varchar(40);
