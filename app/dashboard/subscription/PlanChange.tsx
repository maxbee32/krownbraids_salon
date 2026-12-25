"use client";

import { useEffect, useRef, useState } from "react";
import type { StripeCardElement, Stripe } from "@stripe/stripe-js";
import { changePath, money, readChange, renewalDate, submitChange, type Change, type ScheduledChange } from "../../lib/requestSalonChange";

const primary = "w-full rounded-xl bg-[#a77b4d] px-4 py-3 font-semibold text-white hover:bg-[#90683f] disabled:cursor-not-allowed disabled:opacity-60";
const back = "w-full rounded-xl px-4 py-3 font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-60";
const panel = "space-y-4 rounded-2xl border border-[#e9dfd4] bg-[#fffdfa] p-6 text-left text-sm text-[#382d25]";
const errorClass = "rounded-xl bg-red-50 px-4 py-3 text-red-800";

export function PlanChange({change,headers,close,update,stripePromise,onBusy}: {
  stripePromise:PromiseLike<Stripe|null>; onBusy:(value:boolean)=>void;
  change:Change; headers:Headers; close:()=>void; update:(value:Change)=>void
}) {
  const mount = useRef<HTMLDivElement>(null);
  const entry = useRef<{ stripe:Stripe; card:StripeCardElement } | null>(null);
  const active = useRef(false);
  const mounted = useRef(true);
  useEffect(()=>{mounted.current=true; return ()=>{mounted.current=false;};},[]);
  const [ready,setReady] = useState(false);
  const [consent,setConsent] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [uncertain,setUncertain] = useState(false);
  const [expired,setExpired] = useState(false);
  const isCard = change.state === "CARD_REQUIRED";
  const expires = isCard ? change.expiresAt : 0;

  useEffect(()=>{
    if (!expires) return;
    const timer = window.setTimeout(()=>setExpired(true),Math.max(0,expires*1000-Date.now()));
    let stopped=false;
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    async function init(){
      if (!key?.startsWith("pk_test_")) throw new Error("Missing sandbox configuration");
      const stripe = await stripePromise;
      if (stopped || !mount.current) return;
      if (!stripe) throw new Error("Stripe unavailable");
      const card = stripe.elements().create("card",{
        disableLink:true, style:{base:{fontSize:"16px",color:"#292524","::placeholder":{color:"#78716c"}}}
      });
      entry.current={stripe,card};
      card.on("change",event=>{
        if (stopped) return;
        setError(event.error?.message ?? "");
        setReady(event.complete && !event.error);
      });
      card.mount(mount.current);
    }
    void init().catch(()=>{if(!stopped) setError("Card entry is unavailable. Please refresh or try later.");});
    return ()=>{stopped=true; window.clearTimeout(timer); entry.current?.card.destroy(); entry.current=null;};
  },[expires,stripePromise]);

  async function submit(){
    if (active.current || !("confirmation" in change) || expired) return;
    active.current=true;
    onBusy(true);
    setBusy(true);
    setError("");
    let sent=false;
    try {
      let method:string|undefined;
      if (change.state === "CARD_REQUIRED") {
        const form=entry.current;
        if (!form || !ready || !consent) return;
        if (Date.now()>=change.expiresAt*1000) {setExpired(true);return;}
        const result=await form.stripe.confirmCardSetup(change.setupClientSecret,{
          payment_method:{card:form.card}
        });
        if (!mounted.current) return;
        if (result.error) { setError(result.error.message || "Unable to verify this card."); return; }
        if (result.setupIntent?.status !== "succeeded" || result.setupIntent.id !== change.setupIntentId) {
          setError("Card verification was not completed. Return to your plan and try again.");return;
        }
        if (Date.now()>=change.expiresAt*1000) {setExpired(true);return;}
        method=result.setupIntent.id;
      }
      sent=true;
      const result=await submitChange(change,headers,method);
      if (mounted.current) update(result);
    } catch {
      if (sent) setUncertain(true);
      else setError("Card verification could not finish. Please try again.");
    } finally {
      onBusy(false);
      setBusy(false);
      active.current=false;
    }
  }

  if (uncertain || !("confirmation" in change)) {
    const done=change.state==="APPLIED" || change.state==="SCHEDULED";
    const message=uncertain ? "We could not verify the result. Check your subscription before trying again."
      : change.state==="SCHEDULED" ? "Your current plan stays active until "+renewalDate(change.effectiveAt)+"."
      : change.state==="APPLIED" ? "Your new plan is active."
      : change.state==="FAILED" ? "Payment could not be completed. Check your plan before retrying."
      : change.state==="CANCELLED" ? "Your scheduled change was cancelled."
      : "We are checking this change. Please refresh your subscription before submitting another payment.";
    return <section className={panel} aria-live="polite">
      <h2 className="text-lg font-semibold">{done ? change.state==="SCHEDULED" ? "Downgrade scheduled" : "Plan updated" : "Subscription status"}</h2>
      <p>{message}</p>
      <button type="button" className={primary} onClick={()=>window.location.reload()}>View subscription</button>
    </section>;
  }
  return <section className={panel} aria-busy={busy}>
    <h2 className="text-lg font-semibold">{change.planName}</h2>
    <div className="flex justify-between gap-2"><span>New price</span><strong>{money(change.pricePence)}/{change.billingCycle==="monthly"?"month":"year"}</strong></div>
    <div className="flex justify-between gap-2"><span>Due today</span><strong>{money(change.duePence)}</strong></div>
    {change.state==="CARD_REQUIRED" ? <>
      <p className="text-stone-600">Enter your card to approve this change. Stripe handles your card details securely.</p>
      <div className="rounded-xl border border-stone-300 p-3" ref={mount}/>
      <label className="flex items-start gap-3">
        <input className="mt-1 accent-[#90683f]" type="checkbox" disabled={busy} checked={consent} onChange={e=>setConsent(e.target.checked)}/>
        <span>I authorise the amount due today and agree to use this card for future {change.billingCycle} renewals of {money(change.pricePence)} until I cancel or change my plan.</span>
      </label>
    </> : <p>Your current plan continues until {renewalDate(change.effectiveAt)}. Your new price takes effect at renewal.</p>}
    {(expired || error) && <p role="alert" className={errorClass}>{expired?"This quote has expired. Go back and select your plan again.":error}</p>}
    <button type="button" className={primary} disabled={busy || expired || (isCard && (!consent || !ready))} onClick={submit}>
      {busy?"Processing…":!isCard?"Confirm downgrade":change.duePence?"Pay "+money(change.duePence)+" and upgrade":"Confirm upgrade"}
    </button>
    <button type="button" className={back} disabled={busy} onClick={close}>Go back</button>
  </section>;
}

