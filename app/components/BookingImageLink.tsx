"use client";

import { type ReactNode, useEffect, useState } from "react";

export function BookingImageLink({ url, tokenKey, className, children }: {
  url: string;
  tokenKey: string;
  className: string;
  children: (url: string) => ReactNode;
}) {
  const [asset, setAsset] = useState<{ source: string; objectUrl: string }>();
  const privatePath = url.startsWith("/");
  const displayUrl = privatePath ? (asset?.source === url ? asset.objectUrl : undefined) : url;

  useEffect(() => {
    if (!privatePath) return;
    const token = localStorage.getItem(tokenKey);
    if (!token) return;
    const abort = new AbortController();
    let objectUrl: string | undefined;
    fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: abort.signal })
      .then(response => response.ok ? response.blob() : null)
      .then(blob => {
        if (!blob || abort.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setAsset({ source: url, objectUrl });
      })
      .catch(() => {});
    return () => {
      abort.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [privatePath, tokenKey, url]);

  return displayUrl
    ? <a href={displayUrl} target="_blank" rel="noopener noreferrer" className={className}>{children(displayUrl)}</a>
    : <div className={className} aria-label="Booking reference image unavailable" />;
}
