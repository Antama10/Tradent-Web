import Link from "next/link";

const features = [
  { number: "01", title: "Historische Häufigkeit verstehen", text: "Vergleiche historische Marktkonstellationen und untersuche, wie häufig bestimmte Entwicklungen aufgetreten sind. Historische Häufigkeiten sind keine Vorhersagen." },
  { number: "02", title: "Trades simulieren", text: "Plane Einstieg, Stop-Loss und Ziel. Verfolge deine simulierten Trades und vergleiche abgeschlossene Ergebnisse – mit fiktivem Gesamt-Score." },
  { number: "03", title: "Eigene Regeln verfolgen", text: "Kombiniere Bedingungen zu eigenen Regeln. Lass dich per Push informieren, wenn sie erfüllt sind – im Rahmen deines Tarifs und deiner Einstellungen." },
];

export default function HomePage() {
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow"><span className="status-dot" /> ANALYSE. SIMULATION. TRIGNAL.</p>
        <h1 id="hero-title">Muster erkennen.<br /><span>Szenarien testen.</span></h1>
        <p className="hero-text">Historische Häufigkeit, simulierte Trades und eigene Regeln mit Push. Trignal bringt deine Marktanalysen an einen Ort – ohne echtes Geld einzusetzen.</p>
        <div className="hero-actions"><Link className="button button-primary" href="/pricing">Tarife entdecken <span aria-hidden="true">↗</span></Link><a className="button button-secondary" href="#funktionen">So funktioniert’s <span aria-hidden="true">↓</span></a></div>
        <p className="hero-note">Keine Anlageberatung. Keine echten Trades.</p>
      </div>
      <div className="simulation-card" aria-label="Schematische Darstellung einer Trade-Simulation, keine echten Marktdaten">
        <div className="simulation-top"><span>DEIN ANALYSE-RAUM</span><span className="pill">Simulation</span></div>
        <div className="simulation-heading"><strong>Eine Idee.<br />Ein klarer Plan.</strong><span className="chart-symbol" aria-hidden="true">↗</span></div>
        <svg className="simulation-chart" viewBox="0 0 400 190" fill="none" aria-hidden="true">
          <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ff7a32" stopOpacity=".20" /><stop offset="1" stopColor="#ff7a32" stopOpacity="0" /></linearGradient></defs>
          <path d="M0 40H400M0 95H400M0 150H400" stroke="#333" strokeDasharray="4 6" />
          <path d="M0 155L32 141L63 151L94 109L127 120L157 87L186 99L218 63L247 77L279 39L309 54L340 22L371 41L400 13V190H0Z" fill="url(#chart-fill)" />
          <path d="M0 155L32 141L63 151L94 109L127 120L157 87L186 99L218 63L247 77L279 39L309 54L340 22L371 41L400 13" stroke="#ff7a32" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <div className="simulation-steps"><span><i>01</i> Analysieren</span><span><i>02</i> Simulieren</span><span><i>03</i> Vergleichen</span></div>
        <p className="illustration-note">Schematisches Beispiel · keine Marktdaten oder Empfehlung</p>
      </div>
    </section>
    <section className="features-section" id="funktionen" aria-labelledby="features-title"><div className="section-heading"><p className="eyebrow">DEIN WERKZEUGKASTEN</p><h2 id="features-title">Von der Beobachtung zur Simulation.</h2></div><div className="feature-grid">{features.map(feature => <article className="feature-card" key={feature.number}><span className="feature-number">{feature.number}</span><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div></section>
    <section className="download-section" id="app" aria-labelledby="download-title"><div><p className="eyebrow">FÜR IOS UND ANDROID</p><h2 id="download-title">Deine nächste Analyse beginnt hier.</h2><p>Trignal befindet sich derzeit im geschlossenen Test. Die öffentlichen Store-Links folgen zur Veröffentlichung.</p></div><div className="store-buttons" aria-label="Store-Downloads noch nicht öffentlich verfügbar"><span className="store-placeholder"><small>Demnächst im</small><strong>App Store</strong></span><span className="store-placeholder"><small>Demnächst bei</small><strong>Google Play</strong></span></div></section>
    <aside className="risk-note"><strong>Informiert bleiben. Eigenständig entscheiden.</strong><p>Trignal ist eine Analyse- und Simulationsanwendung. Es werden keine echten Trades ausgeführt und keine Kundengelder verwahrt. Historische Daten und simulierte Ergebnisse sind keine Garantie für zukünftige Entwicklungen.</p><Link href="/terms">Nutzungsbedingungen lesen →</Link></aside>
  </>;
}
