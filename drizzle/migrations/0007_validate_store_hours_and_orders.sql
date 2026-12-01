CREATE OR REPLACE FUNCTION public.validate_store() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE d jsonb;
BEGIN
 IF NEW.slug !~ '^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$' OR length(trim(NEW.name)) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION 'Invalid store name or link'; END IF;
 IF length(coalesce(NEW.description,''))>500 OR length(coalesce(NEW.whatsapp,''))>30 OR length(coalesce(NEW.address,''))>200 THEN RAISE EXCEPTION 'Store data too long'; END IF;
 IF NEW.primary_color !~ '^#[0-9a-fA-F]{6}$' OR NEW.delivery_fee<0 OR NEW.delivery_fee>100 OR NEW.min_order_amount<0 OR NEW.min_order_amount>1000 THEN RAISE EXCEPTION 'Invalid store values'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=NEW.timezone) THEN RAISE EXCEPTION 'Invalid timezone'; END IF;
 IF jsonb_typeof(NEW.opening_hours)<>'array' OR jsonb_array_length(NEW.opening_hours)<>7 THEN RAISE EXCEPTION 'Invalid opening hours'; END IF;
 FOR d IN SELECT * FROM jsonb_array_elements(NEW.opening_hours) LOOP
  IF jsonb_typeof(d->'open') IS DISTINCT FROM 'boolean' OR coalesce(d->>'from','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR coalesce(d->>'to','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Invalid opening hours'; END IF;
  IF (d->>'open')::boolean AND (d->>'from')::time >= (d->>'to')::time THEN RAISE EXCEPTION 'Closing time must follow opening time'; END IF;
 END LOOP;
 IF TG_OP='UPDATE' THEN
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN RAISE EXCEPTION 'Store owner cannot be reassigned'; END IF;
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(),'admin') AND (NEW.active IS DISTINCT FROM OLD.active OR NEW.slug<>OLD.slug) THEN RAISE EXCEPTION 'Not allowed to change this field'; END IF;
 END IF;
 NEW.updated_at:=now(); RETURN NEW;
END $$;
DO $$ DECLARE d text; BEGIN
 d:=pg_get_functiondef('public.create_store_guest_order(uuid,jsonb,jsonb,jsonb,jsonb)'::regprocedure);
 d:=replace(d,'_email := TRIM(_customer_data->>''email'')','_email := LOWER(TRIM(_customer_data->>''email''))');
 d:=replace(d,'IF _email IS NULL OR _email !~*','IF _email IS NULL OR length(_email)>255 OR _email !~*');
 d:=replace(d,'IF _items IS NULL OR jsonb_array_length(_items) = 0','IF _items IS NULL OR jsonb_typeof(_items) <> ''array'' OR jsonb_array_length(_items) = 0');
 d:=replace(d,'_order_number := TRIM(_order_data->>''order_number'');','IF length(COALESCE(_order_data->>''delivery_instructions'','''')) > 500 THEN RAISE EXCEPTION ''Instructions too long''; END IF; _order_number := TRIM(_order_data->>''order_number'');');
 EXECUTE d;
END $$;
CREATE OR REPLACE FUNCTION public.validate_order_item_store() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM orders o JOIN coffee_products p ON p.store_id=o.store_id WHERE o.id=NEW.order_id AND p.id=NEW.coffee_product_id AND NEW.quantity BETWEEN 1 AND 100 AND NEW.unit_price=p.price AND NEW.total_price=NEW.quantity*NEW.unit_price) THEN RAISE EXCEPTION 'Invalid product, store or price'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER check_order_item_store BEFORE INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.validate_order_item_store();
CREATE OR REPLACE FUNCTION public.create_store(_name text,_slug text,_whatsapp text,_address text,_color text,_description text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF (SELECT count(*) FROM stores WHERE owner_id=auth.uid())>=3 THEN RAISE EXCEPTION 'Store limit reached'; END IF;
 IF EXISTS(SELECT 1 FROM stores WHERE slug=lower(trim(_slug))) THEN RAISE EXCEPTION 'SLUG_TAKEN'; END IF;
 INSERT INTO stores(name,slug,whatsapp,address,primary_color,description,owner_id) VALUES(trim(_name),lower(trim(_slug)),nullif(trim(_whatsapp),''),nullif(trim(_address),''),coalesce(nullif(_color,''),'#7c4a2d'),nullif(trim(_description),''),auth.uid()) RETURNING id INTO _id;
 RETURN _id;
END $$;