export const changePath = "/api/auth/subscription/change";
export type Selection = { planId: number; billingCycle: "monthly" | "yearly" };
export type ScheduledChange = Selection & { state: "SCHEDULED"; changeId: string; effectiveAt: number };
type Quote = Selection & {
  confirmation: string; planName: string; pricePence: number; duePence: number;
};
export type CardQuote = Quote & {
  state: "CARD_REQUIRED"; setupIntentId: string; setupClientSecret: string; expiresAt: number;
};
export type Change = CardQuote | (Quote & { state: "QUOTE"; kind: "RENEWAL"; effectiveAt: number })
  | ScheduledChange | { state: "APPLIED" | "SUBMIT" | "WAIT" | "REVIEW" | "FAILED" | "CANCELLED"; message?: string };

export async function readChange(res: Response): Promise<Change> {
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(typeof data?.message === "string" ? data.message : "Unable to verify this change. Refresh your plan.");
  if (!data || !["CARD_REQUIRED","QUOTE","SCHEDULED","APPLIED","SUBMIT","WAIT","REVIEW","FAILED","CANCELLED"].includes(data.state))
    throw new Error("Unexpected response. Refresh to check your plan.");
  if (data.state === "QUOTE" || data.state === "CARD_REQUIRED") {
    if (!data.confirmation || !Number.isSafeInteger(data.duePence) || data.duePence < 0 ||
        !Number.isSafeInteger(data.pricePence) || data.pricePence <= 0 ||
        !Number.isSafeInteger(data.planId) || !["monthly","yearly"].includes(data.billingCycle) ||
        (data.state === "QUOTE" && (data.kind !== "RENEWAL" || data.duePence !== 0)) ||
        (data.state === "CARD_REQUIRED" && (!data.setupIntentId || !data.setupClientSecret ||
         !Number.isFinite(data.expiresAt) || data.kind !== "NOW"))) {
      throw new Error("Unable to verify this quote. Please refresh.");
    }
  }
  if ((data.state === "QUOTE" || data.state === "SCHEDULED") && !Number.isFinite(data.effectiveAt))
    throw new Error("Missing renewal date. Please refresh.");
  return data;
}

export async function requestSalonChange(url: string, init: RequestInit,
  display: (change: Change, headers: Headers) => void): Promise<Response | null> {
  if (url !== changePath || typeof init.body !== "string") throw new Error("Invalid plan request.");
  const res = await fetch(changePath,{...init, method:"POST",cache:"no-store"});
  if (!res.ok) return res;
  const data = await res.clone().json();
  if (!data?.state) return res;
  const change = await readChange(res);
  const selection = JSON.parse(init.body);
  if ("confirmation" in change && (change.planId !== Number(selection.planId) ||
      change.billingCycle !== (selection.billingCycle ?? "monthly"))) throw new Error("Selection changed. Please refresh.");
  display(change,new Headers(init.headers));
  return null;
}

export async function submitChange(quote: Extract<Change,{confirmation:string}>, headers: Headers,
  verifiedSetupId?: string) {
  if (quote.state === "CARD_REQUIRED" && (verifiedSetupId !== quote.setupIntentId ||
      Date.now() >= quote.expiresAt*1000)) throw new Error("Card check or quote expired. Request a new quote.");
  const body = {
    planId:quote.planId, billingCycle:quote.billingCycle, confirmation:quote.confirmation,
    ...(quote.state === "CARD_REQUIRED" ? {setupIntentId:verifiedSetupId, useCardForRenewals:true} : {})
  };
  const h = new Headers(headers);
  h.set("Content-Type","application/json");
  const next = await readChange(await fetch(changePath,{method:"POST",headers:h,cache:"no-store",body:JSON.stringify(body)}));
  if ("confirmation" in next) throw new Error("Refresh your subscription to verify its status.");
  return next;
}

export const renewalDate = (time:number) => new Date(time*1000).toLocaleDateString("en-GB",{
  day:"numeric",month:"long",year:"numeric",timeZone:"UTC"
});
export const money = (pence:number) => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(pence/100);
