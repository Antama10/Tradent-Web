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
export async function POST() {
  const { isAuthenticated, userId, has } = await auth();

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
    await client.users.deleteUser(userId);
  } catch {
    console.error("Account deletion failed at Clerk");
    return NextResponse.json({ error: "account_delete_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, status: "account_deleted" });
}
