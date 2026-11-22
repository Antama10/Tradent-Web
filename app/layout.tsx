import type { Metadata } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://trignal.app"),
  title: { default: "Trignal – Analyse & Simulation", template: "%s | Trignal" },
  description: "Historische Wahrscheinlichkeiten untersuchen, Trades simulieren und eigene Regeln mit Push verfolgen. Trignal für iOS und Android. Keine Anlageberatung, keine echten Trades.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <ClerkProvider><html lang="de"><body>
    <a className="skip-link" href="#inhalt">Zum Inhalt springen</a>
    <div className="site-shell">
      <header className="site-header"><Link href="/" className="brand" aria-label="Trignal Startseite"><span className="brand-mark" aria-hidden="true">↗</span>Trignal<span className="brand-period">.</span></Link><nav className="header-nav" aria-label="Hauptnavigation"><Link href="/#funktionen">Funktionen</Link><Link href="/pricing">Tarife</Link><a className="header-contact" href="mailto:support@trignal.app">Kontakt ↗</a></nav></header>
      <main className="site-main" id="inhalt">{children}</main>
      <footer className="site-footer"><div className="footer-top"><Link href="/" className="brand">Trignal<span className="brand-period">.</span></Link><a href="mailto:support@trignal.app">support@trignal.app</a></div><nav className="footer-nav" aria-label="Rechtliche Informationen"><Link href="/pricing">Tarife</Link><Link href="/privacy">Datenschutzerklärung</Link><Link href="/terms">Nutzungsbedingungen</Link><Link href="/imprint">Impressum</Link><Link href="/delete-account">Konto löschen</Link></nav><p className="footer-copy">© {new Date().getFullYear()} Trignal · Analyse und Simulation. Keine Anlageberatung.</p></footer>
    </div>
  </body></html></ClerkProvider>;
}
