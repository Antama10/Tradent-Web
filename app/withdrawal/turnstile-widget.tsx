"use client";

import Script from "next/script";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { WithdrawalLanguage } from "../content/withdrawal";
import styles from "./withdrawal.module.css";

type WidgetOptions = {
  sitekey: string; theme: "dark"; size: "compact"; language: WithdrawalLanguage;
  "response-field": false; retry: "never";
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
};
type TurnstileApi = {
  render: (container: HTMLElement, options: WidgetOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }
export type TurnstileHandle = { reset: () => void };
export type TurnstileStatus = "loading" | "ready" | "verified" | "expired" | "error";

export const TurnstileWidget = forwardRef<TurnstileHandle, {
  siteKey: string; language: WithdrawalLanguage;
  onToken: (token: string) => void;
  onStatus: (status: TurnstileStatus) => void;
}>(function TurnstileWidget({ siteKey, language, onToken, onStatus }, ref) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<{ id: string; api: TurnstileApi } | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  const reset = useCallback(() => {
    onToken("");
    const current = widget.current;
    if (!current) { onStatus("error"); return; }
    try { onStatus("ready"); current.api.reset(current.id); }
    catch { onStatus("error"); }
  }, [onToken, onStatus]);
  useImperativeHandle(ref, () => ({ reset }), [reset]);

  useEffect(() => {
    if (!scriptReady || !container.current) return;
    const api = window.turnstile;
    onToken("");
    if (!api) { onStatus("error"); return; }
    let active = true;
    let id: string | undefined;
    try {
      onStatus("ready");
      id = api.render(container.current, {
        sitekey: siteKey, theme: "dark", size: "compact", language,
        "response-field": false, retry: "never",
        callback: token => { if (active) { onToken(token); onStatus("verified"); } },
        "error-callback": () => { if (active) { onToken(""); onStatus("error"); } },
        "expired-callback": () => { if (active) { onToken(""); onStatus("expired"); } },
        "timeout-callback": () => { if (active) { onToken(""); onStatus("expired"); } },
      });
      widget.current = { id, api };
    } catch { onStatus("error"); }
    return () => {
      active = false;
      widget.current = null;
      onToken("");
      if (id !== undefined) { try { api.remove(id); } catch { /* No form data is logged. */ } }
    };
  }, [scriptReady, siteKey, language, onToken, onStatus]);

  return <>
    <Script id="withdrawal-turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      strategy="afterInteractive" onReady={() => setScriptReady(true)}
      onError={() => { onToken(""); onStatus("error"); }} />
    <div ref={container} className={styles.widget} />
  </>;
});