export function ScheduledPlan({planName}:{planName?:(id:number)=>string|undefined}) {
  const [pending,setPending]=useState<ScheduledChange|null>(null);
  const [step,setStep]=useState<"idle"|"confirm"|"busy"|"done"|"error">("idle");
  const lock=useRef(false);
  useEffect(()=>{
    const token=localStorage.getItem("adminToken");
    if(!token)return;
    const controller=new AbortController();
    async function load(){
      const res=await fetch(changePath,{headers:{Authorization:"Bearer "+token},cache:"no-store",signal:controller.signal});
      if(res.status===204)return;
      const value=await readChange(res);
      if(!controller.signal.aborted && value.state==="SCHEDULED")setPending(value);
    }
    void load().catch(()=>{if(!controller.signal.aborted)setStep("error");});
    return ()=>controller.abort();
  },[]);
  async function cancel(){
    const token=localStorage.getItem("adminToken");
    if(lock.current || !pending || !token)return;
    lock.current=true;
    setStep("busy");
    try{
      const res=await fetch(changePath+"?changeId="+encodeURIComponent(pending.changeId),{
        method:"DELETE",cache:"no-store",headers:{Authorization:"Bearer "+token}
      });
      if((await readChange(res)).state!=="CANCELLED")throw new Error();
      setPending(null);setStep("done");
    }catch{setStep("error");}finally{lock.current=false;}
  }
  if(step==="done")return <p className={panel} role="status">Downgrade cancelled. Your current plan will continue.</p>;
  if(step==="error")return <p role="status" className={errorClass}>We could not verify scheduled changes. <button type="button" className="underline" onClick={()=>window.location.reload()}>Refresh</button></p>;
  if(!pending)return null;
  const label=planName?.(pending.planId);
  return <section className={panel+" mb-6"}>
    <h2 className="font-semibold">Scheduled downgrade</h2>
    <p>{label || "Your new plan"} starts on {renewalDate(pending.effectiveAt)}. Cancel this change to choose a different plan.</p>
    {step==="idle"?<button type="button" className="font-semibold underline" onClick={()=>setStep("confirm")}>Cancel downgrade</button>:
      <><p>Keep your current plan and its renewal price?</p>
      <button type="button" className={primary} disabled={step==="busy"} onClick={cancel}>{step==="busy"?"Saving…":"Keep current plan"}</button>
      <button type="button" className={back} disabled={step==="busy"} onClick={()=>setStep("idle")}>Leave downgrade scheduled</button></>}
  </section>;
}
