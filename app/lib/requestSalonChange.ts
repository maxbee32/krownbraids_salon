// Pass the same URL and options as the existing browser fetch call.
// A null result means the paid-change flow handled the response.
export async function requestSalonChange(url: string, init: RequestInit): Promise<Response | null> {
  if (typeof init.body !== "string" || url !== "/api/auth/subscription/change")
    throw new Error("Expected a JSON request to the subscription change route");
  const selection = JSON.parse(init.body);
  const send = (body: string) => fetch(url, {...init, method:"POST", cache:"no-store", body});
  let res = await send(init.body);
  if (!res.ok) return res;
  let data = await res.clone().json();
  if (!data.state) return res; // keep trial/first-time embedded checkout intact
  const money = (pence: number) => new Intl.NumberFormat("en-GB",
    {style:"currency", currency:"GBP"}).format(pence/100);
  const date = (epoch: number) => new Date(epoch*1000).toLocaleDateString("en-GB", {timeZone:"UTC"});
  if (data.state === "QUOTE") {
    const when = data.kind === "RENEWAL" ? "At renewal on " + date(data.effectiveAt) : "On payment approval";
    const text = [data.planName, "Recurring price " + money(data.pricePence),
      "Estimated due now " + money(data.duePence), when, "Confirm this change?"].join("\n");
    if (!window.confirm(text)) return null;
    res = await send(JSON.stringify({...selection,confirmation:data.confirmation}));
    if (!res.ok) return res;
    data = await res.clone().json();
  }
  if (data.requiresPayment && data.checkoutUrl) {
    const target = new URL(data.checkoutUrl);
    if (target.origin !== "https://invoice.stripe.com") throw new Error("Unexpected invoice URL");
    window.location.assign(target.href);
    return null;
  }
  const suffix = data.state === "SCHEDULED" ? " " + date(data.effectiveAt) : "";
  window.alert((data.message || "Refresh to check your plan.") + suffix);
  if (data.state === "APPLIED") window.location.reload();
  return null;
}
