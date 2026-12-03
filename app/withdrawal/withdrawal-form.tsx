"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import { ModelWithdrawalFormLink } from "../content/model-withdrawal-form";
import { withdrawalLegalContent, withdrawalText, type WithdrawalLanguage } from "../content/withdrawal";
import { createWithdrawalClient, isWithdrawalEndpoint, type FieldErrors, type WithdrawalFields, type WithdrawalResult } from "./withdrawal-client";
import { TurnstileWidget, type TurnstileHandle, type TurnstileStatus } from "./turnstile-widget";
import styles from "./withdrawal.module.css";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const endpoint = process.env.NEXT_PUBLIC_WITHDRAWAL_ENDPOINT ?? "";
const configured = Boolean(siteKey.trim()) && isWithdrawalEndpoint(endpoint);
const emptyFields: WithdrawalFields = { full_name: "", email: "", contract: "" };

export function WithdrawalForm({ initialLanguage }: { initialLanguage: WithdrawalLanguage }) {
  const [language, setLanguage] = useState(initialLanguage);
  const [fields, setFields] = useState<WithdrawalFields>(emptyFields);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<TurnstileStatus>("loading");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<WithdrawalResult | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const widget = useRef<TurnstileHandle>(null);
  const busy = useRef(false);
  const resultBox = useRef<HTMLDivElement>(null);
  const tokenCallback = useCallback((value: string) => setToken(value), []);
  const statusCallback = useCallback((value: TurnstileStatus) => setStatus(value), []);
  const client = useRef<ReturnType<typeof createWithdrawalClient> | null>(null);
  const text = withdrawalText[language];
  const legal = withdrawalLegalContent[language];
  const success = result?.kind === "success" ? result : null;

  function errorText(code: string) {
    switch (code) {
      case "invalid_full_name": return text.invalidName;
      case "invalid_email": return text.invalidEmail;
      case "invalid_contract": return text.invalidContract;
      case "turnstile_missing": case "turnstile_failed": return text.checkAgain;
      case "check_fields": return text.checkFields;
      case "origin_not_allowed": return text.origin;
      case "invalid_body": return text.invalidBody;
      case "response_unconfirmed": return text.unconfirmed;
      default: return text.unavailable;
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setResult(null);
    setFieldErrors({});
    const singleUseToken = token;
    setToken("");
    // Prefer the device's regional language tag when it matches the selected page language.
    const requestLanguage = navigator.language.toLowerCase().startsWith(language) ? navigator.language : language;
    try {
      client.current ??= createWithdrawalClient({ endpoint, resetToken: () => { setToken(""); widget.current?.reset(); } });
      const response = await client.current.submit(fields, singleUseToken, requestLanguage);
      setResult(response);
      if (response.kind === "error") setFieldErrors(response.fields ?? {});
      if (response.kind === "success") setFields(emptyFields);
      requestAnimationFrame(() => resultBox.current?.focus());
    } finally { busy.current = false; setPending(false); }
  }

  function updateField(field: keyof WithdrawalFields, value: string) {
    setFields(previous => ({ ...previous, [field]: value }));
    setFieldErrors(previous => ({ ...previous, [field]: undefined }));
  }

  function startNew() {
    client.current?.newDeclaration();
    setFields(emptyFields);
    setFieldErrors({});
    setResult(null);
    setToken("");
    setStatus("loading");
  }

  return <article className={styles.page} lang={language}>
    <div className={styles.top}><span className="eyebrow">{text.eyebrow}</span>
      <div className={styles.languages} role="group" aria-label="Sprache / Language">
        <button type="button" lang="de" aria-pressed={language === "de"} disabled={pending} onClick={() => setLanguage("de")}>Deutsch</button>
        <button type="button" lang="en" aria-pressed={language === "en"} disabled={pending} onClick={() => setLanguage("en")}>English</button>
      </div>
    </div>
    <h1>{text.title}</h1><p>{legal.notice}</p>
    <ModelWithdrawalFormLink language={language} />

    {success ? <div ref={resultBox} tabIndex={-1} role="status" className={`${styles.card} ${styles.success}`}>
      <h2>{text.success}</h2>
      {success.duplicate && <p>{text.duplicate}</p>}
      <p>{text.received}<time dateTime={success.received_at}>{new Intl.DateTimeFormat(language === "de" ? "de-AT" : "en-GB", {
        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
      }).format(new Date(success.received_at))}</time></p>
      <p className={styles.hint}>{text.localTime}</p><p>{text.receipt}</p>
      <p className={styles.reference}>{text.reference}: {success.declaration_id}</p>
      <button type="button" className={styles.textButton} onClick={startNew}>{text.newDeclaration}</button>
    </div> : <section className={styles.card} aria-labelledby="withdrawal-form-title">
      <h2 id="withdrawal-form-title">{text.formTitle}</h2><p>{text.required}</p>
      {!configured && <div className={styles.errorBox} role="alert"><p>{text.unavailable}</p><a href="mailto:support@trignal.app">{text.emailAction}</a></div>}
      {result?.kind === "error" && <div className={styles.errorBox} ref={resultBox} tabIndex={-1} role="alert">
        <p>{errorText(result.code)}</p><a href="mailto:support@trignal.app">{text.emailAction}</a>
      </div>}
      <form onSubmit={submit} noValidate autoComplete="off" aria-busy={pending}>
        <fieldset className={styles.fields} disabled={pending} aria-label={text.formTitle}>
          {(["full_name", "email", "contract"] as const).map(field => <div key={field} className={styles.field}>
            <label htmlFor={`withdrawal-${field}`}>{field === "full_name" ? text.name : field === "email" ? text.email : text.contract} *</label>
            <input id={`withdrawal-${field}`} type={field === "email" ? "email" : "text"} required autoComplete="off"
              autoCapitalize={field === "email" ? "none" : "sentences"} spellCheck={false}
              value={fields[field]} onChange={event => updateField(field, event.target.value)}
              aria-invalid={Boolean(fieldErrors[field])}
              aria-describedby={[field === "contract" ? "withdrawal-contract-hint" : "", fieldErrors[field] ? `withdrawal-${field}-error` : ""].filter(Boolean).join(" ") || undefined} />
            {field === "contract" && <p className={styles.hint} id="withdrawal-contract-hint">{text.contractHint}</p>}
            {fieldErrors[field] && <p className={styles.errorText} id={`withdrawal-${field}-error`}>{errorText(fieldErrors[field])}</p>}
          </div>)}
        </fieldset>
        {configured && <div className={`${styles.security} ${fieldErrors.turnstile_token ? styles.securityError : ""}`}>
          <h3>{text.security}</h3>
          <TurnstileWidget ref={widget} siteKey={siteKey} language={language} onToken={tokenCallback} onStatus={statusCallback} />
          <div aria-live="polite">
            {status === "loading" && <p className={styles.hint}>{text.checking}</p>}
            {status === "verified" && <p className={styles.hint}>{text.verified}</p>}
            {status === "error" && <p className={styles.errorText}>{text.checkUnavailable}</p>}
            {(fieldErrors.turnstile_token || status === "expired") && <p className={styles.errorText}>{text.checkAgain}</p>}
          </div>
          {(status === "error" || status === "expired") && <button className={styles.textButton} type="button" disabled={pending} onClick={() => widget.current?.reset()}>{text.retryCheck}</button>}
        </div>}
        <p className={styles.declaration}>{text.declaration}</p>
        <button className={styles.submit} type="submit" disabled={pending || !configured || !token}>{pending ? text.sending : text.submit}</button>
        <p className={styles.privacy}>{text.privacy} <a href="/privacy">{text.privacyLink}</a></p>
      </form>
      <noscript><p>{text.noScript}</p><a href="mailto:support@trignal.app">{text.emailAction}</a></noscript>
    </section>}

    <div className={styles.alternative}><p>{text.alternative}: <a href="mailto:support@trignal.app">support@trignal.app</a></p></div>
  </article>;
}
