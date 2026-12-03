import {
  auth,
  clerkClient,
  reverificationErrorResponse,
} from "@clerk/nextjs/server";

import { NextResponse } from "next/server";

/*
 * Kontoloeschung ueber die Website (Stand 22.11.2026, nach Etappe F).
 *
 * Die Server-Funktion clerk-account-security-min nimmt seit Etappe F nur noch
 * Anfragen der App ueber das Gateway mit Geraetenachweis an. Eine Website kann
 * diesen Nachweis nicht liefern. Deshalb loescht die Website das Konto direkt
 * bei Clerk (serverseitig, nur das eigene, frisch bestaetigte Konto).
 *
 * Clerk meldet danach "user.deleted" an clerk-session-events-min. Diese Funktion
 * prueft, dass das Konto bei Clerk wirklich weg ist, loescht die App-Daten und
 * legt den Auftrag fuer RevenueCat an (gleicher Weg wie bei der Loeschung im
 * Clerk-Dashboard). Es werden keine Supabase-Schluessel mehr gebraucht.
 */
// Best effort only: neither token retrieval nor the notice endpoint may block deletion.
async function queueAccountDeletionNotice(getToken: () => Promise<string | null>) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const endpoint = process.env.ACCOUNT_DELETION_NOTICE_ENDPOINT;
    if (!endpoint) return;
    const controller = new AbortController();
    await Promise.race([
      (async () => {
        const token = await getToken();
        // A delayed token must not start a request after deletion has already continued.
        if (!token || controller.signal.aborted) return;
        await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: "{}",
          signal: controller.signal,
          cache: "no-store",
          redirect: "error",
        });
        // No status/body inspection and no token or response logging.
      })(),
      new Promise<void>((resolve) => {
        timeout = setTimeout(() => { controller.abort(); resolve(); }, 5000);
      }),
    ]);
  } catch {
    // Missing token, network/HTTP problems or unavailable configuration never prevent deletion.
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}

export async function POST() {
  const { isAuthenticated, userId, has, getToken } = await auth();

  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Wie in der App: Identitaet muss in den letzten 5 Minuten bestaetigt worden sein.
  const sufficientlyRecent = has({
    reverification: { level: "multi_factor", afterMinutes: 5 },
  });

  if (!sufficientlyRecent) {
    // strict_mfa: zweiter Faktor, falls vorhanden; sonst erster Faktor.
    return reverificationErrorResponse("strict_mfa");
  }

  try {
    const client = await clerkClient();
    // Nur die eigene, aus der geprueften Sitzung stammende Konto-ID. Kein Wert aus der Anfrage.
    await queueAccountDeletionNotice(getToken);
    await client.users.deleteUser(userId);
  } catch {
    console.error("Account deletion failed at Clerk");
    return NextResponse.json({ error: "account_delete_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, status: "account_deleted" });
}
