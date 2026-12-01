export type WithdrawalFields = { full_name: string; email: string; contract: string };
export type FieldErrors = Partial<Record<keyof WithdrawalFields | "turnstile_token", string>>;
export type WithdrawalResult =
  | { kind: "success"; declaration_id: string; received_at: string; duplicate: boolean }
  | { kind: "error"; code: string; fields?: FieldErrors }
  | { kind: "busy" };

export function validateFields(fields: WithdrawalFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!fields.full_name.trim()) errors.full_name = "invalid_full_name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = "invalid_email";
  if (!fields.contract.trim()) errors.contract = "invalid_contract";
  return errors;
}

export function isWithdrawalEndpoint(value: string | undefined): value is string {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash &&
      url.pathname.endsWith("/functions/v1/withdrawal-web-min");
  } catch { return false; }
}

function errorCode(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const value = body as { code?: unknown; error?: unknown };
  if (typeof value.code === "string") return value.code;
  if (typeof value.error === "string") return value.error;
  if (value.error && typeof value.error === "object" && "code" in value.error && typeof value.error.code === "string") return value.error.code;
  return "";
}

export function mapWithdrawalError(status: number, body: unknown): WithdrawalResult {
  const code = errorCode(body);
  if (status === 429 || status === 503) return { kind: "error", code: "temporarily_unavailable" };
  if (status === 400) {
    const fields: Record<string, keyof FieldErrors> = { invalid_full_name: "full_name", invalid_email: "email", invalid_contract: "contract", turnstile_missing: "turnstile_token" };
    const field = fields[code];
    if (field) return { kind: "error", code, fields: { [field]: code } };
    return { kind: "error", code: "invalid_body" };
  }
  if (status === 403 && code === "turnstile_failed") return { kind: "error", code, fields: { turnstile_token: code } };
  if (status === 403 && code === "origin_not_allowed") return { kind: "error", code };
  return { kind: "error", code: "temporarily_unavailable" };
}

/** Memory only. An unchanged declaration keeps its ID and language, including after a lost response. */
export function createWithdrawalClient(options: {
  endpoint: string;
  fetcher?: typeof fetch;
  uuid?: () => string;
  timeoutMs?: number;
  resetToken: () => void;
}) {
  let pending = false;
  let declaration: { signature: string; id: string; language: string } | undefined;
  return {
    newDeclaration() { if (!pending) declaration = undefined; },
    async submit(fields: WithdrawalFields, token: string, language: string): Promise<WithdrawalResult> {
      if (pending) return { kind: "busy" };
      pending = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const errors = validateFields(fields);
        if (!token) errors.turnstile_token = "turnstile_missing";
        if (Object.keys(errors).length) return { kind: "error", code: "check_fields", fields: errors };
        if (!isWithdrawalEndpoint(options.endpoint)) return { kind: "error", code: "temporarily_unavailable" };
        const values = { full_name: fields.full_name.trim(), email: fields.email.trim(), contract: fields.contract.trim() };
        const signature = JSON.stringify(values);
        if (!declaration || declaration.signature !== signature) {
          declaration = { signature, id: (options.uuid ?? (() => crypto.randomUUID()))(), language };
        }
        const id = declaration.id;
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 20_000);
        const response = await (options.fetcher ?? fetch)(options.endpoint, {
          method: "POST", mode: "cors", credentials: "omit", cache: "no-store", redirect: "error", referrerPolicy: "no-referrer",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ declaration_id: id, ...values, language: declaration.language, turnstile_token: token }),
          signal: controller.signal,
        });
        const body: unknown = await response.json().catch(() => null);
        if (response.status !== 200) return mapWithdrawalError(response.status, body);
        if (!body || typeof body !== "object") return { kind: "error", code: "response_unconfirmed" };
        const value = body as Record<string, unknown>;
        if (value.ok !== true || value.declaration_id !== id || typeof value.duplicate !== "boolean" ||
            typeof value.received_at !== "string" || !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value.received_at) ||
            !Number.isFinite(Date.parse(value.received_at))) return { kind: "error", code: "response_unconfirmed" };
        return { kind: "success", declaration_id: id, received_at: value.received_at, duplicate: value.duplicate };
      } catch {
        // Do not log request data, the response, tokens or errors that could contain them.
        return { kind: "error", code: "response_unconfirmed" };
      } finally {
        clearTimeout(timer);
        try { options.resetToken(); } catch { /* A widget failure must not hide a confirmed receipt. */ }
        pending = false;
      }
    },
  };
}
