// @ts-nocheck -- run with bun test
import { expect, test } from "bun:test";
import { brandTokens, productSchema, storeOpenAt, storeSchema } from "./storePlatformRules";
const hours=Array.from({length:7},()=>({open:true,from:"08:00",to:"18:00"}));
test("shops use their own timezone",()=>{
 expect(storeOpenAt(hours,"Europe/London",new Date("2026-11-13T09:00:00Z"))).toBe(true);
 expect(storeOpenAt(hours,"America/Sao_Paulo",new Date("2026-11-13T09:00:00Z"))).toBe(false);
});
test("invalid shop links are rejected",()=>{
 const base={name:"Meu Café",slug:"meu-cafe",whatsapp:"",address:"",description:"",color:"#7c4a2d"};
 expect(storeSchema.safeParse(base).success).toBe(true);
 expect(storeSchema.safeParse({...base,slug:"../outro"}).success).toBe(false);
});
test("product price must be positive",()=>{
 expect(productSchema.safeParse({name:"Café",description:"",image_url:"",price:0}).success).toBe(false);
 expect(productSchema.safeParse({name:"Café",description:"",image_url:"",price:6.5}).success).toBe(true);
});
test("light and dark brands receive contrasting text",()=>{
 expect(brandTokens("#ffffff")["--store-brand-foreground"]).toBe("0 0% 0%");
 expect(brandTokens("#000000")["--store-brand-foreground"]).toBe("0 0% 100%");
});
