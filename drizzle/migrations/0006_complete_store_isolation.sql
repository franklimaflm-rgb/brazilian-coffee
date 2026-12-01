CREATE TABLE public.store_members (
 store_id uuid NOT NULL REFERENCES public.stores(id), user_id uuid NOT NULL, role text NOT NULL DEFAULT 'owner' CHECK (role = 'owner'), PRIMARY KEY(store_id,user_id)
);
GRANT SELECT ON public.store_members TO authenticated;
GRANT ALL ON public.store_members TO service_role;
ALTER TABLE public.store_members ENABLE ROW LEVEL SECURITY;
INSERT INTO public.store_members(store_id,user_id) SELECT id,owner_id FROM public.stores WHERE owner_id IS NOT NULL;
CREATE POLICY "Members read their membership" ON public.store_members FOR SELECT TO authenticated USING(user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE OR REPLACE FUNCTION public.sync_store_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
 IF NEW.owner_id IS NOT NULL THEN INSERT INTO store_members(store_id,user_id) VALUES(NEW.id,NEW.owner_id) ON CONFLICT DO NOTHING; END IF;
 RETURN NEW; END $$;
CREATE TRIGGER store_owner_membership AFTER INSERT ON public.stores FOR EACH ROW EXECUTE FUNCTION public.sync_store_owner();
CREATE OR REPLACE FUNCTION public.is_store_owner(_store_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS(SELECT 1 FROM store_members WHERE store_id=_store_id AND user_id=auth.uid() AND role='owner')
$$;
ALTER TABLE public.referral_codes ADD COLUMN store_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001' REFERENCES public.stores(id);
ALTER TABLE public.referrals ADD COLUMN store_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001' REFERENCES public.stores(id);
CREATE INDEX referrals_store_idx ON public.referrals(store_id);
CREATE POLICY "Store owners read referrals" ON public.referrals FOR SELECT TO authenticated USING(public.is_store_owner(store_id));
CREATE POLICY "Store owners read referral codes" ON public.referral_codes FOR SELECT TO authenticated USING(public.is_store_owner(store_id));
CREATE OR REPLACE FUNCTION public.store_referral_code(_store_id uuid,_email text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _e text:=lower(trim(_email)); _c text;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM stores WHERE id=_store_id AND active) THEN RAISE EXCEPTION 'Store not found'; END IF;
 IF _e IS NULL OR length(_e)>255 OR _e !~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
 PERFORM id FROM stores WHERE id=_store_id FOR UPDATE;
 SELECT code INTO _c FROM referral_codes WHERE owner_email=_e AND store_id=_store_id LIMIT 1;
 IF _c IS NOT NULL THEN RETURN _c; END IF;
 LOOP _c:='CAFE'||upper(substr(md5(random()::text||_e),1,8)); EXIT WHEN NOT EXISTS(SELECT 1 FROM referral_codes WHERE code=_c); END LOOP;
 INSERT INTO referral_codes(code,owner_email,store_id) VALUES(_c,_e,_store_id); RETURN _c;
END $$;
CREATE OR REPLACE FUNCTION public.store_referral_stats(_store_id uuid,_code text) RETURNS TABLE(referrals_count integer,rewards_available numeric) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT count(*)::int,coalesce(sum(reward_amount) FILTER(WHERE reward_used_order_id IS NULL),0) FROM referrals WHERE store_id=_store_id AND code=upper(trim(_code))
$$;
CREATE OR REPLACE FUNCTION public.get_or_create_referral_code(_email text) RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT public.store_referral_code('00000000-0000-0000-0000-000000000001',_email) $$;
CREATE OR REPLACE FUNCTION public.check_referral_code(_code text,_email text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM referral_codes WHERE store_id='00000000-0000-0000-0000-000000000001' AND code=upper(trim(_code)) AND owner_email<>lower(trim(coalesce(_email,'')))) $$;
CREATE OR REPLACE FUNCTION public.get_referral_stats(_code text) RETURNS TABLE(referrals_count integer,rewards_available numeric) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT * FROM store_referral_stats('00000000-0000-0000-0000-000000000001',_code) $$;
DO $patch$
DECLARE d text; scoped text;
BEGIN
 d:=pg_get_functiondef('public.create_guest_order(jsonb,jsonb,jsonb,jsonb)'::regprocedure);
 -- Keep legacy checkout strictly within the original store.
 d:=replace(d,'WHERE LOWER(TRIM(email)) = LOWER(_email)','WHERE store_id = ''00000000-0000-0000-0000-000000000001'' AND LOWER(TRIM(email)) = LOWER(_email)');
 d:=replace(d,'WHERE id = _coffee_product_id AND available = true','WHERE store_id = ''00000000-0000-0000-0000-000000000001'' AND id = _coffee_product_id AND available = true');
 d:=replace(d,'FROM referral_codes WHERE code = _ref_code','FROM referral_codes WHERE store_id = ''00000000-0000-0000-0000-000000000001'' AND code = _ref_code');
 d:=replace(d,'FROM referrals WHERE referred_email','FROM referrals WHERE store_id = ''00000000-0000-0000-0000-000000000001'' AND referred_email');
 d:=replace(d,'WHERE referrer_email = LOWER(_email)','WHERE store_id = ''00000000-0000-0000-0000-000000000001'' AND referrer_email = LOWER(_email)');
 EXECUTE d;
 scoped:=replace(d,'public.create_guest_order(_customer_data jsonb, _address_data jsonb, _order_data jsonb, _items jsonb)','public.create_store_guest_order(_store_id uuid, _customer_data jsonb, _address_data jsonb, _order_data jsonb, _items jsonb)');
 scoped:=replace(scoped,'''00000000-0000-0000-0000-000000000001''','_store_id');
 scoped:=replace(scoped,'_settings public.store_settings%ROWTYPE','_settings public.stores%ROWTYPE');
 scoped:=replace(scoped,'SELECT * INTO _settings FROM public.store_settings WHERE id = true;','SELECT * INTO _settings FROM public.stores WHERE id = _store_id AND active = true FOR UPDATE; IF _settings.id IS NULL THEN RAISE EXCEPTION ''Store not found''; END IF;');
 scoped:=replace(scoped,'public.is_store_open(now())','public.store_is_open(_store_id, now())');
 scoped:=replace(scoped,'_settings.delivery_base_fee','_settings.delivery_fee');
 scoped:=replace(scoped,'_settings.delivery_fee_per_km','0');
 scoped:=replace(scoped,'(name, email, phone, user_id) VALUES (_name, _email, _phone, NULL)','(name, email, phone, user_id, store_id) VALUES (_name, _email, _phone, NULL, _store_id)');
 scoped:=replace(scoped,'delivery_instructions, status)','delivery_instructions, status, store_id)');
 scoped:=replace(scoped,'''pending'')','''pending'', _store_id)');
 scoped:=replace(scoped,'discount_amount, reward_amount)','discount_amount, reward_amount, store_id)');
 scoped:=replace(scoped,'_referral_discount, 3)','_referral_discount, 3, _store_id)');
 IF scoped=d OR position('create_store_guest_order' IN scoped)=0 THEN RAISE EXCEPTION 'Scope function generation failed'; END IF;
 EXECUTE scoped;
END $patch$;
CREATE OR REPLACE FUNCTION public.create_store_order(_store_id uuid,_customer jsonb,_address jsonb,_items jsonb,_instructions text,_referral_code text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _fee numeric; _id uuid; _n text;
BEGIN
 SELECT delivery_fee INTO _fee FROM stores WHERE id=_store_id AND active;
 IF _fee IS NULL THEN RAISE EXCEPTION 'Store not found'; END IF;
 _n:='P'||upper(replace(gen_random_uuid()::text,'-',''));
 _id:=create_store_guest_order(_store_id,_customer,_address,jsonb_build_object('order_number',_n,'delivery_fee',_fee,'delivery_instructions',_instructions,'referral_code',_referral_code),_items);
 RETURN _n;
END $$;
CREATE OR REPLACE FUNCTION public.create_store_order(_store_id uuid,_customer jsonb,_address jsonb,_items jsonb,_instructions text) RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT create_store_order(_store_id,_customer,_address,_items,_instructions,'') $$;
CREATE OR REPLACE FUNCTION public.track_store_order(_store_id uuid,_number text,_email text) RETURNS TABLE(order_number text,status public.order_status,total_amount numeric,created_at timestamptz,items jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT o.order_number,o.status,o.total_amount,o.created_at,(SELECT jsonb_agg(jsonb_build_object('name',p.name,'quantity',i.quantity,'total_price',i.total_price)) FROM order_items i JOIN coffee_products p ON p.id=i.coffee_product_id WHERE i.order_id=o.id)
 FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.store_id=_store_id AND o.order_number=_number AND lower(trim(c.email))=lower(trim(_email))
$$;
DO $$ DECLARE d text; BEGIN
 d:=pg_get_functiondef('public.get_order_by_number(text,text)'::regprocedure);
 d:=replace(d,'WHERE o.order_number = _order_number','WHERE o.store_id = ''00000000-0000-0000-0000-000000000001'' AND o.order_number = _order_number'); EXECUTE d;
END $$;
CREATE OR REPLACE FUNCTION public.validate_store_data() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW.store_id IS DISTINCT FROM OLD.store_id THEN RAISE EXCEPTION 'Cannot move data between stores'; END IF;
 IF TG_TABLE_NAME='coffee_products' THEN
   IF length(trim(NEW.name)) NOT BETWEEN 1 AND 100 OR NEW.price<=0 OR NEW.price>1000 OR length(coalesce(NEW.description,''))>500 THEN RAISE EXCEPTION 'Invalid product'; END IF;
 ELSIF TG_TABLE_NAME='orders' THEN
   IF NOT EXISTS(SELECT 1 FROM customers WHERE id=NEW.customer_id AND store_id=NEW.store_id) THEN RAISE EXCEPTION 'Customer belongs to another store'; END IF;
   IF NEW.address_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM addresses WHERE id=NEW.address_id AND customer_id=NEW.customer_id) THEN RAISE EXCEPTION 'Address belongs to another customer'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_product_store BEFORE INSERT OR UPDATE ON coffee_products FOR EACH ROW EXECUTE FUNCTION validate_store_data();
CREATE TRIGGER validate_order_store BEFORE INSERT OR UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION validate_store_data();
CREATE TRIGGER immutable_customer_store BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION validate_store_data();
ALTER POLICY "Anyone can view available coffee products" ON coffee_products USING(available AND EXISTS(SELECT 1 FROM stores WHERE id=coffee_products.store_id AND active));
ALTER POLICY "Anyone can send a contact message" ON contact_submissions WITH CHECK(length(trim(name)) BETWEEN 1 AND 100 AND length(email)<=255 AND email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$' AND length(trim(message)) BETWEEN 1 AND 2000 AND (cafe_name IS NULL OR length(cafe_name)<=100) AND (phone IS NULL OR length(phone)<=30));