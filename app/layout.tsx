import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://trignal.app"),
  title: { default: "Trignal – Analyse & Simulation", template: "%s | Trignal" },
  description: "Historische Häufigkeit untersuchen, Trades simulieren und eigene Regeln mit Push verfolgen. Trignal für iOS und Android. Keine Anlageberatung, keine echten Trades.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>
    <a className="skip-link" href="#inhalt">Zum Inhalt springen</a>
    <div className="site-shell">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- A full document navigation unloads Clerk when leaving account deletion. */}
      <header className="site-header"><a href="/" className="brand" aria-label="Trignal Startseite"><span className="brand-mark" aria-hidden="true">↗</span>Trignal<span className="brand-period">.</span></a><nav className="header-nav" aria-label="Hauptnavigation"><a href="/#funktionen">Funktionen</a><a href="/pricing">Tarife</a><a className="header-contact" href="mailto:support@trignal.app">Kontakt ↗</a></nav></header>
      <main className="site-main" id="inhalt">{children}</main>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Avoid prefetching Clerk and unload it when leaving account deletion. */}
      <footer className="site-footer"><div className="footer-top"><a href="/" className="brand">Trignal<span className="brand-period">.</span></a><a href="mailto:support@trignal.app">support@trignal.app</a></div><nav className="footer-nav" aria-label="Rechtliche Informationen"><a href="/pricing">Tarife</a><a href="/privacy">Datenschutzerklärung</a><a href="/terms">Nutzungsbedingungen</a><a href="/imprint">Impressum</a><a href="/delete-account">Konto löschen</a></nav><p className="footer-copy">© {new Date().getFullYear()} Trignal · Analyse und Simulation. Keine Anlageberatung.</p></footer>
    </div>
  </body></html>;
}
