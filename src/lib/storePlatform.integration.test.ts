// @ts-nocheck -- run with bun test; requires two temporary store fixtures and a non-admin owner's token.
import { expect, test } from "bun:test";
import { createClient } from "@supabase/supabase-js";

const { STORE_TEST_URL:url, STORE_TEST_KEY:key, STORE_TEST_TOKEN:token, STORE_TEST_FOREIGN:foreign, STORE_TEST_OWN:own } = process.env;
const configured = !!(url && key && token && foreign && own);
const check = configured ? test : test.skip;
const client = configured ? createClient(url,key,{auth:{persistSession:false},global:{headers:{Authorization:`Bearer ${token}`}}}) : null;

check("a cafe owner cannot read or update another cafe's orders", async () => {
  if (!client) throw new Error("Missing test session");
  const read = await client.from("orders").select("id").eq("store_id",foreign);
  expect(read.error).toBeNull(); expect(read.data).toEqual([]);
  const update = await client.from("orders").update({status:"cancelled"}).eq("store_id",foreign).select("id");
  expect(update.error).toBeNull(); expect(update.data).toEqual([]);
});
check("a cafe owner cannot read another cafe's customer records", async () => {
  if (!client) throw new Error("Missing test session");
  const r=await client.from("customers").select("id").eq("store_id",foreign);
  expect(r.error).toBeNull(); expect(r.data).toEqual([]);
});
check("a product from another cafe is refused at checkout", async () => {
  if (!client) throw new Error("Missing test session");
  const products=await client.from("coffee_products").select("id").eq("store_id",foreign);
  const p=products.data?.[0]; if(!p) throw new Error("Foreign store fixture needs an available product");
  const result=await client.rpc("create_store_order",{_store_id:own,_customer:{name:"Isolation test",email:"isolation@example.com"},_address:{street:"Test",city:"Test",postal_code:"LE16"},_items:[{coffee_product_id:p.id,quantity:1}],_instructions:"",_referral_code:""});
  expect(result.error?.message).toContain("Coffee product not available"); expect(result.data).toBeNull();
});
