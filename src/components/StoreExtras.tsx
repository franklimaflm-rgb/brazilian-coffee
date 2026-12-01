import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Store } from "@/lib/platform";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const statuses: Record<string,string> = { pending:"Pendente",confirmed:"Confirmado",preparing:"Preparando",out_for_delivery:"Saiu para entrega",delivered:"Entregue",cancelled:"Cancelado" };
type Tracking = { order_number:string; status:string; total_amount:number; items:unknown };
export const StoreExtras = ({ store }: { store:Store }) => {
  const [email,setEmail] = useState(""); const [number,setNumber] = useState("");
  const [order,setOrder] = useState<Tracking | null>(null); const [busy,setBusy] = useState(false);
  const [code,setCode] = useState(""); const [stats,setStats] = useState({ referrals_count:0,rewards_available:0 });
  const validEmail = () => z.string().trim().email().max(255).safeParse(email);
  const track = async (e:React.FormEvent) => {
    e.preventDefault(); const v=validEmail();
    if (!v.success || !number.trim() || number.length>50) return toast.error("Informe o número do pedido e um e-mail válido.");
    setBusy(true); setOrder(null);
    const {data,error}=await supabase.rpc("track_store_order",{_store_id:store.id,_number:number.trim(),_email:v.data});
    setBusy(false);
    if(error || !data?.length) return toast.error("Pedido não encontrado com este número e e-mail.");
    setOrder(data[0] as Tracking);
  };
  const generate = async (e:React.FormEvent) => {
    e.preventDefault(); const v=validEmail(); if(!v.success) return toast.error("E-mail inválido.");
    setBusy(true);
    const {data,error}=await supabase.rpc("store_referral_code",{_store_id:store.id,_email:v.data});
    if(error || !data) { setBusy(false); return toast.error("Não foi possível gerar o código."); }
    setCode(data);
    const {data:s}=await supabase.rpc("store_referral_stats",{_store_id:store.id,_code:data});
    if(s?.[0]) setStats({referrals_count:s[0].referrals_count,rewards_available:Number(s[0].rewards_available)});
    setBusy(false);
  };
  return <section className="max-w-4xl mx-auto px-4 pb-12">
    <Tabs defaultValue="track"><TabsList><TabsTrigger value="track">Acompanhar pedido</TabsTrigger><TabsTrigger value="ref">Indique e ganhe</TabsTrigger></TabsList>
      <TabsContent value="track" className="max-w-xl space-y-3 pt-3">
        <form onSubmit={track} className="space-y-3">
          <div><Label htmlFor="track-number">Número do pedido</Label><Input id="track-number" value={number} onChange={e=>setNumber(e.target.value)} maxLength={50}/></div>
          <div><Label htmlFor="track-email">E-mail usado no pedido</Label><Input id="track-email" type="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={255}/></div>
          <Button type="submit" disabled={busy}>{busy?"Buscando...":"Consultar pedido"}</Button>
        </form>
        {order && <div role="status" className="border-t border-border pt-3"><p className="font-semibold">{statuses[order.status] ?? order.status}</p><p className="text-sm">#{order.order_number} · £{Number(order.total_amount).toFixed(2)}</p></div>}
      </TabsContent>
      <TabsContent value="ref" className="max-w-xl space-y-3 pt-3">
        <p className="text-sm text-muted-foreground">Seu amigo ganha 10% no primeiro pedido. Você recebe £3 de crédito para o próximo pedido nesta loja.</p>
        <form onSubmit={generate} className="space-y-3"><Label htmlFor="share-email">Seu e-mail</Label><Input id="share-email" type="email" maxLength={255} value={email} onChange={e=>setEmail(e.target.value)}/><Button type="submit" disabled={busy}>Gerar meu código</Button></form>
        {code && <div className="space-y-2"><p className="font-bold">{code}</p><p className="text-sm">{stats.referrals_count} indicações · £{stats.rewards_available.toFixed(2)} de crédito</p><Button variant="outline" onClick={async()=>{try {await navigator.clipboard.writeText(`${window.location.origin}/loja/${store.slug}?ref=${encodeURIComponent(code)}`);toast.success("Link copiado");}catch{toast.error("Não foi possível copiar.");}}}>Copiar link de indicação</Button></div>}
      </TabsContent>
    </Tabs>
  </section>;
};
